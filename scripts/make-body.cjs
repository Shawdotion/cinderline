/* The men's skin (The rig 7.349): build game/assets/body/man.glb, the skin a man of the battle is drawn in, from the
   battle's own measurements (his clothes one surface; his hands, his boots and his neck closed surfaces of their own
   that the cloth's ends are drawn over); and game/assets/body/man.embed.js, the same bytes for a page opened from a
   file.

   Playing never needs this step: the built files are kept in the project. Run it again when the standard man's
   measurements change (kit.ts limbsOf, trunkOf; ragdoll.ts LEG, ARM; rig.ts restPose) or the shapes in body-mesh.py do:

     node scripts/make-body.cjs                     (Blender 4.2 or later; about a minute)
     node scripts/make-body.cjs --sheets <folder>   and keep Blender's pictures of the result there (sheet-*.png)
     node scripts/make-body.cjs --from <edited.glb> take a skin edited by hand (in Blender or any glTF tool) instead

   Blender is looked for in BLENDER (the program's full path), then where it installs itself, then on the path.

   WHAT IS HANDED TO BLENDER (a spec, as JSON): the rest pose's joints (rig.ts restPose: the standard man in the pose
   his skin is modelled in), his limbs' and trunk's widths as he is drawn dressed, his body's lengths, where his cloth
   ends and his skin and boots begin, how fine to work and how many triangles each piece may have at each level of
   detail, and a few of the battle's own poses as bone matrices (ragdoll.ts livingPose through the rig), to look at the
   skin in.
   scripts/body-mesh.py makes the surface and says, for every point of it, which bones carry it and what it is.

   WHAT IS WRITTEN: a glTF 2.0 binary, as any tool reads one (Blender opens it as a rigged man, facing the usual way):
     - the skeleton, the rig's 19 bones by name, each a node at its joint, and a leaf `head` where the neck ends
     - `man.0`, `man.1`, ...: the levels of detail, finest first; for each point POSITION, NORMAL, JOINTS_0 and
       WEIGHTS_0 (four bones and their shares, in bytes that add up to 255), and _CLOTH: how far down the arm it is,
       how far down the leg, whether it is bare neck, and how dark its part is (the sole, the toe cap)
     - on the scene, `extras.cinder`: the numbers a reader needs to dress it (where the cuff, the elbow and the boot's
       top lie on those scales; the widths the skin was cut to, so a broader man is that much broader than it)
   The game reads it with rig-skin.js. A skin modelled by hand comes in the same way, if it keeps the bones' names,
   the level names and the extras. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process'),crypto=require('node:crypto');
const ROOT=path.join(__dirname,'..'),GAME=path.join(ROOT,'game'),DIR=path.join(GAME,'assets','body');
const arg=(k)=>{const i=process.argv.indexOf(k);return i<0?null:process.argv[i+1]||'';};

for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,RD=CinderRagdoll,R=CinderRig,Z=CinderRigSchema,J=R.J,NB=Z.NB;
const FIG=require('./body-figure.cjs');

/* ---- a skin edited by hand ----
     node scripts/make-body.cjs --from <edited.glb>   takes it as the game's skin
   Edited in Blender: File > Import > glTF 2.0 (man.glb), change it, then File > Export > glTF 2.0 as a .glb with
   Include > Custom Properties and Data > Mesh > Attributes ticked, so the scene's extras and each point's _CLOTH come
   back (any tool does that keeps the bones' names, the levels' names and those extras). It is read as the game reads
   it (rig-skin.js: a plain error for anything missing), its rest pose must be the rig's (a skin is drawn by each bone's
   turn from that pose), and it is written with its copy for a page opened from a file, marked on its scene as edited
   by hand, so a plain run of this script will not make over it (--force does). */
