/* GENERATED from src/gl-guns.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* gl-guns.ts (Openings): the guns, drawn. Their models (gun-*.ts, by the rows of pov-weapons.ts) on the graphics card, and
   every gun of a picture put where the hands and the action have it. Page only.

   ONE CALL A GUN. A model is one buffer of corners and one of triangles, sent once. What moves in it (a bolt, a belt's rounds,
   a trigger: at most forty pieces) moves by a matrix of twelve numbers a piece, which is all that is sent again: each corner
   carries the number of its piece, and the card does the rest,

       p' = A_k p        where the piece k has got to in the gun (actions.ts place)
       P  = O + F p'x + R p'y + U p'z       and the gun in the world: ahead, to its right, up

   so a machine gun with thirty rounds of its belt showing costs one call, as a pistol does.

   TWO MODELS OF EACH. The coarse one is everybody's gun; the close one, with every pin and letter on it, is wanted only in the
   player's own hands or under a camera put close beside a gun. Both are made on another thread (gun-worker.ts), nearest need
   first, so no picture waits for one: until a man's gun is there he holds the old shapes, as he does further off. Only the gun
   in the player's own hands is made on the spot if it must be.

   HOW THE METAL LOOKS. A gun is a dark thing, and a dark thing out of doors is seen by what its surface gives back: a
   phosphate finish a dull grey sheen, bluing the sky, bare steel nearly everything. So each finish (gun-parts.ts STEEL) says
   how much it gives back square on, how rough it is, and whether its shine takes its own colour, and the light is worked out
   for each point from the light the rest of the picture has: the sky and the ground by how the surface is turned, both as far
   as the spot is open to them (each corner carries how open it lies: gun-mesh.ts); the sun where its map says it reaches; the
   lamps and the flashes. A rough surface spreads a highlight and a smooth one gathers it, by one law (Trowbridge and Reitz):

       D(h) = a^2 / (pi ((n.h)^2 (a^2 - 1) + 1)^2)        a the roughness squared, h half way between the eye and the light

   Where edges have rubbed on slings, racks and other men's kit the finish is gone and the steel shows, in patches, never as a
   line round everything. In the rain the metal is wet, and a wet thing is darker and shines more.

   GL.guns = {ready(), frame(), have(key, near), ask(key, near, first), put(key, frame, C, S, options), hands(), depth(M), stats, on} */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!CinderGL.scene||!CinderGL.internal)return;
const GL     =CinderGL,I     =GL.internal,gl     =I.gl,C     =I.core;
if(!gl||!C||!C.LIGHT_GLSL)return;
const VM=()=>(window       ).CinderViewmodels,ACT=()=>(window       ).CinderActions;
const PIECES=48,STEELS=80,BLOCK=3;   // pieces a gun; finishes; the uniform block's binding

const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aPos;         // m, in the gun's own frame
layout(location=1)in vec4 aNor;         // ten bits a number
layout(location=2)in uvec4 aMat;        // its finish, how open it lies, how near an edge, its piece
uniform mat4 uM;                         // the gun's frame to the picture
uniform vec4 uAt[3];                     // the gun's frame to the world, a row an axis
uniform vec4 uPart[${PIECES*3}];
out vec3 vPos;out vec3 vN;out vec3 vO;out vec3 vNo;out vec2 vA;flat out uint vMat;
void main(){
 int k=int(aMat.w)*3;vec4 p=vec4(aPos,1.),a=uPart[k],b=uPart[k+1],c=uPart[k+2];
 vec4 q=vec4(dot(a,p),dot(b,p),dot(c,p),1.);
 vec3 m=vec3(dot(a.xyz,aNor.xyz),dot(b.xyz,aNor.xyz),dot(c.xyz,aNor.xyz));
 vPos=vec3(dot(uAt[0],q),dot(uAt[1],q),dot(uAt[2],q));vN=vec3(dot(uAt[0].xyz,m),dot(uAt[1].xyz,m),dot(uAt[2].xyz,m));
 vO=aPos;vNo=aNor.xyz;vA=vec2(aMat.yz)/255.;vMat=aMat.x;
 gl_Position=uM*q;
}`;
const FS=`#version 300 es
precision highp float;precision highp int;
in vec3 vPos;in vec3 vN;in vec3 vO;in vec3 vNo;in vec2 vA;flat in uint vMat;
/* two rows a finish: its colour as light, what it gives back square on; its roughness, metal or not, how worn, its texture (and
   sixteen for each part of a glow) */
