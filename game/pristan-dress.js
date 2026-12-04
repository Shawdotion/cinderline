/* GENERATED from src/pristan-dress.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — the town's drawing-only dressing, laid over the map after it is built (dress-fx.js draws it; the battle
   never reads sim.dressing, nor the drawing fields set here: a lorry's o.shape and o.face).

   What a river town of the Line has between its walls that the map's builder (pristan.js) did not lay, and that a man
   would miss at once if it were not there (EST, from such towns as they are photographed):
     the rotunda on the boulevard     its ring beam, cornice and dome of sheet gone green over the eight columns the battle
                                      stands there, a lantern and a spire on it: all of it over a man's head;
     the garrison's lorries           drawn as what they are, box-bodied army lorries facing the gate, not containers;
     the houses                       each its number on a plate by the door, as every house in Russia has one;
     the private houses' streets      a cast-iron water pump on the verge every hundred metres or so (the town's water
                                      is fetched in buckets where the main does not reach the houses);
     the panel blocks' yards          a plate at each entrance, the ground floor's beds, a lamp at each end, a playground
                                      by the sandpit, a carpet frame;
     the market square                its lamps on their posts and the crossing to the bus stop;
     the quay                         the yellow line along its edge.
   Below 2.4 m everything here lies on the ground, hangs on a wall a few centimetres proud, or is thin (a post, a pipe, a
   frame of iron); what a man would walk into in life (a bench, a bin, a kiosk, a parked car, a woodpile, a shed, a hedge)
   is a collider's work and is not here: the list of those is in the look's report for the lead, who adds them as the
   battle's own objects when the missions have been measured.

   Variety by a hash of the place, never the battle's stream. Nothing here runs unless the map is Pristan: it wraps
   P.buildPristan, calls it through untouched and returns what it returned, and then only writes drawing fields and
   sim.dressing. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
if(typeof P.buildPristan!=='function')return;
const Q=Math.PI/2;
function hash2(a     ,b     ){let h=Math.imul((a|0)^0x27d4eb2d,0x165667b1)^Math.imul((b|0)+0x3c6ef372,0x85ebca77);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return(h>>>0)/4294967296;}
const r2=(x     )=>Math.round(x*100)/100;

const build=P.buildPristan;
P.buildPristan=function(){
 const out=build.apply(this,arguments);
 /* drawing only: a fault here must never be the battle's, so it is said once and the town goes undressed */
 try{if(Array.isArray(this.dressing))dress(this);}catch(e     ){if(typeof console!=='undefined')console.warn('Cinderline: Pristan\'s dressing skipped: '+(e&&e.message));}
 return out;
};

