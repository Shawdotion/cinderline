/* GENERATED from src/stands.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Old Coast 7.0 (K, the window): stands, a field of stems that are never objects (HOUSEHOLD-ROGUE.md §10.4, §10.6,
   §10.7 W2). Owner: K. Switch S.coastStandsModel (S.coastSwitches).

   WHY. W2 measured the engine's blind spot: poles as solid objects closed the route grid at 0.9 m spacing and, at 1.15-
   1.5 m, never once caught a swing (five rays miss an 8 cm stem). A field of wheat is three hundred stems a square metre;
   as objects it would be millions of them and still wrong. So a stand is a polygon with stems per square metre, their
   diameter, their height and leaf by the date, and whether they bend; its stems are virtual (where each is follows from
   the cell and the stand's seed, so they exist exactly, the same every time, without being objects), and the battle reads
   the stand where it reads its like:

   - SIGHT: as a ground-level foliage of the stand's height (trees.js's crowns: discs from the ground to the ears, their
     leaf path per metre the stand's), so a crouching man in July wheat is hidden from a field's length and a standing
     one shows his shoulders, through the same foliageSee every look already asks;
   - MOVEMENT: a drag on his pace through the terrain factor every move already reads (movementFactor, as wading is),
     taller and denser slower; corn bends, so it stops nobody;
   - THE ROUTE: a cost per cell, not a block (operations.js's routeCost layer), so a man goes round a field when the
     headland is short and through it when it is not;
   - SOUND: pushing through has a level at a metre by pace (P.standNoise) for whoever listens;
   - THE ARC (7.1): a hunk in melee-contact.js's meleeArc counting the stems in the chamber's swept sector, for coppice.

   7.0 lays corn (winter wheat, spring barley and oats, the hay before it is mown); coppice and undergrowth are 7.1's.
   7.33 adds the country's maize and sunflowers (country.js countryCrops), in rows: the leaf along a line and the drag on
   a man go by how he crosses the rows, and a field can have holes (a track through it) where nothing grows.

   ON THE ONE BATTLE THAT HAS THEM. Everything is put on the battle itself (sim.movementFactor, sim.routeCost own
   properties over the prototype's), never on the prototype, as duel-arenas.js does its raised ground: every other battle
   moves and routes through nothing of this. EST unless cited. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const SM=S.coastStandsModel||(S.coastStandsModel={on:true});
for(const L of [S.coastSwitches||(S.coastSwitches=[]),S.livingSwitches||(S.livingSwitches=[])])if(!L.includes('coastStandsModel'))L.push('coastStandsModel');
const N=SM.n=Object.assign(SM.n||{},{
 /* crop heights by month (m, the old long-strawed wheats; §10.6 EST): index 0 = January. Harvest from Lammas (1 August,
    Julian): past the cut day it is stubble. Spring corn sown in March and April, cut late August. Hay until mown. */
 crops:{
  wheat:{h:[.08,.1,.15,.3,.75,1.1,1.35,1.35,.05,.05,.06,.07],cut:[8,1],stems:250,d:.004,leaf:1.0},
  barley:{h:[0,0,.03,.1,.35,.7,.9,.9,.05,0,0,0],cut:[8,20],stems:300,d:.0035,leaf:.9},
  oats:{h:[0,0,.03,.1,.35,.75,1,1,.05,0,0,0],cut:[8,25],stems:280,d:.0035,leaf:.85},
  hay:{h:[.05,.05,.1,.2,.5,.8,.8,.15,.15,.1,.08,.05],cut:[6,24],stems:2000,d:.002,leaf:.6},
  fallow:{h:[.1,.1,.12,.2,.3,.35,.35,.3,.25,.2,.15,.1],stems:400,d:.002,leaf:.35},
  /* (7.33) the tall crops of the steppe and the plains (country.js), in rows: one model with the corn, where they were
     foliage of their own. Grain maize sown in early May, tasselled by late July, left to dry standing and cut in
     October; sunflowers sown in April, in flower in July, cut in September (EST, a continental summer). Some seven
     plants a square metre of maize and five of sunflower, stalks two and a half and three centimetres thick. `full`:
     the height its leaf a metre is reckoned against; `rows`: the rows 75 cm apart, so the leaf along a line and the
     drag on a man go by how he crosses them (below); `loud`: dB over corn, the big dry leaves (EST). */
  maize:{h:[0,0,0,0,.05,.6,2.1,2.4,2.4,2.3,.25,.25],cut:[10,10],stems:7,d:.025,leaf:.55,full:2.4,rows:true,loud:3,
   drag:{along:.92,across:.62}},
  sunflower:{h:[0,0,0,0,.15,.8,1.7,1.8,1.7,1.6,0,0],cut:[9,15],stems:5,d:.03,leaf:.45,full:1.8,rows:true,loud:2,
   drag:{along:.93,across:.7}}
 },
 /* (7.33) in rows, how much of the leaf across them a line straight down a row meets (the gap between two rows is
    clear to the eye to a few tens of metres; EST) */
 rowLeaf:.25,
 stubble:.12,           // m after the cut
 least:.3,              // m: below this a stand hides nothing a man needs and drags nothing worth reckoning
 /* the drag: chest-high wheat about four fifths of a man's pace, knee-high hay hardly anything (EST, from walking
    through it); it goes with height against a man's hip and with the stems' leaf */
 drag:{k:.13,hip:1.0,pow:1.5,min:.6},
 disc:{s:3.5,r:2.6},    // m: the drawing's squares of ears (gl-world.js cropCanopy is 3.56 m a side)
 top:{stand:1.75,crouch:1.1,prone:.4,show:.6},
 eyeLine:true,eyeSkip:.5,     // the wheat 7.30.2: the line from the eye must clear the ears (below); the first half metre is his own   // m: the top of a man by posture; how much of him over the ears is all of him seen (head and shoulders)
 noise:{walk:46,run:58,crawl:40},   // dB at a metre, pushing through standing corn (EST; a rustle under a voice)
 stats:{raised:0,discs:0,dragged:0}
});
SM.stats=N.stats;
const on=()=>SM.on===true;
/* Julian month and day to the crop's state: its height today and whether it stands */
S.standCropAt=function(crop     ,at     ){
 const C=N.crops[crop];if(!C)return null;
 const m=clamp(((at&&at.month)||7)-1,0,11),d=(at&&at.day)||15;
 let h=C.h[m];
 if(C.cut){const [cm,cd]=C.cut;if(m+1>cm||m+1===cm&&d>=cd)h=Math.min(h,N.stubble);}
 return{crop,h,stems:C.stems,d:C.d,leaf:C.leaf*clamp(h/(C.full||1.2),0,1.2),bend:true,rows:!!C.rows};
};
/* S.coastStands(rect, plan, at) -> [stand] in the window's own metres: the strips and meadows inside the rect with their
   crop by the date. A strip's crop is the plan's, or the field's course in the three-course round by the year (the
   furlong's course, so a furlong is all one crop). */
