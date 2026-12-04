/* GENERATED from src/face-cam.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Face on: the camera on the panel, and the pilot in front of it.

   Every pilot in the battle has a camera bolted into his cockpit in front of him, on the coaming of the instrument panel,
   looking back at his face through a wide lens (100 degrees across, a small action camera's): as such cameras are fitted
   to real aircraft. It is part of the airframe. It turns, rolls and shakes with the aircraft, never with the man: when he
   looks out of his side he turns his head away from it, and the picture behind him is the canopy, the spine, the wings
   and the sky over his shoulder; when he goes out of the seat (ejection.ts) he goes out of the picture, and the camera
   stays, as it does in the aircraft he left.

   What it sees is the battle itself (gl-world.js GL.camShot), with the cockpit drawn round the camera here:

     THE MAN        each pilot as aircrew.ts made him: his helmet, its visor down by day if that is his way (pulled up at
                    night, and in a helicopter more often up than down), the oxygen mask a jet's pilot wears and a
                    helicopter's does not, his face under the visor where the visor is up, and his eyes in it, turned
                    within his head on what he is looking at; his life preserver and harness, his hands on the stick and
                    the throttle (a helicopter's on the cyclic and the collective). His head turns and tilts as
                    pilot-look.ts turns it: what he is looking at, from what his task asks and who he is.
     HIS SEAT       a jet's ejection seat: its back, its headbox behind his helmet, its rails, its striped handles (the
                    ACES II's on the sides of the pan, the K-36's between his knees, the Martin-Baker's at his groin); a
                    helicopter's armoured seat, the Ka-52's with the rocket pack of its K-37-800 behind it.
     THE COCKPIT    a jet's tub opened out of her own skin (battle-air.js cuts the body round it), its consoles, its
                    canopy rails and the bow of the canopy behind him, the canopy itself as she carries it; a
                    helicopter's cockpit from the glazing river-fx.js gives it: the floor, the walls up to the windows,
                    the posts, the roof behind and the bulkhead to the cabin, the centre console between the two seats.

   Presentation only. It reads the battle and the people in it, and writes nothing. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!window.CinderBattleAir||!window.CinderAirModels)return;
const GL=window.CinderGL,AM=window.CinderAirModels,BA=window.CinderBattleAir,DEG=Math.PI/180;
const PLk=()=>window.CinderPilotLook,FLk=()=>window.CinderFlight,CCk=()=>window.CinderCabin,TWk=()=>window.CinderTween,EJk=()=>window.CinderEject;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const hex=AM.hex;
const tNow=()=>{const T=TWk();return T&&T.valid?T.time:sim.time;};
const isRotor=(o     )=>!!(o&&window.sim&&sim.rotors&&sim.rotors.includes(o));
function h01(s     ){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return(h>>>0)/4294967296;}
const add=(a     ,b     )=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sc=(a     ,k     )=>[a[0]*k,a[1]*k,a[2]*k],sub=(a     ,b     )=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const norm=(a     )=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];};

/* ---- the airframe as drawn this frame: an origin and its axes (x forward, y starboard, z up) ------------------------------ */
function frameOf(c     ){
 if(isRotor(c)){
  const CC=CCk(),RF=window.CinderRiverFX;if(!CC)return null;
  const P=RF&&RF.wreckPose&&RF.poseOf?RF.wreckPose(c,RF.poseOf(c)):CC.pose(c);
  return{o:CC.toWorld(P,[0,0,0]),F:CC.rotW(P,[1,0,0]),R:CC.rotW(P,[0,1,0]),U:CC.rotW(P,[0,0,1])};
 }
 const FL=FLk(),TW=TWk();if(!FL)return null;
 if(c.fm&&c.fm.owner===c){
  const x=TW?TW.x(c):c.x,y=TW?TW.y(c):c.y,z=TW&&TW.z(c)!=null?TW.z(c):c.z,a=TW?TW.angle(c):c.angle;
  const A=FL.axes(a||0,c.pitch||0,c.roll||0);return{o:[x,y,z],F:A.F,R:A.R,U:A.U};
 }
 /* (a pass the battle flies the old way, battle-air.js's pose for it: its frame's roll is the flown one turned round) */
 const helo=/apache|hind|hawk|hip/.test(BA.modelOf(c)),pitch=c.released||c.aborted?(helo?.05:.32):-(c.dive||0),roll=c.released?-.25:0;
 const A=FL.axes(c.angle||0,pitch,roll);return{o:[c.x,c.y,c.z||120],F:A.F,R:A.R,U:A.U};
}
const W=(Fr     ,l     )=>[Fr.o[0]+Fr.F[0]*l[0]+Fr.R[0]*l[1]+Fr.U[0]*l[2],Fr.o[1]+Fr.F[1]*l[0]+Fr.R[1]*l[1]+Fr.U[1]*l[2],Fr.o[2]+Fr.F[2]*l[0]+Fr.R[2]*l[1]+Fr.U[2]*l[2]];
const Wd=(Fr     ,v     )=>[Fr.F[0]*v[0]+Fr.R[0]*v[1]+Fr.U[0]*v[2],Fr.F[1]*v[0]+Fr.R[1]*v[1]+Fr.U[1]*v[2],Fr.F[2]*v[0]+Fr.R[2]*v[1]+Fr.U[2]*v[2]];
/* a matrix from an origin and three axes in the battle (the meshes here are in x forward, y starboard, z up) */
function M4(o     ,f     ,r     ,u     ){const m=new Float32Array(16);m[0]=f[0];m[1]=f[1];m[2]=f[2];m[4]=r[0];m[5]=r[1];m[6]=r[2];m[8]=u[0];m[9]=u[1];m[10]=u[2];m[12]=o[0];m[13]=o[1];m[14]=o[2];m[15]=1;return m;}