function glbParts(buf){
 if(buf.length<20||buf.readUInt32LE(0)!==0x46546C67)throw new Error('not a .glb (glTF binary)');
 const jl=buf.readUInt32LE(12),json=JSON.parse(buf.slice(20,20+jl).toString('utf8').trim());
 const at=20+jl,bin=at+8<=buf.length&&buf.readUInt32LE(at+4)===0x004E4942?buf.slice(at+8,at+8+buf.readUInt32LE(at)):Buffer.alloc(0);
 return{json,bin};
}
function glbOf(json,bin){
 let js=Buffer.from(JSON.stringify(json),'utf8');if(js.length%4)js=Buffer.concat([js,Buffer.alloc(4-js.length%4,0x20)]);
 if(bin.length%4)bin=Buffer.concat([bin,Buffer.alloc(4-bin.length%4)]);
 const head=Buffer.alloc(12);head.writeUInt32LE(0x46546C67,0);head.writeUInt32LE(2,4);head.writeUInt32LE(12+8+js.length+(bin.length?8+bin.length:0),8);
 const h1=Buffer.alloc(8);h1.writeUInt32LE(js.length,0);h1.writeUInt32LE(0x4E4F534A,4);
 const h2=Buffer.alloc(8);h2.writeUInt32LE(bin.length,0);h2.writeUInt32LE(0x004E4942,4);
 return Buffer.concat(bin.length?[head,h1,js,h2,bin]:[head,h1,js]);
}
const sceneOf=(json)=>json.scenes&&json.scenes[json.scene||0];
function writeSkin(glb){
 fs.mkdirSync(DIR,{recursive:true});
 fs.writeFileSync(path.join(DIR,'man.glb'),glb);
 /* the same bytes for a page opened from a file, which may not fetch (rig-skin.js adds this script only then) */
 fs.writeFileSync(path.join(DIR,'man.embed.js'),'/* Built by scripts/make-body.cjs from man.glb: do not edit. */\n(function(r){r.CinderBodyEmbed={man:"'+glb.toString('base64')+'"};})(typeof globalThis!=="undefined"?globalThis:this);\n');
 console.log('game/assets/body/man.glb: '+glb.length+' bytes, sha-256 '+crypto.createHash('sha256').update(glb).digest('hex').slice(0,16));
}
const BYHAND=arg('--from');
if(BYHAND){
 const buf=fs.readFileSync(BYHAND),skin=CinderRigSkin.read(buf),rj=R.restPose().rj;
 let worst=0;for(let i=0;i<51;i++)worst=Math.max(worst,Math.abs(skin.rj[i]-rj[i]));
 if(worst>1e-5)throw new Error('its bones stand up to '+(worst*1000).toFixed(1)+' mm from the rig\'s rest pose: put them back (rig.ts restPose is where each one is), and change the skin, not the skeleton');
 const {json,bin}=glbParts(buf);
 sceneOf(json).extras.cinder.hand={from:path.basename(BYHAND),at:new Date().toISOString().slice(0,10)};
 writeSkin(glbOf(json,bin));
 console.log('  '+skin.levels.map((L)=>L.name+' '+L.n+' points, '+L.tris+' triangles').join('; ')+'; marked as edited by hand');
 process.exit(0);
}
{
 const cur=path.join(DIR,'man.glb');
 const hand=fs.existsSync(cur)&&(sceneOf(glbParts(fs.readFileSync(cur)).json).extras.cinder||{}).hand;
 if(hand&&!process.argv.includes('--force')){
  console.error('game/assets/body/man.glb was edited by hand ('+hand.from+', '+hand.at+'): this would make it over from body-mesh.py. Keep a copy, then run again with --force.');
  process.exit(1);
 }
}

/* ---- the spec ---- */
const std=S.bodySizeModel.standard,rest=R.restPose();
const plain=(o)=>JSON.parse(JSON.stringify(o));
const limbs=plain(S.limbsOf(std,'issue')),trunk=plain(S.trunkOf(std,'issue',null));
/* The two scales cloth is told by. Down the arm: metres from the shoulder along the upper arm, then on from the elbow
   along the forearm and the hand, over ARM_SPAN. Down the leg: the same from the hip, over LEG_SPAN; the seat of his
   trousers is `trouser` (so the jacket, at nought, is told from it), his boot's upper 1. */
