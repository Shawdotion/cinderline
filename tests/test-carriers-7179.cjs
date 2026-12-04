/* Carriers 7.179: a man's carrier as a thing, drawn as one, its plates where they are. Shape-and-direction checks:
   - the record (body-armour.ts S.carrierOf, factions.ts P.issueKit): an army that arms most of its men with plates puts every
     man in a plate carrier, his plates in it or not; soft armour alone in an army that does not is a soft vest; nothing is no
     carrier; taken off (arming, the water) it is gone; switched off, every man as Side on had him;
   - its stack: a carrier's face as far off him as what is in it (plates 3.5 cm, soft inserts 1.3, empty 0.5), the round parts
     the clearance reads and the solid the eye sees at the same depth;
   - his load: a man without his plates lighter by them; his own armour in the table's place;
   - the solid (carrier-mesh.ts): every state built finite, its front where the round parts' is; drawn through gl-world's vert
     near to, the round parts far off; magazines in cloth boxes; webbing in the cloth shader;
   - a round meets what is where it came in (body-armour.ts layerAt): his plate at the middle of his chest, the soft insert
     with the plate out, nothing on an empty carrier or at his shoulders or his belly; from the side a side plate or the
     cummerbund; lying, his back plate from above.
   node tests/test-carriers-7179.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const base=GAME+'/';
const R=require(base+'../tests/gl-stub.cjs').load(base,{mem:false,draw:['gl-core.js','actions.js','ragdoll.js','kit-draw.js','box-geom.js','gl-world.js','head-mesh.js','head-style-toynose.js','carrier-mesh.js']});
const S=CinderSim.Simulation,CM=globalThis.CinderCarrierMesh,GL=R.GL;
let pass=0,fail=0;
const t=(name,fn)=>{try{fn();pass++;console.log('PASS '+name);}catch(e){fail++;console.log('FAIL '+name+'\n     '+(e&&e.stack||e));}};
const cm=x=>(x*100).toFixed(1)+' cm';
const TR=()=>({mid:[0,0],side:[0,0],spread:0,front:0,back:0,seat:0,vest:null,vestKeep:null});
const std=S.bodySizeModel.standard;
const soft={limit:520,cover:.8},helmet={limit:900,cover:.55};
const REC={plates:{plate:{limit:4200,front:.68,belly:.3,side:.45},soft,helmet,carrier:'plate'},pe:{plate:{limit:3200,side:.25},soft,helmet,carrier:'plate'},
 out:{plate:null,soft,helmet,carrier:'plate'},empty:{plate:null,soft:null,helmet,carrier:'plate'},vest:{plate:null,soft,helmet,carrier:'softvest'}};
const desc=k=>S.carrierOf({armour:JSON.parse(JSON.stringify(REC[k])),physique:std},null,std);

S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['legion','militia'],
 environment:'woodland',mode:'skirmish',mapSize:240,squads:6,armour:'none',transport:'none',fireSupport:'none'};
const sim=new S(7);sim.setAutoplay(true);R.use(sim);for(let i=0;i<3;i++)R.step();

t('the record: his army\'s issue, his plates in it or not; a soft vest; none; taken off; switched off',()=>{
 const men=sim.units.filter(u=>u.alive&&!u.vehicle&&!u.zombie);
 const fifth=men.filter(u=>sim.factionKey(u.team)==='legion'),whistle=men.filter(u=>sim.factionKey(u.team)==='militia');
 assert.ok(fifth.length>10&&whistle.length>10);
 for(const u of fifth){const c=S.carrierOf(u,sim);assert.ok(c&&c.kind==='plate','every man of the Fifth in a plate carrier');assert.equal(!!c.plates,!!(u.armour&&u.armour.plate),'his plates in it as his record has them');}
 assert.ok(fifth.some(u=>!S.carrierOf(u,sim).plates),'some of the Fifth (its plates issued to 85 in a hundred) with none in');
 for(const u of whistle){const c=S.carrierOf(u,sim),A=u.armour;
  if(A&&A.plate)assert.equal(c.kind,'plate');else if(A&&A.soft)assert.equal(c.kind,'softvest','soft armour alone in the Whistle is a soft vest');else assert.equal(c,null,'no armour, no carrier');}
 const u=fifth.find(q=>q.armour&&q.armour.plate);assert.ok(S.carrierOn(u,sim));
 const keep=u.armour;
 try{sim.coldShed(u,'carrier');assert.equal(S.carrierOf(u,sim),null,'shed in the water, no carrier');assert.ok(!S.carrierOn(u,sim));}
 finally{u.armour=keep;}
 S.carrierModel.on=false;
 try{assert.equal(S.carrierOf(u,sim),null);const T=S.trunkOf(std,'issue',S.carrierWorn(u,sim),TR());assert.ok(Math.abs(T.vest.front-T.mid[1]/2-.035)<1e-9,'off: Side on\'s carrier, 3.5 cm');}
 finally{S.carrierModel.on=true;}
});

t('his carrier\'s face as far off him as what is in it; the round parts and the solid at the same depth',()=>{
 const f={};
 for(const k of ['plates','out','empty','vest']){const CD=desc(k),T=S.trunkOf(std,'issue',CD,TR());f[k]=T.vest.front-T.mid[1]/2;
  const sh=CM.shape(T,.47,CD,true);let fwd=-1;
  for(let i=0;i<sh.pos.length;i+=3){const F=sh.pos[i],L=sh.pos[i+1],U=sh.pos[i+2];assert.ok(Number.isFinite(F+L+U));if(Math.abs(L)<.01&&U>.15&&U<.45)fwd=Math.max(fwd,F);}
  assert.ok(Math.abs(fwd-T.vest.front)<.008,k+': the solid\'s front '+cm(fwd)+', the round parts\' '+cm(T.vest.front));}
 assert.ok(Math.abs(f.plates-.035)<1e-9&&Math.abs(f.out-.013)<1e-9&&Math.abs(f.empty-.005)<1e-9,'plates '+cm(f.plates)+', soft inserts '+cm(f.out)+', empty '+cm(f.empty));
 assert.ok(f.vest>f.empty&&f.vest<f.plates,'a soft vest '+cm(f.vest));
});

t('his load: his own armour in the table\'s place; his plates out, lighter by them',()=>{
 const u=sim.units.find(q=>q.alive&&!q.vehicle&&q.weapon==='RIFLE'&&sim.factionKey(q.team)==='legion'&&q.armour&&q.armour.plate&&!Number.isFinite(q.issuedLoadKg));
 assert.ok(u,'a rifleman of the Fifth with his plates');
 const keep=u.armour,L0=sim.locoLoad(u),kg0=S.armourKg(u,sim);
 try{u.armour=Object.assign({},keep,{plate:null});const L1=sim.locoLoad(u),kg1=S.armourKg(u,sim);
  assert.ok(Math.abs((L0-L1)-(kg0-kg1))<1e-9&&L0-L1>2.5,'his plates out: '+(L0-L1).toFixed(2)+' kg lighter');}
 finally{u.armour=keep;}
 /* (The load 7.209) his load is what his outfit weighs, his own armour in it (outfit.ts: the role table's estimate no longer) */
 assert.ok(Math.abs(L0-S.outfitKg(u,sim))<1e-9&&S.outfitOf(u,sim).items.some(i=>i.kind==='carrier'&&Math.abs(i.kg-(kg0-(u.armour&&u.armour.helmet?S.carrierModel.helmet.kg:0)))<1e-6),'his own armour, '+kg0.toFixed(1)+' kg, in his outfit');
});

