/* GENERATED from src/places-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Headquarters 4.9 — the places, drawn: the furniture as what it is, roofs over a man's head when he is looking
   through his own eyes, and the people of the base posed for what they are doing.

   The base, the depot and the Wing (places.js) are battle ground, so the battlefield renderer draws them: the
   walls, the ground, the light, the men. What it did not have was anything to draw a desk with — a box is a
   box — nor a man sitting at one. This file adds both, in the renderer's own way:

     FURNITURE   One static mesh, built once per place, in the renderer's lighting (the sun, the sky, the
                 power model's lux, the point lights): desks with their chairs, the map table, beds made up,
                 the signals sets with their dials lit, racks of stores, a hull on its blocks, the generator,
                 the mast and its guys, the flag, the wire along the wall. A dial, a lit panel, a screen gives
                 its own light to the eye, which is what makes a room at night look worked in.
     FLOORS      Lino, tile and concrete by what a room is.
     ROOFS       In the map view the buildings are open, so the rooms can be seen into, which is how every
                 building in the game is drawn. From a man's eyes they have roofs and ceilings: walking down
                 the corridor of the headquarters block is walking down a corridor.
     PEOPLE      Sat at a desk writing, at a set with the headphones on, at a table eating; lying in a bed;
                 stood at the bench working, bent over a bed, leaning on the map; on a knee at a hull; stood
                 to attention on the square; walking with his arms swinging and no rifle. A sentry keeps his.
                 Out of fighting order: no helmet and no webbing indoors — a beret or a cap — and the ward in
                 its own clothes.

   Presentation only. Nothing here touches the simulation. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!CinderGL.scene||!CinderGL.internal||!window.CinderRagdoll)return;
const GL=CinderGL,I=GL.internal,gl=I.gl,C=I.core,RD=window.CinderRagdoll,J=RD.J;
GL.drawnBy=Object.assign(GL.drawnBy||{},{place:true});
/* The airbase 7.23: a prop or a piece of decor of a kind this file does not know is offered to these tables before it is
   drawn as a plain box (a prop) or left out (decor), so another file that brings a kind of its own draws it into the
   same mesh and the same light: drawer(mesh, record, z, GL.internal), z the ground under it (and a prop's own height
   over that). A prop's drawer is handed the roofs' mesh fifth, for whatever of it is a roof. */
GL.placePropKinds=GL.placePropKinds||{};GL.placeDecorKinds=GL.placeDecorKinds||{};

/* ==== people ================================================================================================ */

function hashS(s     ){let n=2166136261;s=String(s);for(let i=0;i<s.length;i++){n^=s.charCodeAt(i);n=Math.imul(n,16777619);}return n>>>0;}
const SIZE=new WeakMap();
function sizeOf(u     ){let b=SIZE.get(u);if(!b){const n=(u.person&&u.person.name)||'#'+u.id,h=hashS(n);b={h:.95+((h%1000)/1000)*.1,seed:(h>>>10)%1000/100};SIZE.set(u,b);}return b;}
/* His own frame: forward along `face`, left across him, up. */
function framer(out     ,x     ,y     ,g     ,face     ,hs     ){
 const Fx=Math.cos(face),Fy=Math.sin(face),Lx=Fy,Ly=-Fx;   // (Right-handed) his left, as ragdoll.ts livingPoseTrunk
 return(i     ,fw     ,lf     ,z     )=>{out[i*3]=x+(Fx*fw+Lx*lf)*hs;out[i*3+1]=y+(Fy*fw+Ly*lf)*hs;out[i*3+2]=g+z*hs;};
}
function legsStanding(P     ){
 P(J.pelvis,0,0,.95);P(J.lHi,0,.1,.91);P(J.rHi,0,-.1,.91);
 P(J.lKn,.02,.11,.5);P(J.rKn,.02,-.11,.5);P(J.lFo,0,.13,.05);P(J.rFo,0,-.13,.05);
}
function weaponAtHands(out     ){
 for(let k=0;k<3;k++){out[J.butt*3+k]=out[J.rHa*3+k];out[J.muzzle*3+k]=out[J.lHa*3+k];}
}
const SIT_LEGS=(P     )=>{P(J.pelvis,-.06,0,.5);P(J.lHi,-.03,.1,.49);P(J.rHi,-.03,-.1,.49);
 P(J.lKn,.4,.11,.51);P(J.rKn,.4,-.11,.51);P(J.lFo,.46,.13,.05);P(J.rFo,.46,-.13,.05);};
function ground(u     ){return I.hAt(u.x,u.y);}
/* How many joints a pose holds (three numbers each), from the table of them. */
const NJ=Math.max(...Object.values(J)       )+1;
/* The airbase 7.23: a station can be at a height. The battle has one storey, so a controller in the tower's cab stands
   on the ground under it as far as the battle goes, and it says how far above that he is (u.routine.z, metres; nothing
   or 0 for everybody else). He is drawn that much higher, whatever he is doing, and what comes back is the floor under
   his boots, which is where his shadow is laid and what his eye is measured from.
   (Aboard the Stork 7.104) `at` lays a man sat at his work somewhere the map's ground is not under him (a console in an
   aircraft's cabin, aew-cabin.ts, in the cabin's own frame): at.x, at.y and at.g his place and the floor under him in that
   frame, at.R his routine there (pose, face, at), at.head where his head is turned; the same poses, the same numbers. */
GL.routinePose=function(u     ,out     ,poseLiving     ,at     ){
 const R=at&&at.R||u.routine,pose=R.pose||'walk';
 const t=(window.sim?sim.time:0),b=sizeOf(u),hs=b.h;
 /* Up and about: the battle's own walk, and the arms his own. */
 if(pose==='walk'||pose==='stand'||pose==='sentry'||!R.at&&!['attention','sit','eat','read','type','lie','kneel','work','tend','lean'].includes(pose)){
  const g=poseLiving(u,out);
  /* (Keyed 7.116) his hands at his headset, his switch or his panel are the battle's (hands.js strokes, drawn by the living
     pose from the sites), not hanging free */
  /* (Ear kit 7.284) nor at any other act of his hands (hands.js): the range's shooter putting his ear defenders on, or
     at his radio, was drawn with his arms hanging while the battle had them at his ears */
  if(R.unarmed&&!headsetAct(u)&&!(u.hands&&u.hands.act))armsFree(out,u,pose==='walk');
  R.legYaw=null;
  if(R.z){for(let i=2;i<NJ*3;i+=3)out[i]+=R.z;return g+R.z;}
  return g;
 }
 const face=R.face??u.angle??0,g=at?at.g:R.z?ground(u)+R.z:ground(u);
 R.legYaw=face;
 const P=framer(out,at?at.x:u.x,at?at.y:u.y,g,face,hs);
 const breath=Math.sin(t*1.5+b.seed)*.006;
 switch(pose){
  case'lie':{
   /* On his back on the bed, his head on the pillow at the wall end, his arms down his sides. */
   const top=R.top??.55;
   P(J.head,.82,0,top+.2);P(J.chest,.5,0,top+.15+breath);P(J.pelvis,-.03,0,top+.12);
   P(J.lSh,.52,.2,top+.13);P(J.rSh,.52,-.2,top+.13);P(J.lEl,.24,.27,top+.1);P(J.rEl,.24,-.27,top+.1);
   P(J.lHa,0,.25,top+.11);P(J.rHa,-.02,-.24,top+.11);
   P(J.lHi,-.05,.1,top+.12);P(J.rHi,-.05,-.1,top+.12);P(J.lKn,-.5,.11,top+.14);P(J.rKn,-.5,-.11,top+.14);
   P(J.lFo,-.95,.12,top+.14);P(J.rFo,-.95,-.12,top+.14);
   R.legYaw=face+Math.PI;
   break;
  }
  case'kneel':{
   /* On one knee at the side of a hull, both hands in at the running gear. */
   const w=Math.sin(t*2.3+b.seed)*.05;
   P(J.pelvis,-.12,0,.5);P(J.chest,.16,0,.93);P(J.head,.29,0,1.1);
   P(J.lSh,.14,.19,.91);P(J.rSh,.14,-.19,.91);P(J.lEl,.36,.24,.7);P(J.rEl,.36,-.24,.72);
   P(J.lHa,.55,.13+w,.62);P(J.rHa,.56,-.12,.6-w);
   P(J.lHi,-.12,.1,.48);P(J.rHi,-.12,-.1,.48);P(J.lKn,.3,.14,.44);P(J.lFo,.3,.16,.05);P(J.rKn,.02,-.15,.07);P(J.rFo,-.42,-.16,.06);
   break;
  }
  case'attention':{
   legsStanding(P);
   P(J.chest,0,0,1.42+breath);P(J.head,.02,0,1.64);P(J.lSh,-.01,.2,1.39);P(J.rSh,-.01,-.2,1.39);
   P(J.lEl,-.01,.24,1.1);P(J.rEl,-.01,-.24,1.1);P(J.lHa,.01,.23,.82);P(J.rHa,.01,-.23,.82);
   R.legYaw=face;
   break;
  }
  case'work':case'tend':case'lean':{
   legsStanding(P);
   const bend=pose==='tend'?.2:pose==='lean'?.15:.07,top=pose==='tend'?.72:.95;
   P(J.chest,bend,0,1.4-bend*.3+breath);P(J.head,bend+.12,0,1.58-bend*.4);
   P(J.lSh,bend-.01,.19,1.37-bend*.3);P(J.rSh,bend-.01,-.19,1.37-bend*.3);
   const w=Math.sin(t*(pose==='work'?2.6:1.1)+b.seed);
   if(pose==='lean'){
    /* One hand on the table, the other on the map. */
    P(J.lEl,bend+.22,.27,1.12);P(J.lHa,.44,.18,top);
    P(J.rEl,bend+.25,-.24,1.15);P(J.rHa,.55+.08*Math.sin(t*.6+b.seed),-.12+.1*Math.sin(t*.43),top+.03);
   }else{
    P(J.lEl,bend+.2,.25,1.1-bend*.4);P(J.rEl,bend+.2,-.25,1.1-bend*.4);
    P(J.lHa,.42+.03*w,.13,top+.02*w);P(J.rHa,.43-.03*w,-.12,top-.02*w);
   }
   break;
  }
  default:{
   /* Sat down: at a desk writing, at a set with the headphones on, reading, eating, or just sat. */
   SIT_LEGS(P);
   const lean=pose==='type'?.08:pose==='sit'&&R.at?.1:.03;
   P(J.chest,.02+lean,0,.97+breath);P(J.head,.06+lean*1.4,0,1.2);
   P(J.lSh,.01+lean,.19,.94);P(J.rSh,.01+lean,-.19,.94);
   if(pose==='type'){
    const f=Math.sin(t*9+b.seed)*.012;
    P(J.lEl,.22,.25,.83);P(J.rEl,.22,-.25,.83);P(J.lHa,.46,.15,.8+f);P(J.rHa,.46,-.15,.8-f);
   }else if(pose==='read'){
    P(J.lEl,.18,.24,.8);P(J.rEl,.18,-.24,.8);P(J.lHa,.36,.11,.93);P(J.rHa,.36,-.11,.93);
   }else if(pose==='eat'){
    const c=(t*.17+b.seed)%1,up=c<.18?Math.sin(c/.18*Math.PI):0;
    P(J.lEl,.24,.25,.8);P(J.lHa,.42,.13,.78);
    P(J.rEl,.2,-.26,.82+up*.12);P(J.rHa,.42-up*.28,-.14+up*.08,.78+up*.34);
   }else if(R.at){
    /* Writing: the pen hand moving along the line. */
    const s=Math.sin(t*1.7+b.seed)*.06;
    P(J.lEl,.24,.25,.81);P(J.rEl,.24,-.24,.81);P(J.lHa,.44,.14,.79);P(J.rHa,.45,-.08+s,.79);
   }else{
    P(J.lEl,.14,.26,.68);P(J.rEl,.14,-.26,.68);P(J.lHa,.32,.13,.6);P(J.rHa,.32,-.13,.6);
   }
  }
 }
 /* (Keyed 7.116) His hands at his headset or his set (headset.ts acts: the press-to-talk, a switch on his set, his earcup),
    by the battle's own strokes with the sites put on this figure, from where his hands rest at the desk and back. */
 if(pose!=='lie'&&headsetAct(u)){
  const HSM=CinderSim.Simulation.headsetModel,jp=(j     )=>[out[j*3],out[j*3+1],out[j*3+2]];
  const H=HSM.handsOn&&HSM.handsOn(window.sim,u,t,out,J,face,null,{deskR:jp(J.rHa),deskL:jp(J.lHa)},RP_H);
  if(H){const L=.3*hs,rx=-Math.sin(face),ry=Math.cos(face);
   /* (Right-handed) his right hand (H[0..2]) on his right arm, its elbow out to his right */
   HSM.armTo(out,J.rSh,J.rEl,J.rHa,[H[0],H[1],H[2]],L,L,rx,ry);HSM.armTo(out,J.lSh,J.lEl,J.lHa,[H[3],H[4],H[5]],L,L,-rx,-ry);}
 }
 /* The head turns as the simulation turns it, within what a neck allows. */
 const hd=at&&at.head!=null?at.head:u.head;
 if(hd!=null&&pose!=='lie'){
  const d=Math.max(-1.1,Math.min(1.1,Math.atan2(Math.sin(hd-face),Math.cos(hd-face))));
  if(Math.abs(d)>.02){const cx=out[J.chest*3],cy=out[J.chest*3+1],dx=out[J.head*3]-cx,dy=out[J.head*3+1]-cy,c=Math.cos(d),s=Math.sin(d);
   out[J.head*3]=cx+dx*c-dy*s;out[J.head*3+1]=cy+dx*s+dy*c;}
 }
 weaponAtHands(out);
 return g;
};
const RP_H=[0,0,0,0,0,0];
/* (Keyed 7.116) a man at one of headset.ts's acts (the press-to-talk, his panel, his headset, his keys, his boom) */
function headsetAct(u     ){const h=u&&u.hands,HS=window.CinderSim&&CinderSim.Simulation.headsetModel;return !!(h&&HS&&HS.acts&&HS.acts[h.act]);}
/* Walking with nothing in his hands: the arms swing against the legs; standing, they hang. */
function armsFree(out     ,u     ,walking     ){
 const f=u.angle||0,Fx=Math.cos(f),Fy=Math.sin(f),Lx=Fy,Ly=-Fx;   // (Right-handed) his left
 const px=out[J.pelvis*3],py=out[J.pelvis*3+1];
 const fwd=(j     )=>(out[j*3]-px)*Fx+(out[j*3+1]-py)*Fy;
 const swingL=walking?fwd(J.rFo)*.55:0,swingR=walking?fwd(J.lFo)*.55:0;
 for(const [sh,el,ha,side,sw] of [[J.lSh,J.lEl,J.lHa,1,swingL],[J.rSh,J.rEl,J.rHa,-1,swingR]]){
  const sx=out[sh*3],sy=out[sh*3+1],sz=out[sh*3+2];
  const ex=sx+Fx*sw*.45+Lx*side*.05,ey=sy+Fy*sw*.45+Ly*side*.05,ez=sz-.29;
  const hx=sx+Fx*(sw+.04)+Lx*side*.04,hy=sy+Fy*(sw+.04)+Ly*side*.04,hz=sz-.58+Math.abs(sw)*.12;
  out[el*3]=ex;out[el*3+1]=ey;out[el*3+2]=ez;out[ha*3]=hx;out[ha*3+1]=hy;out[ha*3+2]=hz;
 }
 weaponAtHands(out);
}
/* Out of fighting order: no helmet, no webbing, no pack — a cap; the ward in hospital blue. */
const DRESS=new WeakMap();
const CIVVY={jacket:['#6b5b4b','#4a5560','#7a6f5a','#5b3f3a','#3f4a3f','#8a8478','#2f3540','#9a6a3a','#6e3b3b','#55606b'],
 trousers:['#3a3d45','#4b5568','#5a5148','#2c2c2c','#6d6a60','#41474f']};