const ARM_SPAN=.8,LEG_SPAN=1,BOOT_H=.19;
const cloth={armSpan:ARM_SPAN,legSpan:LEG_SPAN,
 elbow:+(RD.ARM.upper/ARM_SPAN).toFixed(4),                               // a sleeve rolled up ends here
 cuff:+((RD.ARM.upper+std.seg.forearm-.004)/ARM_SPAN).toFixed(4),         // and one worn down, at his wrist
 trouser:.04,
 bootTop:+((RD.LEG.thigh+RD.LEG.shin-BOOT_H)/LEG_SPAN).toFixed(4),        // his boot's top, BOOT_H up his shin from his foot's point
 bootHeight:BOOT_H,bootShaft:.122,
 soleDrop:RD.FEET.sole,                                                   // the sole's bottom under his foot's point, the body's own (ragdoll.ts FEET: where his foot meets the ground)
 hem:+(rest.rj[J.pelvis*3+2]-.105).toFixed(4)};                           // his jacket's hem, above the fork of his trousers
/* the battle's poses to look at the skin in: a man at the origin facing along x, which is the skin's own frame */
const LOOKS=[['standing, on his sights',{posture:'stand',moving:false,aiming:true}],['walking',{posture:'stand',moving:true,pace:'walk',gait:{p:.2}}],
 ['running',{posture:'stand',moving:true,pace:'run',gait:{p:.45}}],['sprinting',{posture:'stand',moving:true,pace:'sprint',gait:{p:.7}}],
 ['crouched, on his sights',{posture:'crouch',moving:false,aiming:true}],['crouched, moving',{posture:'crouch',moving:true,pace:'walk',gait:{p:.3}}],
 ['prone, on his sights',{posture:'prone',moving:false,aiming:true}]];
function looks(){
 const ps=[];
 for(const [name,o] of LOOKS){
  const s=Object.assign({x:0,y:0,g:0,facing:0,pace:'walk',phase:1.1,gait:{p:.1},aiming:false,weapon:'rifle',build:null,strideScale:1,life:{t:3,seed:2}},o);
  const p=new Float64Array(51);RD.livingPose(p,s);
  if(p.every((x)=>x===x))ps.push({name,p});
 }
 R.begin(0,0,0);for(const q of ps)R.add(q.p);
 const v=R.run();
 return ps.map((q,k)=>({name:q.name,pal:Array.from(v.pal.subarray(k*NB*12,(k+1)*NB*12))}));
}
const spec={bones:Z.BONES,joints:J,rj:Array.from(rest.rj),limbs,trunk,seg:std.seg,cloth,
 figure:FIG.figure({rj:rest.rj,J,limbs,trunk}),            // the figure drawn before the skin: the skin is cut to lie inside it
 voxel:+(arg('--voxel')||.006),soften:6,
 /* each level of detail: how many triangles his clothes get and how they are thinned ('quads': even four-sided faces in
    rings round each limb; 'mirrored': edges collapsed, alike on his two sides), then a hand, a boot and his neck */
 levels:[{clothes:5400,how:'quads',hand:260,boot:380,neck:64},{clothes:1500,how:'quads',hand:72,boot:110,neck:28},{clothes:340,how:'mirrored',hand:16,boot:28,neck:12}],
 poses:looks()};

/* ---- Blender ---- */
function blender(){
 const tried=[];
 const ok=(p)=>{tried.push(p);try{return fs.statSync(p).isFile();}catch(e){return false;}};
 if(process.env.BLENDER){if(ok(process.env.BLENDER))return process.env.BLENDER;throw new Error('BLENDER names no file: '+process.env.BLENDER);}
 for(const base of [process.env.ProgramFiles,process.env['ProgramFiles(x86)']].filter(Boolean)){
  const home=path.join(base,'Blender Foundation');let dirs=[];
  try{dirs=fs.readdirSync(home).sort((a,b)=>b.localeCompare(a,undefined,{numeric:true}));}catch(e){}
  for(const d of dirs){const p=path.join(home,d,'blender.exe');if(ok(p))return p;}
 }
 for(const p of ['/Applications/Blender.app/Contents/MacOS/Blender','/usr/bin/blender','/usr/local/bin/blender','/snap/bin/blender'])if(ok(p))return p;
 const which=cp.spawnSync(process.platform==='win32'?'where':'which',['blender'],{encoding:'utf8'});
 const hit=which.status===0&&which.stdout.split(/\r?\n/).find((l)=>l.trim());
 if(hit)return hit.trim();
 throw new Error('Blender was not found (set BLENDER to its program). Looked in: '+tried.join(', '));
}
const work=fs.mkdtempSync(path.join(os.tmpdir(),'cinder-body-'));
fs.writeFileSync(path.join(work,'spec.json'),JSON.stringify(spec));
const exe=blender();
console.log('Blender: '+path.basename(path.dirname(exe))+'; working at '+(spec.voxel*1000)+' mm');
const run=cp.spawnSync(exe,['-b','--factory-startup','-P',path.join(__dirname,'body-mesh.py'),'--',path.join(work,'spec.json'),work],{encoding:'utf8',maxBuffer:1<<26});
for(const l of (run.stdout||'').split(/\r?\n/))if(/^BODY /.test(l))console.log('  '+l.slice(5));
if(run.status!==0||!fs.existsSync(path.join(work,'body.json'))){
 console.error((run.stdout||'').split(/\r?\n/).slice(-30).join('\n'));console.error(run.stderr||'');
 throw new Error('Blender did not make the skin (its last lines are above)');
}
const body=JSON.parse(fs.readFileSync(path.join(work,'body.json'),'utf8'));

