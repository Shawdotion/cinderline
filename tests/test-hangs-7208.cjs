/* Where it hangs 7.208, the places (src/outfit.ts; kit-draw.ts, gl-world.ts, carrier-mesh.ts draw them): every thing on a man on
   what it hangs on. Shapes and directions, headless: the places and the drawing's arithmetic, not the GPU.
   node tests/test-outfit-7204.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
const order=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
require(base+'ragdoll.js');require(base+'kit-draw.js');
const S=CinderSim.Simulation,RD=CinderRagdoll,KD=CinderKitDraw,MJ=KD.jointsRD(RD.J),OM=S.outfitModel;
let n=0;const test=(name,f)=>{f();console.log('PASS '+name);n++;};
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:4,scenario:'none',
 compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none',factions:['coalition','baseline']};
const sim=new S(11);sim.setAutoplay&&sim.setAutoplay(false);sim.step(1/30);
const men=sim.units.filter(u=>u.team===0&&u.alive&&!u.vehicle),radioMan=men.find(u=>u.radio===true&&u.weapon==='RIFLE')||men.find(u=>u.radio===true);
/* his geometry as the drawing makes it (gl-world.ts fitOf), with his pack or without it (the hall's issue) */
function geom(u,nopack){
 u.teamKit=nopack?{pack:false}:undefined;
 const b=sim.bodyOf(u),T=S.trunkOf(b,'issue',S.carrierWorn(u,sim,b),{mid:[0,0],side:[0,0],spread:0,front:0,back:0,seat:0,vest:null,vestKeep:null});
 const L=S.limbsOf(b,'issue',{thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0}),pk=S.packOn(u);
 return S.outfitGeom(T,.47,pk?{w:pk.w,out:pk.out}:null,S.beltOf(u,sim),L.hips);
}
function drawn(u,G,posture){
 const p=new Float32Array(RD.JOINTS*3);RD.livingPose(p,{x:10,y:20,g:1,facing:.7,posture:posture||'stand',weapon:u.weapon,weaponId:u.weaponId});
 const rec=[],segs=[];KD.drawMan(u,p,MJ,{seg:(a,b,w,c)=>segs.push({a:[...a],b:[...b],w,c}),box(){},gun(){},item(k,v,O,F,L,U){rec.push({k,O:[...O],F:[...F],U:[...U]});return true;}},{px:600,fit:G});
 return{rec,segs,p,R:KD.frameOf(p,MJ,{})};
}
const back=(G,l)=>{const CD=G.CD,pl=CD.plates,R=pl?pl.R:0,c=R>0?R-Math.sqrt(R*R-l*l):0;return G.T.mid[1]/2-c+CD.back;};

test('Loaded right after kit.js, a battle file in the living switches; the soldier\'s fields unchanged (its geometry is kept on the drawing\'s dress)',()=>{
 assert.equal(order[order.indexOf('kit.js')+1],'outfit.js');
 assert(order.indexOf('outfit.js')<order.indexOf('portraits.js'));
 assert(S.livingSwitches.includes('outfitModel')&&OM.on===true);
 for(const f of ['outfitGeom','outfitAt','beltOf','outfitRing'])assert.equal(typeof S[f],'function',f);
});

test('A man in a plate carrier wears a battle belt; a prisoner and a townsman none',()=>{
 assert.equal(S.beltOf(radioMan,sim),'battle');
 assert.equal(S.beltOf({...radioMan,pw:true},sim),null);
 assert.equal(S.beltOf({...radioMan,civilian:true},sim),null);
});

test('Without his pack his radio rides on his back panel, its back on the plate, facing out behind him, its whip up from its top',()=>{
 const G=geom(radioMan,true),p=S.outfitAt(G,'radio','radio',0),d=OM.size.radio[0];
 assert(!p.hide&&p.f<0,'on his back');
 assert(Math.abs(Math.cos(p.yaw)+1)<.03,'facing back');
 const inner=-p.f-Math.abs(Math.cos(p.yaw))*d;
 assert(Math.abs(inner-back(G,p.l))<.01,'its back on the back plate: '+inner.toFixed(3)+' vs '+back(G,p.l).toFixed(3));
 assert(p.whip&&p.whip[2]>p.u+.1,'the whip from its top');
 /* the old site: 7 cm off his back (the fit measure) */
});