GL.routineDress=function(K     ,u     ){
 const mode0=u.routine.unarmed?(u.routine.dress||'barracks'):null;
 if(!mode0)return K;
 /* (Keyed 7.116) a man at a set with his headset on (the battle's: u.headgear, a controller on watch) wears it, not a cap */
 const hs=u.headgear==='headset',mode=hs?mode0+':hs':mode0;
 let m=DRESS.get(K);if(!m){m={};DRESS.set(K,m);}
 if(m[mode])return m[mode];
 /* (Dressed) what he has on over his limbs (kit.ts KM.clothes), the field dressOf's dress carries, so the map's figure draws
    him as thick as he is in it: a townsman in his own clothes 'civil' (as town-lod.ts draws the same person as a row), the
    ward's patients in their hospital clothes as loose as issue, and a man out of fighting order in what his own dress says
    he wears under it (his issue; a crewman's coverall, a guest's own clothes), for only his fighting kit is taken off. His
    limbs found again for this dress (limbs: gl-world.js limbsFor keeps them on the dress it is given, so not the cache of
    the dress this one is made from, which was found for its clothes), and whose they are (who: his body sets them). */
 const wears=mode0==='civilian'?'civil':mode0==='ward'?'issue':K.clothes||'issue';
 const d={...K,vest:null,pouch:null,pack:null,helmet:null,rim:null,camoH:0,nvg:false,glove:null,pad:null,head:mode==='ward'?null:'cap',
  clothes:wears,limbs:null,who:u};
 if(mode==='ward'){d.jacket=I.col('#9eb0bb');d.trousers=I.col('#8fa1ac');d.camoJ=0;d.camoT=0;d.tape=null;}
 /* The people of a town (outbreak.js): whatever they were wearing when they went into hiding — a coat, a jumper,
    jeans or work trousers, bareheaded or a cap — each their own, from who they are. */
 if(mode==='civilian'){
  const h=(Math.imul((u.id|0)+1,2654435761)>>>0)/4294967296,h2=(Math.imul((u.id|0)+7,1597334677)>>>0)/4294967296;
  d.jacket=I.col(CIVVY.jacket[Math.floor(h*CIVVY.jacket.length)]);d.trousers=I.col(CIVVY.trousers[Math.floor(h2*CIVVY.trousers.length)]);
  d.camoJ=0;d.camoT=0;d.tape=null;d.head=h2<.3?'cap':null;
 }
 if(hs)d.head='headset';
 m[mode]=d;return d;
};

/* ==== the furniture mesh ==================================================================================== */

