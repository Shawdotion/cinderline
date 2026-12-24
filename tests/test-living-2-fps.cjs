/* Living 2 FPS — first person, polished: the checks.

   THE PISTOLS     every gun of the catalogue (pistols.js) has its own model in the hand, built from its own figures:
                   its front post on the sight line at its own sight radius, its rear sight's top on the line too;
                   a revolver has a cylinder with six chambers' rims, a Luger a toggle, a slide gun a slide.
   THE SIGHTS      nothing on a weapon with iron sights stands up into the sight line between its rear sight and its
                   front one (the PKM's carrying handle did, the shotgun's front blade stood under it); a rear sight
                   close to the eye is drawn as the eye sees it (a 'rear' lens, blurred by focus), not as a solid
                   block; the eye relief and the sight radius are each weapon's own.
   HIS WEAPON      a man in the player's hands keeps the weapon the player put in them (possess.js): drawn, his
                   pistol is not put away again by the drill; given back, the drill chooses again.

   Shapes, not golden numbers. Seconds. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
require('../game/pov-weapons.js');require('../game/actions.js');
const S=CinderSim.Simulation,V=CinderViewmodels,A=CinderActions;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* A part's extent in the weapon's frame: [x0, x1, top z, |y| nearest the line]. */
function extent(q){
 if(q.k==='box'){
  const ay=cross(q.az,q.ax),pts=[];
  for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1])pts.push([0,1,2].map(d=>q.c[d]+q.ax[d]*q.s[0]/2*i+ay[d]*q.s[1]/2*j+q.az[d]*q.s[2]/2*k));
  return{x0:Math.min(...pts.map(p=>p[0])),x1:Math.max(...pts.map(p=>p[0])),top:Math.max(...pts.map(p=>p[2])),y0:Math.min(...pts.map(p=>p[1])),y1:Math.max(...pts.map(p=>p[1]))};
 }
 if(q.k==='cyl')return{x0:Math.min(q.a[0],q.b[0])-q.r,x1:Math.max(q.a[0],q.b[0])+q.r,top:Math.max(q.a[2],q.b[2])+q.r,y0:Math.min(q.a[1],q.b[1])-q.r,y1:Math.max(q.a[1],q.b[1])+q.r};
 if(q.k==='tube'){const r=Math.max(q.r0,q.r1);return{x0:Math.min(q.a[0],q.b[0]),x1:Math.max(q.a[0],q.b[0]),top:Math.max(q.a[2],q.b[2])+r,y0:q.a[1]-r,y1:q.a[1]+r};}
 if(q.k==='disc')return{x0:q.c[0]-q.r,x1:q.c[0]+q.r,top:q.c[2]+q.r,y0:q.c[1]-q.r,y1:q.c[1]+q.r};
 if(q.k==='mesh')return{x0:q.c[0]-q.s[0]/2,x1:q.c[0]+q.s[0]/2,top:q.c[2]+q.s[2]/2,y0:q.c[1]-q.s[1]/2,y1:q.c[1]+q.s[1]/2};
 return null;
}
/* (Openings) The guns are triangles now, a whole receiver one part, so its box says nothing of what stands in the sight line.
   How high anything of the gun stands between x0 and x1 within `w` of the line: each triangle cut to that strip, and the
   highest corner of what is left, each part where it lies in his hands at rest (a machine gun's carrying handle folded over to
   the side). `roof`: nothing over that is counted (a hood goes round the line, not into it). `skip`:
   parts not counted. */
function highest(id,x0,x1,w,skip,roof=1){
 const s=V.spec(id,'PISTOL'),m=V.mesh(V.key(id,'PISTOL'),1),F=new Float32Array(m.buf),M=[];let top=-1e9;
 for(const q of V.parts(id,'PISTOL')){
  if(q.k!=='mesh'||skip&&skip(q.tag))continue;
  A.matrix(A.place(q,{},s),M,0);if(!M[0]&&!M[1]&&!M[2])continue;
  for(let t=q.from;t<q.from+q.n;t+=3){
   let P=[0,1,2].map(k=>{const v=m.idx[t+k]*5,x=F[v],y=F[v+1],z=F[v+2];return[0,4,8].map(r=>M[r]*x+M[r+1]*y+M[r+2]*z+M[r+3]);});
   for(const [a,s,c] of [[0,1,x0],[0,-1,-x1],[1,1,-w],[1,-1,-w],[2,-1,-roof]]){
    const Q=[];for(let i=0;i<P.length;i++){const u=P[i],v=P[(i+1)%P.length],du=u[a]*s-c,dv=v[a]*s-c;if(du>=0)Q.push(u);if(du*dv<0){const f=du/(du-dv);Q.push([0,1,2].map(k=>u[k]+(v[k]-u[k])*f));}}
    P=Q;if(!P.length)break;
   }
   for(const p of P)if(p[2]>top)top=p[2];
  }
 }
 return top;
}
const pistols=Object.keys(S.pistolCatalogue);