/* ---- the .glb ---- */
/* Blender's axes (x his left, -y his front, z up) to glTF's (x his left, y up, z his front): a turn, no mirror, so the
   triangles keep their winding (counter-clockwise from outside). */
const toG=(a)=>{const o=new Float32Array(a.length);for(let i=0;i<a.length;i+=3){o[i]=a[i];o[i+1]=a[i+2];o[i+2]=-a[i+1];}return o;};
/* the skin's own frame (x his front, y his right, z up; rig.ts) to glTF's */
const manToG=(x,y,z)=>[-y,z,x];
const chunks=[];let at=0;const views=[],accessors=[];
function view(typed,target){
 const pad=(4-at%4)%4;if(pad){chunks.push(Buffer.alloc(pad));at+=pad;}
 const b=Buffer.from(typed.buffer,typed.byteOffset,typed.byteLength);
 views.push(Object.assign({buffer:0,byteOffset:at,byteLength:b.length},target?{target}:{}));chunks.push(b);at+=b.length;
 return views.length-1;
}
function acc(typed,type,comp,per,more){
 accessors.push(Object.assign({bufferView:view(typed,more&&more.target),componentType:comp,count:typed.length/per,type},more&&more.put||{}));
 return accessors.length-1;
}
const FLOAT=5126,UBYTE=5121,USHORT=5123,UINT=5125,ARRAY=34962,ELEMENT=34963;
const origin=(b)=>{const j=R.ORIGIN[b]*3;return manToG(rest.rj[j],rest.rj[j+1],rest.rj[j+2]);};
const nodes=[];
for(let b=0;b<NB;b++){
 const o=origin(b),p=R.PARENT[b],q=p<0?[0,0,0]:origin(p);
 nodes.push({name:Z.BONES[b],translation:[o[0]-q[0],o[1]-q[1],o[2]-q[2]].map((x)=>+x.toFixed(6))});
}
for(let b=0;b<NB;b++)if(R.PARENT[b]>=0){const P=nodes[R.PARENT[b]];(P.children=P.children||[]).push(b);}
{const h=manToG(rest.rj[J.head*3],rest.rj[J.head*3+1],rest.rj[J.head*3+2]),c=origin(Z.bi.neck);
 nodes.push({name:'head',translation:[h[0]-c[0],h[1]-c[1],h[2]-c[2]].map((x)=>+x.toFixed(6))});
 const N=nodes[Z.bi.neck];(N.children=N.children||[]).push(NB);}