layout(std140)uniform Steel{vec4 uSteel[${STEELS*2}];};
uniform vec2 uGun;                       // a tint (a dead man's gun lies darker), unused
/* (Sparks) a plasma gun's light (gun-plasma.ts; plasma-fx.ts arcOf): [0] its gas's colour, and how many cd/m2 of it; [1] where its row
   of coils starts and ends, how far along the light has got, how high the sight stands over its bore; [2] its gauge's foot and top,
   how much is left; [3] how hot its throat is and how hot its tips, K */
uniform vec4 uArc[4];
${C.LIGHT_GLSL}
out vec4 outColor;
/* an unevenness that belongs to the metal, not to the picture: noise by the place on the gun */
float gh(ivec3 p){uint n=uint(p.x)*1597334677u^uint(p.y)*3812015801u^uint(p.z)*2798796415u;n=(n^(n>>15u))*2246822519u;n^=n>>13u;return float(n&0xffffffu)/16777215.;}
float gn(vec3 p){vec3 f=floor(p);ivec3 i=ivec3(f);f=p-f;f=f*f*(3.-2.*f);
 return mix(mix(mix(gh(i),gh(i+ivec3(1,0,0)),f.x),mix(gh(i+ivec3(0,1,0)),gh(i+ivec3(1,1,0)),f.x),f.y),mix(mix(gh(i+ivec3(0,0,1)),gh(i+ivec3(1,0,1)),f.x),mix(gh(i+ivec3(0,1,1)),gh(i+ivec3(1,1,1)),f.x),f.y),f.z);}