/* ---- the cockpits ----------------------------------------------------------------------------------------------------------- */
/* A jet's: the head as her model sits it (its 'pilot' part's pivot, her model's x forward, y up, z to port, into ours), the
   seat's back angle (the F-16's 30 degrees; the others about 15), and the seat (ACES II, K-36D, the Martin-Baker SJU-5/6;
   ejection.ts has its working). A helicopter's: its glazing as river-fx.js draws it ([x0, x1], half-width, [z0, z1]), its
   eye (pilot-look.ts), its seat. */
const JET     ={viper:{back:30,seat:'aces2',stick:'side'},hornet:{back:18,seat:'naces'},flanker:{back:17,seat:'k36'},hog:{back:15,seat:'aces2'},rook:{back:15,seat:'k36'}};
/* (The remodel 7.237) the Mi-8's glazing where its hull now has it (rotors.ts MI8_CABIN glazing) */
const GLAZE     ={mi8:{x:[3.74,5.29],y:1.05,z:[1.95,2.8],seat:'armour'},h60:{x:[3.4,5],y:.95,z:[1.4,2.2],seat:'armour'},dap:{x:[3.4,5],y:.95,z:[1.4,2.2],seat:'armour'},
 /* (The Ka-52, rebuilt 7.257) where its hull now has its glazing (rotors.ts cockpits) */
 ka52:{x:[1.45,3.62],y:.86,z:[2.1,2.975],seat:'k37'},
 /* (First seat 7.244) the HH-60's is the H-60's; the MV-22's from its cabin's glazing (rotors.ts V22_CABIN, EST): both had
    been given the Mi-8's. (The V-22, rebuilt 7.261) the MV-22's where its hull now has it (rotors.ts V22_CABIN glazing) */
 hh60:{x:[3.4,5],y:.95,z:[1.4,2.2],seat:'armour'},v22:{x:[3.6,5.55],y:.95,z:[1.65,2.7],seat:'armour'}};