t('the solid: drawn near through vert, the round parts far off; magazines in cloth boxes; webbing in the shader',()=>{
 const u=sim.units.find(q=>q.alive&&!q.vehicle&&sim.factionKey(q.team)==='legion'&&S.carrierOf(q,sim)&&S.carrierOf(q,sim).plates);
 const RD=CinderRagdoll,p=new Float32Array(RD.JOINTS*3);
 RD.livingPose(p,{x:u.x,y:u.y,g:sim.heightAt(u.x,u.y),facing:0,moving:false,pace:'walk',phase:0,aiming:false,weapon:u.weapon,weaponId:u.weaponId,hc:'low',gunY:0,gunP:0,posture:'stand'});
 /* the plates' round parts are each twice the carrier's radius across (kit.ts KM.carrier.r) */
 const PW=2*S.kitModel.carrier.r;
 /* the clip tap (a test bed) is handed the round parts it measures, near or far: the solid is the eye's alone */
 const draw=(zoom,tap)=>{R.run('zoom='+zoom+';');R.frame();let plates=0;const c0=CM.stats.carriers;
  if(tap)GL.setTap({seg(o,ax,ay,az,bx,by,bz,wA){if(Math.abs(wA-PW)<1e-6)plates++;},disc(){},box(){}});
  try{GL.api.figure(u,p,{facing:0,onHim:true});}finally{if(tap)GL.setTap(null);}
  return {plates,solid:CM.stats.carriers-c0};};
 const far=draw(12,true),near=draw(400,false),nearTap=draw(400,true);
 assert.equal(far.solid,0,'far off: the round parts');assert.equal(near.solid,1,'near: the solid');
 assert.ok(far.plates===4&&nearTap.plates===4&&nearTap.solid===0,'the clip tap sees the plates\' round parts, far ('+far.plates+') and near ('+nearTap.plates+')');
 const src=require('node:fs').readFileSync(base+'gl-core.js','utf8');assert.ok(/bool web=cloth&&pat>127\.5/.test(src),'the webbing in MESH_FS');
 const KD=globalThis.CinderKitDraw;let boxes=0;
 KD.drawMan(u,p,KD.jointsRD(RD.J),{seg(){},gun(){},box(){boxes++;}},{});
 assert.ok(boxes>=4,boxes+' magazine pouches drawn as boxes');
});