test('Every pistol of the catalogue has its own model, from its own figures',()=>{
 assert.equal(pistols.length,23);
 const sigs=new Set();
 for(const id of pistols){
  assert.equal(V.key(id,'PISTOL'),id,id+' has a model of its own');
  const s=V.spec(id,'PISTOL'),P=V.parts(id,'PISTOL'),G=S.pistolCatalogue[id];
  assert.equal(s.fam,'pistolX');assert.equal(s.cls,'pistol');
  assert(Math.abs(s.radius-G.sight/1000)<1e-9,id+': the sight radius is the catalogue\'s');
  const tris=P.reduce((a,q)=>a+(q.k==='mesh'?q.n/3:0),0),moving=new Set(P.map(q=>q.tag)).size;
  assert(tris>2000&&moving>=6,id+': a model, not a slab ('+tris+' triangles, '+moving+' parts that move)');
  sigs.add(JSON.stringify(P.map(q=>[q.k,q.col,q.tag,...(q.c||q.a||[]).map(v=>Math.round(v*1e4))])));
  const tags=new Set(P.map(q=>q.tag));
  if(s.rev){assert(tags.has('cyl')&&[0,1,2,3,4,5].every(k=>tags.has('rim'+k)),id+': a cylinder and six chambers');assert(!tags.has('slide'));}
  else if(id==='p08')assert(tags.has('tglR')&&tags.has('tglK'),'the Luger has its toggle');
  else if(id==='mk4')assert(tags.has('bolt'),'the .22 has its bolt');
  else assert(tags.has('slide')&&tags.has('mag'),id+': a slide and a magazine');
  if(G.trig.kind==='DA/SA'||G.trig.kind==='SA'&&!['p08','mk4'].includes(id))assert(tags.has('hammer'),id+': a hammer');
 }
 /* The Glock 17 and 22 are one frame in two calibres; every other gun differs. */
 assert(sigs.size>=pistols.length-1,'distinct models: '+sigs.size);
 /* The pistols from before the catalogue (issued with it off, and the escort's VIP's) are drawn as the guns they are. */
 assert.equal(V.spec('m9','PISTOL').cat,'beretta92');assert.equal(V.spec('glock17','PISTOL').cat,'g17');
 assert.equal(V.spec(null,'PISTOL').fam,'pistolX');
});

test('The pistols\' sights are on the line: the front post at its radius, the rear sight\'s top level with it',()=>{
 for(const id of pistols){
  const s=V.spec(id,'PISTOL'),P=V.parts(id,'PISTOL');
  const post=P.filter(q=>q.tag==='post'||q.post).map(extent);
  assert(post.length,id+': a front post');
  /* (Openings) The blade stands where the photographs have it (`front`), which for a few of the old pistols is not where
     the catalogue's sight radius would put it: the P38's is 20 mm further on, the Model 10's 22 mm nearer. The spread of
     his shots goes by the catalogue's. */
  const front=s.front||s.radius;
  assert(Math.abs(front-s.radius)<.023,id+': its blade '+((front-s.radius)*1000).toFixed(0)+' mm from the catalogue\'s radius');
  assert(post.some(e=>Math.abs(e.top)<6e-4&&e.x0<=front+.004&&e.x1>=front-.004),id+': the post\'s top on the line');
  const rear=highest(id,-.006,.006,.012,t=>/^(rim|hammer)/.test(t||''));
  assert(Math.abs(rear)<6e-4,id+': the rear sight\'s top '+(rear*1000).toFixed(1)+' mm from the line');
 }
});