function dress(sim     ){
 const A=S.pristanPlace,D=(r     )=>sim.dressing.push(r),seed=(sim.pristanPlace&&sim.pristanPlace.seed|0)||1;
 const hs=(i     ,j     )=>hash2((seed^0x6d2e)+i*7919,j);
 /* the rotunda's dome over its columns (dress-fx.js 'rotunda': over 2.4 m, all of it) */
 const Ro=A.boulevard.rotunda;
 D({k:'rotunda',x:Ro.x,y:Ro.y,r:4.2,z:4.2});
 /* the garrison's lorries, drawn as lorries facing the gate in the park's south wall (box-geom.js 'lorry') */
 for(const o of sim.objects)if(o&&o.lorry){o.shape='lorry';o.face='s';}
 /* the wall pieces of each building, once, to find a face to hang a plate on */
 const by=new Map();
 for(const o of sim.objects){if(!o||o.building==null||o.furniture||o.slab||o.roofSlab||!(o.h>2))continue;let L=by.get(o.building);if(!L)by.set(o.building,L=[]);L.push(o);}
 /* the outer face of side s of building b, and the pieces along it */
 const faceOf=(b     ,s     )=>{const L=by.get(b.id)||[],ns=s==='n'||s==='s',edge=s==='n'?b.y-b.d/2:s==='s'?b.y+b.d/2:s==='w'?b.x-b.w/2:b.x+b.w/2;
  const on=L.filter((o     )=>ns?o.w>o.d&&Math.abs(o.y-edge)<1:o.d>o.w&&Math.abs(o.x-edge)<1);if(!on.length)return null;
  const f=s==='n'?Math.min(...on.map((o     )=>o.y-o.d/2)):s==='s'?Math.max(...on.map((o     )=>o.y+o.d/2)):s==='w'?Math.min(...on.map((o     )=>o.x-o.w/2)):Math.max(...on.map((o     )=>o.x+o.w/2));
  return[f,on];};
 const ANG     ={n:-Q,s:Q,w:Math.PI,e:0};
 /* a plate hung on face s of b at u along it (from its west or north end), z over the ground, only where a piece of
    wall stands to hang it on */
 const plate=(b     ,s     ,u     ,z     ,rec     )=>{const F=faceOf(b,s);if(!F)return;const [f,on]=F,ns=s==='n'||s==='s',x=ns?b.x-b.w/2+u:f,y=ns?f:b.y-b.d/2+u;
  if(!on.some((o     )=>ns?Math.abs(o.x-x)<o.w/2-.25:Math.abs(o.y-y)<o.d/2-.25))return;
  D(Object.assign({k:'sign',x:r2(x),y:r2(y),z,a:ANG[s]},rec));};
 /* each house's number on its front by the corner (white on blue) */
 for(const b of sim.buildings){
  if(b.kind!=='house'&&b.kind!=='izba'&&b.kind!=='merchant')continue;
  const s=b.front||'s',len=s==='n'||s==='s'?b.w:b.d;
  plate(b,s,len-1.1,2.25,{w:.42,h:.26,c:'#2d4f86',fg:'#eef0ea',text:String(1+Math.floor(hs(b.id,1)*48))});
 }
 /* the panel blocks: a plate at each entrance, the beds either side of its door, a lamp at each end on the yard's side, a
    carpet frame in each yard; by the sandpit the playground's mushroom, swings and climbing arch */
 for(const b of sim.buildings){
  if(b.kind!=='flats')continue;
  const x0=b.x-b.w/2,x1=b.x+b.w/2,y1=b.y+b.d/2;
  for(const d of b.doors||[]){if(!d.exterior||d.axis!=='h'||Math.abs(d.y-y1)>1)continue;
   plate(b,'s',d.x-x0+1.15,2,{w:.42,h:.28,c:'#2d4f86'});
   for(const sg of [-1,1])if(hs(Math.round(d.x),sg>0?3:4)<.7)D({k:'flowers',x:r2(d.x+sg*3.4),y:r2(y1+2.6),a:0,w:2.6,d:1.4});}
  for(const x of [x0+2,x1-2])D({k:'lamp',v:0,x:r2(x),y:r2(y1+19.5),a:-Q,h:7});
  D({k:'frame',x:r2(x0+54),y:r2(y1+31),a:0,c:'#4d5e52',segs:[[0,-1.5,-.1,0,-1.5,2.15,.09],[0,1.5,-.1,0,1.5,2.15,.09],[0,-1.5,2.1,0,1.5,2.1,.07],[0,-1.5,1.45,0,1.5,1.45,.05]]});
 }
 {const x=1385,y=830;
  D({k:'planter',x:x-4,y,a:0,w:3.2,d:3.2,h:.12,soil:'#c3b089',edge:'#7d6243'});
  D({k:'frame',x:x-4,y,a:0,c:'#6e5a44',segs:[[0,0,-.1,0,0,2.5,.12]],cone:{h0:2.45,h1:3.05,r:1.3,c:'#3f6f9a',c2:'#e4e0d2'}});
  D({k:'frame',x:x+4,y:y-3,a:0,c:'#b0452f',c2:'#3b3a37',segs:swings()});
  D({k:'frame',x:x+4,y:y+4,a:0,c:'#c9a032',segs:arch()});}
 /* the market square: its lamps round it, and the crossing from the bus stop to the square */
 const Sq=A.square;
 for(const [x,y,a] of [[Sq.x0+4,Sq.y0+40,0],[Sq.x0+4,Sq.y0+95,0],[Sq.x1-4,Sq.y0+40,Math.PI],[Sq.x1-4,Sq.y0+95,Math.PI],[Sq.x0+40,Sq.y1-4,-Q],[Sq.x0+95,Sq.y1-4,-Q]])
  D({k:'lamp',v:0,x:r2(x),y:r2(y),a,h:8});
 D({k:'zebra',x:900,y:706,a:0,w:5,d:7});
 /* the private houses' streets: a water pump on the verge every hundred metres or so of a street with houses on it,
    clear of whatever the battle stands there */
 const homes=sim.buildings.filter((b     )=>b.kind==='house'||b.kind==='izba');
 for(const rd of sim.roads||[]){
  if(!rd.points||rd.points.length<2||rd.surface==='quay'||rd.kind==='bulb')continue;
  const [a,c]=rd.points,L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<60)continue;
  const ux=(c[0]-a[0])/L,uy=(c[1]-a[1])/L,nx=-uy,ny=ux;
  for(let s=40+hs(Math.round(a[0]),Math.round(a[1]))*50;s<L-20;s+=110){
   const side=hs(Math.round(s),Math.round(a[0]))<.5?-1:1,off=(rd.width||6)/2+(rd.pave||0)+.9;
   const x=a[0]+ux*s+nx*side*off,y=a[1]+uy*s+ny*side*off;
   if(!homes.some((b     )=>Math.abs(b.x-x)<b.w/2+14&&Math.abs(b.y-y)<b.d/2+14))continue;
   if(sim.objects.some((o     )=>o&&o.hp>0&&Math.abs(o.x-x)<o.w/2+.6&&Math.abs(o.y-y)<o.d/2+.6&&(o.z||0)<2))continue;
   D({k:'frame',x:r2(x),y:r2(y),a:Math.atan2(-ny*side,-nx*side),c:'#3c4a44',segs:pump()});
  }
 }
 /* the quay's edge, painted yellow where the stone meets the water, a strip to each square it crosses */
 const Qy=A.quay;
 for(let y=Qy.y0;y<Qy.y1;){const e=Math.min(Qy.y1,(Math.floor(y/64)+1)*64);D({k:'marking',x:Qy.x+.55,y,x2:Qy.x+.55,y2:e,wd:.22,c:'#c9a332'});y=e;}
}
/* a street's water pump (a cast-iron post a man's waist high, its spout to the bucket toward +u, the lever down its
   back), in its own frame; 16 cm and less */