function jetHead(p     ){
 const md=BA.model(BA.modelOf(p)),q=md&&md.parts.find((x     )=>x.pilot);
 const h=q?q.pivot:md&&md.cockpit||[5,1.2,0];
 return[h[0],-h[2],h[1]];
}
/* the seat, the man in it and his eye, as a pilot record: where his neck is (the pivot his head turns on), in the airframe */
function seatOf(P     ){
 const c=P.craft;
 if(P.kind==='jet'){
  const m=BA.modelOf(c),J=JET[m]||JET.hog,H=jetHead(c);
  return{neck:[H[0]-.01,H[1],H[2]-.12],back:J.back*DEG,seat:J.seat,stick:J.stick||'centre',kind:'jet',model:m};
 }
 /* (First seat 7.244) his eye where the battle seats him (pilot-look.ts seatEye), on his own side */
 const E=PLk().seatEye(c,P.seat),G=GLAZE[c.kind]||GLAZE.mi8;
 return{neck:[E[0]-.08,E[1],E[2]-.1],back:10*DEG,seat:G.seat,stick:'cyclic',kind:'rotor',glaze:G};
}
/* the camera on the panel in front of him (m, in the airframe), and the point of his face it is aimed at */
function camPoint(S     ){
 const n=S.neck;
 return{at:[n[0]+(S.kind==='jet'?.78:.68),n[1],n[2]-.02],face:[n[0]+.08,n[1],n[2]+.08]};
}