t('a round meets what is where it came in: plate, soft insert, nothing; side plate or cummerbund; lying, his back plate',()=>{
 const u=sim.units.find(q=>q.alive&&!q.vehicle&&q.weapon==='RIFLE');
 const keepA=u.armour,keepP=u.posture;
 const hit=(k,face,share,lat,posture)=>{
  u.armour=JSON.parse(JSON.stringify(REC[k]));u.posture=posture||'stand';
  const CD=S.carrierOf(u,sim),box=sim.bodyVolumes(u).find(b=>b.region==='chest'),c=box.yc,s=box.ys;
  let f=0,l=lat||0,z=box.h*(share-.5);
  if(face==='F')f=box.w/2;else if(face==='S')l=box.d/2;else if(face==='T')z=box.h/2;
  if(face==='S')f=lat||0;
  const p={x:box.x+c*f-s*l,y:box.y+s*f+c*l,z:box.z+box.h/2+z,vx:-c*800,vy:-s*800,vz:face==='T'?-800:0,kind:'bullet'};
  return S.carrierLayerAt(sim,u,p,'chest',CD,u.armour,1,true);};
 try{
  assert.equal(hit('plates','F',.6),'plate','the middle of his chest: his plate');
  assert.equal(hit('out','F',.6),'soft','his plate out: the soft insert');
  assert.equal(hit('empty','F',.6),null,'an empty carrier: nothing');
  assert.equal(hit('plates','F',.6,.165),'soft','beside the panel, in the cummerbund\'s band: its soft armour');
  assert.equal(hit('plates','F',.95),null,'at the top of his chest box, over the plate: nothing');
  assert.equal(hit('plates','T',.5),null,'down through his shoulders: nothing');
  assert.equal(hit('plates','S',.45),'plate','his side, where his side plate is');
  assert.equal(hit('pe','S',.45),'soft','his side with no side plate: the cummerbund');
  assert.equal(hit('vest','F',.3),'soft','a soft vest low on his front');
  assert.equal(hit('plates','T',.5,0,'prone'),'plate','lying, from above: his back plate');
  assert.equal(S.carrierLayerAt(sim,u,{x:u.x,y:u.y,z:.8,kind:'bullet'},'abdomen',desc('plates'),REC.plates,1,true),null,'his belly: nothing');
 }finally{u.armour=keepA;u.posture=keepP;}
});

console.log(pass+' of '+(pass+fail)+' passed');
if(fail)process.exitCode=1;
