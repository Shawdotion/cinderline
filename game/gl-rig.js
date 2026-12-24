/* GENERATED from src/gl-rig.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The rig 7.349 — the men drawn in their skin: this file puts the skin (rig-skin.js) and each picture's bones (rig.js)
   on the graphics card, and draws every man handed to it in one call a level of detail.

   ONE WORLD. Nothing here knows a man. gl-world.ts decides who is drawn in his skin (drawSkeleton: a whole, dressed
   man of the battle, in the world's own frame) and hands over what it has always drawn him from: his 17 joints, his
   limbs' and trunk's widths (kit.ts limbsOf, trunkOf), his dress's colours and patterns, how his boots lie. His head,
   his kit and his weapon are drawn as before, on him. With no skin read yet, or no shader for it, GL.rig.ready() says
   so and the round segments draw him as they always did.

   HOW A MAN IS DRAWN
   - His 19 bone matrices (12 numbers each: a turn, a stretch along the bone and across it, a shift) are one row of a
     float texture 57 texels wide. The rig makes every row of a picture in one pass (the rig core, rust/rig).
   - The skin's points are on the card once, a buffer a level of detail. Each point is carried by its bones,
         p' = sum of w_i (A_i p + t_i),
     and its normal by the cofactors of the same blended matrix (the inverse's transpose, undivided), so a limb
     stretched along its bone is still lit as round.
   - The matrices are about an origin near the men (rig.js begin), and the camera's matrix is moved to that origin
     here, in doubles: a man six kilometres from the map's corner is drawn as finely as one at it.
   - Which part of him a point is (jacket, a sleeve rolled up, trousers, boot, hand, neck) is read from the skin's own
     four numbers a point (_CLOTH) against where his cuff, his elbow and his boot's top lie on them. The colour is his
     dress's; the pattern is his army's own (gl-core.js camo), laid as cloth is cut: a tube down each trouser leg and
     each sleeve, panels on the body of his jacket, by where the point is on the skin as it was modelled, so the print
     stays on his cloth as he moves and an army's streaks run along his limbs; the light is his limbs' own (bodyShade,
     lookBody, bodyLuxN), on the surface's real normal.
   - The level of detail is by how large he is in the picture (pixels a metre, as his boots have always been judged).

   GL.rig = {ready(), widths(L, rolled, hand), man(...) -> row, boot(row, side, front, lift, top), depth(M), lod, min, stats}
   GL.rigOn = false: the round segments everywhere (the switch a comparison is made with). */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!CinderGL.scene||!CinderGL.internal)return;
const GL     =CinderGL,I     =GL.internal,gl     =I.gl,C     =I.core;
const R     =(window       ).CinderRig,SK     =(window       ).CinderRigSkin,Z     =(window       ).CinderRigSchema;
if(!R||!SK||!Z||!C||!C.CAMO_GLSL||!gl)return;
const NB=Z.NB,TW=NB*3;
/* the bones' texture's unit: clear of the light's (1 to 18), the drops' (21) and the grass's (22) */
const UNIT=25;

