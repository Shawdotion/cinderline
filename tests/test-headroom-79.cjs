/* Headroom 7.9 — the world in squares (gl-world.js S.worldTiles; district.js's minimap; gl-stub.cjs).

   Shape and direction, and exactness where the claim is exactness, on the page's renderer run headless against a WebGL
   that keeps what it is sent (gl-stub.cjs). What does not move is now built square by square and drawn where the camera
   looks. So: every square together holds exactly what the whole field held, triangle for triangle and segment for
   segment, in another order; a view of one corner draws less than the field; a structure knocked down builds its own
   square again and nothing else, and what it makes is what a whole build makes, the light's occluders and the boxes
   near a body with it; and a frame no longer looks at the whole world, the minimap's picture the same pixel for pixel.
   node tests/test-headroom-79.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const base=GAME+'/';
const R=require(base+'../tests/gl-stub.cjs').load(base,{mem:true,draw:['gl-core.js','actions.js','ragdoll.js','kit-draw.js','box-geom.js','gl-world.js','gore-fx.js','places-fx.js']});
const S=CinderSim.Simulation,GL=R.GL,SW=S.worldTiles,K=()=>GL.internal.statics;
/* (Lie of the land 7.61) The small ground's fine squares are laid only into the squares, so with the squares off there are
   none and a corner of fine ground was weighed against the whole field's coarse ground. These checks are of the squares:
   they are made without the fine ground, as the squares were built. */
if(GL.fineTerrain)GL.fineTerrain.on=false;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['coalition','federation'],
 environment:'woodland',mode:'skirmish',mapSize:240,squads:4,armour:'none',transport:'none',fireSupport:'none'};
const sim=new S(3);sim.setAutoplay(true);R.use(sim);
for(let i=0;i<30;i++)R.step();
const view=(z,x,y)=>R.run(`zoom=${z};pan={x:0,y:0};${x==null?'':`{const p=project(${x},${y});pan={x:W/2-p.x,y:H*.49-p.y};}`}`);

/* What the static world holds, kind by kind, as sorted lists of records (a triangle's three vertices, an instance), read
   from what the GPU was sent: the whole build's ranges with the switch off, every square's used part of its slot on. */
const KINDS=[['opaque',30],['tall',30],['cut',30],['decor',30],['seg',10],['disc',9],['shadow',12]];
function records(u32,from,count,w,out){for(let i=0;i<count;i++)out.push(Array.from(u32.subarray(from+i*w,from+(i+1)*w)).join(','));return out;}
const u32=buf=>{const b=R.bytes(buf);return new Uint32Array(b.buffer,b.byteOffset,b.byteLength>>2);};
function whole(){
 const k=K(),M=k.mesh,m=u32(M.vb),o={};
 o.opaque=records(m,0,M.opaque/3,30,[]);o.tall=records(m,M.tallStart*10,M.tall/3,30,[]);
 o.cut=records(m,M.cutStart*10,M.cut/3,30,[]);o.decor=records(m,M.decorStart*10,M.decor/3,30,[]);
 o.seg=records(u32(k.seg.buf),0,k.seg.count,10,[]);o.disc=records(u32(k.disc.buf),0,k.disc.count,9,[]);
 o.shadow=records(u32(k.shadow.buf),0,k.shadow.n/3,12,[]);
 for(const [kind] of KINDS)o[kind].sort();return o;
}
function squares(){
 const Q=K().squares,o={};
 for(const [kind,w] of KINDS){const st=Q.stores[kind],a=u32(st.buf),L=[],per=kind==='seg'||kind==='disc'?1:3,ww=w/per;
  for(let s=0;s<st.used.length;s++)records(a,st.start[s]*ww,st.used[s]/per,w,L);o[kind]=L.sort();}
 return o;
}
function same(a,b,what){for(const [kind] of KINDS){assert.equal(a[kind].length,b[kind].length,what+': '+kind+' count');assert.deepEqual(a[kind],b[kind],what+': '+kind);}}
const count=o=>KINDS.map(([k])=>k+' '+o[k].length).join(', ');

let ref;
test('Every square together holds what the whole field held, record for record (triangles, segments, discs, shadows), in another order',()=>{
 assert.equal(SW.on,true,'on by default');
 view(1);SW.on=false;R.frame();ref=whole();
 SW.on=true;R.frame();
 const Q=K().squares;assert(Q.ready&&Q.n>=6,'the field cut into squares ('+Q.n+')');
 same(squares(),ref,'squares against the whole build');
 assert(ref.seg.length>500&&ref.opaque.length>1000,'a field with structures and trees in it: '+count(ref));
 console.log('  '+Q.n+' squares; '+count(ref));
});