S.coastStands=function(rect     ,plan     ,at     ){
 if(!on()||!plan)return[];
 const out=[],x0=rect.x0,y0=rect.y0,x1=rect.x1,y1=rect.y1,yr=(at&&at.year)||1431;
 const inR=(poly     )=>{let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;for(const [x,y] of poly){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);}return c>x0&&a<x1&&d>y0&&b<y1;};
 const course=(k     )=>['wheat',(k&1)?'oats':'barley','fallow'][((k%3)+yr)%3];
 for(const s of plan.strips||[]){
  if(!inR(s.poly))continue;
  const crop=s.crop||course((s.furlong|0)+0);
  const st=S.standCropAt(crop,at);if(!st||st.h<N.least)continue;
  out.push({id:'strip:'+s.id,kind:crop,poly:s.poly.map(([x,y]     )=>[x-x0,y-y0]),height:st.h,density:st.stems,diameter:st.d,leaf:st.leaf,bend:true,seed:hashS(String(s.id))});
 }
 for(const m of plan.meadows||[]){
  if(!inR(m.poly))continue;const st=S.standCropAt('hay',at);if(!st||st.h<N.least)continue;
  out.push({id:'meadow:'+m.id,kind:'hay',poly:m.poly.map(([x,y]     )=>[x-x0,y-y0]),height:st.h,density:st.stems,diameter:st.d,leaf:st.leaf,bend:true,seed:hashS(String(m.id))});
 }
 return out;
};
function hashS(s     ){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function inPoly(poly     ,x     ,y     ){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];
 if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;}
S.standInPoly=inPoly;

/* ---- on the battle -------------------------------------------------------------------------------------------------- */
const G=4;   // m: the index's cells
/* `exclude(x, y)`: ground inside a stand's polygon that grows nothing (a lane through the furlong): no drag there and no
   ears drawn (the leaf along a line is still the polygon's, a few metres over at most where a line runs down a lane) */