const VS=`#version 300 es
layout(location=0)in vec3 aPos;
layout(location=1)in vec3 aNor;
layout(location=2)in vec4 aBones;       // the four bones that carry the point (0..18)
layout(location=3)in vec4 aShare;       // and their shares of it, adding up to 1
layout(location=4)in vec4 aCloth;       // how far down the arm, down the leg, bare neck, how dark its part is
layout(location=5)in float iRow;        // his row in the bones' texture
layout(location=6)in vec4 iJacket;      // rgb; a: its pattern (0..15) over 255
layout(location=7)in vec4 iTrousers;    // rgb; a: its pattern
layout(location=8)in vec4 iBoot;        // rgb; a: 1, his sleeves are rolled up
layout(location=9)in vec4 iSkin;        // rgb; a: where on the pattern his own cloth was cut
layout(location=10)in vec4 iHand;       // rgb: his glove, or his skin
uniform highp sampler2D uBones;
uniform mat4 uMVPo;                      // the camera's matrix, about the origin
uniform vec3 uOrigin;
uniform vec4 uLimbB[4];                  // the limbs as he was modelled (rig-skin.js limbLines): each one's middle joint, w: its
uniform vec3 uLimbZ1[4];                 // upper bone's length, m; the way its upper bone runs, and its lower; and its hinge's
uniform vec3 uLimbZ2[4];                 // axis, on his outer side
uniform vec3 uLimbH[4];
out vec3 vWorld;out vec3 vN;out vec3 vRest;out vec3 vRestN;out vec4 vCloth;
flat out vec4 vJacket;flat out vec4 vTrousers;flat out vec4 vBoot;flat out vec4 vSkin;flat out vec4 vHand;
void main(){
 int row=int(iRow+.5);
 /* the three rows of the point's own matrix: its bones' rows, each by its share; and where each bone alone puts it */
 vec4 r0=vec4(0.),r1=vec4(0.),r2=vec4(0.);
 vec4 q=vec4(aPos,1.);
 vec3 cp[4];
 int lo=-1,up=-1;
 for(int i=0;i<4;i++){
  float w=aShare[i];
  cp[i]=vec3(0.);
  if(w>0.){
   int b=int(aBones[i]+.5),x=b*3;
   vec4 a0=texelFetch(uBones,ivec2(x,row),0),a1=texelFetch(uBones,ivec2(x+1,row),0),a2=texelFetch(uBones,ivec2(x+2,row),0);
   r0+=w*a0;r1+=w*a1;r2+=w*a2;
   cp[i]=vec3(dot(a0,q),dot(a1,q),dot(a2,q));
   /* limb k's bones are 3+4k on: its top, its upper, its lower, its hand or foot */
   if(b>=3){int k=b-3;if((k&3)==2)lo=k>>2;else if((k&3)<2)up=k>>2;}
  }
 }
 vec3 p=vec3(dot(r0,q),dot(r1,q),dot(r2,q));
 /* A point shared across a knee or an elbow: the sum above lands on the straight line between where each bone puts it,
    so the outside of a deep bend went flat; put back as far from the hinge's axis as its bones each put it, on the
    outside of the bend (rig-skin.js carry, where the reasoning is) */
 if(lo>=0&&lo==up){
  int h=lo,xu=(4+4*h)*3,xl=(5+4*h)*3;
  vec4 u0=texelFetch(uBones,ivec2(xu,row),0),u1=texelFetch(uBones,ivec2(xu+1,row),0),u2=texelFetch(uBones,ivec2(xu+2,row),0);
  vec4 l0=texelFetch(uBones,ivec2(xl,row),0),l1=texelFetch(uBones,ivec2(xl+1,row),0),l2=texelFetch(uBones,ivec2(xl+2,row),0);
  vec4 B=vec4(uLimbB[h].xyz,1.);vec3 H=uLimbH[h];
  vec3 J=(vec3(dot(u0,B),dot(u1,B),dot(u2,B))+vec3(dot(l0,B),dot(l1,B),dot(l2,B)))*.5;
  vec3 n=normalize(vec3(dot(u0.xyz,H),dot(u1.xyz,H),dot(u2.xyz,H))+vec3(dot(l0.xyz,H),dot(l1.xyz,H),dot(l2.xyz,H)));
  float rho=0.;
  for(int i=0;i<4;i++){float w=aShare[i];if(w>0.){vec3 d=cp[i]-J;rho+=w*length(d-dot(d,n)*n);}}
  vec3 d=p-J,o=uLimbZ1[h]-uLimbZ2[h];
  float a=dot(d,n),ol=length(o);
  vec3 e=d-a*n;
  float el=length(e),t=ol<.05?1.:smoothstep(0.,1.,(dot(aPos-uLimbB[h].xyz,o)/ol+.02)/.04);
  if(el>1e-6)p=J+a*n+e*(1.+t*(rho/el-1.));
 }
 /* a normal goes by the inverse's transpose, which is the cofactors over the determinant; the length is dropped anyway */
 vN=vec3(dot(cross(r1.xyz,r2.xyz),aNor),dot(cross(r2.xyz,r0.xyz),aNor),dot(cross(r0.xyz,r1.xyz),aNor));
 vWorld=p+uOrigin;vRest=aPos;vRestN=aNor;vCloth=aCloth;
 vJacket=iJacket;vTrousers=iTrousers;vBoot=iBoot;vSkin=iSkin;vHand=iHand;
 gl_Position=uMVPo*vec4(p,1.);
}`;
const FS=`#version 300 es
precision highp float;
in vec3 vWorld;in vec3 vN;in vec3 vRest;in vec3 vRestN;in vec4 vCloth;
flat in vec4 vJacket;flat in vec4 vTrousers;flat in vec4 vBoot;flat in vec4 vSkin;flat in vec4 vHand;
uniform vec4 uCut;                       // on the skin's scales: his cuff, his elbow, his boot's top, where his trousers begin
uniform vec4 uLimbB[4];                  // a limb as he was modelled (arms, then legs; left, right): its middle joint; w: its upper bone's length, m
uniform vec3 uLimbZ1[4];                 // the way its upper bone runs, and its lower
uniform vec3 uLimbZ2[4];
uniform vec3 uLimbH[4];                  // the way out of its bend's plane, on his outer side: across both bones
${C.LIGHT_GLSL}
${C.CAMO_GLSL}
out vec4 outColor;
/* Where a point of a sleeve or a trouser leg lies on its cloth, in metres: down the limb, and round it from its outer
   side (the angle round the bone times how far out the point is, which is the cloth's own width there, so a tapered
   sleeve is a tapered panel and the print is not stretched). The two bones' answers are run into each other over the
   joint, so the print goes on round a bent elbow; the two edges of the panel meet down the limb's inner side, where a
   sleeve's and a leg's seam is. */
vec2 tube(int i,vec3 v){
 vec3 d=v-uLimbB[i].xyz,z1=uLimbZ1[i],z2=uLimbZ2[i],h=uLimbH[i];
 float u1=dot(d,z1),u2=dot(d,z2),w=smoothstep(-.05,.05,u1+u2);
 float x=dot(d,h),y=mix(dot(d,cross(z1,h)),dot(d,cross(z2,h)),w);
 return vec2(uLimbB[i].w+mix(u1,u2,w),atan(y,x+1e-6)*length(vec2(x,y)))+vec2(float(i)*2.37,float(i)*1.13);
}
void main(){
 vec3 n=normalize(vN);
 vec3 c=vJacket.rgb;float pat=floor(vJacket.a*255.+.5);
 bool legs=vCloth.y>uCut.w;
 if(legs){c=vTrousers.rgb;pat=floor(vTrousers.a*255.+.5);}
 if(vCloth.y>uCut.z){c=vBoot.rgb;pat=0.;}
 if(vCloth.x>uCut.x){if(vHand.a<.002)discard;c=vHand.rgb;pat=0.;}
 else if(vBoot.a>.5&&vCloth.x>uCut.y){c=vSkin.rgb;pat=0.;}
 if(vCloth.z>.5){c=vSkin.rgb;pat=0.;}
 c*=vCloth.w;
 if(pat>.5&&pat<14.5){
  /* THE PATTERN ON HIS CLOTH, laid as cloth is cut (gl-core.js camo takes metres along a part, then across it, and an
     army's streaks run along). His trousers are two tubes, a leg each from the waist down, which meet down the middle
     of his seat; a sleeve is a tube from the shoulder; the body of his jacket is panels: front and back (up him, and
     across), his sides (up him, and fore and aft), and over his shoulders (fore and aft, and across), so a streak that
     runs up his chest runs on over his shoulder. All of it by where the point is on the skin as it was modelled, so the
     print stays on the cloth as he moves. */
  vec2 m;
  if(legs)m=tube(vRest.y>0.?3:2,vRest);
  else if(vCloth.x>.006)m=tube(vRest.y>0.?1:0,vRest);
  else{
   vec3 an=abs(vRestN);
   m=an.z>an.x&&an.z>an.y?vRest.xy+vec2(0.,1.7):an.x>=an.y?vec2(vRest.z,vRest.y+(vRestN.x<0.?3.1:0.)):vec2(vRest.z,vRest.x+5.3);
  }
  c=camo(c,pat,m,vSkin.a,.09/max(length(fwidth(vRest)),1e-5));
 }
 /* lit as his round limbs were (gl-core.js SEG_FS), by the surface's own normal */
 bool sunLit=bodySunOn();
 if(uLook.w>0.)c=lookBody(c,vWorld,n);
 else if(sunLit)c*=bodyShade(n);
 else{vec3 V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vWorld):uView;c*=.8+.28*max(dot(n,V),0.);}
 vec3 E=uLook.w>0.||sunLit?bodyLuxN(vWorld,n):bodyLux(vWorld);
 if(abs(pat-9.)<.5)E+=metalLux(vWorld,n,48.);
 outColor=vec4(haze(finish(c,E),vWorld),1.);
}`;
/* for the sun's and the flash's depth maps: where he is, and nothing else */
const FS_DEPTH=`#version 300 es
precision highp float;
void main(){}`;