float gt(float v){v=fract(v);return 2.*min(v,1.-v);}
/* what a part of it gives off, as light; a lamp in the hand is kept to what the picture can hold, so that its colour is seen */
vec3 ownLight(float glow,vec3 a,vec3 n,vec3 V){
 if(glow<1.5)return a*glow*3.14*uLookLux;
 vec3 e;
 if(glow<2.5){float at=mix(uArc[1].x,uArc[1].y,uArc[1].z),on=vO.x<uArc[1].x-.02?1.:1.-smoothstep(at-.004,at+.012,vO.x),k=.05+.95*on*step(.01,uArc[1].z);
  e=mix(uArc[0].rgb,vec3(1.),.05*k)*uArc[0].w*k*(.55+1.5*vA.y+.5*pow(1.-max(dot(n,V),0.),2.));}
 else if(glow<3.5){float r=length(vec2(vO.y,vO.z+uArc[1].w)),T=mix(uArc[3].x,uArc[3].y,vO.x>uArc[1].x-.0045?0.:smoothstep(.019,.0265,r));if(T<700.)return vec3(0.);
  e=vec3(1.,.474,.123)*exp(-vec3(23587.,26160.,30942.)*(1./T-1./2300.))*2.4e6*(1.-.35*vA.x);}
 else{float y=(vO.z-uArc[2].x)/(uArc[2].y-uArc[2].x);e=uArc[0].rgb*uArc[2].w*(y<uArc[2].z?1.+2.*smoothstep(.05,0.,uArc[2].z-y):.015);}
 e*=3.14*uLookLux;return e*1.5/(1.5+max(e.r,max(e.g,e.b)));
}
void main(){
 vec4 A=uSteel[vMat*2u],B=uSteel[vMat*2u+1u];
 vec3 n=normalize(vN),V=dot(uHaze.xyz,uHaze.xyz)>0.?normalize(uHaze.xyz-vPos):uView,c0=A.rgb*uGun.x;
 float f0=A.a,ro=B.x,me=B.y,wear=B.z,glow=floor(B.w/16.),pat=B.w-glow*16.,op=vA.x;
 /* WHAT THE HAND WOULD FEEL: grain, wood, moulded and cut chequering, cloth. Each as far as the picture is fine enough to
    hold it: m is how much of the gun a pixel covers, and a texture finer than two pixels is left at its mean */
 float m=max(length(dFdx(vO)),length(dFdy(vO))),k9=1.-smoothstep(.35,.8,m*900.),k1=1.-smoothstep(.35,.8,m*130.);
 float g1=k9>0.?(gn(vO*900.)-.5)*k9:0.,g2=k1>0.?(gn(vO*130.)-.5)*k1:0.;
 ro=clamp(ro+g2*.12,.12,1.);c0*=1.+(pat==4.?.22:.06)*g1+.1*g2;
 if(pat==2.){float f=1.-smoothstep(.4,.9,m*260.),f2=1.-smoothstep(.35,.8,m*900.);c0*=1.03+.5*(gn(vec3(vO.x*14.,vO.y*260.,vO.z*260.+vO.x*9.))-.5)*f+.12*(f2>0.?(gn(vec3(vO.x*60.,vO.y*900.,vO.z*900.))-.5)*f2:0.);}
 else if(pat==5.)c0*=.62+.8*gn(vec3(vO.x*55.+2.*gn(vO*90.),vO.y*55.,vO.z*40.+2.*gn(vO*70.)));
 else if(pat>5.5){float pt=pat>6.5?.0027:.0014,w=abs(vNo.y)>abs(vNo.z)?vO.z:vO.y,f=1.-smoothstep(.3,.7,m/pt);
  c0*=mix(.93,.5+.62*min(1.,1.9*min(gt((vO.x*.87+w*.5)/pt),gt((vO.x*.87-w*.5)/pt))),f);}
 else if(pat==1.||pat==3.){float f=1.-smoothstep(.35,.8,m*2200.);if(f>0.){ivec3 h=ivec3(floor(vO*2200.));n=normalize(n+(vec3(gh(h),gh(h+ivec3(7,0,0)),gh(h+ivec3(0,9,0)))-.5)*(pat==3.?.7:.3)*f);}}
 /* where the finish has rubbed off an edge, in patches */
 if(wear>0.&&vA.y>.3){
  float w=clamp((vA.y*(.25+.75*op)*(.76*gn(vO*31.)+.08*(g2+.5)+.22*(g1+.5))-(.69-.2*wear))*5.,0.,1.)*(.35+.5*wear);
  c0=mix(c0,vec3(.147,.156,.164),w);f0=mix(f0,.5,w);ro=mix(ro,.34,w);me=mix(me,.6,w);
 }
 /* rain on it (uWet, 2 in the rain) */
 float wet=clamp(uWet*.5,0.,1.)*smoothstep(.15,.6,op);
 if(wet>0.){ro=mix(ro,max(.14,ro*.5),wet);c0*=mix(1.,.8,wet*(1.-me));f0=mix(f0,max(f0,.05),wet);}
 vec3 E=sceneLux(vPos,n,0.);              // the lamps, the flashes, the room; leaves the daylight's share here in gDF
 float nv=max(dot(n,V),.02),so=min(1.,op*op+.3*op);vec3 R=reflect(-V,n),tint=me>0.?mix(vec3(1.),c0/max(max(c0.r,c0.g),max(c0.b,1e-4)),me):vec3(1.);
 /* the roughness squared; more of it where the surface turns through a wide angle within the pixel, so that a small round edge
    far off is a steady gleam and not a spark that comes and goes */
 vec3 nx=dFdx(n),ny=dFdy(n);float a2=min(1.,ro*ro*ro*ro+min(.2,.5*(dot(nx,nx)+dot(ny,ny))));
 if(uLook.w>0.&&uLookFx.x>.5){
  vec3 S=uLookSun.xyz;float nl=dot(n,S),vis=nl>0.&&gDF>=.999?lookShadow(vPos,n)*cloudSunT(vPos):0.;nl=max(nl,0.);
  vec3 L=gDF<.999?lookIrrOne(vec3(0.,0.,1.),max(S.z,0.)*gSunT)*gDF*op:lookIrrOne(n,0.)*op+uLookSunCol*(nl*vis*min(1.,op*1.6));
  /* what it gives back of the sky and the ground: along its mirror line, spread by its roughness into the light from that whole
     side */
  vec3 hor=mix(uLookHorA,uLookHorS,.5+.5*dot(R.xy/max(length(R.xy),1e-4),uLookAz.xy));
  vec3 sharp=mix(uLookDown,mix(hor,uLookZen,pow(clamp(R.z,0.,1.),.55)),smoothstep(-.12,.05,R.z));
  float Fv=f0+(max(1.-ro,f0)-f0)*pow(1.-nv,5.);
  vec3 spec=mix(sharp,lookIrrOne(R,0.),ro)*gDF*Fv*(1.-.35*ro);
  if(vis>0.){
   vec3 H=normalize(S+V);float nh=max(dot(n,H),0.),d=nh*nh*(a2-1.)+1.,k=sqrt(a2)*.5;
   spec+=uLookSunCol*(vis*nl*min(30.,a2/(d*d)/(4.*(nv*(1.-k)+k)*(max(nl,.001)*(1.-k)+k)))*(f0+(1.-f0)*pow(1.-max(dot(V,H),0.),5.)));
  }
  if(uLightCount>0)spec+=metalLux(vPos,n,clamp(2./a2-2.,4.,300.))*uLookLux*(f0/.6);
  vec3 c=c0*(1.-.75*me)*(L+E*uLookLux*min(1.,.25+op))+spec*tint*so;
  /* a tritium lamp in a sight: a candela a square metre (EST), nothing by day and the only thing on the gun at night */
  if(glow>0.)c+=ownLight(glow,A.rgb,n,V);
  outColor=vec4(haze(lookEnc(c),vPos),1.);
  return;
 }
 /* the map's plain light and the older pictures': the same colours in their terms */
 vec3 b=lookEnc(c0*(1.-.6*me)),c;
 if(uLook.w>0.)c=lookFace(b,vPos,n)*mix(.5,1.,op);
 else c=b*(bodySunOn()?bodyShade(n):.75+.25*n.z+.05*n.y)*mix(.45,1.,op);
 c+=gunSheen(vPos,n)*tint*so*clamp(f0/.06,.6,5.);
 if(glow>0.&&uLook.w<=0.)c=mix(c,lookEnc(glow<1.5?A.rgb:uArc[0].rgb*min(1.,uArc[0].w)),1.-level(uAmbLux));
 outColor=vec4(haze(finish(c,E),vPos),1.);
}`;
/* for the sun's and the flash's depth maps: where it is, and nothing else */
const FS_DEPTH=`#version 300 es
precision highp float;
void main(){}`;

/* ---- the programs: begun at once, used when the browser has built them ---- */
let prog     =null,depthProg     =null,state=0,ubo     =null;   // 0 not begun, 1 building, 2 built, -1 would not build
function fails(why        ,e      ){state=-1;console.warn('Cinderline: the guns are drawn as their old shapes: '+why,e||'');return false;}
/* Can they be drawn yet? The page draws its first pictures while its scripts are still coming, and the finishes and the table of
   guns come a hundred and fifty scripts after this one. Until they are here the answer is "not yet" and the next picture asks
   again. It is "never" only when the card will not have the shader, or the page has all it is going to have and they are not in it. */
function built(){
 if(state===2)return true;
 if(state<0)return false;
 if(state===0){try{prog=C.program(gl,VS,FS,'guns');depthProg=C.program(gl,VS,FS_DEPTH,'gunsDepth');state=1;}catch(e){return fails('their shader would not build.',e);}return false;}
 const G=(window       ).CinderGunParts;
 if(!G||!VM())return document.readyState==='complete'?fails('gun-parts.js or pov-weapons.js did not come.'):false;
 const X=gl.getExtension('KHR_parallel_shader_compile');
 if(X&&!(gl.getProgramParameter(prog.p,X.COMPLETION_STATUS_KHR)&&gl.getProgramParameter(depthProg.p,X.COMPLETION_STATUS_KHR)))return false;
 try{void prog.u;void depthProg.u;}catch(e){return fails('their shader would not build.',e);}
 if(prog.failed||depthProg.failed||!prog.u.uPart)return fails('their shader would not build.');
 /* the finishes, once */
 const f=new Float32Array(STEELS*8),lin=(v        )=>Math.pow(v,2.2);
 G.STEEL.slice(0,STEELS).forEach((q     ,i        )=>f.set([lin(q.c[0]),lin(q.c[1]),lin(q.c[2]),q.f0,q.rough,q.metal,q.wear,(q.pat|0)+16*Math.round(q.glow||0)],i*8));
 ubo=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,ubo);gl.bufferData(gl.UNIFORM_BUFFER,f,gl.STATIC_DRAW);gl.bindBuffer(gl.UNIFORM_BUFFER,null);
 gl.uniformBlockBinding(prog.p,gl.getUniformBlockIndex(prog.p,'Steel'),BLOCK);
 state=2;
 return true;
}

/* ---- the models: asked for, made elsewhere, put on the card ---- */
                                                                                                                                                       
const CARD                   =new Map();          // key:far -> what is on the card
const WANT                                                     =new Map();
let worker     =null,wBroken=false,busy             =null;
const NONE             =new Set();                 // what could not be made, so that it is not asked for again
const name=(key        ,far        )=>key+':'+far;
/* no other thread after all: it would not start, or its own scripts did not come. What is wanted is made here */
function broke(e     ){wBroken=true;busy=null;if(worker)worker.terminate();worker=null;console.warn('Cinderline: the guns are made on the page.',e||'');here();}
function thread(){
 if(wBroken||typeof Worker==='undefined'||location.protocol==='file:')return null;
 if(worker)return worker;
 try{
  worker=new Worker('gun-worker.js');
  worker.onmessage=(e     )=>{
   const q=e.data,k=name(q.key,q.far);if(q.broken)return broke(q.why);
   busy=null;WANT.delete(k);
   if(!q.m){NONE.add(k);console.warn('Cinderline: the gun '+k+' was not made. '+(q.why||''));}
   else{STATS.made++;STATS.madeMs+=q.ms;READY.push({key: q.key,far: q.far,m: q.m});}
   next();
  };
  worker.onerror=(e     )=>broke(e&&e.message||e);
 }catch(e){wBroken=true;worker=null;}
 return worker;
}
/* one at a time, the first wanted first: what is asked for while one is being made can still go ahead of the rest */
function next(){
 if(busy||!WANT.size)return;
 const w=thread();if(!w)return here();
 let q     =null;for(const v of WANT.values())if(!q||v.first<q.first)q=v;
 const row=VM().order(q.key);if(!row){WANT.delete(name(q.key,q.far));NONE.add(name(q.key,q.far));return next();}
 busy=name(q.key,q.far);w.postMessage({key: q.key,far: q.far,row});
}
const READY       =[];
/* With no other thread (the page opened as a file, where a browser allows none) they are made on this one, with a breath between: each
   man's coarse, and the player's own close one. Other men's close ones, a third of a second each, are done without. */
let soon=false;
function here(){
 for(const [k,v] of WANT)if(!v.far&&v.first)WANT.delete(k);
 if(soon||!WANT.size)return;
 soon=true;setTimeout(()=>{
  soon=false;let q     =null;for(const v of WANT.values())if(!q||v.first<q.first)q=v;if(!q)return;
  const k=name(q.key,q.far),t=performance.now(),m=VM().mesh(q.key,q.far);WANT.delete(k);
  if(m){STATS.made++;STATS.madeMs+=performance.now()-t;READY.push({key: q.key,far: q.far,m});}else NONE.add(k);
  here();
 },40);
}
function ask(key        ,near         ,first=5){
 const far=near?0:1,k=name(key,far);if(CARD.has(k)||NONE.has(k))return;
 const w=WANT.get(k);if(w){if(first<w.first)w.first=first;}
 else if(!READY.some(r=>r.key===key&&r.far===far))WANT.set(k,{key,far,first});
 next();
}
/* a model's corners and triangles sent to the card. Its parts are read first (pov-weapons.ts parts: where the gas leaves, where his
   hands go), and then the page keeps no copy */
function send(key        ,far        ,m     )       {
 const V=VM(),vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,m.buf,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.INT_2_10_10_10_REV,true,20,12);
 gl.enableVertexAttribArray(2);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,20,16);
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.idx,gl.STATIC_DRAW);
 gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
 const h       ={key,far,vao,vb,ib,count: m.idx.length,type: m.idx instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,tris: m.tris,np: Math.min(PIECES,m.parts.length),
  pieces: V.pieces(m),used: I.frame,bytes: m.buf.byteLength+m.idx.byteLength};
 CARD.set(name(key,far),h);STATS.bytes+=h.bytes;
 return h;
}
function take(q     ){
 const V=VM();if(CARD.has(name(q.key,q.far)))return;
 V.give(q.key,q.far,q.m);if(q.far)V.parts(q.key);
 send(q.key,q.far,q.m);V.letGo(q.key,q.far);
}
/* The model to draw: the close one if it is wanted and there, else the coarse. `now`: the gun in the player's own hands, made on
   the spot if the other thread has not got to it */
function model(key        ,near         ,now         )            {
 if(near){const h=CARD.get(name(key,0));if(h)return h;ask(key,true,now?0:3);}
 const h=CARD.get(name(key,1));if(h)return h;
 if(!now){ask(key,false,2);return null;}
 const V=VM(),m=V.mesh(key,1);if(!m)return null;
 WANT.delete(name(key,1));V.parts(key);const g=send(key,1,m);V.letGo(key,1);return g;
}
/* The close ones are a megabyte and more each: those not looked at for a while go when there are more than a few. */
const KEEP=8,IDLE=600;
function tidy(){
 let n=0;for(const h of CARD.values())if(!h.far)n++;
 if(n<=KEEP)return;
 for(const [k,h] of CARD)if(!h.far&&I.frame-h.used>IDLE){gl.deleteBuffer(h.vb);gl.deleteBuffer(h.ib);gl.deleteVertexArray(h.vao);CARD.delete(k);STATS.bytes-=h.bytes;if(--n<=KEEP)return;}
}

/* ---- a picture's guns ---- */
                                                                                                           
const world         =[],held         =[];let nWorld=0,nHeld=0,frame=-1;
const STATS     ={guns:0,tris:0,calls:0,made:0,madeMs:0,bytes:0,get card(){return CARD.size;},get wanted(){return WANT.size;}};
let mustered     =null;const HUNG=['laser','light','grip'];
function begin(){
 if(frame===I.frame)return;
 frame=I.frame;nWorld=nHeld=0;
 /* one model a picture is sent to the card: a millisecond or so of it */
 if(READY.length)take(READY.shift());
 if((frame&255)===0)tidy();
 muster();
}
/* A battle's guns asked for as it opens: the player's own man's first, then the rest as they stand in the roll. */
function muster(){
 const s     =(window       ).sim,V=VM();if(!s||!s.units||!V||mustered===s)return;
 mustered=s;
 const own=s.units.find((u     )=>u.possessed);
 for(const u of own?[own].concat(s.units):s.units){
  if(!u||!u.weaponId)continue;
  const k0=V.key(u.weaponId,u.weapon);if(!V.SPECS[k0]||k0!==u.weaponId)continue;
  const f=s.fitOf&&s.fitOf(u),k=f&&V.fit?V.fit(k0,f.optic||'iron'):k0;ask(k,false,u===own?1:4);
  /* and what hangs on it (gun-kit.ts); a torch that is taped on waits for its gun, whose outline it needs */
  if(f)for(const w of HUNG)if(f[w])ask('kit:'+(w==='light'?f.light:w),false,u===own?2:6);
  /* (By their own light 7.422) and the lamps he wears (lamp-kit.ts) */
  const SS=(window       ).CinderSim.Simulation;if(SS.lampsOf)for(const q of SS.lampsOf(s,u))if(q.at!=='gun')ask(q.key==='hand'?'kit:torch':'kit:'+q.key+(q.key==='angle'&&q.red?':red':''),false,u===own?2:6);
 }
 /* and those on its vehicles and under its aircraft (lamp-mounts.ts) */
 const LM=(window       ).CinderSim.Simulation.lampMountModel;
 if(LM&&LM.on){for(const v of s.vehicles||[]){const q=LM.spot[v.vehicleClass];if(q)ask(q.ring?'kit:spot':'kit:pillar',false,6);}
  if((s.rotors||[]).some((h     )=>h.type&&h.type.role==='transport'))ask('kit:heli',false,6);}
}
function slot(L         ,n        )       {return L[n]||(L[n]={h: null       ,at: new Float32Array(12),part: new Float32Array(PIECES*12),tint: 1,arc: null,lit: false});}
/* A gun of this picture. fr {O, F, R, U}: where its sight line begins, its ahead, its right, its up. C, S: the action's state and
   its row, for its moving pieces (actions.ts place); with no C it is at rest. o: hands (it is in the player's own hands: the
   hands' own picture), near (the close model), only (a tag or several: just those pieces), hide (a tag left out), noMag, back
   (its bolt or slide held back, m), tint, later (even in his own hands it can wait for the other thread). False if its model is
   not there yet. */
function put(key        ,fr     ,Cn     ,S     ,o     )         {
 if(api.on===false||!built())return false;
 begin();
 const mine=!!(o&&o.hands),h=model(key,!!(o&&o.near),mine&&!o.later);if(!h)return false;
 const A=ACT();if(!A)return false;
 h.used=I.frame;
 const e=mine?slot(held,nHeld++):slot(world,nWorld++),a=e.at,p=e.part;
 e.h=h;e.tint=o&&o.tint||1;
 /* (Sparks) a gun that has a light of its own: as it is at this moment, or out */
 if(e.lit=!!(o&&o.arc))(e.arc||(e.arc=new Float32Array(16))).set(o.arc);
 for(let i=0;i<3;i++){a[i*4]=fr.F[i];a[i*4+1]=fr.R[i];a[i*4+2]=fr.U[i];a[i*4+3]=fr.O[i];}
 const only=o&&o.only||null,hide=o&&o.hide||null,back=o&&o.back||0;
 for(const q of h.pieces){
  if(q.i>=PIECES)continue;
  const t=q.tag;let L     =null;
  /* (in his own hands a sight's glass is where its picture goes: gl-world.ts draws that) */
  if(only?(Array.isArray(only)?!only.includes(t):t!==only):!!t&&(t===hide||mine&&t==='lens'||o&&o.noMag&&(t==='mag'||t==='follower'||t==='top')))L=A.HIDE;
  else if(t&&Cn)L=A.place(q,Cn,S);
  else if(back&&(t==='bolt'||t==='slide'||t==='boltBody'))L=BACK(back);
  A.matrix(L,p,q.i*12);
 }
 return true;
}
const BM=[{d:[0,0,0]}],BACK=(b        )=>{BM[0].d[0]=-b;return BM;};

/* the camera's matrix M (column by column) times the gun's frame, in doubles: a gun six kilometres out is drawn as finely as one
   at the map's corner. Its determinant says which way round a triangle is seen. */
const MG=new Float32Array(16),D=new Float64Array(16);
function framed(M     ,a              ){
 for(let c=0;c<4;c++){const x=a[c],y=a[4+c],z=a[8+c],w=c===3?1:0;for(let r=0;r<4;r++)D[c*4+r]=M[r]*x+M[4+r]*y+M[8+r]*z+M[12+r]*w;}
 MG.set(D);
}
function det(m              ){
 const b0=m[0]*m[5]-m[1]*m[4],b1=m[0]*m[6]-m[2]*m[4],b2=m[0]*m[7]-m[3]*m[4],b3=m[1]*m[6]-m[2]*m[5],b4=m[1]*m[7]-m[3]*m[5],b5=m[2]*m[7]-m[3]*m[6];
 const c0=m[8]*m[13]-m[9]*m[12],c1=m[8]*m[14]-m[10]*m[12],c2=m[8]*m[15]-m[11]*m[12],c3=m[9]*m[14]-m[10]*m[13],c4=m[9]*m[15]-m[11]*m[13],c5=m[10]*m[15]-m[11]*m[14];
 return b0*c5-b1*c4+b2*c3+b3*c2-b4*c1+b5*c0;
}
/* is any of it in the picture: a ball of .75 m round a point half a metre ahead of its rear sight, against the picture's sides */
function seen(){
 const x=D[0]*.3+D[12],y=D[1]*.3+D[13],w=D[3]*.3+D[15],r=.75;
 const rx=r*Math.hypot(D[0],D[4],D[8]),ry=r*Math.hypot(D[1],D[5],D[9]),rw=r*Math.hypot(D[3],D[7],D[11]);
 return w>-rw&&x-rx<w+rw&&x+rx>-w-rw&&y-ry<w+rw&&y+ry>-w-rw;
}
const DARK=new Float32Array(16);
function run(L         ,n        ,M     ,depthOnly         ){
 if(frame!==I.frame||!n||state!==2)return;
 const p=depthOnly?depthProg:prog,u=p.u;
 gl.useProgram(p.p);
 if(!depthOnly){I.setCommon(p,true);gl.bindBufferBase(gl.UNIFORM_BUFFER,BLOCK,ubo);gl.disable(gl.BLEND);gl.depthMask(true);}
 gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);let round=0,arcs=true;
 for(let i=0;i<n;i++){
  const e=L[i],h=e.h;framed(M,e.at);if(!seen())continue;
  /* the camera of the picture's own library sees a solid's outside anticlockwise with a matrix of negative determinant */
  const w=det(D)<0?gl.CCW:gl.CW;if(w!==round){gl.frontFace(w);round=w;}
  gl.uniformMatrix4fv(u.uM,false,MG);gl.uniform4fv(u.uPart,e.part,0,h.np*12);
  if(!depthOnly){gl.uniform4fv(u.uAt,e.at);gl.uniform2f(u.uGun,e.tint,0);if(e.lit||arcs){gl.uniform4fv(u.uArc,e.lit?e.arc:DARK);arcs=e.lit;}STATS.guns++;STATS.tris+=h.tris;}
  gl.bindVertexArray(h.vao);gl.drawElements(gl.TRIANGLES,h.count,h.type,0);STATS.calls++;
 }
 gl.disable(gl.CULL_FACE);gl.frontFace(gl.CCW);gl.bindVertexArray(null);
}
const api     ={
 /* the switch a comparison is made with: off, every gun is as it was drawn before */
 on:true,
 ready(){return api.on!==false&&built();},
 /* once a picture, guns in sight or not (gl-world.ts): what was made since the last one goes to the card, and a battle's guns are
    asked for as it opens. Left to the first gun drawn it never came, since a gun is not drawn till its model is here. */
 frame(){if(api.on!==false&&built())begin();},
 have(key        ,near          ){return CARD.has(name(key,near?0:1));},
 ask,put,
 /* the player's own gun, in the hands' own picture (gl-world.ts drawGL), by that picture's matrix */
 hands(M     ){run(held,nHeld,M,false);},
 /* the sun's and the flash's depth maps: the guns as that light sees them */
 depth(M     ){run(world,nWorld,M,true);},
 /* and in their colours, for a cockpit's probe (gl-world.ts probeDraw) */
 colour(M     ){run(world,nWorld,M,false);},
 /* how many pixels a metre a gun must have for the close model: about the width of the picture for a carbine */
 close:900,
 stats:STATS,
 get state(){return state;},
 get shown(){return{world: nWorld,held: nHeld};}};
GL.guns=api;
built();
GL.scene.add('opaque',()=>{run(world,nWorld,I.MVP,false);},'the guns');
})();