const ibm=new Float32Array(NB*16);
for(let b=0;b<NB;b++){const o=origin(b),m=b*16;ibm[m]=ibm[m+5]=ibm[m+10]=ibm[m+15]=1;ibm[m+12]=-o[0];ibm[m+13]=-o[1];ibm[m+14]=-o[2];}
const skins=[{name:'man',joints:Array.from({length:NB},(_,b)=>b),skeleton:0,inverseBindMatrices:acc(ibm,'MAT4',FLOAT,16)}];
const meshes=[],report=[];
body.levels.forEach((L,k)=>{
 const pos=toG(L.positions),nor=toG(L.normals),n=pos.length/3;
 for(let i=0;i<nor.length;i+=3){const l=Math.hypot(nor[i],nor[i+1],nor[i+2])||1;nor[i]/=l;nor[i+1]/=l;nor[i+2]/=l;}
 const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
 for(let i=0;i<pos.length;i++){const a=i%3;if(pos[i]<lo[a])lo[a]=pos[i];if(pos[i]>hi[a])hi[a]=pos[i];}
 const wide=n>65535,idx=wide?Uint32Array.from(L.indices):Uint16Array.from(L.indices);
 /* what it holds, in litres, by its triangles (positive: they face outward), and that every point's shares are whole */
 let vol=0;for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3;
  vol+=(pos[a]*(pos[b+1]*pos[c+2]-pos[b+2]*pos[c+1])-pos[a+1]*(pos[b]*pos[c+2]-pos[b+2]*pos[c])+pos[a+2]*(pos[b]*pos[c+1]-pos[b+1]*pos[c]))/6;}
 let worst=0;for(let i=0;i<n;i++){const s=L.weights[i*4]+L.weights[i*4+1]+L.weights[i*4+2]+L.weights[i*4+3];worst=Math.max(worst,Math.abs(s-255));}
 if(worst)throw new Error('level '+k+': a point whose bones do not add up to the whole of it');
 if(!(vol>0))throw new Error('level '+k+': the surface faces inward');
 report.push({level:k,points:n,triangles:idx.length/3,litres:+(vol*1000).toFixed(1),tall:+(hi[1]-lo[1]).toFixed(3)});
 meshes.push({name:'man.'+k,primitives:[{mode:4,material:0,indices:acc(idx,'SCALAR',wide?UINT:USHORT,1,{target:ELEMENT}),attributes:{
  POSITION:acc(pos,'VEC3',FLOAT,3,{target:ARRAY,put:{min:lo.map((x)=>Math.fround(x)),max:hi.map((x)=>Math.fround(x))}}),
  NORMAL:acc(nor,'VEC3',FLOAT,3,{target:ARRAY}),
  JOINTS_0:acc(Uint8Array.from(L.joints),'VEC4',UBYTE,4,{target:ARRAY}),
  WEIGHTS_0:acc(Uint8Array.from(L.weights),'VEC4',UBYTE,4,{target:ARRAY,put:{normalized:true}}),
  _CLOTH:acc(Uint8Array.from(L.cloth),'VEC4',UBYTE,4,{target:ARRAY,put:{normalized:true}})}}]});
 nodes.push({name:'man.'+k,mesh:k,skin:0});
});
const bin=Buffer.concat(chunks.concat(at%4?[Buffer.alloc(4-at%4)]:[]));
const gltf={asset:{version:'2.0',generator:'Cinderline scripts/make-body.cjs'},scene:0,
 scenes:[{name:'man',nodes:[0].concat(body.levels.map((_,k)=>NB+1+k)),
  extras:{cinder:{kind:'body',rev:1,cloth,made:{limbs,trunk,hand:FIG.HAND_W,arm:RD.ARM,leg:RD.LEG}}}}],
 nodes,meshes,skins,materials:[{name:'cloth',pbrMetallicRoughness:{baseColorFactor:[.36,.38,.27,1],metallicFactor:0,roughnessFactor:.9}}],
 accessors,bufferViews:views,buffers:[{byteLength:bin.length}]};
for(const r of report)console.log('  level '+r.level+': '+r.points+' points, '+r.triangles+' triangles, '+r.litres+' litres, '+r.tall+' m sole to collar');
console.log('  the standard man: '+std.mass+' kg, about '+(std.mass/1.03).toFixed(0)+' litres of him without his head or his clothes\' air');
writeSkin(glbOf(gltf,bin));
const keep=arg('--sheets');
if(keep){fs.mkdirSync(keep,{recursive:true});for(const f of fs.readdirSync(work))if(/^sheet-.*\.png$/.test(f)){fs.copyFileSync(path.join(work,f),path.join(keep,f));console.log('  '+path.join(keep,f));}}
fs.rmSync(work,{recursive:true,force:true});
