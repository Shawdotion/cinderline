/* GENERATED from src/seat.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Footing 6.0.1 — what a structure stands on.

   Until now a structure had two shapes. The battle stood every piece as a level box at the ground under its own centre
   (battlefield.js worldBox), and the drawing put each corner of the box on the ground under that corner (gl-world.js
   meshBox). On flat ground the two agree. On a slope they do not: the drawn wall leans with the hill, its courses
   tilted by up to 66 degrees on the coves, while the wall the rounds meet is level, buried at its uphill end and
   standing in the air at its downhill end. On the coast maps half the buildings' pieces and three quarters of the
   free-standing walls had more than 5 cm of daylight under them that a man could see and shoot through, and none of
   it was drawn. What was drawn was not what stopped rounds.

   Now every structure has one shape, the battle's, and it stands on the ground the way it was built:

   footed    anything standing on the ground (o.z 0): a footing from the lowest ground under it, less 5 cm, up to
             where its top has always been (the ground at its centre plus its height). Real footings go below the
             ground; the 5 cm also covers the curve of the ground between the points it is read at (0.5 m apart).
   raised    a piece set above the ground (a lintel, a dugout's roof): today's rule, the ground at its centre plus its
             height above it, to the bit.
   panels    a free-standing run (a garden wall, a hedge, a hedge bank, a sea wall, a sandbag wall) whose footing
             falls more than 0.3 m along it is split, when setup ends, into level panels whose footing falls no more
             than that: courses are laid level and footings are stepped (NHBC 4.3.8; the dry stone walling
             handbooks). Each panel is a structure of its own, footed by the same rule (seat-seal.js).
   not seated vehicles and hulls: as today, boxed afresh as they move.

   The ground a footing is read from is the ground before anything was dug: a sandbag wall round a weapon pit stands on
   the lip of the pit, not at the bottom of it (31-38 such walls on each coast map; read from the dug ground they went
   down 0.37 m into the hole at the median, 0.91 m at worst). What dug it is not changed: the pits and trenches dug as
   relief (shores.js, seaborne.js, country.js) are added back through their own index and formula, and the cuts of the
   trench mode and the command post through cutAt. A structure whose centre is itself down in dug ground was built in
   the hole, and stands on its floor.

   The seat is data, not something worked out when someone first asks: seat-seal.js writes it on every object when
   setup ends, and objects made after that (works an engineer builds, a wreck, a breach in a hedge) are seated when they
   are made. The fields are _sc (1 footed, 2 raised), _z0 (the box's base) and _zt (its top), and the box itself is the
   kept box (_wb). A structure whose own x, y, z, w, d or h changes is seated afresh the next time its box is asked
   for (THE RULE in operations.js still applies: rebuild the grid first).

   S.seatModel.on false is 6.0 to the bit: the seal does nothing, nothing is seated, and every box is today's. */