P.standsOn=function(stands     ,exclude     ){
 this.stands=stands||[];this._standExclude=exclude||null;
 const w=Math.ceil(this.map.w/G)+1,h=Math.ceil(this.map.h/G)+1,g=new Array(w*h);
 this.stands.forEach((s     ,i     )=>{let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;for(const [x,y] of s.poly){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);}
  s.bbox={x0:a,y0:b,x1:c,y1:d};
  for(let j=clamp(Math.floor(b/G),0,h-1);j<=clamp(Math.floor(d/G),0,h-1);j++)for(let k=clamp(Math.floor(a/G),0,w-1);k<=clamp(Math.floor(c/G),0,w-1);k++)(g[j*w+k]||(g[j*w+k]=[])).push(i);});
 this._standIx={w,h,g};
 if(!this.stands.length)return;
 /* the drawing: a square of ears every 3.5 m (gl-world.js draws them as the green zone's crops, cropCanopy); drawing
    only, never read by the battle. (As foliage discs for sight they were 5,500 in a 300 m field window and a step's
    95th percentile went to 120 ms: the leaf is reckoned exactly below instead.) */
 const D=N.disc;this.standDiscs=[];
 for(const s of this.stands){
  for(let y=s.bbox.y0+D.s/2;y<s.bbox.y1;y+=D.s)for(let x=s.bbox.x0+D.s/2;x<s.bbox.x1;x+=D.s)
   if(inPoly(s.poly,x,y)&&!(exclude&&exclude(x,y))){this.standDiscs.push({x,y,r:D.r,z0:0,z1:s.height,crop:true,stand:s.id,kind:s.kind,rows:s.rows});N.stats.discs++;}
 }
 N.stats.raised++;
 const sim=this;
 /* sight: the leaf a line passes through, the stands' exactly (its length inside each polygon and under its ears, on the
    ground as it lies) added to the crowns' (trees.js), on this battle's own foliageAlong. foliageSee asks the leaves only
    when the battle has foliage at all, so a field with no tree in it carries one entry of no leaf to say it has. */
 this.foliage=this.foliage||[];
 if(!this.foliage.length)this.foliage.push({id:0,x:-1e4,y:-1e4,r:0,z0:0,z1:0,density:0,gone:true,stand:'marker'});
 this.foliageAlong=function(a     ,b     ,skip     ){const f=P.foliageAlong.call(this,a,b,skip);return on()&&!sim._standOff?f+sim.standLeafAlong(a,b,skip):f;};
 /* The look asks the leaves to the middle of the man; in corn that is under the ears even when his head and shoulders
    are over them. So where the corn is in the line, what of him stands above its ears is seen whatever the leaf: a
    standing man in July wheat shows his shoulders, a crouching one is gone, and in May's knee-high wheat only a man
    lying down is hidden. The crowns' share is kept as it was. */
 this.foliageSee=function(u     ,v     ){
  if(!on()||!v||v.vehicle)return P.foliageSee.call(this,u,v);
  sim._stH=0;const fa=P.foliageSee.call(this,u,v),h=sim._stH;if(!(h>0))return fa;
  sim._standOff=true;let ft;try{ft=P.foliageSee.call(this,u,v);}finally{sim._standOff=false;}
  const T=N.top,top=v.posture==='prone'?T.prone:v.posture==='crouch'?T.crouch:T.stand,above=clamp((top-h)/T.show,0,1),fs=ft>1e-9?fa/ft:1;
  /* The wheat 7.30.2: and only along a line from the looker's eye that clears the ears. What of him stands over the corn
     was seen whatever the looker's own height, so a man lying behind two hundred metres of July wheat saw the heads
     beyond it; the grass asks the line to the head through its blades (sward.js swardSee, pathTop), and so does the
     corn now: the leaf on the line from his eye to the man's top, through the stands, takes its share as any leaf does.
     A man standing in the corn sees over it; kneeling in it he sees the stems. N.eyeLine false: as before. */
  let seen=above;
  if(above>0&&N.eyeLine!==false){
   const eyeZ=u.vehicle?(u.h||2)+.3:0;   // a vehicle's eye over its roof; a man's is eyeAt's, below
   const eye={x:u.x,y:u.y,z:sim.zBase(u)+eyeZ+(u.z||0)},gv=sim.heightAt(v.x,v.y)+(v.z||0);   // (Eye level 7.98) a hull's z is the world's: battlefield.js zBase
   /* a man's eye is the battle's one (operations.js eyeAt: lying, at his head), raised with him off the ground */
   if(!u.vehicle&&sim.eyeAt){sim.eyeAt(u,eye);eye.z+=(u.z||0);}
   /* (Vision points 7.99) a vehicle's is the place its seeing is done from (vision.ts), as the battle's line of sight has it */
   else if(u.vehicle&&sim.visionEyeAt)sim.visionEyeAt(u,eye);
   const leaf=sim.standLeafAlong(eye,{x:v.x,y:v.y,z:gv+top-.1},N.eyeSkip);
   if(leaf>0)seen=above*Math.exp(-((S.treeModel&&S.treeModel.hide)||1.15)*leaf);
  }
  return ft*Math.max(fs,seen);
 };
 /* movement: the battle's own terrain factor over the prototype's */
 this.movementFactor=function(u     ){const f=P.movementFactor.call(this,u);if(!on()||u.vehicle)return f;const nx=u.path&&u.path[0],k=nx?sim.standDrag(u.x,u.y,nx.x-u.x,nx.y-u.y):sim.standDrag(u.x,u.y);return k<1?f*k:f;};
 /* the route: a cost per cell, declared as a layer over the prototype's chain (operations.js THE CONTRACT) */
 const inner=P.routeCost;
 const rc=function(           u     ,a     ,b     ,vehicle     ){const c=inner?inner.call(this,u,a,b,vehicle):0;if(!on()||vehicle)return c;const k=a?this.standDrag(b.x,b.y,b.x-a.x,b.y-a.y):this.standDrag(b.x,b.y);return k<1?c+(1/k-1):c;};
 if(inner)rc.layer={inner,prepare(           u     ,vehicle     ){if(!on()||vehicle||!this.stands||!this.stands.length)return null;const self     =this;return function(x     ,y     )     {const k     =self.standDrag(x,y);return k<1?1/k-1:0;};}};
 this.routeCost=rc;
};
/* The leaf between two points through the stands: for each stand the line crosses (the index's cells along it), the
   stretches of the line inside its polygon and below its ears over the ground there, times its leaf a metre. The first
   `skip` metres are the looker's own, as for the crowns. */