/* ---- the programs: begun at once, used when the browser has built them (the segments draw the men until then) ---- */
let prog     =null,depthProg     =null,state=0;   // 0 not begun, 1 building, 2 built, -1 would not build
function built(){
 if(state===2)return true;
 if(state<0)return false;
 if(state===0){
  try{prog=C.program(gl,VS,FS,'rig');depthProg=C.program(gl,VS,FS_DEPTH,'rigDepth');state=1;}
  catch(e){state=-1;console.warn('Cinderline: the men are drawn as round segments (the skin\'s shader would not build).',e);}
  return false;
 }
 const X=gl.getExtension('KHR_parallel_shader_compile');
 if(X&&!(gl.getProgramParameter(prog.p,X.COMPLETION_STATUS_KHR)&&gl.getProgramParameter(depthProg.p,X.COMPLETION_STATUS_KHR)))return false;
 void prog.u;void depthProg.u;
 if(prog.failed||depthProg.failed||!prog.u.uBones){state=-1;console.warn('Cinderline: the men are drawn as round segments (the skin\'s shader would not build).');return false;}
 state=2;
 return true;
}

/* ---- the skin on the card: a buffer a level of detail, and beside each the men drawn at that level this picture ---- */
const STRIDE=36,IW=6;   // bytes a point; 4-byte words a man
let LV     =null,LVrev=-1;
const CUT=[1,1,1,0];
function level(L     ){
 const n=L.n,buf=new ArrayBuffer(n*STRIDE),f=new Float32Array(buf),b=new Uint8Array(buf);
 for(let i=0;i<n;i++){
  const o=i*9,q=i*STRIDE+24;
  f[o]=L.pos[i*3];f[o+1]=L.pos[i*3+1];f[o+2]=L.pos[i*3+2];f[o+3]=L.nor[i*3];f[o+4]=L.nor[i*3+1];f[o+5]=L.nor[i*3+2];
  for(let c=0;c<4;c++){b[q+c]=L.bones[i*4+c];b[q+4+c]=L.weights[i*4+c];b[q+8+c]=L.cloth[i*4+c];}
 }
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,STRIDE,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,STRIDE,12);
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,false,STRIDE,24);
 gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,STRIDE,28);
 gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,STRIDE,32);
 const cap=64,data=new ArrayBuffer(cap*IW*4);
 const inst=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,inst);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
 gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,1,gl.FLOAT,false,IW*4,0);gl.vertexAttribDivisor(5,1);
 for(let k=0;k<5;k++){gl.enableVertexAttribArray(6+k);gl.vertexAttribPointer(6+k,4,gl.UNSIGNED_BYTE,true,IW*4,4+k*4);gl.vertexAttribDivisor(6+k,1);}
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,L.index,gl.STATIC_DRAW);
 gl.bindVertexArray(null);
 return{vao,vb,ib,inst,count:L.index.length,type:L.index instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,tris:L.tris,
  cap,onCard:cap,n:0,f:new Float32Array(data),u:new Uint32Array(data)};
}
function levels(){
 const s=SK.skin;
 if(!s)return null;
 if(LV&&LVrev===SK.rev)return LV;
 if(LV)for(const l of LV){gl.deleteBuffer(l.vb);gl.deleteBuffer(l.ib);gl.deleteBuffer(l.inst);gl.deleteVertexArray(l.vao);}
 LV=s.levels.map(level);LVrev=SK.rev;
 const cl=s.cloth;
 /* a little under the seat's own mark, so the jacket (nought) is told from the trousers; the others as the skin says */
 CUT[0]=cl.cuff;CUT[1]=cl.elbow;CUT[2]=cl.bootTop;CUT[3]=cl.trouser*.75;
 LIMB.B.set(s.limbs.B);LIMB.Z1.set(s.limbs.Z1);LIMB.Z2.set(s.limbs.Z2);LIMB.H.set(s.limbs.H);
 return LV;
}
/* The limbs as he was modelled (rig-skin.js limbLines): the shader's tube lays his cloth along them, and the round of a
   knee or an elbow is kept about each one's hinge. */