(function(){
const {Simulation:S}=CinderSim,P=S.prototype;
const base=P.worldBox,baseObject=P.object;
if(!base||!baseObject)return;
const M     ={on:true,
 /* Tests: 'throw' makes worldBox asked for before the seal throw, naming the caller; 'log' counts the callers in
    early. One reader asks before the seal on purpose: the survivors choosing their stronghold by how far they can see
    from it (modes.js openSite). What they see then is the ground and the structures footed as they will stand, but
    unstepped and not kept: the seal still seats everything afresh. */
 guard:false,early:null,
 rules:{
  lattice:.5,      // the ground under a footing is read on a lattice this fine, edges and corners included (EST)
  fine:.1,         // ...and this fine where the ground has edges finer than that (Lie of the land: a road's ditch, furrows)
  footing:.05,     // a footing goes this far below the lowest ground read (EST)
  inHole:.05,      // a centre this far below the ground before digging is down in the hole (EST)
  stepTol:.3,      // a level panel's footing falls no more than this (EST; no more than a footing's thickness)
  panelMin:.6,     // no panel shorter than this (EST)
  panelMax:6,      // nor longer than this once a run has to be stepped at all (EST)
  sample:.25,      // the ground along a run is read this often, on its centre line and both faces
  runMin:2,        // a free-standing run is at least this long...
  runRatio:3       // ...and this many times longer than it is thick
 },
 /* Rigid things are never split: a log, a timber ramp or a steel gate on the beach is one piece whichever way the
    ground falls under it. They are footed whole. */
 rigid:{log:1,ramp:1,gate:1,stake:1,tetra:1,hedgehog:1,car:1,container:1,crates:1,wreck:1,debris:1,boulder:1,hay:1,
  barricade:1,coastgun:1,tower:1,rubble:1,stump:1,tree:1,emplacement:1,aidpost:1,cage:1,wagon:1,generator:1},
 stats:null};
S.seatModel=M;

/* ---- the ground before anything was dug ---- */
const DUG     ={pit:1,trench:1};
const DC=8;
function dugIndex(sim     ){
 const relief=sim.relief,R=sim._seatDug;
 if(R!==undefined&&R.src===relief&&R.n===(relief?relief.length:0)&&R.ver===sim._reliefVer&&R.mw===sim.map.w)return R.g?R:null;
 const out     ={src:relief,n:relief?relief.length:0,ver:sim._reliefVer,mw:sim.map.w,w:0,h:0,g:null};
 if(relief&&relief.length){
  let any=false;for(let i=0;i<relief.length;i++)if(DUG[relief[i].micro]===1){any=true;break;}
  if(any){
   const w=Math.ceil(sim.map.w/DC)+2,h=Math.ceil(sim.map.h/DC)+2,g=new Array(w*h);
   for(const p of relief){if(DUG[p.micro]!==1)continue;
    for(let gx=Math.max(0,Math.floor((p.x-p.r)/DC));gx<=Math.min(w-1,Math.floor((p.x+p.r)/DC));gx++)
     for(let gy=Math.max(0,Math.floor((p.y-p.r)/DC));gy<=Math.min(h-1,Math.floor((p.y+p.r)/DC));gy++)(g[gy*w+gx]??=[]).push(p);}
   out.w=w;out.h=h;out.g=g;
  }
 }
 try{sim._seatDug=out;}catch(e){}
 return out.g?out:null;
}
/* heightAt plus what the dug relief and the cuts took away at (x, y): the same formula heightAt sums, over the dug
   entries only. The sea, the beach, river channels and every rise and hollow stay: they are the land. */
P.groundBeforeCuts=function(x     ,y     ){
 let g=this.heightAt(x,y);
 const D=dugIndex(this);
 if(D){const gx=Math.floor(x/DC),gy=Math.floor(y/DC);
  if(gx>=0&&gy>=0&&gx<D.w&&gy<D.h){const l=D.g[gy*D.w+gx];
   if(l)for(let i=0;i<l.length;i++){const p=l[i],q=((x-p.x)**2+(y-p.y)**2)/(p.r*p.r);if(q<1)g-=p.h*(1-q)**2;}}}
 if(this.cuts&&this.cuts.length&&this.cutAt){const c=this.cutAt(x,y);if(c)g+=c.depth;}
 return g;
};

/* ---- the seat ---- */
/* The lowest of ground(x, y) over the rectangle, on the lattice, its edges, corners and centre included. (Lie of the
   land) Where the ground has edges finer than the lattice (battlefield.js groundFineIn: a made road's ditch, whose
   bottom is 0.3 m across; a ploughed field's furrows) it is read every 10 cm: on the half-metre lattice a footing beside
   a road stepped over the ditch's bottom and stood 15 cm over it. */
function lowest(sim     ,undug     ,x0     ,y0     ,x1     ,y1     ,step     ){
 if(step>M.rules.fine&&sim.groundFineIn!==undefined&&sim.groundFineIn(x0,y0,x1,y1))step=M.rules.fine;
 const nx=Math.max(1,Math.ceil((x1-x0)/step)),ny=Math.max(1,Math.ceil((y1-y0)/step));
 let lo=Infinity;
 for(let j=0;j<=ny;j++){const y=y0+(y1-y0)*j/ny;
  for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx,g=undug?sim.groundBeforeCuts(x,y):sim.heightAt(x,y);if(g<lo)lo=g;}}
 const cx=(x0+x1)/2,cy=(y0+y1)/2,g=undug?sim.groundBeforeCuts(cx,cy):sim.heightAt(cx,cy);
 return g<lo?g:lo;
}
S.seatLowest=lowest;
/* o's seat as [class, base, top], or null for what is not seated. */
function seatOf(sim     ,o     ){
 if(o.vehicle||o.transport)return null;
 const zc=sim.heightAt(o.x,o.y),z=o.z||0;
 if(z!==0){const z0=z+zc;return [2,z0,z0+o.h];}
 const g0=sim.groundBeforeCuts(o.x,o.y),inHole=g0-zc>M.rules.inHole;
 /* (Boxes that turn 7.65) a turned box: the lowest under the square round it (a little deeper on a slope, never shallower) */
 const hx=o.yaw?CinderSim.boxHalfX(o):o.w/2,hy=o.yaw?CinderSim.boxHalfY(o):o.d/2;
 const lo=lowest(sim,!inHole,o.x-hx,o.y-hy,o.x+hx,o.y+hy,M.rules.lattice);
 return [1,lo-M.rules.footing,(inHole?zc:g0)+o.h];
}
P.seatOf=function(o     ){return seatOf(this,o);};
/* The box a seat gives: a raised piece keeps its own height exactly, as worldBox always gave it. */
function boxOf(o     ,s     ){return {x:o.x,y:o.y,z:s[1],w:o.w,d:o.d,h:s[0]===2?o.h:s[2]-s[1],sx:o.x,sy:o.y,sz:o.z,sh:o.h,yaw:o.yaw,yc:o.yaw?CinderDMath.cos(o.yaw):1,ys:o.yaw?CinderDMath.sin(o.yaw):0,hv:0,parts:o.parts};}   // (Clean edges) its parts with it (sim.ts segmentParts)
/* Seat o now: its fields and its kept box. A structure that cannot keep them (frozen) is seated afresh each time. */
function seat(sim     ,o     ){
 const s=seatOf(sim,o);if(!s)return null;
 const box=boxOf(o,s);
 try{o._sc=s[0];o._z0=s[1];o._zt=s[2];o._wb=box;}catch(e){}
 return box;
}
P.seatObject=function(o     ){return seat(this,o);};

/* worldBox: the kept box while it is still the object's (battlefield.js's one rule, written out here as the fast
   path writes it); a seated object that has changed shape is seated again; everything else as before. */
/* (As it stands 7.97) a hull's box by its heading (battlefield.js S.boxYaw); a seated structure's box is never a hull's */
const BY=S.boxYaw||((o     )=>o.yaw);
P.worldBox=function(o     ){
 const c=o._wb;
 if(c!==undefined&&c.sx===o.x&&c.sy===o.y&&c.sz===o.z&&c.w===o.w&&c.d===o.d&&c.sh===o.h&&c.parts===o.parts&&c.yaw===(c.hv===1?BY(o):o.yaw))return c;
 if(M.on){
  if(o._sc!==undefined){const b=seat(this,o);if(b)return b;}
  else if(this._seatOpen===true){
   if(M.guard){const who=caller();if(M.guard==='throw')throw new Error('seat.js: worldBox asked for before the seal (setup has not finished), by '+who);
    const e=M.early||(M.early=new Map());e.set(who,(e.get(who)||0)+1);}
   /* Held for setup only, on the battle and not on the object: the seal throws the lot away and seats afresh. */
   const pre=this._seatPre||(this._seatPre=new Map()),p=pre.get(o);
   if(p!==undefined&&p.sx===o.x&&p.sy===o.y&&p.sz===o.z&&p.w===o.w&&p.d===o.d&&p.sh===o.h&&p.yaw===o.yaw)return p;
   const s=seatOf(this,o);if(s){const b=boxOf(o,s);pre.set(o,b);return b;}
  }
 }
 return base.call(this,o);
};
/* Who asked: the first caller outside the line-of-sight code, as file and function. */
function caller(){
 const st=String(new Error().stack||'').split('\n').slice(2).map(l=>l.trim());
 for(const l of st){const m=/at (?:[\w.$]+\.)?([\w$]+) \(.*[\/\\]([\w.-]+\.js):/.exec(l);if(!m)continue;
  if(/^(seat|battlefield|sim-fastpath|mounts|operations|sim|ballistics|waters|landing|mode-trench)\.js$/.test(m[2]))continue;return m[2]+' '+m[1];}
 return st.slice(0,3).join(' < ');
}

/* The box the battle has for o, worked out without keeping anything: for the drawing, which never writes to the
   battle, and for tests. Seated or not, it is the box worldBox would hand back now. */
P.seatBox=function(o     ){
 const c=o._wb;
 if(c!==undefined&&c.sx===o.x&&c.sy===o.y&&c.sz===o.z&&c.w===o.w&&c.d===o.d&&c.sh===o.h&&c.parts===o.parts&&c.yaw===(c.hv===1?BY(o):o.yaw))return c;
 if(M.on&&o._sc!==undefined){const s=seatOf(this,o);if(s)return boxOf(o,s);}
 /* (the logbook 7.95: a hull on the chassis has its world height in o.z, battlefield.js worldBox) */
 /* (As it stands 7.97: and turned with its heading) */
 const HB=S.hitPlaceModel,hv=o.vehicle||o.transport?1:0,yaw=hv===1?BY(o):o.yaw;
 return {x:o.x,y:o.y,z:(o.z||0)+(HB&&HB.on&&o._ch?0:this.heightAt(o.x,o.y)),w:o.w,d:o.d,h:o.h,sx:o.x,sy:o.y,sz:o.z,sh:o.h,yaw,yc:yaw?CinderDMath.cos(yaw):1,ys:yaw?CinderDMath.sin(yaw):0,hv,parts:o.parts};
};

/* Objects made once the battle is under way are seated as they are made. */
P.object=function(){
 const o=baseObject.apply(this,arguments);
 if(M.on&&this._sealed===true)seat(this,o);
 return o;
};
})();