P.standLeafAlong=function(a     ,b     ,skip     ){
 const I=this._standIx;if(!I||!this.stands||!this.stands.length)return 0;
 const dx=b.x-a.x,dy=b.y-a.y,dz=(b.z||0)-(a.z||0),L=Math.sqrt(dx*dx+dy*dy+dz*dz);if(L<.5)return 0;
 const t0=clamp((skip||0)/L,0,1),stamp=this._stStamp=(this._stStamp|0)+1;
 const n=Math.ceil(Math.sqrt(dx*dx+dy*dy)/(G*.5))+1;let sum=0;
 for(let k=0;k<=n;k++){
  const x=a.x+dx*k/n,y=a.y+dy*k/n,gx=Math.floor(x/G),gy=Math.floor(y/G);if(gx<0||gy<0||gx>=I.w||gy>=I.h)continue;
  const list=I.g[gy*I.w+gx];if(!list)continue;
  for(const i of list){
   const s=this.stands[i];if(s._ls===stamp)continue;s._ls=stamp;
   /* where the line crosses the polygon's edges, in order; inside between alternate crossings */
   const ts=[t0,1],P0=s.poly;
   for(let e=0,f=P0.length-1;e<P0.length;f=e++){const [x1,y1]=P0[f],[x2,y2]=P0[e],ex=x2-x1,ey=y2-y1,den=dx*ey-dy*ex;if(Math.abs(den)<1e-12)continue;
    const t=((x1-a.x)*ey-(y1-a.y)*ex)/den,u=((x1-a.x)*dy-(y1-a.y)*dx)/den;if(t>t0&&t<1&&u>=0&&u<=1)ts.push(t);}
   ts.sort((p,q)=>p-q);
   for(let j=0;j+1<ts.length;j++){let lo=ts[j],hi=ts[j+1];if(hi-lo<1e-6)continue;const m=(lo+hi)/2;if(!inPoly(P0,a.x+dx*m,a.y+dy*m))continue;
    /* below the ears: the line's height over the ground, taken as straight between the stretch's ends */
    const za=(a.z||0)+dz*lo-this.heightAt(a.x+dx*lo,a.y+dy*lo),zb=(a.z||0)+dz*hi-this.heightAt(a.x+dx*hi,a.y+dy*hi),h=s.height;
    if(za>h&&zb>h)continue;
    if(za>h||zb>h){const tc=lo+(hi-lo)*(h-za)/(zb-za);if(za>h)lo=tc;else hi=tc;}
    /* (7.33) in rows, by how the line crosses them: |sin| of its angle to the rows, so down a row it meets a quarter of
       the leaf and straight across them all of it; and where the stand has holes in it (a track through the field, a
       house's yard: country.js), only the stretch over standing crop, a metre at a time */
    let k=s.leaf;
    if(s.rows!=null){const hl=Math.hypot(dx,dy);if(hl>1e-6){const sn=Math.abs((dx*Math.sin(s.rows)-dy*Math.cos(s.rows))/hl);k*=N.rowLeaf+(1-N.rowLeaf)*sn;}}
    let len=(hi-lo)*L;
    if(s.holes&&this._standExclude&&len>0){const n2=Math.max(1,Math.ceil(len)),dt=(hi-lo)/n2;let c=0;
     for(let q=0;q<n2;q++){const t=lo+dt*(q+.5);if(!this._standExclude(a.x+dx*t,a.y+dy*t))c++;}len*=c/n2;}
    sum+=len*k;if(len>0&&s.height>(this._stH||0))this._stH=s.height;}
  }
 }
 return sum;
};
/* the stand at a point, or null */
P.standAt=function(x     ,y     ){
 const I=this._standIx;if(!I||!on())return null;
 const gx=Math.floor(x/G),gy=Math.floor(y/G);if(gx<0||gy<0||gx>=I.w||gy>=I.h)return null;
 const list=I.g[gy*I.w+gx];if(!list)return null;
 if(this._standExclude&&this._standExclude(x,y))return null;
 for(const i of list){const s=this.stands[i];if(x>=s.bbox.x0&&x<=s.bbox.x1&&y>=s.bbox.y0&&y<=s.bbox.y1&&inPoly(s.poly,x,y))
  return{kind:s.kind,density:s.density,height:s.height,bend:s.bend,id:s.id,rows:s.rows};}
 return null;
};
/* his pace's factor where he is: 1 outside every stand. (7.33) In rows (maize, sunflowers) it goes by his heading (hx, hy):
   down a row he walks between the stalks, across them he pushes through a row every 75 cm, the leaves in his face;
   with no heading (a route's cell) the mean of the two. Both by how grown it is, against its full height. */