/* ---- the meshes, made once each --------------------------------------------------------------------------------------- */
const MESH     ={};
const once=(k     ,f     )=>MESH[k]||(MESH[k]=f());
/* his head about the pivot his neck turns it on: x forward, y to his right, z up */
function headMesh(v     ){
 return once('head:'+v.key,()=>{
  const m=new AM.Mesh(),H=hex(v.helmet),dark=hex('#1b2024'),rubber=hex('#454b43'),skin=hex(v.skin);
  if(!v.down){
   /* his face: the brow, the nose, the cheeks and the mouth, under the helmet's rim */
   m.sphere([.062,0,.055],.082,skin,12,[.72,.86,1.18]);
   m.box([.135,0,.065],[.022,.013,.03],skin);
   m.box([.118,0,.002],[.012,.03,.006],hex('#8d5e52'));
   for(const s of [1,-1]){m.sphere([.104,s*.031,.1],.016,hex('#f2efe8'),6);m.box([.112,s*.033,.122],[.008,.02,.004],hex('#4a3a30'));}
  }
  /* the helmet's shell, set back over the crown so that his face is in its opening (a flying helmet is open in front:
     the visor closes it, or the mask and the visor do) */
  m.sphere([-.035,0,.15],.15,H,16,[1.02,1,1]);
  for(const s of [1,-1])m.box([.035,s*.128,.07],[.06,.03,.075],H);                    // its cheeks, down past the ears
  if(v.down)m.sphere([.06,0,.115],.128,dark,14,[.8,1,.48]);                            // the visor, down
  else m.sphere([.02,0,.262],.118,[.32,.38,.42,1],10,[.85,.98,.22]);                   // the visor, up on its housing
  m.box([.03,0,.282],[.07,.085,.02],hex(v.housing));                                    // the visor's housing
  for(const s of [1,-1])m.box([-.005,s*.152,.095],[.045,.012,.05],dark);                // the ear cups
  if(v.mask){
   m.cyl([.11,0,.028],[.178,0,.002],.056,.04,rubber,12,true);
   for(const s of [1,-1])m.box([.06,s*.09,.06],[.05,.008,.012],dark,[.8,s*.6,0],[-.6*s,.8,0],[0,0,1]);
   m.cyl([.17,0,-.012],[.13,.05,-.2],.019,.019,rubber,8);
  }else{
   /* a helicopter's boom microphone */
   m.cyl([.0,-.15,.07],[.12,-.04,.025],.006,.006,dark,5);m.sphere([.125,-.035,.025],.014,dark,5);
  }
  return m;
 });
}
const IRIS=once('iris',()=>new AM.Mesh().sphere([0,0,0],.0085,hex('#2a2420'),6));
/* his body and his seat about the same pivot: the axes of the airframe */
function bodyMesh(S     ,v     ){
 return once('body:'+S.kind+':'+S.stick+':'+Math.round(S.back/DEG)+':'+v.suit,()=>{
  const m=new AM.Mesh(),b=[-Math.sin(S.back),0,Math.cos(S.back)],f=[Math.cos(S.back),0,Math.sin(S.back)],Y=[0,1,0];
  const suit=hex(v.suit),dark=hex('#23272a'),glove=hex('#2d2a25'),lpu=hex(v.lpu),boot=hex('#1d1c1a');
  const P=(kb     ,kf     ,y     ,z      )=>[b[0]*kb+f[0]*kf,y,b[2]*kb+f[2]*kf+(z||0)];
  const hip=P(-.6,.02,0),Sh=(s     )=>P(-.09,0,s*.2);
  m.box(P(-.3,.01,0),[.11,.19,.29],suit,f,Y,b);                                          // his trunk
  m.box(P(-.19,.115,0),[.028,.2,.15],lpu,f,Y,b);                                          // the life preserver
  for(const s of [1,-1])m.box(P(-.26,.145,s*.1),[.012,.026,.26],dark,f,Y,b);              // the harness's straps
  m.cyl(P(-.07,0,0),P(.03,.01,0),.055,.05,suit,8,true);                                  // the collar
  for(const s of [1,-1]){
   const k=add(hip,[.44,s*.13,.06]),ft=add(k,[.22,0,-.42]);
   m.cyl(add(hip,[0,s*.1,0]),k,.085,.07,suit,8,true);m.cyl(k,ft,.065,.05,suit,8,true);m.box(add(ft,[.06,0,-.03]),[.13,.05,.05],boot);
  }
  /* his hands: the stick (between his knees, or a side stick on the right console), the throttle or the collective */
  const rh=S.stick==='side'?add(hip,[.3,.27,.12]):S.kind==='rotor'?add(hip,[.42,.03,.08]):add(hip,[.4,.02,.1]);
  const lh=S.kind==='rotor'?add(hip,[.18,-.3,-.02]):add(hip,[.22,-.3,.14]);
  for(const [s,h] of [[1,rh],[-1,lh]]       ){
   const sh=Sh(s),el=add(sc(add(sh,h),.5),[-.07,s*.07,-.09]);
   m.cyl(sh,el,.052,.045,suit,8,true);m.cyl(el,h,.045,.04,suit,8,true);m.sphere(h,.045,glove,7);
  }
  return m;
 });
}
/* the stick and the throttle, which stay where they are when he goes */
function controlsMesh(S     ){
 return once('controls:'+S.kind+':'+S.stick+':'+Math.round(S.back/DEG),()=>{
  const m=new AM.Mesh(),b=[-Math.sin(S.back),0,Math.cos(S.back)],f=[Math.cos(S.back),0,Math.sin(S.back)],dark=hex('#23272a');
  const P=(kb     ,kf     ,y     ,z      )=>[b[0]*kb+f[0]*kf,y,b[2]*kb+f[2]*kf+(z||0)],hip=P(-.6,.02,0);
  const rh=S.stick==='side'?add(hip,[.3,.27,.12]):S.kind==='rotor'?add(hip,[.42,.03,.08]):add(hip,[.4,.02,.1]);
  const lh=S.kind==='rotor'?add(hip,[.18,-.3,-.02]):add(hip,[.22,-.3,.14]);
  m.cyl(add(rh,[0,0,-.04]),add(rh,[0,0,-.4]),.016,.02,dark,6,true);                      // the stick
  m.box(add(lh,[-.02,0,-.06]),[.07,.03,.05],dark);                                        // the throttle, the collective's head
  return m;
 });
}
/* his seat, about the same pivot */
function seatMesh(S     ){
 return once('seat:'+S.kind+':'+S.seat+':'+Math.round(S.back/DEG),()=>{
  const m=new AM.Mesh(),b=[-Math.sin(S.back),0,Math.cos(S.back)],f=[Math.cos(S.back),0,Math.sin(S.back)],Y=[0,1,0];
  const P=(kb     ,kf     ,y     ,z      )=>[b[0]*kb+f[0]*kf,y,b[2]*kb+f[2]*kf+(z||0)],hip=P(-.6,.02,0);
  /* the seat */
  const sk=hex(S.seat==='armour'?'#3a3f3b':'#2b2e31'),yel=hex('#d6b43a');
  m.box(P(-.32,-.17,0),[.05,.25,.45],sk,f,Y,b);                                          // its back
  m.box(add(hip,[.18,0,-.11]),[.25,.25,.04],sk);                                          // its pan
  if(S.seat==='armour'){for(const s of [1,-1])m.box(P(-.3,-.06,s*.27),[.15,.02,.42],sk,f,Y,b);m.box(P(.12,-.15,0),[.04,.16,.11],sk,f,Y,b);}
  else{
   m.box(P(.13,-.17,0),[.08,.2,.16],sk,f,Y,b);                                            // the headbox (the parachute's, the drogue's)
   for(const s of [1,-1])m.box(P(-.2,-.25,s*.17),[.025,.02,.6],hex('#5a5f63'),f,Y,b);     // the rails
   if(S.seat==='k37')m.box(P(-.25,-.3,0),[.07,.12,.3],hex('#41463f'),f,Y,b);              // the K-37's rocket pack
   /* the handles, yellow and black: the ACES II's either side of the pan, the K-36's and K-37's between his knees, the
      Martin-Baker's at the front of the pan */
   const H=S.seat==='aces2'?[add(hip,[.3,.25,-.04]),add(hip,[.3,-.25,-.04])]:S.seat==='naces'?[add(hip,[.42,0,-.06])]:[add(hip,[.34,0,.02])];
   for(const h of H)for(let i=0;i<3;i++)m.box(add(h,[0,0,i*.022-.022]),[.025,.03,.011],i%2?hex('#161616'):yel);
  }
  return m;
 });
}
/* a jet's tub, about her pilot's neck (the airframe's axes): the floor, the consoles, the rails, the bulkhead behind the
   seat, the canopy's bow behind his head, the coaming in front */