function pump(){return[[0,0,-.1,0,0,1.12,.16],[0,0,1.05,.2,0,.98,.07],[.2,0,.98,.24,0,.9,.06],[-.08,0,1.1,-.12,0,.4,.04],[0,0,1.2,0,0,1.27,.1]];}
/* a playground's swings and climbing arch (as airfield.js draws the town's) */
function swings(){
 const s=[];for(const u of [-1.7,1.7])for(const v of [-.95,.95])s.push([u,v,-.1,u,0,2.35,.08]);
 s.push([-1.75,0,2.33,1.75,0,2.33,.09]);
 for(const u of [-.8,.8]){for(const d of [-.22,.22])s.push([u+d,0,2.3,u+d,0,.48,.015,1]);s.push([u-.25,0,.46,u+.25,0,.46,.16,1]);}
 return s;
}
function arch(){
 const s=[];for(const u of [-1.6,1.6]){for(const v of [-.42,.42])s.push([u,v,-.1,u,v,2.15,.05]);for(let z=.3;z<2.1;z+=.35)s.push([u,-.42,z,u,.42,z,.03]);}
 for(const v of [-.42,.42])s.push([-1.6,v,2.15,1.6,v,2.15,.05]);for(let u=-1.2;u<=1.21;u+=.4)s.push([u,-.42,2.15,u,.42,2.15,.03]);
 return s;
}
})();