test('With his pack on, the radio is in it (not drawn) and its whip comes up out of the lid; his charges are in it too',()=>{
 const G=geom(radioMan,false),p=S.outfitAt(G,'radio','radio',0),c=S.outfitAt(G,'pack','charge',0);
 assert(p.hide&&c.hide);
 assert(p.whip[2]>=G.pk.Utop-.01&&p.whip[1]>0,'out of the lid, his left corner');
 const r=drawn(radioMan,G);
 assert(!r.rec.some(x=>x.k==='radio'||x.k==='charge'),'neither drawn');
 assert(r.segs.filter(s=>s.c==='black'&&s.w<=.007).length>=2,'the whip drawn');
});

test('The aid pouch and the canteen hang on his belt: their backs on the belt\'s line, facing out from him where they hang',()=>{
 const G=geom(radioMan,true);
 for(const [site,kind] of [['ifak','ifak'],['canteen','canteen']]){
  const p=S.outfitAt(G,site,kind,0),z=OM.size[kind],nf=Math.cos(p.yaw),nl=Math.sin(p.yaw);
  /* the back face's middle, out along its own facing: on the belt's line (the hull plus the belt), or where his seat pushes
     its foot out (then tilted) */
  const out=(p.f*nf+p.l*nl)-z[0],line=S.outfitRing(G,p.yaw,G.bU,{h:0,f:0,l:0}).h+G.belt.t;
  assert(out>=line-.006&&out<=line+.03,site+': '+out.toFixed(3)+' vs the belt '+line.toFixed(3));
  assert(p.u+z[2]+z[1]>G.bTop&&p.u+z[2]+z[1]<G.bTop+.02,site+' hangs from the belt');
  assert(Math.abs(Math.cos(p.yaw))>.5&&Math.cos(p.yaw)<0,site+' behind his hip');
 }
});

test('A grenade\'s pouch on the cummerbund faces out to his side, not forward as the magazines do',()=>{
 const G=geom(radioMan,true),gL=S.outfitAt(G,'grenadeL','grenade',0),gR=S.outfitAt(G,'grenadeR','grenade',0),m=S.outfitAt(G,'magPouch2','mag',0);
 assert(gL.yaw>.8&&gR.yaw<-.8&&Math.abs(m.yaw)<.01);
 assert(gL.l>.1&&gR.l<-.1);
});

test('His handset hangs from its clip on his left strap: when he leans forward it hangs nearer plumb than his trunk is',()=>{
 const G=geom(radioMan,true),pl=S.outfitAt(G,'handset','handset',0);
 assert(pl.top&&pl.hang>0&&pl.l>0);
 const r=drawn(radioMan,G,'crouch'),F=KD.placeFrame({...r.R,G},pl,{O:[0,0,0],F:[0,0,0],L:[0,0,0],U:[0,0,0]});
 assert(F.U[2]>r.R.U[2]+.005,'hangs toward plumb: '+F.U[2].toFixed(3)+' vs his trunk '+r.R.U[2].toFixed(3));
});

test('Drawn, every thing on him lies within 30 cm of his trunk\'s line: none left in the air where a pack would be',()=>{
 const G=geom(radioMan,true),r=drawn(radioMan,G),R=r.R,i=MJ.pelvis*3;
 assert(r.rec.length>=10,'drawn: '+r.rec.length);
 for(const x of r.rec){const d=[x.O[0]-r.p[i],x.O[1]-r.p[i+1],x.O[2]-r.p[i+2]],f=d[0]*R.F[0]+d[1]*R.F[1]+d[2]*R.F[2],l=d[0]*R.L[0]+d[1]*R.L[1]+d[2]*R.L[2];
  assert(Math.hypot(f,l)<.3,x.k+' within his reach of his trunk: '+Math.hypot(f,l).toFixed(3));}
});

test('Switched off, things are where kit-draw put them before (the standard man\'s sites)',()=>{
 const G=geom(radioMan,true),on=drawn(radioMan,G).rec.find(x=>x.k==='radio');
 OM.on=false;try{const off=drawn(radioMan,G).rec.find(x=>x.k==='radio');
  assert(on&&off&&Math.hypot(on.O[0]-off.O[0],on.O[1]-off.O[1],on.O[2]-off.O[2])>.03,'the radio moved off his back by the switch');}finally{OM.on=true;}
});
console.log(n+' passed');