test('A view of one corner draws the squares it can see and less than the field; the field drawn whole draws what the old build drew',()=>{
 const g=R.stats,draw=()=>{g.verts=0;g.inst=0;R.frame();return{verts:g.verts,inst:g.inst};};
 view(1);SW.on=false;R.frame();const offAll=draw();SW.on=true;R.frame();const onAll=draw();
 view(9,25,25);SW.on=false;R.frame();const offNear=draw();SW.on=true;R.frame();const onNear=draw();
 const T=GL.tiles;
 assert(T.visible<K().squares.n,'squares in view '+T.visible+' of '+K().squares.n);
 assert(onNear.inst<offNear.inst*.8&&onNear.verts<offNear.verts*.5,'the corner: '+JSON.stringify({offNear,onNear}));
 const q=K().squares.n+1;   // a slot is laid out with four things' room over what it holds
 assert(onAll.inst<=offAll.inst+8*q&&onAll.verts<=offAll.verts+30*q,'the whole field: what the old build drew, and each slot\'s little room '+JSON.stringify({offAll,onAll}));
 console.log('  corner: instances '+offNear.inst+' -> '+onNear.inst+', vertices '+offNear.verts+' -> '+onNear.verts);
});

let incr,occIncr,nearIncr;
const probes=[[60,40],[120,90],[180,140],[40,150],[200,30]];
const nearOf=()=>probes.map(([x,y])=>GL.api.boxesNear(x,y,12).map(b=>[sim.objects.indexOf(b.o),b.x,b.y,b.z,b.w,b.d,b.h].join(',')).join(';'));
test('A structure knocked down builds its own square again and nothing else, and what it makes is what a whole build makes',()=>{
 view(1);R.frame();
 const Q=K().squares,T=GL.tiles,before={whole:T.whole,rebuilt:T.rebuilt};
 const o=sim.objects.find(o=>o.hp>0&&o.building!=null&&!o.editorRemoved&&o.h>2&&o.x>70&&o.x<170);
 assert(o,'a wall to knock down');
 o.hp=0;R.frame();
 assert.equal(T.whole,before.whole,'no whole build');
 assert(T.rebuilt>before.rebuilt&&T.rebuilt-before.rebuilt<=2,'its square, built again: '+(T.rebuilt-before.rebuilt));
 incr=squares();
 const k=K();occIncr=Float32Array.from(R.texels(k.occ).data);nearIncr=nearOf();
 SW.on=false;R.frame();const after=whole();SW.on=true;
 same(incr,after,'the square built again against a whole build after the blow');
 assert(after.opaque.join()!==ref.opaque.join()||after.tall.join()!==ref.tall.join(),'and the field did change');
});

test('The light\'s occluders and the boxes near a body, made again over the square\'s ground, are what a whole build makes',()=>{
 const k=K(),occ=R.texels(k.occ);
 assert(occ&&occ.data.length===occIncr.length,'the occluders\' texture');
 let diff=0;for(let i=0;i<occ.data.length;i++)if(occ.data[i]!==occIncr[i])diff++;
 assert.equal(diff,0,diff+' texels differ');
 assert.deepEqual(nearOf(),nearIncr,'boxesNear at five points');
 R.frame();   // the switch on again: the field afresh
});

test('A frame no longer looks at the whole world: the squares out of view checked a few at a time, and the minimap\'s fixed things drawn once and copied, to the same picture',()=>{
 const Q=K().squares,rest=SW.rest;let items=0,big=0;for(let s=0;s<Q.n;s++){items+=Q.items[s];big=Math.max(big,Q.items[s]);}
 SW.rest=100;view(9,25,25);R.frame();R.frame();
 let seen=0;for(let s=0;s<Q.n;s++)if(Q.vis[s])seen+=Q.items[s];
 const checked=GL.tiles.checked;SW.rest=rest;
 assert(checked<=seen+100+big+1&&checked<items,'checked '+checked+' of '+items+': '+seen+' in view, 100 a frame of the rest');
 const mini=globalThis.__stubMini._ctx,pic=()=>Array.from(mini.px,v=>mini.names[v]).join('|');
 const fills=()=>{const a=R.ctxStats.fillRect;R.frame();return R.ctxStats.fillRect-a;};
 view(1);SW.on=false;R.frame();const offFills=fills(),offPic=pic();
 SW.on=true;R.frame();const onFills=fills(),onPic=pic();
 assert(onFills<offFills-sim.objects.length*.5,'fills a frame '+offFills+' -> '+onFills);
 assert(onPic===offPic,'the minimap the same, pixel for pixel');
 console.log("  checked "+checked+" things of "+items+" in a corner view; 2D fills a frame "+offFills+" -> "+onFills);
});
console.log(n+' passed');