function tubMesh(S     ){
 return once('tub:'+S.model,()=>{
  const m=new AM.Mesh(),g=hex('#2c3135'),gl=hex('#3a4045'),blk=hex('#121416');
  m.box([.3,0,-1.05],[.68,.42,.02],g);
  for(const s of [1,-1]){m.box([.05,s*.4,-.6],[.45,.07,.055],gl);m.box([.02,s*.47,-.42],[.8,.035,.03],g);
   for(let i=0;i<5;i++)m.box([-.25+i*.13,s*.38,-.535],[.03,.025,.004],i%2?hex('#596066'):hex('#7c8a6f'));}
  m.box([-.66,0,-.62],[.03,.42,.42],g);
  /* the canopy's bow behind his head, arching over the headbox from rail to rail */
  for(let i=0;i<11;i++){const a=(i+.5)/11*Math.PI;m.box([-.48,.47*Math.cos(a),-.42+.82*Math.sin(a)],[.035,.03,.13],blk,[1,0,0],[0,-.82*Math.sin(a),.47*Math.cos(a)],[0,.47*Math.cos(a),.82*Math.sin(a)]);}
  /* the canopy's frame along the sills, either side of him */
  for(const s of [1,-1])m.box([.15,s*.49,-.36],[.85,.025,.025],blk);
  m.box([.92,0,-.36],[.12,.36,.05],blk);
  return m;
 });
}
/* a helicopter's cockpit from its glazing (the airframe's own frame, its datum) */
function heloMesh(kind     ,Gz     ,E     ){
 return once('helo:'+kind,()=>{
  const m=new AM.Mesh(),g=hex('#3a403c'),gl=hex('#2e3330'),blk=hex('#141716'),fl=E.z-1.2,x0=Gz.x[0]-.5,x1=Gz.x[1],y=Gz.y;
  m.box([(x0+x1)/2,0,fl],[(x1-x0)/2,y,.02],gl);
  for(const s of [1,-1]){m.box([(x0+x1)/2,s*y,(fl+Gz.z[0])/2],[(x1-x0)/2,.02,(Gz.z[0]-fl)/2],g);
   for(const x of [Gz.x[0],(Gz.x[0]+Gz.x[1])/2,Gz.x[1]])m.box([x,s*y,(Gz.z[0]+Gz.z[1])/2],[.03,.03,(Gz.z[1]-Gz.z[0])/2],blk);
   m.box([(Gz.x[0]+Gz.x[1])/2,s*y,Gz.z[1]],[(Gz.x[1]-Gz.x[0])/2,.03,.03],blk);}
  m.box([x0,0,(fl+Gz.z[1])/2],[.03,y,(Gz.z[1]-fl)/2],g);
  m.box([Gz.x[0]-.1,0,Gz.z[1]+.02],[.4,y,.02],g);
  m.box([Gz.x[1],0,(Gz.z[0]+Gz.z[1])/2],[.03,.03,(Gz.z[1]-Gz.z[0])/2],blk);
  m.box([E.x+.25,0,fl+.35],[.5,.15,.35],gl);
  for(let i=0;i<6;i++)m.box([E.x+.5-i*.1,0,fl+.705],[.02,.1,.004],i%2?hex('#596066'):hex('#7c8a6f'));
  m.box([E.x+.2,0,Gz.z[1]-.06],[.32,.2,.05],gl);
  return m;
 });
}

