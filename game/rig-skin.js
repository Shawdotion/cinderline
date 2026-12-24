/* GENERATED from src/rig-skin.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The rig 7.349 — the men's skin as the game holds it: read from a .glb (gltf.js), turned into the rig's own frame and
   bones, and handed to the rig as its rest pose. Headless; gl-rig.js puts it on the graphics card.

   THE FILE (assets/body/man.glb, built by scripts/make-body.cjs; a skin modelled by hand comes in the same way):
     - a skeleton whose joints are named as the rig's bones (rig-schema.js BONES), and a node `head` where the neck ends
     - meshes on nodes `man.0`, `man.1`, ... (finest first), each skinned to that skeleton, with POSITION, NORMAL,
       JOINTS_0, WEIGHTS_0, and _CLOTH: for each point, how far down the arm it is, how far down the leg, whether it
       is bare neck, and how dark its part is (0..1 each; the scales are `cloth`'s, below)
     - `extras.cinder` on the scene: {kind:'body', cloth, made}: where the cuff, the elbow and the boot's top lie on
       those scales, and the widths the skin was cut to (a broader man is drawn that much broader than it)
   The model stands as glTF has it (y up, facing +z, his left at +x), in its rest pose, boots flat and pointing ahead.

   THE FRAME. The rig's is the battle's: x his front, y his right, z up. glTF's is (x his left, y up, z his front), so
   a point comes over as (z, -x, y). As numbers that is a mirror (the battle's ground is x east, y SOUTH; glTF's axes
   are the other hand), so each triangle's winding is turned round with it, and still faces outward.

   CinderRigSkin.read(bytes) -> skin    {levels:[{name, n, tris, pos, nor, bones, weights, cloth, hinge, index}], rj, rf,
                                        limbs, cloth, made}
                                        pos, nor: Float32Array, 3 a point; bones, weights, cloth: Uint8Array, 4 a point
                                        (weights add up to 255); hinge: the limb whose knee or elbow a point is shared
                                        across, or -1; index: 3 a triangle; limbs: limbLines(rj)
   CinderRigSkin.carry(skin, level, pal, k[, out, round]) -> out   a level's points carried by row k of the rig's
                                        matrices, as the graphics card carries them (round false: the plain sum)
   CinderRigSkin.limbLines(rj)          the limbs as modelled: each one's middle joint, its bones' ways, its hinge's axis
   CinderRigSkin.over(T, tl, F, L)      the top of his jacket at (F forward, L to his left) of his trunk's line, m up it from his
                                        pelvis, for a trunk T (kit.ts S.trunkOf) tl long; -1 off him, or with no skin in use
   CinderRigSkin.use(skin)              make it the skin in use: the rig's rest pose becomes its own
   CinderRigSkin.load(url) -> Promise   the page's way: fetch it (opened from a file, its embedded copy), read it, use it
   CinderRigSkin.skin, .rev             the one in use (null until one is) and a count that goes up when it changes */