test('Nothing stands up into the sight line between the rear sight and the front one',()=>{
 const irons=['gl40','g3','ak74','ak103','rpd','m249','m240b','pkm','mp5','shotgun','launcher','rpg7',...pistols];
 for(const id of irons){
  const s=V.spec(id),P=V.parts(id),front=s.sightR||s.fsb||s.radius;
  assert(front>.05,id+': a front sight');
  if(P.some(q=>q.k==='mesh')){const top=highest(id,.02,(s.front||front)-.02,.004,t=>t==='post',.004);assert(top<=5e-4,id+': something stands '+(top*1000).toFixed(1)+' mm into the sight line');continue;}
  for(const q of P){
   if(q.k==='lens'||q.tag==='post'||q.post)continue;
   const e=extent(q);if(!e)continue;
   const between=e.x0>.02&&e.x1<front-.02,onLine=e.y0<.004&&e.y1>-.004;
   if(between&&onLine)assert(e.top<=5e-4,id+': a part stands '+(e.top*1000).toFixed(1)+' mm into the sight line at x '+e.x0.toFixed(3));
  }
 }
});

test('A rear sight close to the eye is drawn as the eye sees it, and the eye is where the stock puts it',()=>{
 for(const id of ['gl40','m249','m240b','mp5','g3','shotgun','launcher','rpg7']){
  const s=V.spec(id),P=V.parts(id);
  const rear=P.find(q=>q.k==='lens'&&q.kind==='rear');
  assert(rear&&Math.abs(rear.c[0])<1e-9,id+': its rear sight is a soft lens at the origin');
  assert(rear.shape&&(rear.shape.hole||rear.shape.notch),id+': with its hole or notch');
  /* No solid block left at the rear sight over the line, where the eye's focus cannot make it sharp. */
  if(P.some(q=>q.k==='mesh')){const top=highest(id,-.01,.01,.003,t=>t==='leaf');assert(top<-.004,id+': something solid '+(top*1000).toFixed(1)+' mm from the line at the rear sight');continue;}
  for(const q of P){if(q.k==='lens')continue;const e=extent(q);if(!e)continue;
   if(e.x0<.01&&e.x1>-.01&&e.y0<.003&&e.y1>-.003)assert(e.top<-.004,id+': a solid part on the line at the rear sight');}
 }
 /* The M249's rear sight is on the back of its feed cover and the M240's on the back of its receiver, behind the
    cover (One gun 7.375: it had been drawn ahead of the cover, a forearm's length from the eye); the PKM's and the
    RPD's are ahead of their covers. */
 assert(-V.spec('m249').eyeX<.15&&-V.spec('m240b').eyeX<.2&&-V.spec('pkm').eyeX>.24&&-V.spec('rpd').eyeX>.24);
 assert.equal(V.spec('pkm').sightR,.663);assert.equal(V.spec('g3').sightR,.573);assert.equal(V.spec('mp5').sightR,.34);
 /* The A2's two apertures: the large one for a zero of 200 m and under. */
 const a2=V.parts('gl40').find(q=>q.kind==='rear').shape;
 assert(a2.big>a2.hole[2]&&a2.bigTo===200);
});

test('A man in the player\'s hands keeps the weapon the player put in them',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:2,scenario:'none',compactLayout:'',
  mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none'};
 const s=new S(7);s.setAutoplay&&s.setAutoplay(false);
 s.step(1/30);
 /* A private: the first rifleman of this side is its captain, whose opening orders wait while the player has him, and
    given back he sends them first, four calls and 34 s with a hand at the set, before he sees to his rifle. */
 const u=s.units.find(v=>v.team===0&&v.alive&&v.weapon==='RIFLE'&&v.sidearm&&v.rank==='PVT');
 assert(u,'a private with a rifle and a pistol');
 const near=s.units.filter(v=>v.team!==u.team&&v.alive&&Math.hypot(v.x-u.x,v.y-u.y)<25);
 assert.equal(near.length,0,'nobody close (the drill would draw the pistol itself)');
 assert(s.possess(u));assert(s.playerSwitch(u));
 /* (Hands 6.7.2: the draw is an act, the pistol his at its commit; given back, his drill waits for a lull and then
    puts the pistol away and takes the rifle up, which is two acts' worth of steps.) */
 for(let i=0;i<120&&u.hands;i++)s.step(1/30);
 assert.equal(u.activeSlot,'secondary');
 for(let i=0;i<90;i++)s.step(1/30);
 assert.equal(u.activeSlot,'secondary','his pistol stays in his hand');
 s.release(u);
 for(let i=0;i<300&&!(u.activeSlot==='primary'&&!u.hands);i++)s.step(1/30);
 assert.equal(u.activeSlot,'primary','given back, his drill puts the rifle back in his hands');
});

console.log(n+' passed');