/* ---- his kit: his helmet, his suit, by his side and his own ways ----------------------------------------------------------- */
function kitOf(P     ,L     ){
 const Y=L&&L.style,key=Y?Y.key:String(P.craft.id)+':'+P.seat,night=sim.timeOfDay==='night'||sim.timeOfDay==='dusk';
 const jet=P.kind==='jet',red=!!P.team;
 /* his visor down by day if that is his way (a jet's pilot most days, a helicopter's less), up at night */
 const down=!night&&h01(key+':visor')<(jet?.7:.4);
 const tone=h01(key+':skin'),skin='#'+[Math.round(200-tone*70),Math.round(160-tone*65),Math.round(132-tone*60)].map(v=>v.toString(16).padStart(2,'0')).join('');
 const v     ={down,mask:jet,skin,helmet:red?'#e3e1d8':jet?'#b9bcb4':'#646b57',housing:red?'#c9c7bd':'#8b8f86',suit:red?'#4f5c66':'#5d6a4e',lpu:jet?'#6e6a43':'#57603f'};
 v.key=[v.down?1:0,v.mask?1:0,v.skin,v.helmet,v.housing].join(':');
 return v;
}

/* ---- the camera -------------------------------------------------------------------------------------------------------- */
/* The pilot records of an aircraft, its first seat first */
function seatsOf(c     ){const PL=PLk();return PL?PL.pilots(sim).filter((P     )=>P.craft===c):[];}
/* The face camera of pilot P: {eye, yaw, pitch, roll, fovY, look (a point far along its line), fr, S, L} for GL.camShot */
const FOVH=100*DEG;
function camOf(P     ,w     ,h     ){
 const Fr=frameOf(P.craft);if(!Fr)return null;
 const S=seatOf(P),C=camPoint(S),eye=W(Fr,C.at),face=W(Fr,C.face),F=norm(sub(face,eye));
 const yaw=Math.atan2(F[1],F[0]),pitch=Math.asin(clamp(F[2],-1,1)),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const U=Fr.U,R0=[-sy,cy,0],U0=[-sp*cy,-sp*sy,cp],roll=Math.atan2(U[0]*R0[0]+U[1]*R0[1]+U[2]*R0[2],U[0]*U0[0]+U[1]*U0[1]+U[2]*U0[2]);
 const fovY=2*Math.atan(Math.tan(FOVH/2)*h/w);
 return{eye:{x:eye[0],y:eye[1],z:eye[2]},yaw,pitch,roll,fovY,fovH:FOVH,look:{x:eye[0]+F[0]*600,y:eye[1]+F[1]*600,z:eye[2]+F[2]*600},fr:Fr,S,face};
}
/* his look this frame (pilot-look.ts), in the drawn airframe */
const LOOKS=new Map();
function lookOf(P     ,Fr      ){
 const PL=PLk();if(!PL)return null;
 const t=tNow(),k=P.craft.id+':'+P.seat,c=LOOKS.get(k);
 if(c&&c.t===t)return c.L;
 const L=PL.lookOf(sim,P,t,Fr||frameOf(P.craft));LOOKS.set(k,{t,L});
 return L;
}

