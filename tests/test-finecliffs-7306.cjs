/* Fine cliffs 7.306: shapes and directions. On the atlas pass the squares that hold cliff (the cliff zone's rule on the
   1 m bake) are fine ground too, laid at a metre (the dug ground at half a metre) as blocks streamed near the eye from a
   pool the vertex budget sizes: far off none is laid; close along a cliff the nearest are, at their own step, in the
   pool; their borders meet the next block's or the coarse edge; the ground's height picture is the blocks' surface.
   Off (fineTerrain.cliff), no cliff square, and the ground close by draws fewer triangles.
   The atlas pass (-45, -427) in February, 2 km, seed 61941968, drawn by the page's renderer headless (gl-stub.cjs).
   node tests/test-finecliffs-7306.cjs   (about a minute) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path');
const base=path.resolve(process.env.TREE||GAME)+path.sep;
const R=require(path.join(__dirname,'gl-stub.cjs')).load(base,{mem:true,draw:['gl-core.js','actions.js','ragdoll.js','kit-draw.js','box-geom.js','gl-world.js','gore-fx.js','places-fx.js']});
for(const f of ['atlas-time.js','atlas-place.js'])require(base+f);
const S=CinderSim.Simulation,F=R.GL.fineTerrain;
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};
const rec=S.atlasPlace.record({x:-45,y:-427,land:'vir',name:'the pass'},globalThis.CinderAtlasTime.t(2026,2,18,13,30,2),{0:{army:'coalition'},1:{army:'federation'}},'shaped',{});
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,armour:'none',
 transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec};
const sim=new S(61941968);R.use(sim);for(let i=0;i<3;i++)R.step();
const view=(z,x,y)=>R.run('zoom='+z+';pan={x:0,y:0};'+(x==null?'':'{const p=project('+x+','+y+');pan={x:W/2-p.x,y:H*.49-p.y};}'));
const frames=n=>{for(let i=0;i<n;i++){R.stats.verts=0;R.frame();}return R.stats.verts;};
const FS=F.stats;
/* close by: a cliffed hillside under the pass's brow, the whole map's width an eighth of the screen's nine */
const CX=302,CY=1226;

ok('the squares that hold cliff are fine ground, at a metre; the dug at half a metre; the pool within the budget',()=>{
 view(1);frames(2);
 const t=F.terrain(),P=t.pool;
 console.log('     '+FS.squares+' fine squares: '+FS.cliff+' cliff, '+FS.dug+' dug; steps '+FS.cliffStep+' m and '+FS.step+' m, the height picture '+FS.texStep+' m; a pool of '+P.N+' units of '+P.U+' vertices');
 assert.ok(FS.cliff>300&&FS.dug>100,'cliff and dug squares on the pass');
 assert.equal(FS.cliffStep,1);assert.equal(FS.step,.5);assert.equal(FS.texStep,.5);
 assert.ok(P.N*P.U<=F.budget,'the pool within the budget');
 assert.equal(FS.drawn,0,'far off, none drawn fine');
});

let onClose=0;
ok('close along a cliff the nearest squares are laid at their own step, within the pool',()=>{
 view(9,CX,CY);frames(2);onClose=frames(8);
 const t=F.terrain(),P=t.pool,v=t.v;let cliff=0,dug=0,cell=0;
 for(let s=0;s<t.fine.length;s++){if(P.at[s]<0)continue;const V0=P.nv0+P.at[s]*P.U,dx=v[(V0+1)*8]-v[V0*8];
  if(t.fine[s]===2){cliff++;cell=Math.max(cell,Math.abs(dx-1));}else{dug++;cell=Math.max(cell,Math.abs(dx-.5));}}
 console.log('     '+FS.laid+' blocks laid ('+cliff+' cliff, '+dug+' dug), '+FS.used+' of '+P.N+' units; '+(onClose/1e6).toFixed(2)+'M vertices drawn');
 assert.ok(cliff>4,'cliff blocks laid close by');
 assert.ok(cell<1e-4,'each block\'s cells its class\'s step: off by '+cell);
 assert.ok(FS.used<=P.N&&FS.drawn===FS.laid,'within the pool, every laid block drawn');
});

ok('the borders meet: a block\'s edge is the next block\'s, or the coarse ground\'s; the height picture is the blocks\' surface',()=>{
 const t=F.terrain(),P=t.pool,v=t.v,cz=P.cz,nx=t.nx,NX=Math.round(Math.sqrt(t.fine.length)),z=k=>v[k*8+2],cl=s=>t.fine[s];
 const tex=R.GL.internal.ground.height,M=P.Mt;let worst=0,pairs=0,edges=0,tw=0,tn=0;
 for(let s=0;s<t.fine.length;s++){if(P.at[s]<0)continue;
  const si=s%NX,sj=(s-si)/NX,m=P.mul[cl(s)],w=(P.I1[si]-P.I0[si])*m+1,hg=(P.J1[sj]-P.J0[sj])*m+1,V0=P.nv0+P.at[s]*P.U,e=s+1;
  if(si+1<NX)for(let r=0;r<hg;r++){const a=z(V0+r*w+w-1);let ref;
   if(cl(e)===cl(s)&&P.at[e]>=0){ref=z(P.nv0+P.at[e]*P.U+r*((P.I1[si+1]-P.I0[si+1])*m+1));pairs++;}
   else if(cl(e)!==cl(s)){const J=P.J0[sj]*m+r,j=Math.floor(J/m),f=(J-j*m)/m,i=P.I1[si];ref=f>0?cz[j*nx+i]+(cz[(j+1)*nx+i]-cz[j*nx+i])*f:cz[j*nx+i];edges++;}
   if(ref!==undefined)worst=Math.max(worst,Math.abs(ref-a));}
  const k=M/m;for(let r=0;r<hg;r++)for(let q=0;q<w;q++){tw=Math.max(tw,Math.abs(tex.data[(P.J0[sj]*M+r*k)*tex.w+P.I0[si]*M+q*k]-z(V0+r*w+q)));tn++;}
 }
 console.log('     '+pairs+' rows met by a block, '+edges+' by the coarse edge: worst '+(worst*1000).toFixed(3)+' mm; the height picture against '+tn+' vertices: worst '+(tw*1000).toFixed(3)+' mm');
 assert.ok(pairs+edges>100&&worst<1e-3,'the borders meet');
 assert.ok(tn>1000&&tw<1e-3,'the height picture is the blocks\' surface');
});

ok('off, no cliff square: the ground as 7.304 laid it, and fewer vertices close by',()=>{
 F.cliff=false;F.rebuild();view(9,CX,CY);frames(2);const off=frames(8);
 console.log('     off: '+FS.squares+' fine squares, '+FS.cliff+' cliff; close by '+(off/1e6).toFixed(2)+'M vertices drawn against '+(onClose/1e6).toFixed(2)+'M');
 F.cliff=true;F.rebuild();
 assert.equal(FS.cliff,0);assert.equal(FS.cliffStep,0);
 assert.ok(off<onClose,'the cliffs drawn coarse');
});
console.log(pass+' passed');