(function(root     ){
'use strict';
const URL_='assets/body/man.glb';
function read(bytes     ){
 const G=root.CinderGltf.parse(bytes),js=G.json,Z=root.CinderRigSchema,R=root.CinderRig,J=R.J;
 const scene=js.scenes&&js.scenes[js.scene||0],X=scene&&scene.extras&&scene.extras.cinder;
 if(!X||X.kind!=='body'||!X.cloth||!X.made)throw new Error('rig-skin: the file does not say it is a body (extras.cinder on its scene)');
 const skin=js.skins&&js.skins[0];
 if(!skin)throw new Error('rig-skin: the file has no skeleton');
 /* its joints, as the rig's bones: by name */
 const toBone=new Int32Array(skin.joints.length).fill(-1);
 skin.joints.forEach((n        ,k        )=>{const b=Z.bi[js.nodes[n].name];if(b!=null)toBone[k]=b;});
 for(const name of Z.BONES)if(G.node(name)<0)throw new Error('rig-skin: the skeleton has no bone named '+name);
 if(G.node('head')<0)throw new Error('rig-skin: the skeleton has no `head` where the neck ends');
 /* the rest pose: where each bone's node stands (a bone's joint is the pose's joint at its origin, rig.js ORIGIN) */
 const rj=new Float64Array(51);
 const put=(j        ,name        )=>{const m=G.world(G.node(name));rj[j*3]=m[14];rj[j*3+1]=-m[12];rj[j*3+2]=m[13];};
 for(let b=0;b<Z.NB;b++)put(R.ORIGIN[b],Z.BONES[b]);
 put(J.head,'head');
 for(let c=0;c<3;c++)rj[J.butt*3+c]=rj[J.muzzle*3+c]=rj[J.chest*3+c];   // no rifle in a rest pose: both at his chest, as restPose has them
 const levels       =[];
 const named=js.nodes.map((nd     ,i        )=>({nd,i})).filter((o     )=>o.nd.mesh!=null&&/^man\.\d+$/.test(o.nd.name||''))
  .sort((a     ,b     )=>+a.nd.name.slice(4)-+b.nd.name.slice(4));
 if(!named.length)throw new Error('rig-skin: the file has no mesh named man.0');
 for(const o of named){
  const prim=js.meshes[o.nd.mesh].primitives[0],A=prim.attributes;
  for(const k of ['POSITION','NORMAL','JOINTS_0','WEIGHTS_0','_CLOTH'])if(A[k]==null)throw new Error('rig-skin: '+o.nd.name+' has no '+k);
  if(prim.indices==null||(prim.mode!=null&&prim.mode!==4))throw new Error('rig-skin: '+o.nd.name+' is not indexed triangles');
  const gp=G.accessor(A.POSITION,true),gn=G.accessor(A.NORMAL,true),n=gp.length/3;
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3);
  for(let i=0;i<n*3;i+=3){pos[i]=gp[i+2];pos[i+1]=-gp[i];pos[i+2]=gp[i+1];nor[i]=gn[i+2];nor[i+1]=-gn[i];nor[i+2]=gn[i+1];}
  const gj=G.accessor(A.JOINTS_0),gw=G.accessor(A.WEIGHTS_0,true),gc=G.accessor(A._CLOTH,true);
  const bones=new Uint8Array(n*4),weights=new Uint8Array(n*4),cloth=new Uint8Array(n*4);
  for(let i=0;i<n;i++){
   const q=i*4;let sum=0,tot=0,big=0;
   for(let c=0;c<4;c++)sum+=gw[q+c];
   /* his bones' shares in bytes that add up to the whole of him (255): what rounding leaves over goes to the largest */
   for(let c=0;c<4;c++){
    const w=sum>0?Math.floor(gw[q+c]/sum*255+.5):c?0:255,b=toBone[gj[q+c]];
    if(w&&!(b>=0))throw new Error('rig-skin: '+o.nd.name+' has a point carried by a joint that is no bone of the rig');
    weights[q+c]=w;bones[q+c]=w?b:0;tot+=w;if(w>weights[q+big])big=c;
    cloth[q+c]=Math.floor(Math.max(0,Math.min(1,gc[q+c]))*255+.5);
   }
   weights[q+big]+=255-tot;
  }
  const gi=G.accessor(prim.indices),index     =n>65535?new Uint32Array(gi.length):new Uint16Array(gi.length);
  for(let t=0;t<gi.length;t+=3){index[t]=gi[t];index[t+1]=gi[t+2];index[t+2]=gi[t+1];}
  levels.push({name:o.nd.name,n,tris:gi.length/3,pos,nor,bones,weights,cloth,hinge:hingesOf(bones,weights,n),index});
 }
 return{levels,rj,rf:Float64Array.from(root.CinderRig.REST_FEET),limbs:limbLines(rj),cloth:X.cloth,made:X.made};
}
/* THE LIMBS AS MODELLED, arms then legs, left then right: each one's middle joint (B: x, y, z and the upper bone's
   length), the way each of its two bones runs (Z1, Z2), and the way out of the plane it bends in, turned to his outer
   side (H; his right is +y), which is its hinge's axis. A limb modelled straight has no such plane: then straight out
   from his side, made square to the bone. Its bones in the rig are LIMB_BONES: its top (the swing alone), its upper
   (the twist carried down to the joint), its lower, and its hand or foot. */
function limbLines(rj     ){
 const J=root.CinderRig.J;
 const T=[[J.lSh,J.lEl,J.lHa,-1],[J.rSh,J.rEl,J.rHa,1],[J.lHi,J.lKn,J.lFo,-1],[J.rHi,J.rKn,J.rFo,1]];
 const B=new Float64Array(16),Z1=new Float64Array(12),Z2=new Float64Array(12),H=new Float64Array(12);
 for(let i=0;i<4;i++){
  const a=T[i][0]*3,b=T[i][1]*3,c=T[i][2]*3,out=T[i][3];
  let x1=rj[b]-rj[a],y1=rj[b+1]-rj[a+1],z1=rj[b+2]-rj[a+2],x2=rj[c]-rj[b],y2=rj[c+1]-rj[b+1],z2=rj[c+2]-rj[b+2];
  const l1=Math.hypot(x1,y1,z1)||1,l2=Math.hypot(x2,y2,z2)||1;x1/=l1;y1/=l1;z1/=l1;x2/=l2;y2/=l2;z2/=l2;
  let hx=y1*z2-z1*y2,hy=z1*x2-x1*z2,hz=x1*y2-y1*x2,hl=Math.hypot(hx,hy,hz);
  if(hl<.05){const d=y1*out;hx=-x1*d;hy=out-y1*d;hz=-z1*d;hl=Math.hypot(hx,hy,hz)||1;}
  if(hy*out<0)hl=-hl;
  B.set([rj[b],rj[b+1],rj[b+2],l1],i*4);Z1.set([x1,y1,z1],i*3);Z2.set([x2,y2,z2],i*3);H.set([hx/hl,hy/hl,hz/hl],i*3);
 }
 return{B,Z1,Z2,H};
}
function limbBones(){
 const b=root.CinderRigSchema.bi;
 return[[b.lArmT,b.lArm,b.lFore,b.lHand],[b.rArmT,b.rArm,b.rFore,b.rHand],[b.lThighT,b.lThigh,b.lShin,b.lFoot],[b.rThighT,b.rThigh,b.rShin,b.rFoot]];
}
/* which limb's knee or elbow a point is shared across: it has a share on the limb's lower bone and one on its upper
   side (its top or its upper bone) */
function hingesOf(bones     ,weights     ,n        ){
 const LB=limbBones(),part=new Int8Array(64).fill(-1);
 for(let i=0;i<4;i++)for(let r=0;r<4;r++)part[LB[i][r]]=i*4+r;
 const h=new Int8Array(n).fill(-1);
 for(let i=0;i<n;i++){
  let lo=-1,up=-1;
  for(let c=0;c<4;c++){
   if(!weights[i*4+c])continue;
   const p=part[bones[i*4+c]];if(p<0)continue;
   if((p&3)===2)lo=p>>2;else if((p&3)<2)up=p>>2;
  }
  if(lo>=0&&lo===up)h[i]=lo;
 }
 return h;
}
/* HOW THE BONES CARRY THE SKIN. gl-rig.js's shader does this on the graphics card; this is the same on the processor,
   for the tests and the tools. A point is carried by up to four bones, each by its share:
       p' = sum of w_i (A_i p + t_i).
   Across a knee or an elbow that sum lands on the straight line between where each bone would put the point, nearer
   the hinge than either by the cosine of half the turn from the pose it was modelled in, so the outside of a bend went
   flat, with a corner at each end of the flat: an elbow bent 149 degrees, modelled at 60, kept 71 parts in 100 of its
   round. A hinge turns about its axis. So a point shared across one is put back as far from that axis as its bones
   would each put it, by their shares; its way round the axis and its place along it are the sum's:
       J = the middle joint as each bone carries it, halved;  n = the hinge's axis as each carries it, made a unit
       rho = sum of w_i |(A_i p + t_i - J) across n|          d = p' - J
       p'' = J + (d.n) n + (d - (d.n) n) rho / |d - (d.n) n|
   That is the turn's own round, exact for a hinge, for a square root a point. It is kept on the outside of the bend
   as he was modelled (a knee's front, an elbow's back: away from the far ends of its two bones), turning to the plain
   sum over OUT either side of the plane through the joint square to that: the inside is a crease, whose points stand
   farther from the joint than the limb's own round (two tubes meeting at 130 degrees cross 1/sin 65 = 1.10 of their
   width out), so kept there they stood out of a straightened knee by a centimetre, where the plain sum's own shortfall
   (cos 22 = 0.93 for a knee straightened from 50 degrees) all but takes the crease back in. round = false: the plain
   sum. */
const OUT=.02;
function outShare(M     ,h        ,x        ,y        ,z        ){
 let ox=M.Z1[h*3]-M.Z2[h*3],oy=M.Z1[h*3+1]-M.Z2[h*3+1],oz=M.Z1[h*3+2]-M.Z2[h*3+2];
 const ol=Math.hypot(ox,oy,oz);if(ol<.05)return 1;
 const t=Math.max(0,Math.min(1,(((x-M.B[h*4])*ox+(y-M.B[h*4+1])*oy+(z-M.B[h*4+2])*oz)/ol+OUT)/(2*OUT)));
 return t*t*(3-2*t);
}
function carry(skin     ,L     ,pal     ,k        ,out      ,round=true){
 const NB=root.CinderRigSchema.NB,o=k*NB*12,LB=limbBones(),M=skin.limbs,n=L.n;
 const res=out||new Float64Array(n*3);
 for(let i=0;i<n;i++){
  const x=L.pos[i*3],y=L.pos[i*3+1],z=L.pos[i*3+2],h=round?L.hinge[i]:-1;
  let px=0,py=0,pz=0,jx=0,jy=0,jz=0,nx=0,ny=0,nz=0,rho=0;
  if(h>=0){
   const u=o+LB[h][1]*12,l=o+LB[h][2]*12,bx=M.B[h*4],by=M.B[h*4+1],bz=M.B[h*4+2],hx=M.H[h*3],hy=M.H[h*3+1],hz=M.H[h*3+2];
   jx=(pal[u]*bx+pal[u+1]*by+pal[u+2]*bz+pal[u+3]+pal[l]*bx+pal[l+1]*by+pal[l+2]*bz+pal[l+3])/2;
   jy=(pal[u+4]*bx+pal[u+5]*by+pal[u+6]*bz+pal[u+7]+pal[l+4]*bx+pal[l+5]*by+pal[l+6]*bz+pal[l+7])/2;
   jz=(pal[u+8]*bx+pal[u+9]*by+pal[u+10]*bz+pal[u+11]+pal[l+8]*bx+pal[l+9]*by+pal[l+10]*bz+pal[l+11])/2;
   nx=pal[u]*hx+pal[u+1]*hy+pal[u+2]*hz+pal[l]*hx+pal[l+1]*hy+pal[l+2]*hz;
   ny=pal[u+4]*hx+pal[u+5]*hy+pal[u+6]*hz+pal[l+4]*hx+pal[l+5]*hy+pal[l+6]*hz;
   nz=pal[u+8]*hx+pal[u+9]*hy+pal[u+10]*hz+pal[l+8]*hx+pal[l+9]*hy+pal[l+10]*hz;
   const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
  }
  for(let c=0;c<4;c++){
   const w=L.weights[i*4+c]/255;if(!w)continue;
   const m=o+L.bones[i*4+c]*12;
   const cx=pal[m]*x+pal[m+1]*y+pal[m+2]*z+pal[m+3],cy=pal[m+4]*x+pal[m+5]*y+pal[m+6]*z+pal[m+7],cz=pal[m+8]*x+pal[m+9]*y+pal[m+10]*z+pal[m+11];
   px+=w*cx;py+=w*cy;pz+=w*cz;
   if(h>=0){const dx=cx-jx,dy=cy-jy,dz=cz-jz,a=dx*nx+dy*ny+dz*nz;rho+=w*Math.hypot(dx-a*nx,dy-a*ny,dz-a*nz);}
  }
  if(h>=0){
   const dx=px-jx,dy=py-jy,dz=pz-jz,a=dx*nx+dy*ny+dz*nz,ex=dx-a*nx,ey=dy-a*ny,ez=dz-a*nz,el=Math.hypot(ex,ey,ez);
   if(el>1e-9){const s=1+outShare(M,h,x,y,z)*(rho/el-1);px=jx+a*nx+ex*s;py=jy+a*ny+ey*s;pz=jz+a*nz+ez*s;}
  }
  res[i*3]=px;res[i*3+1]=py;res[i*3+2]=pz;
 }
 return res;
}
/* (Shouldered 7.423) THE TOP OF HIS SHOULDERS, for what lies over them (carrier-mesh.ts straps, kit-draw.ts's cable and cord).
   Read off the skin as it was modelled: the highest of its cloth faces over the place, his bare neck and his arms below
   the shoulder left out. A broader or deeper man is that skin stretched about his chest joint (gl-rig.ts widths), so the
   place is asked of it unstretched and the height is the same. Measured over the battle's poses, his shoulder where a
   strap crosses it keeps its height over his chest joint to about a centimetre, so the modelled one serves for all. */
const TOP     ={rev:-1,f:null,z:0};
function topFaces(){
 if(TOP.rev===api.rev)return TOP.f;
 const s=api.skin,L=s.levels[0],Z=root.CinderRigSchema,J=root.CinderRig.J,I=L.index,P=L.pos,f          =[];
 const on=(i        )=>{if(L.cloth[i*4+2]>127)return false;let b=-1,w=-1;for(let c=0;c<4;c++)if(L.weights[i*4+c]>w){w=L.weights[i*4+c];b=L.bones[i*4+c];}
  return b===Z.bi.chest||b===Z.bi.neck||b===Z.bi.lArmT||b===Z.bi.rArmT;};
 TOP.z=s.rj[J.chest*3+2];
 for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3;if(on(I[t])&&on(I[t+1])&&on(I[t+2]))f.push(P[a],P[a+1],P[a+2]-TOP.z,P[b],P[b+1],P[b+2]-TOP.z,P[c],P[c+1],P[c+2]-TOP.z);}
 TOP.x=s.rj[J.chest*3];TOP.y=s.rj[J.chest*3+1];TOP.f=Float64Array.from(f);TOP.rev=api.rev;
 return TOP.f;
}
function over(T     ,tl        ,F        ,L        ){
 const s=api.skin,M=s&&s.made&&s.made.trunk;if(!M)return -1;
 const q=topFaces(),x=F*M.mid[1]/T.mid[1]+TOP.x,y=-L*(M.spread+M.side[1]/2)/(T.spread+T.side[1]/2)+TOP.y;let h=-1e9;
 for(let i=0;i<q.length;i+=9){
  const ax=q[i]-x,ay=q[i+1]-y,bx=q[i+3]-x,by=q[i+4]-y,cx=q[i+6]-x,cy=q[i+7]-y;
  const u=bx*cy-by*cx,v=cx*ay-cy*ax,w=ax*by-ay*bx,d=u+v+w;
  if(Math.abs(d)<1e-12||u*d<0||v*d<0||w*d<0)continue;
  h=Math.max(h,(u*q[i+2]+v*q[i+5]+w*q[i+8])/d);
 }
 return h>-1e8?tl+h:-1;
}
function use(skin     ){
 root.CinderRig.rest(skin.rj,skin.rf);
 api.skin=skin;api.rev++;
 return skin;
}
function fromBase64(s        ){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
/* A page opened from a file cannot fetch: then (and if the fetch fails) the embedded copy beside the file, the same
   bytes as text, added to the page as a script only when it is needed (as the compiled cores do, wasm-core.js). */
function load(url         ){
 const u=url||URL_;
 const embedded=()=>new Promise((res     ,rej     )=>{
  const have=()=>root.CinderBodyEmbed&&root.CinderBodyEmbed.man;
  if(have())return res(fromBase64(have()));
  const doc=root.document;if(!doc)return rej(new Error('rig-skin: no page to add the embedded copy to'));
  const s=doc.createElement('script');s.src=u.replace(/\.glb$/,'.embed.js');
  s.onload=()=>have()?res(fromBase64(have())):rej(new Error('rig-skin: the embedded copy is empty'));
  s.onerror=()=>rej(new Error('rig-skin: no embedded copy beside '+u));
  doc.head.appendChild(s);
 });
 const fetched=()=>fetch(u).then((r     )=>{if(!r.ok)throw new Error('rig-skin: '+u+' '+r.status);return r.arrayBuffer();});
 const fromFile=root.location&&root.location.protocol==='file:';
 const bytes              =fromFile||typeof fetch!=='function'?embedded():fetched().catch(embedded);
 return bytes.then((b     )=>use(read(b)));
}
const api     ={read,use,load,carry,over,limbLines,limbBones,skin:null,rev:0,URL:URL_};
root.CinderRigSkin=api;
if(typeof module==='object'&&module&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