const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in float aE;
uniform mat4 uMVP;
out vec3 vPos;out vec3 vN;out vec4 vC;out float vE;
void main(){vPos=aP;vN=aN;vC=aC;vE=aE;gl_Position=uMVP*vec4(aP,1.);}`;
const FS=`#version 300 es
precision highp float;
in vec3 vPos;in vec3 vN;in vec4 vC;in float vE;
${C.LIGHT_GLSL}
out vec4 outColor;
void main(){
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 float sun=max(dot(n,normalize(vec3(-.67,-.08,.72))),0.);
 float shade=.52+.4*sun+.1*clamp(n.z,0.,1.);
 vec3 c=finish(vC.rgb*shade,sceneLux(vPos,n,0.))+vC.rgb*vE;
 outColor=vec4(haze(c,vPos),vC.a);
}`;
let prog=null;
try{prog=C.program(gl,VS,FS,'places');}catch(e){console.warn('Cinderline: the places shader is unavailable.',e);}

const RGB=new Map();
function rgb(h     ){let v=RGB.get(h);if(v)return v;const s=h.replace('#','');v=[parseInt(s.slice(0,2),16)/255,parseInt(s.slice(2,4),16)/255,parseInt(s.slice(4,6),16)/255];RGB.set(h,v);return v;}
function Mesh(         ){this.v=[];}
Mesh.prototype.vert=function(x     ,y     ,z     ,n     ,c     ,e     ){this.v.push(x,y,z,n[0],n[1],n[2],c[0],c[1],c[2],1,e||0);};
Mesh.prototype.quad=function(a     ,b     ,c2     ,d     ,n     ,col     ,e     ){const c=rgb(col);this.vert(...a,n,c,e);this.vert(...b,n,c,e);this.vert(...c2,n,c,e);this.vert(...a,n,c,e);this.vert(...c2,n,c,e);this.vert(...d,n,c,e);};
/* A box at (cx,cy) on the ground at z0, w along its own x, d along its own y, turned by yaw. */
Mesh.prototype.box=function(cx     ,cy     ,z0     ,w     ,d     ,h     ,yaw     ,col     ,e     ,top     ){
 /* A colour where the glow goes is the top's colour: box(…, side, top). */
 if(typeof e==='string'){top=e;e=0;}
 const c=Math.cos(yaw||0),s=Math.sin(yaw||0),hw=w/2,hd=d/2,z1=z0+h;
 const P=(lx     ,ly     ,z     )=>[cx+lx*c-ly*s,cy+lx*s+ly*c,z];
 const N=(lx     ,ly     )=>[lx*c-ly*s,lx*s+ly*c,0];
 const p00=P(-hw,-hd,0),p10=P(hw,-hd,0),p11=P(hw,hd,0),p01=P(-hw,hd,0);
 const at=(p     ,z     )=>[p[0],p[1],z];
 this.quad(at(p00,z1),at(p10,z1),at(p11,z1),at(p01,z1),[0,0,1],top||col,e);
 this.quad(at(p00,z0),at(p10,z0),at(p10,z1),at(p00,z1),N(0,-1),col,e);
 this.quad(at(p10,z0),at(p11,z0),at(p11,z1),at(p10,z1),N(1,0),col,e);
 this.quad(at(p11,z0),at(p01,z0),at(p01,z1),at(p11,z1),N(0,1),col,e);
 this.quad(at(p01,z0),at(p00,z0),at(p00,z1),at(p01,z1),N(-1,0),col,e);
};
/* A rod from one point to another, square in section. */
Mesh.prototype.rod=function(a     ,b     ,t     ,col     ,e     ){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||1;
 let ux=dx/L,uy=dy/L,uz=dz/L;
 let px=-uy,py=ux,pz=0;let pl=Math.hypot(px,py,pz);if(pl<1e-3){px=1;py=0;pz=0;pl=1;}px/=pl;py/=pl;pz/=pl;
 const qx=uy*pz-uz*py,qy=uz*px-ux*pz,qz=ux*py-uy*px,h=t/2;
 const corner=(p     ,sa     ,sb     )=>[p[0]+(px*sa+qx*sb)*h,p[1]+(py*sa+qy*sb)*h,p[2]+(pz*sa+qz*sb)*h];
 const S=[[1,1],[-1,1],[-1,-1],[1,-1]];
 for(let i=0;i<4;i++){const [a1,b1]=S[i],[a2,b2]=S[(i+1)%4];
  const n=[px*(a1+a2)/2+qx*(b1+b2)/2,py*(a1+a2)/2+qy*(b1+b2)/2,pz*(a1+a2)/2+qz*(b1+b2)/2];
  this.quad(corner(a,a1,b1),corner(a,a2,b2),corner(b,a2,b2),corner(b,a1,b1),n,col,e);}
};

const FLOOR     ={corridor:'#8f8e86',hall:'#8a8578',reception:'#a6a8a1',ops:'#857a66',intel:'#857a66',cyber:'#7e8082',oc:'#7d6b55',duty:'#857a66',
 signals:'#7f7b6f',briefing:'#80735f',orderly:'#857a66',registry:'#857a66',ward:'#b4b8b0',treatment:'#babdb6',medstore:'#a9aba4',
 qmstore:'#8b8d88',counter:'#8b8d88',qmoffice:'#857a66',dorm1:'#7c705d',dorm2:'#7c705d',kitchen:'#a3a59c',dining:'#86775f',
 genshed:'#77796f',workshop:'#8a8c87',benchroom:'#86887f',mtoffice:'#857a66',guardroom:'#80776a'};

function buildPlace(){
 const PL=sim.place,M=new (Mesh       )(),R=new (Mesh       )();
 const g=(x     ,y     )=>I.hAt(x,y);
 /* (the cab 7.25) what the tower's cab tells the page of its fittings is told again by each mesh that has a cab */
 GL.towerCabFittings=null;
 /* Floors. */
 for(const r of Object.values     (PL.rooms)){
  if(!r.inside)continue;
  const z=g(r.cx,r.cy)+.015,c=FLOOR[r.key]||'#867c6c';
  M.quad([r.x0,r.y0,z],[r.x1,r.y0,z],[r.x1,r.y1,z],[r.x0,r.y1,z],[0,0,1],c);
 }
 /* Roofs, and the ceilings under them: drawn from a man's eyes only. */
 for(const b of sim.buildings){
  if(!b.place||!b.roofed)continue;
  let top=0;for(const id of b.objects||[]){const o=sim.objects[id];if(o&&o.hp>0)top=Math.max(top,(o.z||0)+o.h);}
  const z=g(b.x,b.y)+top+.02,x0=b.x-b.w/2-.3,x1=b.x+b.w/2+.3,y0=b.y-b.d/2-.3,y1=b.y+b.d/2+.3;
  const roof=b.kind==='warehouse'?'#6f7672':'#5f5a55';
  R.quad([x0,y0,z+.18],[x1,y0,z+.18],[x1,y1,z+.18],[x0,y1,z+.18],[0,0,1],roof);
  R.quad([x0,y1,z],[x1,y1,z],[x1,y0,z],[x0,y0,z],[0,0,-1],'#cfccc3');
  R.quad([x0,y0,z],[x1,y0,z],[x1,y0,z+.18],[x0,y0,z+.18],[0,-1,0],roof);R.quad([x1,y1,z],[x0,y1,z],[x0,y1,z+.18],[x1,y1,z+.18],[0,1,0],roof);
  R.quad([x1,y0,z],[x1,y1,z],[x1,y1,z+.18],[x1,y0,z+.18],[1,0,0],roof);R.quad([x0,y1,z],[x0,y0,z],[x0,y0,z+.18],[x0,y1,z+.18],[-1,0,0],roof);
  /* A ceiling lamp in each room, lit when the room is: the power model has the light, this is the fitting. */
  for(const r of b.rooms){const cx=(r.x0+r.x1)/2,cy=(r.y0+r.y1)/2;R.box(cx,cy,z-.12,.5,.5,.1,0,'#e9e6d8',.0);}
 }
 /* The furniture. */
 for(const id of PL.props){
  const o=sim.objects[id];if(!o||o.hp<=0)continue;
  furniture(M,o,g(o.x,o.y)+(o.z||0),R);
 }
 for(const d of PL.decor)decor(M,d,g(d.x,d.y));
 return{main:upload(M),roofs:upload(R)};
}
function upload(M     ){
 if(!M.v.length)return null;
 const data=new Float32Array(M.v);
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,44,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,44,12);
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,44,24);
 gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.FLOAT,false,44,40);
 gl.bindVertexArray(null);
 return{vao,vb,count:data.length/11};
}

/* Each piece, from its box: what it is drawn as. `o.facing` is the way the man using it faces. `R` is the roofs' mesh,
   for the one piece that has a roof of its own (the tower's cab). */
function furniture(M     ,o     ,z     ,R     ){
 const x=o.x,y=o.y,w=o.w,d=o.d,h=o.h,k=o.placeProp;
 const along=w>=d;                       // long axis along x
 const yaw=along?0:Math.PI/2,L=Math.max(w,d),S=Math.min(w,d);
 const legs=(col     ,top     ,inset     )=>{for(const sx of [-1,1])for(const sy of [-1,1])M.box(x+sx*(w/2-inset),y+sy*(d/2-inset),z,.06,.06,top,0,col);};
 switch(k){
  case'desk':{
   legs('#4b4a46',h-.04,.07);M.box(x,y,z+h-.04,w,d,.04,0,'#8a6f4e','#9a7e5a');
   /* What is on it: papers, a lamp, a telephone. */
   const fx=Math.cos(o.facing||0),fy=Math.sin(o.facing||0);
   M.box(x-fy*.25,y+fx*.25,z+h,.3,.22,.015,o.facing,'#e7e3d6');
   M.box(x+fy*.38,y-fx*.38,z+h,.16,.2,.08,0,'#2b2e2f');
   M.rod([x+fy*.48+fx*.12,y-fx*.48+fy*.12,z+h],[x+fy*.48+fx*.12,y-fx*.48+fy*.12,z+h+.35],.025,'#3a3d3f');
   M.box(x+fy*.48+fx*.05,y-fx*.48+fy*.05,z+h+.33,.14,.14,.07,0,'#3a3d3f','#f6e9b8');
   break;
  }
  case'console':{
   legs('#4b4a46',h-.04,.07);M.box(x,y,z+h-.04,w,d,.04,0,'#6b6f66');
   /* (The cab 7.25) a console that carries screens of the tower's plan (the approach room's two) has their housings
      stood on it, in place of its sets, by the file that brings them (airbase-fx.js); without it the sets stay. */
   const housed=consoleScreens(M,o,z);
   /* Two sets on the bench, their dials lit, a handset and a headset each. */
   for(const s of [-.7,.7]){
    const px=x+(along?s:0),py=y+(along?0:s),fx=Math.cos(o.facing||0),fy=Math.sin(o.facing||0);
    if(!housed){
    M.box(px+fx*.08,py+fy*.08,z+h,.55,.32,.3,yaw,'#3d4a3c');
    M.box(px-fx*.09,py-fy*.09,z+h+.08,.4,.012,.14,yaw,'#1f2a20',.0);
    for(const q of [-.12,0,.12])M.box(px-fx*.1+(along?q:0),py-fy*.1+(along?0:q),z+h+.2,.04,.012,.04,yaw,'#8dffa8',.9);
    }
    M.box(px-fx*.28+(along?.22:0),py-fy*.28+(along?0:.22),z+h,.18,.07,.05,yaw,'#202322');
   }
   break;
  }
  case'maptable':{
   legs('#4b4a46',h-.05,.12);M.box(x,y,z+h-.05,w,d,.05,0,'#7a6a52');
   M.box(x,y,z+h,w-.15,d-.15,.006,0,'#c7c09d');
   /* The front line in chinagraph, and the counters on it. */
   for(let i=0;i<9;i++){const t=i/8;M.box(x-w*.4+w*.8*t,y+Math.sin(t*5.2)*d*.18,z+h+.007,w*.1,.03,.004,Math.cos(t*5.2)*.6,'#a3352c');}
   for(let i=0;i<7;i++){const a=i*2.4,r=.25+(i%3)*.25;M.box(x+Math.cos(a)*r*w*.35,y+Math.sin(a)*r*d*.3,z+h+.007,.09,.07,.025,0,i%2?'#2f5f8f':'#8f3b2f');}
   break;
  }
  case'table':{legs('#4b4a46',h-.04,.08);M.box(x,y,z+h-.04,w,d,.04,0,'#7d6748');break;}
  case'counter':{M.box(x,y,z,w,d,h-.05,0,'#6d5a43');M.box(x,y,z+h-.05,w+.06,d+.06,.05,0,'#8a7354');
   M.box(x-w*.3,y,z+h,.5,.35,.04,0,'#e7e3d6');break;}
  case'lectern':{M.box(x,y,z,w,d,h,0,'#6b5a44');break;}
  case'bed':case'stretcher':case'couch':{
   const stretcher=k==='stretcher',top=h;
   if(stretcher){for(const s of [-1,1])M.box(x+(along?0:s*S*.45),y+(along?s*S*.45:0),z+top-.05,along?L:.05,along?.05:L,.05,0,'#5a5b4c');
    M.box(x,y,z+top-.03,along?L*.9:S*.8,along?S*.8:L*.9,.02,0,'#70715a');for(const sx of [-1,1])for(const sy of [-1,1])M.box(x+sx*(w/2-.08),y+sy*(d/2-.08),z,.05,.05,top-.05,0,'#4a4b40');break;}
   legs('#6d7376',top-.18,.06);
   M.box(x,y,z+top-.2,w,d,.06,0,'#6d7376');
   M.box(x,y,z+top-.14,w-.06,d-.06,.12,0,'#cfcabd');
   /* The pillow at the head (the wall end the man faces away from), the blanket folded over the foot. */
   const f=o.facing||0,hx=-Math.cos(f),hy=-Math.sin(f);
   M.box(x+hx*(L/2-.25),y+hy*(L/2-.25),z+top-.02,S*.7,.32,.08,along?Math.PI/2:0,'#e8e6df');
   M.box(x-hx*L*.2,y-hy*L*.2,z+top-.02,along?L*.55:S-.04,along?S-.04:L*.55,.035,0,k==='couch'?'#9aa1a4':'#56684f');
   break;
  }
  case'cot':{
   for(const sx of [-1,1])for(const sy of [-1,1])M.rod([x+sx*(w/2-.05),y+sy*(d/2-.05),z],[x+sx*(w/2-.05),y+sy*(d/2-.05),z+h-.04],.04,'#5b5a4a');
   M.box(x,y,z+h-.05,w,d,.04,0,'#6b6a4f');
   const f=o.facing||0,hx=-Math.cos(f),hy=-Math.sin(f);
   M.box(x-hx*.3,y-hy*.3,z+h-.01,along?L*.5:S-.08,along?S-.08:L*.5,.05,0,'#4f5a47');
   M.box(x+hx*(L/2-.2),y+hy*(L/2-.2),z+h-.01,S*.6,.25,.07,along?Math.PI/2:0,'#bdb8a8');
   break;
  }
  case'cabinet':{M.box(x,y,z,w,d,h,0,'#7d8285');for(let i=1;i<4;i++)M.box(x,y,z+h*i/4,w+.01,d+.01,.012,0,'#5a5f62');break;}
  case'rack':{
   /* Uprights, four shelves, and on them what the store holds: boxes, ammunition, bales. */
   for(let i=0;i<=Math.round(L/1.25);i++){const t=-L/2+i*L/Math.round(L/1.25);for(const s of [-1,1])M.box(x+(along?t:s*S*.42),y+(along?s*S*.42:t),z,.06,.06,h,0,'#4f565b');}
   for(let sh=0;sh<4;sh++){const zz=z+.12+sh*.6;M.box(x,y,zz,w,d,.04,0,'#69717a');
    for(let i=0;i<Math.floor(L/.55);i++){const t=-L/2+.3+i*.55,hh=.22+((i*7+sh*3)%5)*.06,c=['#9b7d55','#5d6247','#8a7a5c','#6b6f52','#a28a63'][(i+sh*2)%5];
     if((i*13+sh*5)%7===0)continue;M.box(x+(along?t:0),y+(along?0:t),zz+.04,along?.48:S*.7,along?S*.7:.48,hh,0,c);}}
   break;
  }
  case'crate':{M.box(x,y,z,w,d,h,0,'#8a7550');for(const s of [-1,1])M.box(x+s*w*.3,y,z,.08,d+.01,h+.005,0,'#6a5838');break;}
  case'range':{M.box(x,y,z,w,d,h,0,'#8b8f92','#2d2f30');M.box(x,y,z+h,w*.6,w*.6,.28,0,'#9aa0a3');
   M.box(x+Math.cos(o.facing||0)*w*.51,y+Math.sin(o.facing||0)*w*.51,z+.25,.01,d*.7,.18,0,'#d9773a',.6);break;}
  case'bench':{legs('#3f3a33',h-.06,.06);M.box(x,y,z+h-.06,w,d,.06,0,'#5d5446');
   const fx=Math.cos(o.facing||0),fy=Math.sin(o.facing||0);M.box(x+fy*(L*.35),y-fx*(L*.35),z+h,.18,.25,.16,0,'#3f4448');
   M.box(x-fy*(L*.2),y+fx*(L*.2),z+h,.35,.2,.06,0,'#7b8287');break;}
  case'lathe':{M.box(x,y,z,w,d,h*.55,0,'#5b6e74');M.box(x,y,z+h*.55,w*.9,d*.5,h*.45,0,'#4e5f65');break;}
  case'hull':{
   /* A knocked-out carrier up on timber blocks, a road wheel off and leaning against it. */
   for(const s of [-1,1])for(const t of [-1,1])M.box(x+s*w*.32,y+t*d*.32,z-(o.z||0),.5,.5,(o.z||0)+.02,0,'#6e5a3f');
   M.box(x,y,z,w,d,h*.55,yaw,'#5d6650');M.box(x,y-(along?0:d*.08),z+h*.55,w*.82,d*.7,h*.3,0,'#646d57');
   M.box(x+(along?0:w*.45),y+(along?d*.45:0),z-(o.z||0),.18,.62,.62,0,'#2f3433');
   M.box(x,y,z+h*.85,w*.5,d*.25,.12,0,'#4e5547');
   break;
  }
  case'lorrybay':{
   const cab=1.9;M.box(x,y-(d/2-cab/2),z+.7,w,cab,1.9,0,'#636b52');
   M.box(x,y+cab/2-.1,z+.7,w*.96,d-cab,.55,0,'#596048');M.box(x,y+cab/2-.1,z+1.25,w*.9,d-cab-.1,1.4,0,'#6b6c55');
   for(const s of [-1,1])for(const t of [-.32,.3])M.box(x+s*w*.46,y+t*d,z,.32,.8,.8,0,'#2f302b');
   M.box(x,y-d/2-.3,z+1.9,w*.8,.7,.05,-.4,'#636b52');
   break;
  }
  case'timber':{for(let i=0;i<4;i++)M.box(x,y,z+i*.3,w,d*(1-i*.08),.27,0,i%2?'#9a8158':'#a88d62');break;}
  case'coil':{for(let i=0;i<10;i++){const a=i/10*Math.PI*2;M.box(x+Math.cos(a)*w*.4,y,z+h/2+Math.sin(a)*h*.45,.05,d*.9,.05,0,'#7a7f80');}break;}
  case'sandbags':{for(let r=0;r<3;r++)for(let i=0;i<Math.round(L/.6);i++){const t=-L/2+.3+i*.6+(r%2)*.15;if(t>L/2-.2)continue;
   M.box(x+(along?t:0),y+(along?0:t),z+r*.3,along?.56:S-.08,along?S-.08:.56,.28,0,['#8f8a72','#9a957c','#86826b'][(i+r)%3]);}break;}
  case'generator':{M.box(x,y,z,w,d,h*.85,0,'#4d5c47');M.box(x+w*.35,y,z+h*.85,.14,.14,.6,0,'#2f3330');
   M.box(x-w*.3,y-d/2-.005,z+h*.45,.3,.01,.2,0,'#ffcf6e',.8);M.box(x,y,z-.05,w+.2,d+.2,.08,0,'#3c3f3c');break;}
  case'tank':{M.box(x,y,z+.3,w,d,h-.3,0,'#5a604f');for(const t of [-1,1])M.box(x,y+t*d*.35,z,w*.8,.2,.32,0,'#3d4038');break;}
  case'bowser':{M.box(x,y-d/2+.95,z+.7,w,1.9,1.9,0,'#5f6650');M.box(x,y+.9,z+.75,w*.9,d-2.1,1.45,0,'#7a6f45');
   for(const s of [-1,1])for(const t of [-.3,.32])M.box(x+s*w*.46,y+t*d,z,.32,.8,.8,0,'#2f302b');break;}
  case'mastbase':{M.box(x,y,z,w,d,h,0,'#6e7175');break;}
  /* The depot's range and assault course, the Wing's house and demolitions range. */
  case'target':{
   /* A figure target on its frame: a post either side and the figure between them. */
   const ax=w>=d;for(const s of [-1,1])M.box(x+(ax?s*w*.45:0),y+(ax?0:s*d*.45),z,.05,.05,h,0,'#6e5a3f');
   M.box(x,y,z+h*.35,ax?w*.75:.03,ax?.03:d*.75,h*.42,0,'#7a7f5c');
   M.box(x,y,z+h*.77,ax?w*.32:.03,ax?.03:d*.32,h*.17,0,'#7a7f5c');
   M.box(x,y,z+h*.55,ax?w*.18:.035,ax?.035:d*.18,h*.12,0,'#e8e4d8');
   break;
  }
  case'butts':{for(let i=0;i<4;i++)M.box(x,y,z+i*h/4,w*(1-i*.18),d,h/4,0,['#8a7f62','#857a5d','#7f7558','#796f53'][i]);break;}
  case'bridge':{for(const s of [-1,1])M.box(x,y+s*d*.42,z+.6,w,.18,.5,0,'#6d7377');M.box(x,y,z+1,w,d,.08,0,'#7d6748');
   for(const t of [-.45,0,.45])for(const s of [-1,1])M.box(x+t*w,y+s*d*.42,z,.25,.25,.6,0,'#5c5040');break;}
  case'wall6':{M.box(x,y,z,w,d,h,0,'#8d7656','#9a8260');for(let i=1;i<6;i++)M.box(x,y,z+h*i/6,w+.01,d+.01,.015,0,'#6e5b42');break;}
  case'net':{for(const s of [-1,1])M.rod([x,y+s*d*.48,z],[x,y+s*d*.48,z+h],.12,'#6e5a3f');M.rod([x,y-d*.48,z+h],[x,y+d*.48,z+h],.1,'#6e5a3f');
   for(let i=0;i<8;i++){const t=i/7;M.rod([x,y-d*.46+d*.92*t,z+.2],[x,y-d*.46+d*.92*t,z+h-.05],.02,'#3d3a30');M.rod([x,y-d*.46,z+.2+(h-.3)*t],[x,y+d*.46,z+.2+(h-.3)*t],.02,'#3d3a30');}break;}
  case'logs':{for(let i=0;i<3;i++)M.box(x+(i-1)*w*.33,y,z+(i===1?.22:0),w*.3,d,.25,0,'#7a5e40');break;}
  case'beam':{for(const s of [-1,1])M.box(x+s*w*.45,y,z,.15,.15,h,0,'#6e5a3f');M.box(x,y,z+h-.12,w,d,.12,0,'#8d7656');break;}
  case'wirecrawl':{for(let i=0;i<=4;i++)for(const s of [-1,1])M.box(x-w/2+i*w/4,y+s*d*.45,z,.05,.05,h,0,'#5f564a');
   for(let i=0;i<9;i++){const t=i/8;M.rod([x-w/2,y-d*.45+d*.9*t,z+h],[x+w/2,y-d*.45+d*.9*t,z+h],.012,'#6d6f70');}break;}
  case'post':{M.box(x,y,z,w,d,h,0,'#6e5a3f');break;}
  /* The keep 7.15: a stone plinth with a moulded foot and cap and a bronze plate on its face. */
  case'plinth':{M.box(x,y,z,w+.12,d+.12,.12,0,'#8e8a80');M.box(x,y,z+.12,w,d,h-.24,0,'#a29e93');M.box(x,y,z+h-.12,w+.1,d+.1,.12,0,'#8e8a80');
   const f=o.facing||0;M.box(x+Math.cos(f)*(w/2+.006),y+Math.sin(f)*(d/2+.006),z+h*.45,Math.abs(Math.sin(f))>.5?w*.6:.01,Math.abs(Math.sin(f))>.5?.01:d*.6,h*.2,0,'#6b5530');break;}
  /* The airbase 7.23 (src/airbase.ts): what stands on the airfield, each drawn by its own function below. A flood
     mast is turned the way the power model's flood at its foot throws its light (north, where it has none). */
  case'hesco':{hesco(M,o);break;}
  case'bund':{bund(M,o);break;}
  case'floodmast':{const fl=(sim.place&&sim.place.power&&sim.place.power.floods||[]).find((q     )=>Math.abs(q.x-x)<.6&&Math.abs(q.y-y)<.6);
   floodmast(M,x,y,z,h,fl&&fl.yaw!=null?fl.yaw:o.camp!=null&&o.facing!=null?o.facing:-Math.PI/2);break;}
  case'shaft':{towerShaft(M,o,z);break;}
  case'towercab':{towerCab(M,R,o,z);break;}
  case'fueltank':{fuelTank(M,o,z);break;}
  case'bombrack':{bombRack(M,o,z);break;}
  default:if(!foreign(GL.placePropKinds,k,M,o,z,R))M.box(x,y,z,w,d,h,0,'#7d6748');
 }
}
/* A kind brought by another file (GL.placePropKinds, GL.placeDecorKinds), drawn by its own drawer if it has one. A
   drawer that throws is said once, what it had drawn is taken out again and the piece is left to the plain box: the
   mesh is made in one go inside the pass, and one fault would otherwise take the whole base's furniture with it. */
const FOREIGN_BAD     ={};
function foreign(table     ,kind     ,M     ,rec     ,z     ,R      ){
 const draw=table&&table[kind];if(typeof draw!=='function')return false;
 const n=M.v.length,nr=R?R.v.length:0;
 try{draw(M,rec,z,I,R);return true;}
 catch(e){M.v.length=n;if(R)R.v.length=nr;
  if(!FOREIGN_BAD[kind]){FOREIGN_BAD[kind]=true;console.warn('Cinderline: the drawer of the place kind "'+kind+'" failed.',e);}
  return false;}
}

/* ==== the keep 7.15: sculptures ===============================================================================

   Turned shapes for the headquarters' sculptures: a body of revolution about an axis, its rings at distances t along
   it with radii r, in n facets. Each facet's normal is worked from its own corners and the facet turned to face out, so
   the renderer's two-sided light falls on it from the right side; a facet facing up within about 55 degrees takes the
   `up` colour, as bronze left out of doors greens where the rain sits. */
function lathe(M     ,a     ,u     ,prof     ,n     ,col     ,up      ){
 const ul=Math.hypot(u[0],u[1],u[2])||1;u=[u[0]/ul,u[1]/ul,u[2]/ul];
 const ref=Math.abs(u[2])<.9?[0,0,1]:[1,0,0];
 let e1=[ref[1]*u[2]-ref[2]*u[1],ref[2]*u[0]-ref[0]*u[2],ref[0]*u[1]-ref[1]*u[0]];const l1=Math.hypot(...e1);e1=e1.map(v=>v/l1);
 const e2=[u[1]*e1[2]-u[2]*e1[1],u[2]*e1[0]-u[0]*e1[2],u[0]*e1[1]-u[1]*e1[0]];
 const P=(t     ,r     ,th     )=>{const c=Math.cos(th),s=Math.sin(th);return[a[0]+u[0]*t+(e1[0]*c+e2[0]*s)*r,a[1]+u[1]*t+(e1[1]*c+e2[1]*s)*r,a[2]+u[2]*t+(e1[2]*c+e2[2]*s)*r];};
 for(let i=0;i+1<prof.length;i++){const [t0,r0]=prof[i],[t1,r1]=prof[i+1];
  for(let k=0;k<n;k++){const a0=k/n*Math.PI*2,a1=(k+1)/n*Math.PI*2,am=(a0+a1)/2;
   let A=P(t0,r0,a0),B=P(t0,r0,a1),C2=P(t1,r1,a1),D=P(t1,r1,a0);
   const ab=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],ad=[D[0]-A[0],D[1]-A[1],D[2]-A[2]];
   let nn=[ab[1]*ad[2]-ab[2]*ad[1],ab[2]*ad[0]-ab[0]*ad[2],ab[0]*ad[1]-ab[1]*ad[0]];
   if(Math.hypot(...nn)<1e-12){const cb=[C2[0]-B[0],C2[1]-B[1],C2[2]-B[2]],ba=[A[0]-B[0],A[1]-B[1],A[2]-B[2]];nn=[cb[1]*ba[2]-cb[2]*ba[1],cb[2]*ba[0]-cb[0]*ba[2],cb[0]*ba[1]-cb[1]*ba[0]];}
   const nl=Math.hypot(...nn)||1;nn=nn.map(v=>v/nl);
   /* outward: the radial at the facet's middle, less the slope along the axis (a cap where the radius closes) */
   const rad=[e1[0]*Math.cos(am)+e2[0]*Math.sin(am),e1[1]*Math.cos(am)+e2[1]*Math.sin(am),e1[2]*Math.cos(am)+e2[2]*Math.sin(am)];
   const sl=Math.abs(t1-t0)<1e-9?(r1<r0?1e6:-1e6):-(r1-r0)/(t1-t0);
   const out=[rad[0]+u[0]*sl,rad[1]+u[1]*sl,rad[2]+u[2]*sl];
   if(nn[0]*out[0]+nn[1]*out[1]+nn[2]*out[2]<0){nn=nn.map(v=>-v);const T=B;B=D;D=T;}
   M.quad(A,B,C2,D,nn,up&&nn[2]>.57?up:col);}
 }
}
const BRONZE='#5e5236',VERDIGRIS='#4f7c69',BRASS='#a8853a',STEEL='#7f8589';
/* A conical pendulum: two balls on arms from a pivot on a turning spindle stand out until the tension's pull inward
   balances what keeps them going round, tan(theta) = omega^2 r / g, so their height below the pivot is h = g / omega^2:
   faster, higher. The sleeve they lift works the engine's throttle valve: Watt's governor, 1788, the first feedback
   controller. Drawn standing at its height for a steady speed (theta 32 degrees). */
function governor(M     ,x     ,y     ,z     ,f     ){
 const top=z+.78,th=32*Math.PI/180,L=.34,c=Math.cos(f+Math.PI/2),s=Math.sin(f+Math.PI/2);
 lathe(M,[x,y,z],[0,0,1],[[0,.16],[.05,.16],[.05,.12],[.09,.12],[.09,0]],18,STEEL);       // the base and its gear
 M.rod([x,y,z+.09],[x,y,top+.08],.035,STEEL);                                           // the spindle
 lathe(M,[x,y,top],[0,0,1],[[0,.05],[.05,.035],[.08,0]],12,BRASS);                        // the pivot's cap
 const sleeve=top-2*L*Math.cos(th)*.62;
 lathe(M,[x,y,sleeve-.04],[0,0,1],[[0,.05],[.08,.05],[.08,0]],12,BRASS);                  // the sleeve the balls lift
 for(const k of [-1,1]){
  const bx=x+c*k*L*Math.sin(th),by=y+s*k*L*Math.sin(th),bz=top-L*Math.cos(th);
  M.rod([x,y,top],[bx,by,bz],.018,STEEL);M.rod([bx,by,bz],[x+c*k*.05,y+s*k*.05,sleeve+.04],.014,STEEL);
  lathe(M,[bx,by,bz-.075],[0,0,1],[[0,0],[.02,.045],[.05,.07],[.075,.075],[.1,.07],[.13,.045],[.15,0]],14,BRASS);   // the ball
 }
 /* the bell crank to the throttle, and its rod down to the valve */
 M.rod([x,y,sleeve],[x+c*.2,y+s*.2,sleeve-.05],.02,STEEL);M.rod([x+c*.2,y+s*.2,sleeve-.05],[x+c*.2,y+s*.2,z+.05],.016,STEEL);
}
/* The coal ship as a model hung from the ceiling: the Vir's own steam airship of the age of steam, a long gas hull of
   doped canvas over its frames, the gondola slung under with its boiler's funnel, a propeller each side on outriggers,
   cruciform fins aft. L metres long along its facing, its axis at z. */
function airship(M     ,x     ,y     ,z     ,f     ,L     ,ceil     ){
 const u=[Math.cos(f),Math.sin(f),0],R=L*.115,a=[x-u[0]*L/2,y-u[1]*L/2,z],n=16,prof=[];
 for(let i=0;i<=18;i++){const t=i/18,r=R*Math.pow(Math.sin(Math.PI*Math.min(1,t*1.08)),.62)*(t>.93?1-(t-.93)*9:1);prof.push([t*L,Math.max(0,r)]);}
 prof[prof.length-1][1]=0;
 /* the hull in two shades, panel by panel, as its gas cells show through */
 for(let i=0;i+1<prof.length;i++)lathe(M,a,u,[prof[i],prof[i+1]],n,i%2?'#bfb193':'#b2a484');
 const at=(t     ,dz     ,side     )=>[a[0]+u[0]*t-u[1]*side,a[1]+u[1]*t+u[0]*side,z+dz];
 /* the gondola, its funnel and the brass rail */
 const g=at(L*.52,-R-.09,0);M.box(g[0],g[1],g[2]-.07,L*.26,.16,.13,f,'#5a4630','#6b5438');
 M.rod(at(L*.58,-R-.02,0),at(L*.58,-R+.14,0),.04,'#2a2622');M.box(...at(L*.58,-R+.15,0),.06,.06,.03,f,'#1b1816');
 for(const k of [-1,1]){M.rod(at(L*.44,-R-.07,0),at(L*.44,-R*.2,k*R*1.05),.012,'#3b3127');M.rod(at(L*.6,-R-.07,0),at(L*.6,-R*.2,k*R*1.05),.012,'#3b3127');
  const hub=at(L*.47,-R*.25,k*R*1.25);
  for(const q of [0,1]){const ang=q*Math.PI/2+.4,dz=Math.cos(ang)*.13,dy=Math.sin(ang)*.13;M.rod([hub[0]-u[1]*dy*k,hub[1]+u[0]*dy*k,hub[2]-dz],[hub[0]+u[1]*dy*k,hub[1]-u[0]*dy*k,hub[2]+dz],.025,BRASS);}}
 /* the fins: two upright, two flat, at the tail */
 const tf=at(L*.86,0,0);
 M.box(tf[0],tf[1],z,L*.13,.012,R*.95,f,'#8f7f62');M.box(tf[0],tf[1],z-R*.95,L*.13,.012,R*.95,f,'#8f7f62');
 M.box(tf[0],tf[1],z-.006,L*.13,R*1.9,.012,f,'#8f7f62');
 /* the wires it hangs by */
 for(const t of [.25,.75])M.rod(at(L*t,R*.9,0),at(L*t,ceil-z,0),.008,'#3c3c3c');
}
/* The aviator: a bronze figure 1.85 m tall in a long flying coat and leather helmet, his goggles up, one hand on the
   blade of a propeller stood beside him. Facing f, standing at z. */
function aviator(M     ,x     ,y     ,z     ,f     ){
 const fx=Math.cos(f),fy=Math.sin(f),rx=-fy,ry=fx;
 const p=(fwd     ,side     ,h     )=>[x+fx*fwd+rx*side,y+fy*fwd+ry*side,z+h];
 for(const s of [-1,1]){lathe(M,p(0,s*.1,0),[0,0,1],[[0,0],[0,.075],[.1,.07],[.45,.06],[.5,.07],[.92,.085],[.92,0]],10,BRONZE,VERDIGRIS);   // legs and boots
  M.box(...p(.05,s*.1,0),.26,.11,.1,f,BRONZE,VERDIGRIS);}
 lathe(M,p(0,0,.42),[0,0,1],[[0,0],[0,.27],[.25,.25],[.55,.21],[.9,.22],[1.02,.2],[1.08,.12],[1.08,0]],16,BRONZE,VERDIGRIS);   // the coat
 lathe(M,p(0,0,1.5),[0,0,1],[[0,0],[0,.055],[.06,.06],[.06,0]],10,BRONZE);                                                       // the neck
 lathe(M,p(.01,0,1.55),[0,0,1],[[0,0],[.02,.09],[.1,.115],[.2,.1],[.27,.05],[.29,0]],14,BRONZE,VERDIGRIS);                         // the head in its helmet
 M.box(...p(.07,0,1.71),.1,.24,.045,f,'#3d3527');                                                                                  // the goggles up on it
 M.rod(p(-.05,0,1.52),p(-.42,.12,1.38),.07,BRONZE);M.rod(p(-.42,.12,1.38),p(-.7,.2,1.3),.05,BRONZE);                                // the scarf in the wind
 /* arms: the left down at his side, the right out to the blade's tip */
 M.rod(p(0,-.27,1.42),p(.02,-.31,1.05),.1,BRONZE);M.rod(p(.02,-.31,1.05),p(.05,-.3,.75),.085,BRONZE);
 M.rod(p(0,.27,1.42),p(.06,.42,1.2),.1,BRONZE);M.rod(p(.06,.42,1.2),p(.1,.6,1.18),.085,BRONZE);
 /* the blade, stood on its root, lofted through its sections as its chord narrows and its angle twists toward the tip */
 const S=[];for(let i=0;i<=12;i++){const t=i/12,w=.17*(1-.55*Math.abs(t-.35)),tw=f+.5-.4*t;S.push({c:p(.1,.66,t*1.6),w,cx:Math.cos(tw),cy:Math.sin(tw)});}
 const pt=(s     ,a     ,b     )=>[s.c[0]+s.cx*a-s.cy*b,s.c[1]+s.cy*a+s.cx*b,s.c[2]];
 for(let i=0;i<12;i++){const a=S[i],b=S[i+1],th=.016;
  for(const k of [-1,1])faced(M,pt(a,-a.w/2,k*th),pt(a,a.w/2,k*th),pt(b,b.w/2,k*th),pt(b,-b.w/2,k*th),[-a.cy*k,a.cx*k,0],'#4b4430');
  for(const k of [-1,1])faced(M,pt(a,k*a.w/2,-th),pt(a,k*a.w/2,th),pt(b,k*b.w/2,th),pt(b,k*b.w/2,-th),[a.cx*k,a.cy*k,0],'#4b4430');}
 faced(M,pt(S[12],-S[12].w/2,-.016),pt(S[12],S[12].w/2,-.016),pt(S[12],S[12].w/2,.016),pt(S[12],-S[12].w/2,.016),[0,0,1],VERDIGRIS);
}
/* a quad turned to face `out`, its normal from its own corners (and its own light `e`, where it gives any) */
function faced(M     ,A     ,B     ,C2     ,D     ,out     ,col     ,e      ){
 const ab=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],ad=[D[0]-A[0],D[1]-A[1],D[2]-A[2]];
 let n=[ab[1]*ad[2]-ab[2]*ad[1],ab[2]*ad[0]-ab[0]*ad[2],ab[0]*ad[1]-ab[1]*ad[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l);
 if(n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0){n=n.map(v=>-v);M.quad(A,D,C2,B,n,col,e);}else M.quad(A,B,C2,D,n,col,e);
}
/* a flat plate about c, its half-sides the vectors a and b, turned to face `out` */
function plate(M     ,c     ,a     ,b     ,out     ,col     ,e      ){
 const P=(i     ,j     )=>[c[0]+a[0]*i+b[0]*j,c[1]+a[1]*i+b[1]*j,c[2]+a[2]*i+b[2]*j];
 faced(M,P(-1,-1),P(1,-1),P(1,1),P(-1,1),out,col,e);
}
/* A colour carried k times over, as a name the mesh takes wherever it takes a colour (a colour may be more than 1 on
   its way to the shader). For paint laid flat on the ground: a face looking up comes out of this file's shader at
   0.52 of its colour, because the shader turns the normal of a face that is seen from its own side (both cameras
   draw the faces this file winds as WebGL's back faces), so the top of a thing is lit as its underside would be; the
   furniture was coloured by eye in that light. Paint has to stand beside the ground's own paint, which the world's
   mesh draws at its full colour (dress-fx.js's markings), so it is carried over by PAINT. If the shader's light is
   ever turned the right way up, PAINT goes with it. */
const PAINT=1/.52;
function over(hex     ,k     ){const key=hex+'*'+k;if(!RGB.has(key)){const c=rgb(hex);RGB.set(key,[c[0]*k,c[1]*k,c[2]*k]);}return key;}

/* ==== the airbase 7.23: what stands on the airfield ===========================================================

   The field beside the compound (src/airbase.ts) is laid with the compound's own kit, so its things are furniture and
   decor of new kinds, drawn here. The long ones (a blast wall, an earth bank, two kilometres of lamps) take the
   ground's height piece by piece, as the wire does: forty-five metres of wall does not stand on the height of its
   middle. */

/* A blast wall of earth-filled bins: welded mesh lined with fabric, stood in a row and filled by a loader, a second
   course on the first. Each bin is its own shade of the fabric so that the row reads as units, with the mesh's dark
   wire where two meet and round each open top, and the fill showing in it. The upper course is set in a little and
   breaks joint over the lower, a bin shorter, as stacked bins are. Bins EST 2 m along the wall and half its height
   (between Hesco's Mil 1 at 1.4 m and its Mil 7 at 2.2). */
function hesco(M     ,o     ){
 const along=o.w>=o.d,L=Math.max(o.w,o.d),S=Math.min(o.w,o.d),n=Math.max(1,Math.round(L/2)),bl=L/n,ch=o.h/2,up=o.z||0;
 const FABRIC=['#b3a27c','#ab9b76','#b8a782','#a69770','#b0a180'],WIRE='#6f6a59',FILL='#7d6f55';
 for(let c=0;c<2;c++){
  const stag=c&&n>1,m=stag?n-1:n,s=S-(c?.28:0);
  for(let i=0;i<=m;i++){
   const t=-L/2+(i+(stag?.5:0))*bl,jx=along?o.x+t:o.x,jy=along?o.y:o.y+t;
   M.box(jx,jy,I.hAt(jx,jy)+up+c*ch,along?.05:s+.04,along?s+.04:.05,ch,0,WIRE);
   if(i===m)break;
   const px=along?jx+bl/2:jx,py=along?jy:jy+bl/2,zz=I.hAt(px,py)+up+c*ch;
   M.box(px,py,zz,along?bl-.05:s,along?s:bl-.05,ch-.06,0,FABRIC[(i*3+c*2)%5]);
   M.box(px,py,zz+ch-.06,along?bl-.02:s+.03,along?s+.03:bl-.02,.06,0,WIRE,FILL);
  }
 }
}
/* An earth bank: wide at the foot and narrow at the crest, its ends hipped; bare earth below, turf creeping over the
   shoulder and grass along the top. It is as steep as its footprint makes it (about 65 degrees here; loose earth lies
   at 35 and would want a bank three times as thick, so EST these are rammed or faced). Each end runs out past the
   footprint by the slope's own run, so that two banks meeting at a corner close it and leave no notch. */
function bund(M     ,o     ){
 const along=o.w>=o.d,L=Math.max(o.w,o.d),S=Math.min(o.w,o.d),c=S*.13,r=S/2-c,n=Math.max(1,Math.round(L/4)),up=o.z||0;
 /* a point of its skin: t along it, s across, at share q of its height above the ground there */
 const P=(t     ,s     ,q     )=>{const px=along?o.x+t:o.x+s,py=along?o.y+s:o.y+t;return[px,py,I.hAt(px,py)+up+o.h*q];};
 /* station i along it at that height (the foot runs out at the two ends), and the half-width there */
 const T=(i     ,q     )=>i===0?-L/2-r*(1-q):i===n?L/2+r*(1-q):-L/2+i*L/n,W=(q     )=>S/2-r*q;
 const out=(a     ,s     )=>along?[a,s,.6]:[s,a,.6];
 const EARTH=['#7a6a4d','#75664a','#806f52'],TURF=['#737448','#6d7045','#79784c'],GRASS='#6a7847';
 const bands=(i     )=>[[0,.68,EARTH[i%3]],[.68,1,TURF[i%3]]];
 for(let i=0;i<n;i++){
  for(const sg of [-1,1])for(const [q0,q1,col] of bands(i))
   faced(M,P(T(i,q0),sg*W(q0),q0),P(T(i+1,q0),sg*W(q0),q0),P(T(i+1,q1),sg*W(q1),q1),P(T(i,q1),sg*W(q1),q1),out(0,sg),col);
  faced(M,P(T(i,1),-c,1),P(T(i+1,1),-c,1),P(T(i+1,1),c,1),P(T(i,1),c,1),[0,0,1],GRASS);
 }
 for(const e of [-1,1])for(const [q0,q1,col] of bands(1)){const i=e<0?0:n;
  faced(M,P(T(i,q0),-W(q0),q0),P(T(i,q0),W(q0),q0),P(T(i,q1),W(q1),q1),P(T(i,q1),-W(q1),q1),out(e,0),col);}
}
/* A flood mast: a tapering steel tube on its footing, a bar across its head and four lamps hung along it, turned to
   the ground they light and tipped down at it (EST 30 degrees: the middle of the beam about two mast heights out).
   A lamp's face gives its own light to the eye, as the dials do; the light it throws is the power model's. */
function floodmast(M     ,x     ,y     ,z     ,h     ,yaw     ){
 const fx=Math.cos(yaw),fy=Math.sin(yaw),px=-fy,py=fx,zt=z+h-.25,ct=Math.cos(.52),st=Math.sin(.52);
 const F=[fx*ct,fy*ct,-st],U=[fx*st,fy*st,ct],BODY='#3a3d3f';
 M.box(x,y,z,.5,.5,.14,0,'#8b8d88');
 lathe(M,[x,y,z+.14],[0,0,1],[[0,.16],[h-.5,.09],[h-.14,.09],[h-.14,0]],8,'#8d9296');
 M.rod([x-px*1.3,y-py*1.3,zt],[x+px*1.3,y+py*1.3,zt],.1,STEEL);
 for(const s of [-1,1])M.rod([x,y,zt-1],[x+px*s*1.15,y+py*s*1.15,zt],.045,STEEL);
 for(const s of [-.98,-.33,.33,.98]){
  /* a lamp: hung under the bar and a little ahead of it, its body square along its own beam, its face lit */
  const c=[x+px*s+fx*.12,y+py*s+fy*.12,zt-.3],at=(k     )=>[c[0]+F[0]*k,c[1]+F[1]*k,c[2]+F[2]*k];
  M.rod([x+px*s,y+py*s,zt],[c[0],c[1],c[2]+.18],.04,STEEL);
  M.rod(at(-.1),at(.1),.44,BODY);
  plate(M,at(-.1),[px*.22,py*.22,0],[U[0]*.22,U[1]*.22,U[2]*.22],[-F[0],-F[1],-F[2]],BODY);
  plate(M,at(.104),[px*.19,py*.19,0],[U[0]*.19,U[1]*.19,U[2]*.19],F,'#fff2c8',.9);
 }
}
/* The tower's shaft: concrete cast in lifts (EST 3 m, the line each pour leaves round it), with a slit of glass to
   each lift up the face the record faces, which is all the daylight the stair inside gets. */
function towerShaft(M     ,o     ,z     ){
 const f=o.facing||0,fx=Math.cos(f),fy=Math.sin(f),ns=Math.abs(fy)>.5;
 /* (The cab 7.25) under a cab whose plan has a stair's head the shaft is open at its top: its own top is drawn below
    the foot of the well the hatch shows, inside the flare under the slab, where it was never seen from outside. */
 const K=cabPlan(o.x,o.y,(o.z||0)+o.h),open=K&&K.hatch?WELL.deep+.05:0;
 M.box(o.x,o.y,z,o.w,o.d,o.h-open,0,'#9c9e98','#8b8d88');
 for(let k=1;k*3<o.h;k++)M.box(o.x,o.y,z+k*3-.02,o.w+.02,o.d+.02,.04,0,'#85877f');
 for(let k=0;k*3+2.4<=o.h;k++)M.box(o.x+fx*(o.w/2+.006),o.y+fy*(o.d/2+.006),z+k*3+.8,ns?.24:.014,ns?.014:.24,1.6,0,'#1f2a2e');
}
/* The visual control room on the shaft's head: a floor slab wider than the room (the walkway, railed), a low wall to
   the sill, and above it glass on all four sides leaning out to the roof's edge, as tower glass does so that the
   room's own lights are thrown down at the floor and not back at the controller (EST 15 degrees). The glass is drawn
   as its frame only (sill, head, corner posts and mullions), never as panes: a pane dark enough to read as glass would
   hide the people at their positions, and they are what the cab is for. Its roof is a roof, so it goes with the
   roofs: there from a man's eyes, left off on the map so that the room can be seen into, as every roof here is. The
   beams that carry it stay, and on them the aerial, the obstruction lamp and the base of the beacon, whose light is
   turned by airbase-fx.js. The floor is 15 mm of lino, and the battle stands its controllers on it. (The cab 7.25)
   What they have there, the console and its screens' housings, the stair's head and the rest, is drawn from the
   cab's plan by cabFittings, below; with no plan the room is empty, as it was. */
function towerCab(M     ,R     ,o     ,z     ){
 const x=o.x,y=o.y,hw=o.w/2,hd=o.d/2,h=o.h,sill=.9,head=h-.3,lean=(head-sill)*.268,wk=1.2;
 const FRAME='#4b5257',RAIL='#c9c9c4',Q=[[-1,-1],[1,-1],[1,1],[-1,1]],f0=Math.min(hw,hd)*.52;
 /* (the cab 7.25) the plan, if it is this cab's, and the stair's head: an opening through the slab and the floor */
 const K=cabPlan(x,y,o.z||0),hole=K&&K.hatch?hatchRect(K):null;
 /* the shaft's head flaring out under the slab, the slab, and the room's floor on it */
 for(let k=0;k<4;k++){const a=Q[k],b=Q[(k+1)%4];
  faced(M,[x+a[0]*f0,y+a[1]*f0,z-1.7],[x+b[0]*f0,y+b[1]*f0,z-1.7],[x+b[0]*(hw+.4),y+b[1]*(hd+.4),z-.3],[x+a[0]*(hw+.4),y+a[1]*(hd+.4),z-.3],[a[0]+b[0],a[1]+b[1],-1],'#9c9e98');}
 holed(M,x,y,z-.3,o.w+2*wk,o.d+2*wk,.3,hole,'#8f918c','#7c7f7b');
 holed(M,x,y,z,o.w-.1,o.d-.1,.015,hole,'#5f6468');
 /* the walkway's rail: a post every couple of metres, a top rail and a knee rail */
 for(let k=0;k<4;k++){const a=Q[k],b=Q[(k+1)%4],ax=x+a[0]*(hw+wk-.08),ay=y+a[1]*(hd+wk-.08),bx=x+b[0]*(hw+wk-.08),by=y+b[1]*(hd+wk-.08);
  for(const zz of [.55,1.1])M.rod([ax,ay,z+zz],[bx,by,z+zz],.04,RAIL);
  for(let i=0;i<4;i++){const px=ax+(bx-ax)*i/4,py=ay+(by-ay)*i/4;M.rod([px,py,z],[px,py,z+1.1],.04,RAIL);}}
 /* the low wall, and the frame of the glass over it: a post at each corner, the sill, the head, three mullions a side */
 for(const s of [-1,1]){M.box(x,y+s*hd,z,o.w,.12,sill,0,'#6b7074','#8b9093');M.box(x+s*hw,y,z,.12,o.d,sill,0,'#6b7074','#8b9093');}
 const lo=Q.map(q=>[x+q[0]*hw,y+q[1]*hd,z+sill]),hi=Q.map(q=>[x+q[0]*(hw+lean),y+q[1]*(hd+lean),z+head]);
 const mid=(p     ,q     ,t     )=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]];
 for(let k=0;k<4;k++){const m=(k+1)%4;
  M.rod([lo[k][0],lo[k][1],z],lo[k],.12,FRAME);M.rod(lo[k],hi[k],.12,FRAME);
  M.rod(lo[k],lo[m],.07,FRAME);M.rod(hi[k],hi[m],.14,FRAME);
  for(const t of [.25,.5,.75])M.rod(mid(lo[k],lo[m],t),mid(hi[k],hi[m],t),.05,FRAME);}
 /* the roof's beams, and on them a whip aerial, the red obstruction lamp on its stalk and the beacon's post and base */
 M.rod([x-hw-lean,y,z+head],[x+hw+lean,y,z+head],.1,FRAME);M.rod([x,y-hd-lean,z+head],[x,y+hd+lean,z+head],.1,FRAME);
 M.rod(hi[0],[hi[0][0],hi[0][1],z+h+2.8],.03,'#2f3236');
 M.rod(hi[1],[hi[1][0],hi[1][1],z+h+.9],.05,STEEL);M.box(hi[1][0],hi[1][1],z+h+.9,.16,.16,.16,0,'#ff5a4a',.9);
 M.rod([x,y,z+head],[x,y,z+h+.6],.08,STEEL);lathe(M,[x,y,z+h+.6],[0,0,1],[[0,.15],[.14,.15],[.14,0]],8,'#3a3d3f');
 /* (the cab 7.25) what a controller has, from the plan; and where the crash telephone's lamp is, for the file that
    lights it (airbase-fx.js). A fault in it is said once and leaves the room empty, as a fault in another file's
    drawer leaves a plain box: the mesh is the whole base's. */
 if(K){const n=M.v.length;
  try{const fit=cabFittings(M,K,z,{sill,head,lean,hw,hd});GL.towerCabFittings={sim:window.sim,crashLamp:fit.crashLamp};}
  catch(e){M.v.length=n;if(!FOREIGN_BAD.towercab){FOREIGN_BAD.towercab=true;console.warn('Cinderline: the fittings of the tower\'s cab failed (places-fx.js).',e);}}}
 /* the roof and the ceiling under it, with the other roofs. (The cab 7.25) A cab that is fitted out has a dark, matt
    ceiling, as a visual control room has, so that nothing over the men's heads is thrown back by the glass at night.
    Seen in the page before it was: the battle's light is laid on the map and cannot tell the cab from the lit stair
    room under it, so at night a pale ceiling was the one bright thing in the room and, from the apron, a white slab
    over a dark field. */
 if(R){const ov=lean+.5,x0=x-hw-ov,x1=x+hw+ov,y0=y-hd-ov,y1=y+hd+ov,zr=z+head+.05;
  R.box(x,y,zr,x1-x0,y1-y0,z+h-zr,0,'#5f5a55','#6f7672');
  R.quad([x0,y1,zr],[x1,y1,zr],[x1,y0,zr],[x0,y0,zr],[0,0,-1],K?CABCOL.ceiling:'#cfccc3');}
}

/* ==== the cab 7.25: the tower from the inside =================================================================

   What a controller has, drawn from the cab's plan (S.airbaseModel.cab, src/airbase-tower.ts). The plan says where the
   console, the three positions, the stair's head and every screen are; the screens' own module lays its lit picture
   on each screen at the plan's place, and what is made here is what holds the screens and everything else on the
   desk. So nothing is placed twice, and no screen is moved here. Without the plan, or with one that is some other
   cab's, the cab is drawn as it was.

   The rule the cab was built by holds: the window is the first instrument. The tallest things stood on the desk are
   the screens' own housings (their heads 0.98 m above the floor, where the plan's screens put them: 8 cm over the
   sill), and they lie under the line from a standing man's eye over the sill's rail, so they hide none of the field
   from him. What hangs (the two displays over the console, the signal lamp) hangs from one beam north of where the
   men stand and above their view of the runway; nothing roofs them over, so from the map, the roofs left off, they
   are still seen at their positions.

   Sizes in metres, EST from the things themselves (a tower console, a desk telephone, a 7x50 glass, a draughtsman's
   stool), each said where it is used. */

/* A screen's frame: `bezel` its width round the glass, `proud` how far it stands in front of the screen's own plane
   and `sink` how far it goes back behind it. The dark panel that is the glass lies `glass` behind the plane (nothing:
   on it), and the lit picture is laid 5 mm in front of the plane (src/tower-cab.ts), so it is clear of the panel and
   7 mm back inside the frame. The desk: its top's thickness, its plinth, a kneehole's width and depth, the depth of
   its raised back edge. `flat`: the case of a display hung from the roof. `gun`: how high the signal lamp hangs (in
   reach of a raised hand, clear of a tall man's head). `stool`: where a stool stands when the plan does not say:
   how far in under the desk's front edge its column is, the stool pushed into its kneehole while its man is on his
   feet (0.10 is as far in as its back pad lets it go: the pad stands higher than the desk's top). The plan does say
   (cab.stool, the dy the stools stand at, pushed back behind their men), and the battle keeps a man the player has
   taken from walking through a stool there (src/airbase-tower.ts towerStairStep): so the stool is drawn at the
   plan's place and nowhere else, or the player would be turned aside by nothing he could see. (Walked in the page
   with the stools drawn under the desk and the battle's stools behind the men: he was stopped 0.85 m short of a
   controller's back by empty floor.) */
const CAB={bezel:.03,proud:.012,sink:.03,glass:0,slab:.04,plinth:.1,knee:.7,kneeDeep:.5,upstand:.1,flat:.07,gun:2.12,stool:.1};
/* The stair's well under the hatch: how deep it is drawn (the dark at its foot is the "rest of the stair"), and a
   service stair's rise and going (EST 19 cm and 25: steep, as a stair up a shaft is). */
const WELL={deep:.95,rise:.19,go:.25,treads:3};
const CABCOL={carcass:'#5b6268',plinth:'#1c1e20',top:'#2d3136',topUp:'#484d53',console:'#3b4045',bezel:'#24272a',glass:'#060809',
 case:'#2c3034',rod:'#70767b',beam:'#4b5257',black:'#141617',steel:'#8d9296',key:'#9aa0a5',pip:'#58e07a',
 mat:'#1b1c1d',matUp:'#2e3032',rib:'#3b3e41',well:'#27292b',pit:'#0b0c0d',tread:'#5d6266',treadUp:'#8a9095',nosing:over('#d2b23c',PAINT),
 rail:'#c9c9c4',seat:'#25282b',seatUp:'#414650',plate:'#15171a',letter:over('#ece8dc',PAINT),paper:over('#d8cfa6',PAINT),
 red:over('#c62f25',1.6),lens:'#4a1410',lensUp:'#7c2219',gun:'#2a2e33',gunLens:'#3a444d',ceiling:'#3a3e42'};

/* The plan, if there is one; and, asked with a place (x, y and the height of a floor above the ground), only if it
   is the plan of the cab that stands there. */
function cabPlan(x      ,y      ,top      ){
 const S=window.CinderSim&&CinderSim.Simulation,K=S&&S.airbaseModel&&S.airbaseModel.cab;
 if(!K||!K.desk||!Array.isArray(K.screens)||!Array.isArray(K.positions))return null;
 if(x!=null&&(Math.abs(K.x-x)>.01||Math.abs(K.y-y)>.01||Math.abs(K.z-top)>.01))return null;
 return K;
}
function hatchRect(K     ){const h=K.hatch;return{x0:K.x+h.dx-h.w/2,x1:K.x+h.dx+h.w/2,y0:K.y+h.dy-h.d/2,y1:K.y+h.dy+h.d/2};}
/* A box as the mesh makes one, or with an opening through it from top to bottom (`hole`: x0, x1, y0, y1), which is
   four boxes round the opening. */
function holed(M     ,cx     ,cy     ,z0     ,w     ,d     ,h     ,hole     ,col     ,top      ){
 const X0=cx-w/2,X1=cx+w/2,Y0=cy-d/2,Y1=cy+d/2;
 const B=(ax     ,bx     ,ay     ,by     )=>{if(top)M.box((ax+bx)/2,(ay+by)/2,z0,bx-ax,by-ay,h,0,col,top);else M.box((ax+bx)/2,(ay+by)/2,z0,bx-ax,by-ay,h,0,col);};
 if(!hole||!(hole.x0>X0&&hole.x1<X1&&hole.y0>Y0&&hole.y1<Y1&&hole.x1>hole.x0&&hole.y1>hole.y0)){
  if(top)M.box(cx,cy,z0,w,d,h,0,col,top);else M.box(cx,cy,z0,w,d,h,0,col);return;}
 B(X0,hole.x0,Y0,Y1);B(hole.x1,X1,Y0,Y1);B(hole.x0,hole.x1,Y0,hole.y0);B(hole.x0,hole.x1,hole.y1,Y1);
}
/* An oblong block about c, its half-sides the vectors a, b and d (square to one another), each face turned out. A
   face that looks up may take a colour of its own (`up`), as a box's top does. */
function slab(M     ,c     ,a     ,b     ,d     ,col     ,up      ){
 const P=(i     ,j     ,k     )=>[c[0]+a[0]*i+b[0]*j+d[0]*k,c[1]+a[1]*i+b[1]*j+d[1]*k,c[2]+a[2]*i+b[2]*j+d[2]*k];
 const pick=(v     )=>up&&v[2]>.57*Math.hypot(v[0],v[1],v[2])?up:col;
 for(const s of [-1,1]){
  const A=[a[0]*s,a[1]*s,a[2]*s],B=[b[0]*s,b[1]*s,b[2]*s],D=[d[0]*s,d[1]*s,d[2]*s];
  faced(M,P(s,-1,-1),P(s,1,-1),P(s,1,1),P(s,-1,1),A,pick(A));
  faced(M,P(-1,s,-1),P(1,s,-1),P(1,s,1),P(-1,s,1),B,pick(B));
  faced(M,P(-1,-1,s),P(1,-1,s),P(1,1,s),P(-1,1,s),D,pick(D));
 }
}
/* A screen's own axes from its record, as the specification gives them: a = yaw, the way its face looks (the
   battle's angles), t = tilt, how far it leans back from upright. Its normal n = (cos a cos t, sin a cos t, sin t),
   its up u = (-cos a sin t, -sin a sin t, cos t), its right (the right of a man looking at it)
   r = (sin a, -cos a, 0). The lit picture is laid by the same three, so the frame and the picture agree. */
function screenAxes(s     ){
 const a=s.yaw||0,t=s.tilt||0,ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(t),st=Math.sin(t);
 return{n:[ca*ct,sa*ct,st],u:[-ca*st,-sa*st,ct],r:[sa,-ca,0]};
}
/* A screen's glass and frame about its centre c (the world's): the dark panel on the screen's own plane, there
   in case nothing lights it, and four bars round the screen's own rectangle, never over it. What comes back: the
   axes, the frame's sizes, and `at(i, j, k)`, the point i metres to the right, j up and k out of the glass. */
function screenFrame(M     ,c     ,s     ,col     ){
 const X=screenAxes(s),n=X.n,u=X.u,r=X.r,hw=s.w/2,hh=s.h/2,B=CAB,b=B.bezel/2,mid=(B.proud-B.sink)/2,hn=(B.proud+B.sink)/2;
 const at=(i     ,j     ,k     )=>[c[0]+r[0]*i+u[0]*j+n[0]*k,c[1]+r[1]*i+u[1]*j+n[1]*k,c[2]+r[2]*i+u[2]*j+n[2]*k],sc=(v     ,k     )=>[v[0]*k,v[1]*k,v[2]*k];
 faced(M,at(-hw,-hh,-B.glass),at(hw,-hh,-B.glass),at(hw,hh,-B.glass),at(-hw,hh,-B.glass),n,CABCOL.glass);
 for(const k of [-1,1]){
  slab(M,at(0,k*(hh+b),mid),sc(r,hw+B.bezel),sc(u,b),sc(n,hn),col);
  slab(M,at(k*(hw+b),0,mid),sc(r,b),sc(u,hh),sc(n,hn),col);
 }
 return{n,u,r,at,bezel:B.bezel,proud:B.proud,sink:B.sink,glass:B.glass};
}
/* Letters for an engraved plate: five dots by seven, each row a digit of base 32 whose bits are its dots. */
const DOTS     ={A:'ehhvhhh',B:'uhhuhhu',C:'ehggghe',D:'uhhhhhu',E:'vgguggv',F:'vgguggg',G:'ehgnhhf',H:'hhhvhhh',I:'e44444e',J:'72222ic',
 K:'hikokih',L:'ggggggv',M:'hrllhhh',N:'hpljhhh',O:'ehhhhhe',P:'uhhuggg',Q:'ehhhlid',R:'uhhukih',S:'fgge11u',T:'v444444',U:'hhhhhhe',
 V:'hhhhha4',W:'hhhllla',X:'hha4ahh',Y:'hha4444',Z:'v1248gv',0:'ehjlphe',1:'4c4444e',2:'eh1248v',3:'v2421he',4:'26aiv22',5:'vgu11he',
 6:'68guhhe',7:'v124888',8:'ehhehhe',9:'ehhf12c'};
/* A word cut into a plate: about c, reading along r with its tops toward u, on the face that looks along n; the
   letters `hgt` high, made smaller if the word would be wider than `most`. Each run of dots in a row is one flat
   piece, 2 mm proud of the plate. */
function engrave(M     ,text     ,c     ,r     ,u     ,n     ,hgt     ,most     ,col     ){
 text=String(text||'').toUpperCase();
 const len=text.length*6-1;if(len<1)return;
 const px=Math.min(hgt/7,most/len),o=[c[0]+n[0]*.002,c[1]+n[1]*.002,c[2]+n[2]*.002];
 for(let i=0;i<text.length;i++){
  const g=DOTS[text[i]];if(!g)continue;
  for(let row=0;row<7;row++){
   const bits=parseInt(g[row],32);
   for(let k=0;k<5;k++){
    if(!(bits&(16>>k)))continue;
    let m=k;while(m<4&&bits&(16>>(m+1)))m++;
    const a=(i*6+(k+m+1)/2-len/2)*px,b=(3-row)*px,hl=(m-k+1)*px/2;
    plate(M,[o[0]+r[0]*a+u[0]*b,o[1]+r[1]*a+u[1]*b,o[2]+r[2]*a+u[2]*b],[r[0]*hl,r[1]*hl,r[2]*hl],[u[0]*px/2,u[1]*px/2,u[2]*px/2],n,col);
    k=m;
   }
  }
 }
}

/* The console: one desk along the north glass, from the plan (desk: x0 to x1 and y0 to y1 from the cab's centre, its
   top at `top`, its back edge raised to `back`, just under the sill). A carcass along the back on a plinth, a
   pedestal between each kneehole and the next, a kneehole at each position (EST 70 cm wide, 50 deep), a dark top so
   that nothing on it is thrown up into the glass at night, and the raised back edge, which is the trunking the
   housings' cables run in. */
function cabDesk(M     ,K     ,z     ){
 const D=K.desk,F=CAB,T=CABCOL,x0=K.x+D.x0,x1=K.x+D.x1,y0=K.y+D.y0,y1=K.y+D.y1,cx=(x0+x1)/2,yk=y1-F.kneeDeep,zc=z+F.plinth,hc=D.top-F.slab-F.plinth;
 M.box(cx,(y0+yk)/2,z,x1-x0-.06,yk-y0,F.plinth,0,T.plinth);
 M.box(cx,(y0+yk)/2,zc,x1-x0,yk-y0,hc,0,T.carcass);
 const at=K.positions.map((p     )=>K.x+p.dx).sort((a     ,b     )=>a-b);
 for(let i=0,a=x0;i<=at.length;i++){
  const b=i<at.length?at[i]-F.knee/2:x1;
  if(b-a>.12){const px=(a+b)/2;
   /* its plinth set back for a man's toes, and a pull on its door */
   M.box(px,(yk+y1-.1)/2,z,b-a-.06,y1-.1-yk,F.plinth,0,T.plinth);
   M.box(px,(yk+y1-.03)/2,zc,b-a,y1-.03-yk,hc,0,T.carcass);
   M.box(px,y1-.022,z+D.top-.2,Math.min(.16,b-a-.1),.016,.016,0,T.steel);}
  a=i<at.length?at[i]+F.knee/2:x1;
 }
 M.box(cx,(y0+y1)/2,z+D.top-F.slab,x1-x0,y1-y0,F.slab,0,T.top,T.topUp);
 M.box(cx,y0+F.upstand/2,z+D.top,x1-x0,F.upstand,D.back-D.top,0,T.console);
}
/* A desk screen in its housing: the frame, and under it the wedge that carries it at its lean. The wedge's section,
   in the upright plane the screen faces along (F toward the man, Z up, from the screen's centre): from where the
   frame's back meets the desk's top, up the frame's back to its head, down a short slope to the desk's raised back
   edge, and down that. What comes back is how far south its foot comes on the desk (the world's y). */
function cabHousing(M     ,K     ,z     ,s     ){
 const D=K.desk,B=CAB,T=CABCOL,c=[K.x+s.dx,K.y+s.dy,z+s.dz],X=screenFrame(M,c,s,T.bezel);
 const t=s.tilt||0,st=Math.sin(t),ct=Math.cos(t),a=s.yaw||0,f=[Math.cos(a),Math.sin(a),0],H=s.h/2+B.bezel,W=s.w/2+B.bezel-.001;
 const foot=X.at(0,-H,B.proud)[1];
 if(ct<.1)return foot;
 const P=(F     ,Z     ,k     )=>[c[0]+f[0]*F+X.r[0]*k,c[1]+f[1]*F+X.r[1]*k,c[2]+Z];
 const Zt=D.top-s.dz,a0=Math.max(-H,(Zt+B.sink*st)/ct);
 const F0=-a0*st-B.sink*ct,Z0=a0*ct-B.sink*st,F1=-H*st-B.sink*ct,Z1=H*ct-B.sink*st;
 /* its back: the desk's raised edge where that is behind the frame's head, else a hand's breadth behind the head */
 const Fu=Math.abs(f[1])>.2?(D.y0+B.upstand-s.dy)/f[1]:NaN,atEdge=Fu<F1-.01,Fb=atEdge?Fu:F1-.08,Zb=atEdge?Math.min(Z1,D.back-s.dz):Z1;
 const sec=[];if(Z0>Zt+1e-4)sec.push([F0,Zt]);sec.push([F0,Z0],[F1,Z1],[Fb,Zb],[Fb,Zt]);
 for(const k of [-1,1]){const q=sec.map(p=>P(p[0],p[1],k*W)),out=[X.r[0]*k,X.r[1]*k,0];
  faced(M,q[0],q[1],q[2],q[3],out,T.console);if(q.length>4)faced(M,q[0],q[3],q[4],q[4],out,T.console);}
 faced(M,P(F1,Z1,-W),P(F1,Z1,W),P(Fb,Zb,W),P(Fb,Zb,-W),[-f[0]*.3,-f[1]*.3,1],T.console);
 if(!atEdge)faced(M,P(Fb,Zb,-W),P(Fb,Zb,W),P(Fb,Zt,W),P(Fb,Zt,-W),[-f[0],-f[1],0],T.console);
 return foot;
}
/* A display hung from the roof: the frame, a flat case behind it leaning as the screen does, and where its two drop
   rods take hold of the case's top (the rods are the beam's, below). */
function cabOverhead(M     ,K     ,z     ,s     ){
 const B=CAB,T=CABCOL,c=[K.x+s.dx,K.y+s.dy,z+s.dz],X=screenFrame(M,c,s,T.bezel),sc=(v     ,k     )=>[v[0]*k,v[1]*k,v[2]*k];
 const H=s.h/2+B.bezel-.002,W=s.w/2+B.bezel-.002,mid=-B.sink-B.flat/2;
 slab(M,X.at(0,0,mid),sc(X.r,W),sc(X.u,H),sc(X.n,B.flat/2),T.case);
 return[-1,1].map(k=>X.at(k*s.w*.35,H,mid));
}
/* A position's nameplate: a wedge of engraved laminate 30 cm long stood on the desk at the foot of the position's
   two housings (the back edge of the desk's flat top), its face leaning back 45 degrees to be read by a man on his
   feet: black, the word cut through to white. (yb: its back edge.) */
function cabNameplate(M     ,x     ,yb     ,z     ,text     ){
 const T=CABCOL,w=.3,dp=.04,hh=.04,q=Math.SQRT1_2,A=[x-w/2,yb+dp,z],B=[x+w/2,yb+dp,z],C2=[x+w/2,yb,z+hh],D=[x-w/2,yb,z+hh];
 faced(M,A,B,C2,D,[0,q,q],T.plate);
 faced(M,[x-w/2,yb,z],[x+w/2,yb,z],C2,D,[0,-1,0],T.plate);
 for(const k of [-1,1]){const xx=x+k*w/2;faced(M,[xx,yb,z],[xx,yb+dp,z],[xx,yb,z+hh],[xx,yb,z+hh],[k,0,0],T.plate);}
 engrave(M,text,[x,yb+dp/2,z+hh/2],[1,0,0],[0,-q,q],[0,q,q],.026,w-.03,T.letter);
}
/* The keypad block at a man's left hand: twelve keys, a slot of dark glass over them and the green pip that says the
   set is live (EST 17 cm by 15). */
function cabKeypad(M     ,x     ,y     ,z     ){
 const T=CABCOL;
 M.box(x,y,z,.17,.15,.022,0,T.case,T.topUp);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)M.box(x-.06+i*.04,y-.025+j*.035,z+.022,.028,.024,.007,0,T.key);
 M.box(x-.015,y-.057,z+.022,.1,.018,.003,0,T.glass);M.box(x+.065,y-.057,z+.022,.012,.012,.004,0,T.pip,.9);
}
/* The handset at his right hand, lying in its cradle, its cord over the desk's edge (EST 21 cm long). */
function cabHandset(M     ,x     ,y     ,z     ,yEdge     ){
 const T=CABCOL;
 M.box(x,y,z,.075,.21,.028,0,T.case,T.topUp);
 M.rod([x,y-.08,z+.052],[x,y+.08,z+.052],.03,T.black);
 for(const k of [-1,1])M.box(x,y+k*.085,z+.026,.05,.05,.036,0,T.black);
 M.rod([x+.03,y+.1,z+.01],[x+.03,yEdge+.008,z+.004],.007,T.black);M.rod([x+.03,yEdge+.008,z+.004],[x+.03,yEdge+.008,z-.2],.007,T.black);
}
/* A pair of 7x50 binoculars lying on the desk, objectives to the north (EST 16 cm long, the barrels 54 mm through). */
function cabBinoculars(M     ,x     ,y     ,z     ){
 const T=CABCOL,BARREL=[[0,.004],[0,.019],[.035,.019],[.045,.015],[.075,.017],[.09,.027],[.155,.027],[.155,.004]];
 for(const k of [-1,1])lathe(M,[x+k*.034,y+.08,z+.027],[0,-1,0],BARREL,8,T.black);
 M.box(x,y+.005,z+.012,.04,.05,.03,0,T.black);
}
/* The signal lamp (the "light gun") a tower talks with to an aircraft whose radio is dead: a lamp in a tube with a
   lens at its mouth, a pistol grip under it and a sight along it, hung by its bail on a cord from the beam, its
   mouth to the field (EST 22 cm long, 14 through at the lens). Dark: nothing in the battle fires it yet. */
function cabLightGun(M     ,x     ,y     ,zb     ,zh     ){
 const T=CABCOL;
 M.rod([x,y,zb],[x,y,zh+.17],.008,T.black);
 for(const k of [-1,1])M.rod([x,y,zh+.17],[x,y+k*.08,zh+.06],.008,T.steel);
 lathe(M,[x,y+.11,zh],[0,-1,0],[[0,.004],[0,.04],[.07,.045],[.13,.065],[.22,.07],[.22,.004]],10,T.gun);
 plate(M,[x,y-.111,zh],[.062,0,0],[0,0,.062],[0,-1,0],T.gunLens);
 M.box(x,y+.05,zh-.15,.03,.045,.11,0,T.black);
 M.rod([x,y+.09,zh+.078],[x,y-.09,zh+.082],.014,T.black);
}
/* The rack of paper strips beside the ground controller's screens: a tray sloped 18 degrees toward him, a rail down
   each side, and nine holders of blank stock across it (the strips in use are on the screen beside it). EST 34 cm
   by 36. (ys: its near edge.) */
function cabStripRack(M     ,x     ,ys     ,z     ){
 const T=CABCOL,a=18*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),L=.36,W=.34,r=[1,0,0],s=[0,-ca,sa],n=[0,sa,ca];
 const at=(i     ,j     ,k     )=>[x+i,ys-ca*j+sa*k,z+sa*j+ca*k],sc=(v     ,k     )=>[v[0]*k,v[1]*k,v[2]*k];
 M.box(x,ys-ca*L+.03,z,W-.06,.03,sa*L-.012,0,T.black);
 slab(M,at(0,L/2,.005),sc(r,W/2),sc(s,L/2),sc(n,.005),T.case);
 for(const k of [-1,1])slab(M,at(k*(W/2-.006),L/2,.017),sc(r,.006),sc(s,L/2),sc(n,.007),T.case);
 for(let i=0;i<9;i++)slab(M,at(0,.03+i*.0375,.0135),sc(r,W/2-.016),sc(s,.0135),sc(n,.0035),T.paper);
}
/* The crash telephone: the direct line to the fire section, red, its handset across its cradle, and on its body the
   lamp that flashes when the line is up. The lamp is drawn dark here; airbase-fx.js lights it while the field has a
   crash on (what comes back is the lens's place, for that). EST 20 cm by 23. */
function cabCrashPhone(M     ,x     ,y     ,z     ){
 const T=CABCOL;
 M.box(x,y,z,.2,.23,.05,0,T.red);
 M.box(x,y-.075,z+.05,.2,.07,.03,0,T.red);
 M.rod([x-.1,y-.075,z+.1],[x+.1,y-.075,z+.1],.034,T.red);
 for(const k of [-1,1])M.box(x+k*.085,y-.075,z+.068,.05,.055,.04,0,T.red);
 M.box(x,y+.06,z+.05,.04,.04,.018,0,T.lens,T.lensUp);
 return[x,y+.06,z+.072];
}
/* A high swivel stool: five feet on castors, a gas column with a ring for the feet, a round seat 66 cm up (it goes
   under the desk's top, 70 cm up, with a finger to spare) and a low pad for the back, its top under the sill.
   `turn`: the way a man sat on it would face. */
function cabStool(M     ,x     ,y     ,z     ,turn     ){
 const T=CABCOL,TAU=Math.PI*2,c=Math.cos(turn),s=Math.sin(turn);
 for(let k=0;k<5;k++){const a=turn+k*TAU/5,ex=x+Math.cos(a)*.22,ey=y+Math.sin(a)*.22;
  M.rod([x,y,z+.075],[ex,ey,z+.045],.035,T.black);M.box(ex,ey,z,.04,.04,.04,0,T.black);}
 M.rod([x,y,z+.06],[x,y,z+.6],.05,T.steel);
 for(let k=0;k<8;k++){const a0=k/8*TAU,a1=(k+1)/8*TAU;
  M.rod([x+Math.cos(a0)*.19,y+Math.sin(a0)*.19,z+.3],[x+Math.cos(a1)*.19,y+Math.sin(a1)*.19,z+.3],.02,T.steel);
  if(k%2===0)M.rod([x,y,z+.3],[x+Math.cos(a0)*.19,y+Math.sin(a0)*.19,z+.3],.016,T.steel);}
 lathe(M,[x,y,z+.595],[0,0,1],[[0,.004],[0,.17],[.02,.19],[.055,.19],[.065,.17],[.065,.004]],12,T.seat,T.seatUp);
 const bx=x-c*.21,by=y-s*.21;
 M.rod([x-c*.1,y-s*.1,z+.6],[bx,by,z+.64],.03,T.black);M.rod([bx,by,z+.64],[bx,by,z+.78],.03,T.black);
 M.box(bx,by,z+.71,.04,.3,.16,turn,T.seat);
}
/* The rubber mat the men stand on, along the floor in front of the console, ribbed across (EST 12 mm thick). */
function cabMat(M     ,K     ,z     ){
 const D=K.desk,T=CABCOL,x0=K.x+D.x0+.1,x1=K.x+D.x1-.1,y0=K.y+D.y1+.07,y1=K.y+(K.stand??-1.9)+.25,zf=z+.015;
 if(!(y1-y0>.3))return;
 M.box((x0+x1)/2,(y0+y1)/2,zf,x1-x0,y1-y0,.012,0,T.mat,T.matUp);
 for(let yy=y0+.08;yy<y1-.05;yy+=.12)M.box((x0+x1)/2,yy,zf+.012,x1-x0-.1,.03,.003,0,T.mat,T.rib);
}
/* The stair's head: the well under the opening the floor and the slab have (towerCab), dark, with the top three
   treads of the stair going down in it from its north end, where a man steps off onto the floor; and a rail round
   its west, south and east sides (posts, a top rail and a knee rail, as the walkway's), open to the north. */
function cabHatch(M     ,K     ,z     ){
 const R=hatchRect(K),W=WELL,T=CABCOL,zf=z+.015,zb=z-W.deep,x0=R.x0+.005,x1=R.x1-.005,y0=R.y0+.005,y1=R.y1-.005,cx=(x0+x1)/2;
 faced(M,[x0,y0,zb],[x1,y0,zb],[x1,y0,zf],[x0,y0,zf],[0,1,0],T.well);
 faced(M,[x0,y1,zb],[x1,y1,zb],[x1,y1,zf],[x0,y1,zf],[0,-1,0],T.well);
 faced(M,[x0,y0,zb],[x0,y1,zb],[x0,y1,zf],[x0,y0,zf],[1,0,0],T.well);
 faced(M,[x1,y0,zb],[x1,y1,zb],[x1,y1,zf],[x1,y0,zf],[-1,0,0],T.well);
 M.quad([x0,y0,zb],[x1,y0,zb],[x1,y1,zb],[x0,y1,zb],[0,0,1],T.pit);
 const n=Math.min(W.treads,Math.floor((y1-y0)/W.go),Math.floor((W.deep-.1)/W.rise));
 for(let i=1;i<=n;i++){const ty=y0+(i-.5)*W.go,top=z-i*W.rise;
  M.box(cx,ty,zb,x1-x0-.02,W.go,top-zb,0,T.tread,T.treadUp);
  M.box(cx,ty+W.go/2-.02,top,x1-x0-.02,.04,.004,0,T.nosing);}
 M.box(cx,R.y0-.025,zf,R.x1-R.x0,.05,.003,0,T.nosing);
 const e=.05,run=[[R.x0-e,R.y0],[R.x0-e,R.y1+e],[R.x1+e,R.y1+e],[R.x1+e,R.y0]];
 for(let k=0;k<3;k++){const a=run[k],b=run[k+1],m=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.85));
  for(const zz of [.55,1.1])M.rod([a[0],a[1],zf+zz],[b[0],b[1],zf+zz],.04,T.rail);
  for(let i=k?1:0;i<=m;i++){const px=a[0]+(b[0]-a[0])*i/m,py=a[1]+(b[1]-a[1])*i/m;M.rod([px,py,zf],[px,py,zf+1.1],.04,T.rail);}}
}
/* Everything in the cab that the plan places, into the place's mesh: z is the cab's floor, G the room's own figures
   (the sill's and the glass head's heights, the glass's lean, the room's half-sides). What comes back is what the
   page is told of it: where the crash telephone's lamp is. */
function cabFittings(M     ,K     ,z     ,G     ){
 const D=K.desk,T=CABCOL,top=z+D.top,yEdge=K.y+D.y1,zb=z+G.head,high=(s     )=>s.dz>G.sill+.4;
 const onDesk=(v     )=>Math.max(K.x+D.x0+.2,Math.min(K.x+D.x1-.2,v));
 cabDesk(M,K,z);
 /* each desk screen in its housing; where the housings of a position come to on the desk is where its nameplate
    stands */
 const foot     ={};
 for(const s of K.screens)if(!high(s)){const f=cabHousing(M,K,z,s);foot[s.where]=Math.max(foot[s.where]??-Infinity,f);}
 /* one more beam under the roof, over the console's front edge, and from it the displays that hang over the console,
    each on two drop rods: north of where the men stand, so that nothing is over their heads */
 const holds=[];for(const s of K.screens)if(high(s))holds.push(...cabOverhead(M,K,z,s));
 const yb=holds.length?holds.reduce((a,p)=>a+p[1],0)/holds.length:yEdge;
 M.rod([K.x-G.hw-G.lean,yb,zb],[K.x+G.hw+G.lean,yb,zb],.08,T.beam);
 for(const p of holds){M.rod([p[0],yb,zb],p,.025,T.rod);M.box(p[0],p[1],p[2]-.015,.07,.05,.03,0,T.rod);}
 /* at each position what its man has, and his stool where the plan stands it (the battle walks the player round it
    there); with no word from the plan, pushed in under the desk before him */
 let lamp=null;
 const yStool=Number.isFinite(K.stool)?K.y+K.stool:yEdge-CAB.stool;
 K.positions.forEach((P     ,i     )=>{
  const px=K.x+P.dx,yf=foot[P.pos]??yEdge-.32;
  cabNameplate(M,px,yf+.012,top,P.label||P.pos);
  cabKeypad(M,px-.38,yEdge-.14,top);
  cabHandset(M,px+.4,yEdge-.14,top,yEdge);
  cabStool(M,px,yStool,z+.015,-Math.PI/2+[.25,-.15,.4][i%3]);
  /* the local controller's binoculars and the signal lamp; the ground controller's strips; the assistant's crash
     telephone */
  if(P.pos==='local'){cabBinoculars(M,onDesk(px-.85),yEdge-.25,top);cabLightGun(M,px-.45,yb,zb,z+CAB.gun);}
  if(P.pos==='ground')cabStripRack(M,onDesk(px+.8),yEdge-.12,top);
  if(P.pos==='assistant')lamp=cabCrashPhone(M,onDesk(px+.85),yEdge-.22,top);
 });
 cabMat(M,K,z);
 if(K.hatch)cabHatch(M,K,z);
 return{crashLamp:lamp};
}
/* The screens of the tower's plan that stand on this console (the approach room's: the plan gives each its place in
   the world), handed with the console to the file that makes their housings (airbase-fx.js, the kind
   'towerscreens'). Only at a place with an airfield; true when the housings were made. `ground` is what the plan
   measures a screen's height from, the ground under the tower's cab, which is where the lit picture is laid from too;
   z is the console's own floor. */
function consoleScreens(M     ,o     ,z     ){
 const K=window.sim&&sim.place&&sim.place.field?cabPlan():null;
 if(!K||!Array.isArray(K.below))return false;
 const on=K.below.filter((s     )=>Math.abs(s.x-o.x)<=o.w/2&&Math.abs(s.y-o.y)<=o.d/2);
 return on.length>0&&foreign(GL.placeDecorKinds,'towerscreens',M,{kind:'towerscreens',x:o.x,y:o.y,w:o.w,d:o.d,top:o.h,ground:I.hAt(K.x,K.y),screens:on},z);
}

/* A fuel tank: a welded shell in three courses of plate, each a touch off the last as plate is, on its ring of
   concrete; a shallow cone of a roof (EST 1 in 8) with its vent, the curb angle round the top, and a ladder up the
   side the record faces, its rails carried over onto the roof. */
function fuelTank(M     ,o     ,z     ){
 const x=o.x,y=o.y,r=Math.min(o.w,o.d)/2,h=o.h,hs=h-r/8,f=o.facing||0,fx=Math.cos(f),fy=Math.sin(f),a=[x,y,z],n=28,v=Math.min(.4,r*.2);
 const SHELL=['#a9b3a0','#a1ac99','#aeb8a6'];
 lathe(M,a,[0,0,1],[[0,r+.3],[.12,r+.3],[.12,r]],n,'#8b8d88');
 for(let i=0;i<3;i++)lathe(M,a,[0,0,1],[[.12+(hs-.12)*i/3,r],[.12+(hs-.12)*(i+1)/3,r]],n,SHELL[i]);
 lathe(M,a,[0,0,1],[[hs-.1,r+.05],[hs,r+.05],[hs,r]],n,'#7f8a79');
 lathe(M,a,[0,0,1],[[hs,r],[h,v],[h+.25,v],[h+.25,0]],n,'#b7c0af');
 const at=(rho     ,s     ,zz     )=>[x+fx*rho-fy*s,y+fy*rho+fx*s,z+zz];
 for(const s of [-.25,.25]){M.rod(at(r+.16,s,0),at(r+.16,s,hs+1),.05,STEEL);M.rod(at(r+.16,s,hs+1),at(r-.6,s,hs+1),.04,STEEL);M.rod(at(r-.6,s,hs+1),at(r-.6,s,hs+.05),.04,STEEL);}
 for(let k=1;k*.3<hs;k++)M.rod(at(r+.16,-.25,k*.3),at(r+.16,.25,k*.3),.03,STEEL);
}
/* Bombs on their rack: a low steel cradle and, across it, one aircraft's load: four 500 lb bombs lying side by side
   along it, noses one way (a Mk 82's figures as recalled, 2.2 m long and 27 cm through; twelve to a bay at 87 kg of
   filling each is 1,044 kg, inside the bay's limit). Olive, the yellow band of a live filling round the nose, four
   fins on the tail cone, set as an X so that none stands on the cradle. (The nose is turned from a ring 4 mm round
   and not from a point on the axis: the lathe finds no normal for a facet that begins on the axis itself, and a facet
   without one does not take the light as its neighbours do.) */
const BOMB=[[0,.004],[.06,.045],[.18,.085],[.36,.121],[.44,.128],[.6,.137],[1.3,.137],[1.55,.126],[1.9,.075],[2.2,.045],[2.2,0]];
function bombRack(M     ,o     ,z     ){
 const along=o.w>=o.d,L=Math.max(o.w,o.d),S=Math.min(o.w,o.d),u=along?[1,0,0]:[0,1,0],v=along?[0,1,0]:[1,0,0],top=Math.max(.3,o.h-.4);
 const at=(t     ,s     ,zz     )=>[o.x+u[0]*t+v[0]*s,o.y+u[1]*t+v[1]*s,z+zz];
 const bar=(t     ,s     ,zz     ,lt     ,ls     ,lz     )=>{const p=at(t,s,zz);M.box(p[0],p[1],p[2],along?lt:ls,along?ls:lt,lz,0,'#5b6166');};
 for(const t of [-1,0,1])for(const s of [-1,1])bar(t*(L/2-.05),s*(S/2-.05),0,.08,.08,top-.08);
 for(const s of [-1,1])bar(0,s*(S/2-.05),top-.08,L,.1,.08);
 for(const t of [-L/2+.05,-1.6,-.45,.2,1.6,L/2-.05])bar(t,0,top-.08,.1,S,.08);
 for(let k=0;k<4;k++){
  const a=at(-1.1,(k-1.5)*S*.22,top+.137);
  for(let i=0;i+1<BOMB.length;i++)lathe(M,a,u,[BOMB[i],BOMB[i+1]],8,i===3?'#d9b83a':'#5a5f45');
  for(let q=0;q<4;q++){const an=Math.PI/4+q*Math.PI/2,e=[v[0]*Math.cos(an),v[1]*Math.cos(an),Math.sin(an)];
   const P=(t     ,r     )=>[a[0]+u[0]*t+e[0]*r,a[1]+u[1]*t+e[1]*r,a[2]+e[2]*r];
   faced(M,P(1.72,.09),P(1.98,.19),P(2.2,.19),P(2.2,.04),[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]],'#50553e');}
 }
}
function decor(M     ,d     ,z     ){
 switch(d.kind){
  /* The keep 7.15: a picture's frame (hall-art.ts draws the picture in it), a governor on its plinth, the coal ship
     hung in the hall, the aviator on his plinth on the square */
  case'painting':{const f=d.face||0,ax=Math.abs(Math.sin(f))>.5,fx=Math.cos(f),fy=Math.sin(f),w=d.w||1,h=d.h||1,b=d.art==='honour'||d.art==='virmap'?.07:.06;
   const col=d.art==='honour'?'#3a2618':d.art==='virmap'?'#4a3a28':'#8a6a2c',top=d.art==='honour'?'#5a3a24':'#b08a3a';
   M.box(d.x-fx*.015,d.y-fy*.015,z+(d.z||1)-b,ax?w+2*b:.03,ax?.03:w+2*b,h+2*b,0,col,top);break;}
  case'governor':{governor(M,d.x,d.y,z+(d.z||0),d.face||0);break;}
  case'airship':{airship(M,d.x,d.y,z+(d.z||2.4),d.face||0,d.L||2.6,d.ceil||2.88);break;}
  case'statue':{aviator(M,d.x,d.y,z+(d.z||0),d.face||0);break;}
  case'chair':{const f=d.face||0,fx=Math.cos(f),fy=Math.sin(f);
   for(const sx of [-1,1])for(const sy of [-1,1])M.box(d.x+sx*.19,d.y+sy*.19,z,.035,.035,.44,0,'#3f3d38');
   M.box(d.x,d.y,z+.43,.44,.44,.04,0,'#5b4a3a');M.box(d.x-fx*.21,d.y-fy*.21,z+.47,fy?.42:.04,fy?.04:.42,.42,0,'#5b4a3a');break;}
  case'stool':{M.box(d.x,d.y,z,.06,.06,.44,0,'#3f3d38');M.box(d.x,d.y,z+.44,.34,.34,.04,0,'#5f5241');break;}
  case'board':{const f=d.face||0,fx=Math.cos(f),fy=Math.sin(f),w=d.w||3,ax=Math.abs(fy)>.5;
   M.box(d.x,d.y,z+1,ax?w:.04,ax?.04:w,1.2,0,'#a4835c');
   for(let i=0;i<10;i++){const t=(i/9-.5)*w*.85,zz=z+1.15+((i*7)%4)*.24;M.box(d.x+fx*.03+(ax?t:0),d.y+fy*.03+(ax?0:t),zz,ax?.24:.01,ax?.01:.24,.18,0,i%3?'#e8e4d8':'#d8cf9a');}
   break;}
  case'sign':{const f=d.face||0,ax=Math.abs(Math.sin(f))>.5;M.box(d.x,d.y,z+2.05,ax?1.2:.03,ax?.03:1.2,.24,0,'#2f3b40');
   M.box(d.x+Math.cos(f)*.02,d.y+Math.sin(f)*.02,z+2.11,ax?1:.01,ax?.01:1,.12,0,'#c9c3b0');break;}
  case'trunking':{/* Cable trays round the walls of an empty room, and the floor boxes with nothing plugged into them. */
   const x0=d.x+.35,y0=d.y+.35,x1=d.x1-.35,y1=d.y1-.35,zz=z+2.3;
   M.box((x0+x1)/2,y0,zz,x1-x0,.12,.08,0,'#8b9093');M.box((x0+x1)/2,y1,zz,x1-x0,.12,.08,0,'#8b9093');
   M.box(x0,(y0+y1)/2,zz,.12,y1-y0,.08,0,'#8b9093');M.box(x1,(y0+y1)/2,zz,.12,y1-y0,.08,0,'#8b9093');
   for(const [fx,fy] of [[.3,.3],[.7,.3],[.3,.7],[.7,.7]])M.box(x0+(x1-x0)*fx,y0+(y1-y0)*fy,z+.016,.3,.3,.01,0,'#6c6f71');
   break;}
  case'flag':{const h=d.h||9;M.rod([d.x,d.y,z],[d.x,d.y,z+h],.08,'#c9c9c4');
   M.box(d.x+.8,d.y,z+h-.9,1.6,.02,.5,0,'#3d5a7a');M.box(d.x+.8,d.y,z+h-.4,1.6,.02,.5,0,'#c8c2b0');break;}
  case'mast':{const h=d.h||16,r=.45;const legs=[0,2.094,4.189].map(a=>[d.x+Math.cos(a)*r,d.y+Math.sin(a)*r]);
   for(const [x,y] of legs)M.rod([x,y,z],[d.x+(x-d.x)*.25,d.y+(y-d.y)*.25,z+h],.05,'#8d9296');
   for(let k=1;k<8;k++){const zz=z+k*h/8,s=1-k/8*.75;for(let i=0;i<3;i++){const a=legs[i],b=legs[(i+1)%3];
    M.rod([d.x+(a[0]-d.x)*s,d.y+(a[1]-d.y)*s,zz],[d.x+(b[0]-d.x)*s,d.y+(b[1]-d.y)*s,zz],.025,'#8d9296');}}
   for(const a of [.5,2.6,4.7])M.rod([d.x,d.y,z+h*.8],[d.x+Math.cos(a)*9,d.y+Math.sin(a)*9,z],.015,'#3f4245');
   M.rod([d.x,d.y,z+h],[d.x,d.y,z+h+3],.03,'#2f3236');M.box(d.x,d.y,z+h+.1,.15,.15,.15,0,'#ff5a4a',.9);break;}
  case'antenna':{for(const dx of [0,1.4])M.rod([d.x+dx,d.y+1,z+3.2],[d.x+dx,d.y+1,z+7.5],.03,'#2f3236');break;}
  /* (the airbase 7.23) `turn`: the pole lies north and south, for a gate in a wall that runs that way */
  case'barrier':{const w=d.w||8,t=!!d.turn;M.box(t?d.x:d.x-w/2-.3,t?d.y-w/2-.3:d.y,z,.3,.3,1.1,0,'#d8d4c8');
   for(let i=0;i<8;i++)M.box(t?d.x:d.x-w/2+(i+.5)*w/8,t?d.y-w/2+(i+.5)*w/8:d.y,z+.95,t?.1:w/8,t?w/8:.1,.1,0,i%2?'#d8d4c8':'#a3302a');break;}
  case'redcross':{M.box(d.x,d.y+.05,z+1.6,1.4,.04,1.4,0,'#ece9e1');M.box(d.x,d.y+.08,z+2.05,1,.03,.3,0,'#a3302a');M.box(d.x,d.y+.08,z+1.75,.3,.03,.9,0,'#a3302a');break;}
  case'wire':{const pts=d.path||[];
   for(let i=0;i+1<pts.length;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],L=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.round(L/3));
    const za=I.hAt(ax,ay),zb=I.hAt(bx,by);
    for(let k=0;k<=n;k++){const t=k/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t;M.rod([x,y,I.hAt(x,y)+1.2],[x,y,I.hAt(x,y)+2.3],.05,'#4d5154');}
    for(const hz of [1.55,1.9,2.25])M.rod([ax,ay,za+hz],[bx,by,zb+hz],.012,'#55595b');}
   break;}
  /* The airbase 7.23: the field's lights, each a lens on a thin stem made to snap off under a wheel: white along the
     runway and on the approach's bars (which stand taller the further out they are), green across a threshold, blue
     along the taxiway. The lens gives its own light to the eye. Each on the ground under it: they run two kilometres. */
  case'fieldlamps':{const LENS     ={white:'#fff2c8',green:'#58e07a',blue:'#5a8cff'};
   /* (lit only while the tower has them on: src/airbase.ts lightsStep; the mesh is made again when that changes) */
   const lit=window.sim&&sim.airbase&&sim.airbase.lit?(sim.airbase.lit.runway?1:0):0;
   for(const l of d.lamps||[]){const g=I.hAt(l.x,l.y),hh=l.tall||.3;
    M.box(l.x,l.y,g,.045,.045,hh-.1,0,'#c9a83a');M.box(l.x,l.y,g+hh-.1,.16,.16,.1,0,LENS[l.c]||LENS.white,lit);}
   break;}
  /* A windsock's mast, and the two bearings near its top that the sock's hoop turns on (0.9 m apart, the hoop's own
     width). Only the mast: the sock moves with the wind and is drawn every frame (airbase-fx.js). */
  case'sockmast':{const h=d.h||6;M.box(d.x,d.y,z,.3,.3,.06,0,'#8b8d88');M.rod([d.x,d.y,z],[d.x,d.y,z+h],.07,'#c9c9c4');
   for(const zz of [h-.93,h-.03])lathe(M,[d.x,d.y,z+zz],[0,0,1],[[0,.075],[.06,.075],[.06,0]],8,'#4b5257');
   break;}
  /* The paint on a helicopter pad, 2 cm up so that the ground does not show through it: the circle to put down in,
     and in it the H, its legs north and south; on the casualty pad a red cross on a white square in place of the H. */
  case'padmark':{const s=d.s||26,r=s*.4,n=48,WHITE=over('#e9e6dc',PAINT),RED=over('#b3312a',PAINT);
   const lay=(px     ,py     ,w     ,dd     ,yaw     ,col     ,up      )=>M.box(px,py,I.hAt(px,py)+.02+(up||0),w,dd,.004,yaw,col);
   for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2;lay(d.x+Math.cos(a)*r,d.y+Math.sin(a)*r,2*Math.PI*r/n+.04,.5,a+Math.PI/2,WHITE);}
   if(d.cross){const q=s*.36;lay(d.x,d.y,q,q,0,WHITE);lay(d.x,d.y,q*.82,q*.27,0,RED,.012);lay(d.x,d.y,q*.27,q*.82,0,RED,.012);}
   else{const hh=s*.32,hw=s*.2,st=s*.045;for(const sx of [-1,1])lay(d.x+sx*(hw-st)/2,d.y,st,hh,0,WHITE);lay(d.x,d.y,hw-2*st,st,0,WHITE);}
   break;}
  default:foreign(GL.placeDecorKinds,d.kind,M,d,z);
 }
}

/* ---- drawn in the battle's opaque pass ---------------------------------------------------------------------- */
let built     =null,builtFor     =null,builtKey='';
/* For a file that brings kinds of its own (GL.placePropKinds): the shapes this one turns its own with, and a way to
   have the mesh made again, since it is made once a place and a drawer registered after that would wait for the next. */
GL.placeShapes={lathe,faced,plate,slab,screenAxes,screenFrame};GL.placeRebuild=()=>{builtKey='';};GL.placeDraw={Mesh,furniture,upload,floodmast,release,prog:()=>prog};   /* (The base 7.92) the drawer lent to camp-fx.js */
function keyOf(){const PL=sim.place;return PL.key+':'+sim.objects.length+':'+PL.props.length+':'+(sim.gridVersion||0)+':'+sim.map.w;}
function release(b     ){if(!b)return;for(const m of [b.main,b.roofs])if(m){gl.deleteBuffer(m.vb);gl.deleteVertexArray(m.vao);}}
if(prog)GL.scene.add('opaque',()=>{
 if(!window.sim||!sim.place)return;
 const key=keyOf();
 if(builtFor!==sim||builtKey!==key){release(built);built=buildPlace();builtFor=sim;builtKey=key;}
 if(!built)return;
 gl.useProgram(prog.p);I.setCommon(prog,true);
 gl.disable(gl.BLEND);gl.depthMask(true);
 if(built.main){gl.bindVertexArray(built.main.vao);gl.drawArrays(gl.TRIANGLES,0,built.main.count);}
 /* Roofs from a man's eyes; open from above. */
 if(built.roofs&&I.POV&&I.POV.on){gl.bindVertexArray(built.roofs.vao);gl.drawArrays(gl.TRIANGLES,0,built.roofs.count);}
},'places');

})();