/* ---- drawing, inside battle-air.js's pass (its kit: upload, draw) -------------------------------------------------------- */
/* the seat and the man in it, about his neck; where the seat is going (ejection.ts) moves the lot */
function drawMan(K     ,P     ,Fr     ,S     ,alpha     ){
 const E=EJk(),gone=E&&E.seatState?E.seatState(sim,P.craft,P.seat,tNow()):null;
 const n0=W(Fr,S.neck);
 K.draw(K.upload(controlsMesh(S)),M4(n0,Fr.F,Fr.R,Fr.U),alpha);
 /* his seat: up its rails with him (a jet's), or left where it is (the K-37's, out of which the rocket pulls him) */
 const up=gone?sc(Wd(Fr,[-Math.sin(S.back),0,Math.cos(S.back)]),gone.along):[0,0,0];
 if(!gone||gone.seatStays)K.draw(K.upload(seatMesh(S)),M4(n0,Fr.F,Fr.R,Fr.U),alpha);
 else if(!gone.away)K.draw(K.upload(seatMesh(S)),M4(add(n0,up),Fr.F,Fr.R,Fr.U),alpha);
 if(gone&&gone.away)return;                                         // out of the cockpit: the battle draws him now
 const L=lookOf(P,Fr),v=kitOf(P,L);
 const n=add(n0,up);
 K.draw(K.upload(bodyMesh(S,v)),M4(n,Fr.F,Fr.R,Fr.U),alpha);
 /* his head on his look; pressed back into the headbox once the seat is going */
 const hd=L?L.head:{az:0,el:0,roll:0},az=gone?0:hd.az,el=gone?-.05:hd.el,rl=gone?0:hd.roll||0;
 const A=FLk().axes(az,el,rl),f=Wd(Fr,A.F),r=Wd(Fr,A.R),u=Wd(Fr,A.U);
 K.draw(K.upload(headMesh(v)),M4(n,f,r,u),alpha);
 /* his eyes in his head, where his visor is up: turned on his look within it */
 if(!v.down&&L){
  const da=clamp(L.az-hd.az,-.45,.45),de=clamp(L.el-hd.el,-.35,.35),ir=K.upload(IRIS);
  for(const s of [1,-1]){const p=add(n,add(add(sc(f,.118),sc(r,s*.031+Math.sin(da)*.008)),sc(u,.1+Math.sin(de)*.008)));K.draw(ir,M4(p,f,r,u),alpha);}
 }
}
/* a jet with the camera in her: the cut round her cockpit (her model's frame), her canopy (gone, or going), and the
   cockpit and her pilot drawn after her */
function jetInside(p     ){
 const P=seatsOf(p)[0]||{craft:p,seat:0,role:'pilot',side:0,team:p.team,kind:'jet'};
 const S=seatOf(P),H=jetHead(p),hm=[H[0],H[2],-H[1]];
 const E=EJk(),cs=E&&E.canopyState?E.canopyState(sim,p,tNow()):null;
 return{cut:[hm[0]-.8,hm[1]-1.05,-.43,hm[0]+.95,hm[1]+1.4,.43],
  canopy:cs?(cs.gone?false:(part     )=>{const K=BA.kit,m=K.partMatrix(add(part.pivot,[cs.off[0],cs.off[2],-cs.off[1]]),[0,0,1],cs.pitch||0);return part.offset?K.mul(m,K.partMatrix(part.offset,[0,1,0],0)):m;}):undefined,
  draw(K     ){const Fr=frameOf(p);if(!Fr)return;const n=W(Fr,S.neck);K.draw(K.upload(tubMesh(S)),M4(n,Fr.F,Fr.R,Fr.U),1);drawMan(K,P,Fr,S,1);}};
}
/* a helicopter with the camera in it: its cockpit, and both its pilots */
function rotorInside(h     ,K     ){
 const Fr=frameOf(h);if(!Fr)return;
 const G=GLAZE[h.kind]||GLAZE.mi8,e=PLk().seatEye(h,0),E={x:e[0],z:e[2]};
 K.draw(K.upload(heloMesh(h.kind,G,E)),M4(Fr.o,Fr.F,Fr.R,Fr.U),1);
 for(const P of seatsOf(h))drawMan(K,P,Fr,seatOf(P),1);
}
/* from outside: a jet's pilot's head turned on his look, when he is near enough the eye to be seen to turn it */
function headYaw(p     ){
 const POV=GL.pov;if(!POV||!POV.on||!PLk())return 0;
 const e=POV.eye;if(Math.hypot(p.x-e.x,p.y-e.y,(p.z||0)-e.z)>400)return 0;
 const P=seatsOf(p)[0];if(!P)return 0;
 const L=lookOf(P);return L?L.head.az:0;
}

window.CinderFaceCam={camOf,frameOf,seatOf,seatsOf,lookOf,kitOf,jetInside,rotorInside,headYaw,FOVH,JET,GLAZE};
})();