const LIMB={B:new Float32Array(16),Z1:new Float32Array(12),Z2:new Float32Array(12),H:new Float32Array(12)};
/* the shader reads a limb's bones as 3+4k on (top, upper, lower, end), as the rig's schema lays them out */
{const LB=SK.limbBones();for(let k=0;k<4;k++)for(let r=0;r<4;r++)if(LB[k][r]!==3+4*k+r)throw new Error('gl-rig: the rig\'s limbs are not laid out as the shader reads them');}
/* the bones' texture: a row a man, grown by doubling */
const BT     ={tex:null,rows:0};
function bonesTex(n        ){
 if(BT.tex&&BT.rows>=n)return BT.tex;
 let rows=BT.rows||64;while(rows<n)rows*=2;
 if(BT.tex)gl.deleteTexture(BT.tex);
 BT.tex=gl.createTexture();BT.rows=rows;
 gl.bindTexture(gl.TEXTURE_2D,BT.tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,TW,rows,0,gl.RGBA,gl.FLOAT,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 return BT.tex;
}

/* ---- a picture's men ---- */
/* frame: the picture they were handed in for (the renderer's own count; a helmet camera's picture is one of its own) */
const F     ={frame:-1,n:0,ox:0,oy:0,oz:0,dirty:false,l:null};   // l: the level's list the last of them went into
const STATS={men:0,level:[0,0,0],tris:0,kind:''};
function ready(){return GL.rigOn!==false&&built()&&!!levels();}
/* How much broader than the skin he is, bone by bone (two numbers a bone: across its front, across its side), from his
   own limbs and trunk as gl-world.ts has them (limbsFor) and the widths the skin was cut to. Kept on his limbs' record
   (L.rig) while the skin, his sleeves and his hands are what they were. `hand`: his hand's breadth as drawn, m. */
function widths(L     ,rolled         ,hand        ){
 const s=SK.skin;
 if(!s||!L||!L.thigh||!s.made||!s.made.limbs)return null;
 const key=LVrev*4096+(rolled?2048:0)+Math.round(hand*1000);
 if(L.rig&&L.rig.key===key)return L.rig.w;
 const M=s.made,ML=M.limbs,bi=Z.bi,w=new Float32Array(NB*2).fill(1);
 const both=(name        ,r        )=>{const b=bi[name];if(b!=null&&r>0&&r===r){w[b*2]=r;w[b*2+1]=r;}};
 const mean=(a     ,m     )=>a&&m&&m[0]>0&&m[1]>0?(a[0]/m[0]+a[1]/m[1])/2:1;
 const up=mean(L.upper,ML.upper),fo=mean(rolled?L.foreBare:L.fore,ML.fore),th=mean(L.thigh,ML.thigh),sh=mean(L.shin,ML.shin);
 for(const side of ['l','r']){
  both(side+'ArmT',up);both(side+'Arm',up);both(side+'Fore',fo);both(side+'Hand',hand/(M.hand||hand));
  both(side+'ThighT',th);both(side+'Thigh',th);both(side+'Shin',sh);
 }
 both('neck',L.neck/ML.neck);
 const T=L.trunk,MT=M.trunk;
 if(T&&MT&&T.mid&&T.side&&MT.mid&&MT.side){
  /* his trunk: as deep as its middle column, as wide as its side columns stand out, at his hips and at his chest */
  const put=(b        ,e        )=>{w[b*2]=T.mid[e]/MT.mid[e];w[b*2+1]=(T.spread+T.side[e]/2)/(MT.spread+MT.side[e]/2);};
  put(bi.pelvis,0);put(bi.chest,1);
 }
 L.rig={key,w};
 return w;
}
/* a new picture: its first man, at (x, y, z), gives the origin the matrices are made about */
function start(lv     ,x        ,y        ,z        ){
 if(F.frame===I.frame)return true;
 const ox=Math.round(x),oy=Math.round(y),oz=Math.round(z);
 if(!(ox===ox&&oy===oy&&oz===oz)||!R.begin(ox,oy,oz))return false;
 F.frame=I.frame;F.n=0;F.ox=ox;F.oy=oy;F.oz=oz;
 for(const l of lv)l.n=0;
 return true;
}
/* row k put on the list of the level a man of px pixels a metre is drawn at: where his words begin in it (F.l) */
function put(lv     ,px        ,k        ){
 const LOD=api.lod,l=F.l=lv[Math.min(lv.length-1,px>=LOD[0]?0:px>=LOD[1]?1:2)];
 if(l.n>=l.cap){
  const cap=l.cap*2,data=new ArrayBuffer(cap*IW*4),f=new Float32Array(data);
  f.set(l.f);l.f=f;l.u=new Uint32Array(data);l.cap=cap;
 }
 const o=l.n++*IW;
 l.f[o]=k;
 F.n=k+1;F.dirty=true;
 return o;
}
/* A man: his joints (51 numbers), how large he is in the picture (pixels a metre), his colours as the renderer packs
   them and his patterns, whether his sleeves are rolled, a number of his own for where his cloth was cut from the
   pattern, and widths() of him. Returns his row, for foot(); -1: not drawn here. */
function man(p     ,px        ,jacket        ,trousers        ,boot        ,skin        ,hand        ,camoJ        ,camoT        ,rolled         ,seed        ,W     ){
 const lv=levels();
 if(!lv||!start(lv,p[0],p[1],p[2]))return -1;
 const k=R.add(p);
 if(W)for(let b=0;b<NB;b++){const sx=W[b*2],sy=W[b*2+1];if(sx!==1||sy!==1)R.width(k,b,sx,sy);}
 /* his boots square to his shins, toes the way his chest faces (up his trunk x across his shoulders), until laid */
 {const ux=p[3]-p[0],uy=p[4]-p[1],uz=p[5]-p[2],lx=p[9]-p[18],ly=p[10]-p[19],lz=p[11]-p[20];
  const fx=uy*lz-uz*ly,fy=uz*lx-ux*lz,fz=ux*ly-uy*lx;
  for(let s=0;s<2;s++){
   const kn=(10+s*3)*3,fo=(11+s*3)*3;
   let ax=p[kn]-p[fo],ay=p[kn+1]-p[fo+1],az=p[kn+2]-p[fo+2];const al=Math.hypot(ax,ay,az)||1;ax/=al;ay/=al;az/=al;
   const d=fx*ax+fy*ay+fz*az;
   R.boot(k,s,fx-ax*d,fy-ay*d,fz-az*d,0,ax,ay,az);
  }}
 const o=put(lv,px,k),u=F.l.u;
 u[o+1]=(jacket&0xffffff|(camoJ&15)<<24)>>>0;
 u[o+2]=(trousers&0xffffff|(camoT&15)<<24)>>>0;
 u[o+3]=(boot&0xffffff|(rolled?255:0)<<24)>>>0;
 u[o+4]=(skin&0xffffff|((seed*37)&255)<<24)>>>0;
 u[o+5]=hand>>>0;
 return k;
}
/* (Already fought 7.407) A MAN HANDED IN AGAIN. Whoever keeps what was written for a man and writes it again where he is now
   (gl-world.ts farMan) keeps this with it. count(): how many have been handed in for this picture. keep(q): the last of them as
   he was handed in, his joints, his boots, his widths and his colours. again(q, ...): once more, moved from (X, Y) to (x, y) and
   dz up, and turned about himself by the angle whose cosine and sine are c and s; his joints where they are now come back. */
const AGAIN=new Float64Array(51);
function count(){return F.frame===I.frame?F.n:0;}
function keep(q     ){
 const k=F.n-1,l=F.l,v=R.engine().views(),w=NB*2;
 if(!q)q={j:new Float64Array(51),b:new Float64Array(14),w:new Float64Array(w),c:new Uint32Array(IW)};
 for(let i=0,o=k*51;i<51;i++)q.j[i]=v.jt[o+i];
 for(let i=0,o=k*14;i<14;i++)q.b[i]=v.ft[o+i];
 for(let i=0,o=k*w;i<w;i++)q.w[i]=v.sz[o+i];
 for(let i=0,o=(l.n-1)*IW;i<IW;i++)q.c[i]=l.u[o+i];
 return q;
}
function again(q     ,px        ,X        ,Y        ,x        ,y        ,dz        ,c        ,s        ){
 const lv=levels(),P=AGAIN,j=q.j,b=q.b,w=q.w;
 if(!lv)return null;
 for(let i=0;i<51;i+=3){const e=j[i]-X,n=j[i+1]-Y;P[i]=x+e*c-n*s;P[i+1]=y+e*s+n*c;P[i+2]=j[i+2]+dz;}
 if(!start(lv,P[0],P[1],P[2]))return null;
 const k=R.add(P);
 for(let i=0;i<NB;i++){const sx=w[i*2],sy=w[i*2+1];if(sx!==1||sy!==1)R.width(k,i,sx,sy);}
 for(let i=0,g=0;i<2;i++,g+=7)R.boot(k,i,b[g]*c-b[g+1]*s,b[g]*s+b[g+1]*c,b[g+2],b[g+3],b[g+4]*c-b[g+5]*s,b[g+4]*s+b[g+5]*c,b[g+6]);
 const o=put(lv,px,k),u=F.l.u;
 for(let i=1;i<IW;i++)u[o+i]=q.c[i];
 return P;
}
/* his boot (side 0 his left, 1 his right), given outright: the way it points, how far the ground lifts it, the way its top faces */
function boot(k        ,side        ,fx        ,fy        ,fz        ,lift        ,ux        ,uy        ,uz        ){
 if(F.frame===I.frame&&k>=0&&k<F.n){R.boot(k,side,fx,fy,fz,lift,ux,uy,uz);F.dirty=true;}
}
/* and as the battle lays it (gl-world.ts drawKit): on his shin and on the floor under it, by the law of the ankle
   (rig.ts bootLie, which says what each number is) */
function foot(k        ,side        ,p     ,hi        ,kn        ,fo        ,tx        ,ty        ,tz        ,ux        ,uy        ,zb        ,sl        ,th        ,bear        ,held         ,g0        ,gs        ){
 if(!(F.frame===I.frame&&k>=0&&k<F.n))return;
 const b=R.bootLie(p,hi,kn,fo,tx,ty,tz,ux,uy,zb,sl,th,bear,held,g0,gs);
 R.boot(k,side,b.fx,b.fy,b.fz,b.lift,b.ux,b.uy,b.uz);F.dirty=true;
}
/* the bones made and put on the card, once a picture (again if a man came after the first drawing of it) */
function flush(){
 if(!F.dirty)return;
 F.dirty=false;
 const v=R.run(),n=F.n;
 gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,bonesTex(n));
 gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,TW,n,gl.RGBA,gl.FLOAT,v.pal,0);
 gl.activeTexture(gl.TEXTURE0);
 STATS.men=n;STATS.tris=0;STATS.kind=R.kind||'';
 for(let i=0;i<LV.length;i++){
  const l=LV[i];STATS.level[i]=l.n;STATS.tris+=l.n*l.tris;
  if(!l.n)continue;
  gl.bindBuffer(gl.ARRAY_BUFFER,l.inst);
  if(l.onCard<l.cap){gl.bufferData(gl.ARRAY_BUFFER,l.f.byteLength,gl.DYNAMIC_DRAW);l.onCard=l.cap;}
  gl.bufferSubData(gl.ARRAY_BUFFER,0,l.f,0,l.n*IW);
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,null);
}
/* the camera's matrix M (column by column) taken to the origin: M T(o), worked in doubles */
const MO=new Float32Array(16);
function moved(M     ){
 MO.set(M);
 for(let i=0;i<4;i++)MO[12+i]=M[i]*F.ox+M[4+i]*F.oy+M[8+i]*F.oz+M[12+i];
 return MO;
}
function draw(M     ,depthOnly         ){
 if(F.frame!==I.frame||!F.n||!LV||state!==2)return;
 flush();
 const p=depthOnly?depthProg:prog,u=p.u;
 gl.useProgram(p.p);
 if(!depthOnly){
  I.setCommon(p,true);
  gl.uniform4f(u.uCut,CUT[0],CUT[1],CUT[2],CUT[3]);
  gl.disable(gl.BLEND);gl.depthMask(true);
 }
 /* the limbs, for the round of a bent knee or elbow (the vertex shader) and the cloth's print (the picture's own) */
 if(u.uLimbB){gl.uniform4fv(u.uLimbB,LIMB.B);gl.uniform3fv(u.uLimbZ1,LIMB.Z1);gl.uniform3fv(u.uLimbZ2,LIMB.Z2);gl.uniform3fv(u.uLimbH,LIMB.H);}
 gl.uniformMatrix4fv(u.uMVPo,false,moved(M));
 gl.uniform3f(u.uOrigin,F.ox,F.oy,F.oz);
 gl.activeTexture(gl.TEXTURE0+UNIT);gl.bindTexture(gl.TEXTURE_2D,BT.tex);gl.uniform1i(u.uBones,UNIT);gl.activeTexture(gl.TEXTURE0);
 for(const l of LV)if(l.n){gl.bindVertexArray(l.vao);gl.drawElementsInstanced(gl.TRIANGLES,l.count,l.type,0,l.n);}
 gl.bindVertexArray(null);
}
const api     ={ready,widths,man,boot,foot,count,keep,again,
 /* the sun's and the flash's depth maps (gl-world.ts sunMapDraw, flashMapDraw): the men as that light sees them */
 depth(M     ){draw(M,true);},
 /* (In his hands 7.370) and in their colours, for a cockpit's probe (gl-world.ts probeDraw) */
 colour(M     ){draw(M,false);},
 /* a man this many pixels a metre and more is drawn at the finest level, and at the middle one; smaller, at the coarsest */
 lod:[150,56],
 /* and under this many he is not drawn in his skin at all: the round segments draw him, as they did, and cost the less
    (measured, 240 men at 17 pixels a metre: in their skin 0.4 ms more of the script's time a picture and 0.5 ms more
    of the card's, and no different to look at). It is where his boot stops being drawn as a boot (gl-world.ts
    drawKit): a man 40 pixels tall. */
 min:22,
 stats:STATS,
 get state(){return state;}};
GL.rig=api;
/* the programs begun now, with the rest of the page's (gl-world.ts whenReady counts them) */
built();
GL.scene.add('opaque',()=>draw(I.MVP,false),'the men in their skin');
if(!SK.skin)SK.load().catch((e     )=>console.warn('Cinderline: the men are drawn as round segments (their skin could not be read).',e));
})();