P.standDrag=function(x     ,y     ,hx     ,hy     ){
 const s=this.standAt(x,y);if(!s)return 1;
 const D=N.drag,C=N.crops[s.kind],lf=C?C.leaf:1;
 if(C&&C.drag&&s.rows!=null){
  const hl=hx!=null?Math.hypot(hx,hy):0,sn=hl>1e-6?Math.abs((hx*Math.sin(s.rows)-hy*Math.cos(s.rows))/hl):.5;
  const g=clamp(s.height/(C.full||s.height||1),0,1),k=C.drag.along+(C.drag.across-C.drag.along)*sn;
  return clamp(1-(1-k)*g,D.min,1);
 }
 return clamp(1-D.k*lf*Math.pow(clamp(s.height/D.hip,0,1.4),D.pow),D.min,1);
};
/* the level of his pushing through, at a metre (0 outside a stand or standing still) */
P.standNoise=function(u     ){
 const s=u&&this.standAt(u.x,u.y);if(!s||!(u.path&&u.path.length))return 0;
 const L=u.pace==='run'||u.pace==='sprint'?N.noise.run:u.posture==='prone'?N.noise.crawl:N.noise.walk,C=N.crops[s.kind];
 return L+10*Math.log10(clamp(s.height/1.2,.2,1.2))+((C&&C.loud)||0);
};
/* one stem, exactly: the k-th stem of a cell of a stand, where it stands (for the arc in 7.1, and for anyone who asks);
   hashed from the stand's seed and the cell, so it is the same every time and never stored */
S.standStem=function(stand     ,cx     ,cy     ,k     ){
 let h=Math.imul((stand.seed|0)^0x9e3779b9,0x85ebca6b)^Math.imul(cx|0,0xc2b2ae35)^Math.imul(cy|0,0x27d4eb2f)^Math.imul(k|0,0x165667b1);
 h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;const a=(h>>>0)/4294967296;h=Math.imul(h^(h>>>13),0x297a2d39);const b=(h>>>0)/4294967296;
 return{x:cx+a,y:cy+b,d:stand.diameter,h:stand.height};
};
})();
