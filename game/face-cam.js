/* GENERATED from src/face-cam.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Face on: the camera on the panel, and the pilot in front of it.

   Every pilot in the battle has a camera bolted into his cockpit in front of him, on the coaming of the instrument panel,
   looking back at his face through a wide lens (100 degrees across, a small action camera's): as such cameras are fitted
   to real aircraft. It is part of the airframe. It turns, rolls and shakes with the aircraft, never with the man: when he
   looks out of his side he turns his head away from it, and the picture behind him is the canopy, the spine, the wings
   and the sky over his shoulder; when he goes out of the seat (ejection.ts) he goes out of the picture, and the camera
   stays, as it does in the aircraft he left.

   What it sees is the battle itself (gl-world.js GL.camShot), with the cockpit drawn round the camera here:

     THE MAN        (The face 7.365) the battle's own man, sat in her: the skeleton every soldier is drawn with (gl-world.ts
                    API.skeleton: its limbs, its dress, the rig's skin where that is on), posed in the seat with his hands on
                    the stick and the throttle, the battle's head on it (head-human.ts) in a flight helmet with its visor
                    and mask (flight-kit.ts). He is drawn into the world's own picture, in its light, for the camera on the
                    panel and for any eye outside near enough to see him through the canopy: one man, not a figure made
                    for this window. It had been a pilot built here of boxes and balls, seen by this camera alone.
                    Each pilot as aircrew.ts made him: his helmet, its visor down by day if that is his way (pulled up at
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
const PLk=()=>window.CinderPilotLook,FLk=()=>window.CinderFlight,CCk=()=>window.CinderCabin,TWk=()=>window.CinderTween,EJk=()=>window.CinderEject,JPk=()=>(window       ).CinderJetPit,PHk=()=>(window       ).CinderPilotHands;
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
/* the camera on the panel in front of him (m, in the airframe), and the point of his face it is aimed at. (In his hands
   7.369) A jet's on her glareshield 19 cm to the right of her middle, clear of her HUD: on her middle it stood where the
   HUD's combiner is drawn now, and looked back at him through its frame */
function camPoint(S     ){
 const n=S.neck;
 return{at:S.kind==='jet'?[n[0]+.6,n[1]+.19,n[2]-.04]:[n[0]+.68,n[1],n[2]-.02],face:[n[0]+.08,n[1],n[2]+.08]};
}

/* ---- the meshes, made once each --------------------------------------------------------------------------------------- */
const MESH     ={};
const once=(k     ,f     )=>MESH[k]||(MESH[k]=f());
/* (The face 7.365) the seat's own lines about his neck: P(up its back, out from it, to his right[, up]) */
const seatP=(S     )=>{const b=[-Math.sin(S.back),0,Math.cos(S.back)],f=[Math.cos(S.back),0,Math.sin(S.back)];return(kb     ,kf     ,y     ,z      )=>[b[0]*kb+f[0]*kf,y,b[2]*kb+f[2]*kf+(z||0)];};
const hipOf=(S     )=>seatP(S)(-.57,.02,0);      // the middle of his hips, a hand's breadth over the pan
const panOf=(S     )=>seatP(S)(-.6,.02,0);       // the seat's own datum: its pan is .07 under it
/* where his hands are on her controls: a jet's stick between his knees (the F-16's on the right console, his forearm on its
   rest) and the throttle on the left console, set where a seated man's arms hold them bent; a helicopter's cyclic and
   collective where the battle's pilot holds them (river-cabin.ts pilotPose) */
function handsOf(S     ){
 if(S.kind==='rotor')return{rh:[.46,0,-.39],lh:[.25,-.27,-.49]};
 const H=hipOf(S);
 return{rh:S.stick==='side'?add(H,[.22,.27,.14]):add(H,[.3,.03,.2]),lh:add(H,[.2,-.3,.14])};
}
/* the stick and the throttle, which stay where they are when he goes */
function controlsMesh(S     ){
 return once('controls:'+S.kind+':'+S.stick+':'+Math.round(S.back/DEG),()=>{
  const m=new AM.Mesh(),dark=hex('#23272a'),grip=hex('#17191a'),Hn=handsOf(S),rh=Hn.rh,lh=Hn.lh;
  if(S.stick==='side'){m.cyl(add(rh,[0,0,-.05]),add(rh,[0,0,-.13]),.014,.02,dark,6,true);m.box(add(rh,[0,0,-.16]),[.09,.06,.03],dark);}
  else m.cyl(add(rh,[0,0,-.05]),add(rh,[.03,0,-.6]),.014,.02,dark,6,true);                // the stick, up from the floor
  m.cyl(add(rh,[0,0,-.06]),add(rh,[0,0,.05]),.019,.017,grip,7,true);                        // its grip, in his hand
  if(S.kind==='rotor')m.cyl(add(lh,[.02,0,-.03]),add(lh,[-.32,0,-.2]),.016,.016,dark,6,true);   // the collective's lever
  m.box(add(lh,[-.02,0,-.06]),[.07,.03,.04],dark);                                       // the throttle, the collective's head
  return m;
 });
}
/* his seat, about the same pivot */
function seatMesh(S     ){
 return once('seat:'+S.kind+':'+S.seat+':'+Math.round(S.back/DEG),()=>{
  const m=new AM.Mesh(),b=[-Math.sin(S.back),0,Math.cos(S.back)],f=[Math.cos(S.back),0,Math.sin(S.back)],Y=[0,1,0];
  const P=(kb     ,kf     ,y     ,z      )=>[b[0]*kb+f[0]*kf,y,b[2]*kb+f[2]*kf+(z||0)],hip=P(-.6,.02,0);
  const east=S.seat==='k36'||S.seat==='k37';
  const sk=hex(S.seat==='armour'?'#3a3f3b':east?'#4a5258':'#2b2e31'),dk=hex('#1d2022'),pad=hex(east?'#3b4046':'#4a513d'),mt=hex('#6d7275'),yel=hex('#d6b43a');
  /* a box along the seat's own lines: at (up its back, out from it, across), half as far (out, across, up) */
  const B=(kb     ,kf     ,y     ,h     ,c     )=>m.box(P(kb,kf,y),h,c,f,Y,b);
  if(S.seat==='armour'){
   m.box(P(-.32,-.17,0),[.05,.25,.45],sk,f,Y,b);m.box(add(hip,[.18,0,-.11]),[.25,.25,.04],sk);
   for(const s of [1,-1])m.box(P(-.3,-.06,s*.27),[.15,.02,.42],sk,f,Y,b);m.box(P(.12,-.15,0),[.04,.16,.11],sk,f,Y,b);
   return m;
  }
  /* (The face 7.365) AN EJECTION SEAT, in its parts: the back's frame and the pad his back is on, the two beams it runs up
     the rails on and the catapult's tube between them; the bucket he sits in (its floor, the pad, its sides up to his
     thighs, its front lip) over the survival kit's box; the headbox his parachute is packed in, its pad behind his
     helmet. The rails themselves are the aircraft's (railsMesh) and stay in it. */
  B(-.34,-.165,0,[.022,.215,.44],sk);B(-.36,-.136,0,[.012,.17,.3],pad);
  for(const s of [1,-1])B(-.3,-.215,s*.19,[.035,.022,.52],dk);
  m.cyl(P(-.82,-.24,0),P(.2,-.24,0),.05,.05,mt,10,true);
  const pc=add(hip,[.17,0,-.115]);
  m.box(pc,[.25,.235,.02],sk);m.box(add(pc,[.01,0,.035]),[.225,.2,.02],pad);
  for(const s of [1,-1])m.box(add(pc,[0,s*.245,.07]),[.26,.014,.085],sk);
  m.box(add(pc,[.255,0,.02]),[.012,.235,.04],sk);
  m.box(add(pc,[-.02,0,-.1]),[.2,.2,.075],dk);
  B(.14,-.17,0,[.085,.2,.15],sk);B(.12,-.079,0,[.008,.1,.085],pad);
  if(S.seat==='aces2'){
   /* the ACES II: the two short tubes either side of its headbox that sense the air's speed for its modes, the points
      that break the canopy, the drogue's box behind its shoulders, its rocket's nozzle at the foot of the tube on its
      back (catapult and rocket are one tube: ejection.ts noz) and the small pitch rocket (STAPAC) under its pan */
   for(const s of [1,-1]){m.cyl(P(.22,-.1,s*.215),P(.3,.08,s*.24),.012,.009,mt,6,true);B(.31,-.17,s*.14,[.02,.012,.03],mt);}
   B(0,-.285,0,[.05,.12,.1],dk);
   m.cyl(P(-.82,-.24,0),P(-.93,-.24,0),.05,.078,dk,10,true);
   m.cyl(add(pc,[.12,0,-.17]),add(pc,[.12,0,-.23]),.02,.03,dk,8,true);
  }else if(S.seat==='k36'){
   /* the K-36: the two tubes its booms telescope out of, either side of its headbox; the guard that comes up between
      his knees; its two rocket nozzles */
   for(const s of [1,-1]){m.cyl(P(-.02,-.2,s*.235),P(.3,-.25,s*.235),.036,.036,mt,8,true);m.cyl(add(pc,[-.2,s*.1,-.12]),add(pc,[-.26,s*.1,-.26]),.03,.055,dk,8,true);}
   m.box(add(pc,[.27,0,.1]),[.012,.07,.1],sk);
  }else if(S.seat==='naces'){
   /* the Martin-Baker: its drogue's box on top of the headbox, the gun's tube up its back, its rocket pack under the pan */
   B(.34,-.17,0,[.07,.12,.06],dk);
   m.box(add(pc,[-.05,0,-.2]),[.16,.19,.035],dk);for(const s of [1,-1])m.cyl(add(pc,[-.12,s*.12,-.22]),add(pc,[-.16,s*.12,-.3]),.025,.045,dk,8,true);
  }else if(S.seat==='k37')m.box(P(-.25,-.3,0),[.07,.12,.3],hex('#41463f'),f,Y,b);          // the K-37's rocket pack
  /* the handles, yellow and black: the ACES II's either side of the pan, the K-36's and K-37's between his knees, the
     Martin-Baker's at the front of the pan, where a seated man's hands reach them with his arms near straight */
  const H=S.seat==='aces2'?[add(hip,[.24,.25,-.03]),add(hip,[.24,-.25,-.03])]:S.seat==='naces'?[add(hip,[.27,0,-.02])]:[add(hip,[.26,0,.03])];
  for(const h of H)for(let i=0;i<3;i++)m.box(add(h,[0,0,i*.022-.022]),[.025,.03,.011],i%2?hex('#161616'):yel);
  return m;
 });
}
/* (The face 7.365) the rails a seat goes up, which are the aircraft's: two channels on the bulkhead behind it */
function railsMesh(S     ){
 return once('rails:'+S.kind+':'+S.seat+':'+Math.round(S.back/DEG),()=>{
  const m=new AM.Mesh(),b=[-Math.sin(S.back),0,Math.cos(S.back)],f=[Math.cos(S.back),0,Math.sin(S.back)],Y=[0,1,0];
  const P=(kb     ,kf     ,y     )=>[b[0]*kb+f[0]*kf,y,b[2]*kb+f[2]*kf];
  if(S.seat!=='armour')for(const s of [1,-1])m.box(P(-.22,-.275,s*.19),[.02,.018,.66],hex('#5a5f63'),f,Y,b);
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
  /* ((The face 7.365) each length of it lies along the arch: they had stood out from it like spokes) */
  for(let i=0;i<11;i++){const a=(i+.5)/11*Math.PI,tg=norm([0,-.47*Math.sin(a),.82*Math.cos(a)]),ou=norm([0,.82*Math.cos(a),.47*Math.sin(a)]);m.box([-.48,.47*Math.cos(a),-.42+.82*Math.sin(a)],[.035,.105,.028],blk,[1,0,0],tg,ou);}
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
 const v     ={down,mask:jet,skin,helmet:red?'#e3e1d8':jet?'#b9bcb4':'#646b57',housing:red?'#c9c7bd':'#8b8f86',suit:(EJk()&&EJk().SUIT||['#5d6a4e','#4f5c66'])[red?1:0],lpu:jet?'#6e6a43':'#57603f'};
 v.key=[v.down?1:0,v.mask?1:0,v.skin,v.helmet,v.housing].join(':');
 /* (The face 7.365) his helmet as the battle's record of it (helmets.ts flightOf): a jet pilot's with its mask, in the
    pattern of whose seat he sits in (a K-36's or K-37's man the east's, else the west's); a gold coat on the visor for
    three in ten of the west's; the stripe on its housing his flight's (by its callsign's first word), and his harness */
 const S_=window.CinderSim&&CinderSim.Simulation,HMo=S_&&S_.helmetModel;
 v.east=jet?/k36|k37/.test(String((JET[BA.modelOf(P.craft)]||{}).seat||'')):!!P.team;
 v.rec=HMo&&HMo.flightOf?HMo.flightOf(jet?'jet':'rotor',v.east?'east':'west'):null;
 v.tint=!v.east&&h01(key+':gold')<.3?'gold':'smoke';
 const flight=String(P.craft.callsign||P.craft.kind||'').split(/[ -]/)[0];
 v.stripe=['#a3262a','#1f4e8c','#d0a62a','#2b2d2f','#e8e6df','#3f7d4a'][Math.floor(h01('flight:'+flight)*6)];
 /* (a bench's hand on his visor, for the gallery's pictures: CinderFaceCam.bench = {visor: 'up' | 'down', tint}) */
 const B=window.CinderFaceCam&&window.CinderFaceCam.bench;if(B){if(B.visor)v.down=B.visor==='down';if(B.tint)v.tint=B.tint;}
 /* (In his hands 7.370) his harness's webbing: the West's darker olive than his sage suit, the East's khaki on his blue-grey;
    it had been within a shade of the suit, and did not read on him */
 v.harness=v.east?'#6b6853':'#3d4430';
 return v;
}

/* ---- the camera -------------------------------------------------------------------------------------------------------- */
/* The pilot records of an aircraft, its first seat first */
function seatsOf(c     ){const PL=PLk();return PL?PL.pilots(sim).filter((P     )=>P.craft===c):[];}
/* The face camera of pilot P: {eye, yaw, pitch, roll, fovY, look (a point far along its line), fr, S, L} for GL.camShot */
const FOVH=100*DEG;
/* (The face 7.365) THE MOUNT. The camera is bolted to the coaming on a short stalk, and a stalk rings: what jolts the
   airframe shakes the picture a little more. How hard, from what the battle has: how fast her load is changing (g a
   second), and a seat fired in this cockpit. Up to half a degree, at the stalk's own 17 to 23 Hz. */
const MOUNT=new WeakMap();
function shakeOf(c     ){
 const t=tNow(),n=c.fm&&Number.isFinite(c.fm.n)?c.fm.n:1;
 let M=MOUNT.get(c);if(!M){M={t,n,e:0};MOUNT.set(c,M);}
 const dt=t-M.t;
 if(dt>1e-4){
  const ej=c.eject&&c.eject.men&&c.eject.men.some((m     )=>m.fire!=null&&t>=m.fire-.3&&t<m.fire+.6)?1:0;
  const want=Math.min(1,Math.abs(n-M.n)/dt*.05+ej),tau=want>M.e?.03:.3;
  M.e+=(want-M.e)*(1-Math.exp(-dt/tau));M.t=t;M.n=n;
 }else if(dt<0){M.t=t;M.n=n;}
 const a=.5*DEG*M.e,w=t*Math.PI*2;
 return[a*(Math.sin(w*17.3)+.6*Math.sin(w*23.1+1.3))/1.6,a*(Math.sin(w*19.7+.7)+.6*Math.sin(w*21.9+2.1))/1.6,a*.6*Math.sin(w*18.1+.4)];
}
/* the camera itself, where it is bolted: a small body on a short stalk, its lens toward his face. An eye outside sees
   it on the coaming; the camera does not see itself. */
function camMesh(S     ){
 return once('cam:'+S.kind,()=>{
  const m=new AM.Mesh(),C=camPoint(S),d=norm(sub(C.face,C.at)),Y=[0,1,0],u=norm([-d[2],0,d[0]]),dn=u[2]>0?sc(u,-1):u;
  m.box(sc(d,-.02),[.017,.03,.021],hex('#1b1d1f'),d,Y,u);
  m.cyl(sc(d,-.004),sc(d,.014),.014,.012,hex('#0c0d0e'),10,true);
  m.box(add(sc(d,-.02),sc(dn,.05)),[.008,.008,.03],hex('#3a3d40'),d,Y,u);
  m.box(add(sc(d,-.02),sc(dn,.082)),[.03,.03,.004],hex('#3a3d40'),d,Y,u);
  return m;
 });
}
function camOf(P     ,w     ,h     ){
 const Fr=frameOf(P.craft);if(!Fr)return null;
 const S=seatOf(P),C=camPoint(S),eye=W(Fr,C.at),face=W(Fr,C.face),K=shakeOf(P.craft),F=norm(add(norm(sub(face,eye)),add(sc(Fr.R,K[0]),sc(Fr.U,K[1]))));
 const yaw=Math.atan2(F[1],F[0]),pitch=Math.asin(clamp(F[2],-1,1)),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const U=Fr.U,R0=[-sy,cy,0],U0=[-sp*cy,-sp*sy,cp],roll=Math.atan2(U[0]*R0[0]+U[1]*R0[1]+U[2]*R0[2],U[0]*U0[0]+U[1]*U0[1]+U[2]*U0[2])+K[2];
 const fovY=2*Math.atan(Math.tan(FOVH/2)*h/w);
 /* (The face 7.365) its lens (camera-lens.ts: a small action camera's fisheye) and the pinhole picture the lens's is taken
    from (src), no larger than the drawing buffer; fovY is the pinhole it was, for a page without the lens */
 const CLk=window.CinderCameraLens,L=CLk&&CLk.on&&w>0&&h>0?CLk.LENSES.action:null,cvs=L&&GL.internal&&GL.internal.gl?GL.internal.gl.canvas:null;
 const src=cvs?CLk.source(L,w,h,cvs.width,cvs.height):null;
 return{eye:{x:eye[0],y:eye[1],z:eye[2]},yaw,pitch,roll,fovY,fovH:src?L.hfov:FOVH,lens:src?L:null,src,look:{x:eye[0]+F[0]*600,y:eye[1]+F[1]*600,z:eye[2]+F[2]*600},fr:Fr,S,face};
}
/* (In his hands 7.370) THE HANDS CAMERA: a small action camera where his eyes are, looking down his own line of sight to
   his hands, the stick and the throttle and the panel beyond them (38 degrees under the airframe's level, 9 to his left so
   that his left hand on the throttle is in it: his hands lie 37 to 42 degrees under his eyes), its lens the face camera's
   (camera-lens.ts action: 118 degrees across). It is his point of view held still in the airframe: his head turns away
   from it to look out, the picture stays on his hands. (A bench's hand for the gallery's close pictures, never the
   player's: CinderFaceCam.bench.hands = {el, az, fovH} in degrees, a pinhole of that width without the lens.) */
function handsCamOf(P     ,w     ,h     ){
 const Fr=frameOf(P.craft);if(!Fr)return null;
 /* (his eye over his neck: the jets' as the flight model's WING eye has it, a crewman's where pilot-look.ts seats it) */
 const BH=window.CinderFaceCam&&window.CinderFaceCam.bench&&window.CinderFaceCam.bench.hands;
 const S=seatOf(P),eye=W(Fr,add(S.neck,S.kind==='jet'?[.104,0,.1]:[.08,0,.1])),el=(BH&&BH.el!=null?BH.el:-38)*DEG,az=(BH&&BH.az!=null?BH.az:-9)*DEG,F=norm(Wd(Fr,[Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el)]));
 const yaw=Math.atan2(F[1],F[0]),pitch=Math.asin(clamp(F[2],-1,1)),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const U=Fr.U,R0=[-sy,cy,0],U0=[-sp*cy,-sp*sy,cp],roll=Math.atan2(U[0]*R0[0]+U[1]*R0[1]+U[2]*R0[2],U[0]*U0[0]+U[1]*U0[1]+U[2]*U0[2]);
 const fh=BH&&BH.fovH?BH.fovH*DEG:FOVH,fovY=2*Math.atan(Math.tan(fh/2)*h/w);
 const CLk=window.CinderCameraLens,L=!(BH&&BH.fovH)&&CLk&&CLk.on&&w>0&&h>0?CLk.LENSES.action:null,cvs=L&&GL.internal&&GL.internal.gl?GL.internal.gl.canvas:null;
 const src=cvs?CLk.source(L,w,h,cvs.width,cvs.height):null;
 return{eye:{x:eye[0],y:eye[1],z:eye[2]},yaw,pitch,roll,fovY,fovH:src?L.hfov:fh,lens:src?L:null,src,look:{x:eye[0]+F[0]*600,y:eye[1]+F[1]*600,z:eye[2]+F[2]*600},fr:Fr,S,hands:true};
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
/* ---- the pilot: the battle's man, sat in her (The face 7.365) --------------------------------------------------------------- */
/* His pose in the seat, joint by joint (cabin.ts JN: the seventeen the battle's skeleton has), in the airframe about his
   neck as the seat's own drawing is: his spine up the seat's back, his feet on the pedals, his right hand on the stick and
   his left on the throttle (handsOf). His elbows and his knees are where a man's are: two bones of a man's lengths between
   shoulder and hand, hip and foot, bent toward where a joint bends (bend). `pull`: he has pulled the handles (the ACES
   II's either side of the pan, the others' between his knees), his heels drawn back to the seat. `up`: how far the seat
   has carried him, in the battle's frame. His head's joint is the middle of his head: it stays a hand's breadth clear of
   the headbox and turns about itself, as a man's does who has to look behind him strapped in. */
const WPOSE=new Float32Array(17*3),LIMB={upper:.29,fore:.31,thigh:.44,shin:.48};
function bend(a     ,c     ,la     ,lc     ,pole     ){
 const d=sub(c,a),L=Math.min(Math.hypot(d[0],d[1],d[2])||1e-6,la+lc-.004),u=norm(d);
 const x=(la*la-lc*lc+L*L)/(2*L),y=Math.sqrt(Math.max(0,la*la-x*x)),k=pole[0]*u[0]+pole[1]*u[1]+pole[2]*u[2];
 const p=norm(sub(pole,sc(u,k)));
 return add(add(a,sc(u,x)),sc(p,y));
}
function manPose(S     ,Fr     ,pull     ,up     ,fl      ,hw      ){
 const CC=CCk(),J=CC&&CC.JN;if(!J)return null;
 const P=seatP(S),H=hipOf(S),pan=panOf(S),Hn=handsOf(S);
 const set=(j     ,l     )=>{const w=W(Fr,add(S.neck,l));WPOSE[j*3]=w[0]+up[0];WPOSE[j*3+1]=w[1]+up[1];WPOSE[j*3+2]=w[2]+up[2];};
 set(J.pelvis,H);set(J.butt,H);set(J.muzzle,H);set(J.chest,P(-.08,.02,0));set(J.head,HEAD_AT);
 /* (the craft's +y is starboard, his right: his left side is -y) */
 for(const [s,h0,sh,el,ha,hi,kn,fo] of [[1,Hn.rh,J.rSh,J.rEl,J.rHa,J.rHi,J.rKn,J.rFo],[-1,Hn.lh,J.lSh,J.lEl,J.lHa,J.lHi,J.lKn,J.lFo]]       ){
  const S0=P(-.09,0,s*.2),hp=add(H,[0,s*.1,0]);
  /* (fl: what the windblast has torn loose, ejection.ts windblast: an arm off its handle is thrown back and out along the
     air (fl.w, the way the air goes past him, in the seat's own lines), his legs off the pan apart and back) */
  const off=fl&&(s>0?fl.armR:fl.armL);
  const h=off?add(S0,sc(norm([fl.w[0]*.9,fl.w[1]+s*.55,fl.w[2]*.9+.15]),.57)):pull?(S.seat==='aces2'?add(pan,[.24,s*.25,.03]):add(pan,[S.seat==='naces'?.27:.26,s*.035,.07])):h0;
  const ft=add(H,fl&&fl.legs?sc(norm([fl.w[0]+.35,fl.w[1]+s*.5,fl.w[2]-.55]),.88):pull?[.4,s*.12,-.42]:[.62,s*.14,-.34]);
  set(sh,S0);
  /* (In his hands 7.370) a hand of its own module's (pilot-hands.ts; hw: its wrist and the way the hand goes from it):
     his forearm laid through his wrist, its end (where the battle's hand would begin) 7 cm on along the forearm, found in
     turns from the elbow that gives; the elbow left on the hand's pose for its cuff */
  const HW=hw&&!off&&!pull?(s>0?hw.r:hw.l):null;
  if(HW){const pole=[-.5,s*.6,-.7];let hh=add(HW.W,sc(HW.X,.07)),e=bend(S0,hh,LIMB.upper,LIMB.fore,pole);
   for(let k=0;k<3;k++){hh=add(HW.W,sc(norm(sub(HW.W,e)),.07));e=bend(S0,hh,LIMB.upper,LIMB.fore,pole);}
   HW.E=e;set(ha,hh);set(el,e);}
  else{set(ha,h);set(el,bend(S0,h,LIMB.upper,LIMB.fore,off?[-.3,s*.6,.3]:[-.5,s*(pull?.25:.6),-.7]));}
  set(hi,hp);set(fo,ft);set(kn,bend(hp,ft,LIMB.thigh,LIMB.shin,[.1,s*.25,1]));
 }
 return WPOSE;
}
/* the middle of his head about his neck, in the airframe */
const HEAD_AT=[.035,0,.115];
/* the battle's dress for him: a flying suit in his side's colour, gloves and boots (river-cabin.ts's crew dress, by suit) */
const DRESS     ={};
function dressFor(A     ,v     ){
 const k=v.suit+':'+(v.east?1:0);
 return DRESS[k]||(DRESS[k]={key:'crew',jacket:A.col(v.suit),trousers:A.col(v.suit),boot:A.col('#24231f'),camoJ:0,camoT:0,camoH:0,tape:null,vest:null,pouch:null,pack:null,packW:.25,
  helmet:A.col(v.helmet),rim:A.col('#7d827f'),dark:A.col('#1c1f20'),glove:A.col(v.east?'#3a3a36':'#59624f'),pad:null,rolled:false,role:'CREW',lead:false,team:0,nvg:false,head:null,vestOff:false,boonie:false,f:1});
}
/* what his head is drawn with: its own axes in the battle (it turns with the airframe and on his look, never level with
   the world as a man's on the ground is), where his eyes are turned within it, his helmet's record, his visor */
function headOpts(P     ,Fr      ,gone      ){
 const L=lookOf(P,Fr),v=kitOf(P,L),hd=L?L.head:{az:0,el:0,roll:0},az=gone?0:hd.az,el=gone?-.05:hd.el,rl=gone?0:hd.roll||0;
 Fr=Fr||frameOf(P.craft);
 const A=FLk().axes(az,el,rl),hf=Wd(Fr,A.F),hu=Wd(Fr,A.U),API=GL.api;
 return{headYaw:Math.atan2(hf[1],hf[0]),headEl:Math.asin(clamp(hf[2],-1,1)),headFwd:hf,headUp:hu,helmet:v.rec,lens:v.down?'down':'up',tint:v.tint,
  eyes:L&&!gone?[clamp(L.az-hd.az,-.45,.45),clamp(L.el-hd.el,-.35,.35)]:null,skin:API.col(v.skin),stripe:API.col(v.stripe),v};
}
/* (In his hands 7.370) HIS HARNESS, ONE OF IT, IN THE SEAT AND OUT OF IT. The aircrew's torso harness (the PCU-15/P and
   -16/P the ACES II's man wears; the K-36's man has the like): webbing 44 mm wide from his back over each shoulder and
   down his front to his hips; a chest strap across under his arms; from each hip a leg strap down and in round the inside
   of his thigh and back up under him; the risers' fittings on the front of his shoulders; his life preserver packed in
   a pouch under each arm (it fills only in the water). It is laid on his trunk as the battle draws it (kit.ts S.trunkOf
   by his body: three columns, the middle as deep as he is, the outer ones making his breadth, each round at its top) and
   on his thighs (S.limbsOf), in the frame of his own joints, so the same harness is on him in the seat and hanging
   under his canopy (GL.airmanGear, from gl-world.ts glAir), whatever way his body lies. Until now it was drawn in the
   seat's frame for the standard man only, its pouches half in his sides, and under his canopy he had none. */
const HARN={w:.044,off:.006,sh:.1,chestS:.78,fitS:.93,thighAt:.07};
const TRUNKS=new WeakMap();let TRUNK_STD     =null;
/* his trunk and thighs as the battle draws them (half sizes, m): his own if he is a man of the battle, else the
   standard man's (the pilot in his seat is drawn as that: drawPilot) */
function trunkFor(u     ){
 const SS=window.CinderSim&&CinderSim.Simulation;if(!SS||!SS.trunkOf||!SS.limbsOf)return null;
 const b=u&&window.sim&&sim.bodyOf?sim.bodyOf(u):SS.bodySizeModel&&SS.bodySizeModel.standard;
 let R=u?TRUNKS.get(u):TRUNK_STD;if(R&&R.b===b)return R;
 const d=u&&GL.api&&GL.api.dressOf?GL.api.dressOf(u,false):null,kind=d&&d.clothes||'issue';
 const T=SS.trunkOf(b,kind,false,{mid:[0,0],side:[0,0],spread:0,front:0,back:0,seat:0,vest:null,vestKeep:null});
 const L=SS.limbsOf(b,kind,{thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0});
 R={b,m0:T.mid[0]/2,m1:T.mid[1]/2,s0:T.side[0]/2,s1:T.side[1]/2,c:T.spread,t0:L.thigh[0]/2,t1:L.thigh[1]/2};
 if(!(R.m1>.03)){R.m0=R.m1=.11;R.s0=R.s1=.085;R.c=.065;}
 if(!(R.t0>.03))R.t0=R.t1=.065;
 if(u)TRUNKS.set(u,R);else TRUNK_STD=R;
 return R;
}
/* how far his trunk is in front of its line (and behind it) at y to his side, s of the way up it from his pelvis to the
   top of his chest (its round top past that is the reach at the top): the middle column or the outer one on that side,
   whichever reaches further; and which it was (its middle's y) */
const REACH={e:0,yc:0};
function reach(R     ,s        ,y        ){
 const k=s<0?0:s>1?1:s,m=R.m0+(R.m1-R.m0)*k,o=R.s0+(R.s1-R.s0)*k,ay=Math.abs(y);
 const em=m*m-y*y,eo=o*o-(ay-R.c)*(ay-R.c);
 if(eo>em){REACH.e=eo>0?Math.sqrt(eo):0;REACH.yc=y<0?-R.c:R.c;}else{REACH.e=em>0?Math.sqrt(em):0;REACH.yc=0;}
 return REACH;
}
/* his trunk's frame from his joints: its foot (his pelvis), up it to his chest (its length T), his right, his front */
function trunkFrame(p     ){
 const J=window.CinderRagdoll.J,o=[p[J.pelvis*3],p[J.pelvis*3+1],p[J.pelvis*3+2]];
 let U=[p[J.chest*3]-o[0],p[J.chest*3+1]-o[1],p[J.chest*3+2]-o[2]];const T=Math.hypot(U[0],U[1],U[2]);if(!(T>.1))return null;U=sc(U,1/T);
 let Rt=[p[J.rSh*3]-p[J.lSh*3],p[J.rSh*3+1]-p[J.lSh*3+1],p[J.rSh*3+2]-p[J.lSh*3+2]];
 const d=Rt[0]*U[0]+Rt[1]*U[1]+Rt[2]*U[2];Rt=sub(Rt,sc(U,d));const rl=Math.hypot(Rt[0],Rt[1],Rt[2]);if(!(rl>1e-4))return null;Rt=sc(Rt,1/rl);
 /* (his front is his right across his up in this world's axes: x east, y south, z up) */
 const N=[Rt[1]*U[2]-Rt[2]*U[1],Rt[2]*U[0]-Rt[0]*U[2],Rt[0]*U[1]-Rt[1]*U[0]];
 return{o,U,Rt,N,T};
}
/* a place on him: s up his trunk, y to his right, on its front (side 1) or its back (-1), `lift` off his clothes; its
   way out from him. Past s 1, over his shoulder's round top at angle `ph` from his front (0) to his back (pi). */
function onTrunk(F     ,R     ,s        ,y        ,side        ,lift        ,ph         ){
 const q=reach(R,s,y),e=q.e+HARN.off+lift;
 let fw,up,n;
 if(ph==null){fw=side*e;up=s*F.T;n=add(sc(F.N,side*q.e),sc(F.Rt,y-q.yc));}
 else{fw=e*Math.cos(ph);up=F.T+e*Math.sin(ph);n=add(add(sc(F.N,q.e*Math.cos(ph)),sc(F.U,q.e*Math.sin(ph))),sc(F.Rt,y-q.yc));}
 return{p:add(add(add(F.o,sc(F.U,up)),sc(F.Rt,y)),sc(F.N,fw)),n:norm(n)};
}
/* (In his hands 7.370) THE SKIN HIS HARNESS LIES ON. A man near the eye is drawn as the skin (gl-rig.ts: the one in
   assets/body/man.glb), made broader than it as he is broader than the man it was cut to; farther off, as the columns
   above. Each place on his harness is found on the skin once, by a ray from inside him out through it (Moller and
   Trumbore's test of a ray against each triangle; the first face it leaves by): his trunk's and neck's faces for a place
   on his trunk, his thigh's and his hips' for one on a thigh. It is kept as the skin was modelled, in his trunk's frame
   or his thigh's, and laid on him as he is posed, by his widths over the skin's (as gl-rig.ts widths). The columns are
   up to 1.7 cm inside the skin at the sides of his chest and their round tops 6 cm over his shoulders: on them the
   straps had been half in him. */
const BED     ={rev:-1,map:new Map(),T:0,pz:0,trunk:null,leg:[null,null],rest:null};
const TRUNK_BONES=['pelvis','chest','neck'];
function bed(){
 const RS=window.CinderRigSkin,S=RS&&RS.skin,RG=window.CinderRig,Z=window.CinderRigSchema;
 if(!S||!RG||!Z||GL.rigOn===false||!S.levels||!S.levels[0]||!S.made||!S.made.trunk)return null;
 if(BED.rev===RS.rev&&BED.trunk)return BED;
 const L=S.levels[0],J=RG.J,rj=S.rj,bi=Z.bi,P=L.pos,N=L.nor,I=L.index;
 /* each point's bone: the one most of its weight is on */
 const top=new Int16Array(L.n);
 for(let i=0;i<L.n;i++){let b=-1,w=-1;for(let k=0;k<4;k++)if(L.weights[i*4+k]>w){w=L.weights[i*4+k];b=L.bones[i*4+k];}top[i]=b;}
 const set=(names     )=>{const B=new Set(names.map((n     )=>bi[n]));const T=[];for(let t=0;t<I.length;t+=3)if(B.has(top[I[t]])&&B.has(top[I[t+1]])&&B.has(top[I[t+2]]))T.push(t);return Int32Array.from(T);};
 BED.trunk=set(TRUNK_BONES);BED.leg=[set(['lThighT','lThigh','pelvis']),set(['rThighT','rThigh','pelvis'])];
 BED.L=L;BED.P=P;BED.N=N;BED.I=I;
 BED.o=[rj[J.pelvis*3],rj[J.pelvis*3+1],rj[J.pelvis*3+2]];BED.T=rj[J.chest*3+2]-rj[J.pelvis*3+2];
 BED.hip=[[rj[J.lHi*3],rj[J.lHi*3+1],rj[J.lHi*3+2]],[rj[J.rHi*3],rj[J.rHi*3+1],rj[J.rHi*3+2]]];
 BED.knee=[[rj[J.lKn*3],rj[J.lKn*3+1],rj[J.lKn*3+2]],[rj[J.rKn*3],rj[J.rKn*3+1],rj[J.rKn*3+2]]];
 BED.made=S.made;BED.map.clear();BED.rev=RS.rev;
 return BED;
}
/* the first face of the skin's triangles `tris` a ray from O along d leaves by: the point, its way out (the skin's own
   normals there), or null */
function rayOut(B     ,tris     ,O     ,d     ){
 const P=B.P,Nn=B.N,I=B.I;let bt=1e9,hit     =null;
 for(let q=0;q<tris.length;q++){
  const t3=tris[q],a=I[t3]*3,b=I[t3+1]*3,c=I[t3+2]*3;
  const e1x=P[b]-P[a],e1y=P[b+1]-P[a+1],e1z=P[b+2]-P[a+2],e2x=P[c]-P[a],e2y=P[c+1]-P[a+1],e2z=P[c+2]-P[a+2];
  const px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;
  if(Math.abs(det)<1e-12)continue;
  const inv=1/det,tx=O[0]-P[a],ty=O[1]-P[a+1],tz=O[2]-P[a+2],u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)continue;
  const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)*inv;if(v<0||u+v>1)continue;
  const t=(e2x*qx+e2y*qy+e2z*qz)*inv;if(!(t>0)||t>=bt)continue;
  const w=1-u-v,n=[Nn[a]*w+Nn[b]*u+Nn[c]*v,Nn[a+1]*w+Nn[b+1]*u+Nn[c+1]*v,Nn[a+2]*w+Nn[b+2]*u+Nn[c+2]*v];
  if(n[0]*d[0]+n[1]*d[1]+n[2]*d[2]<=0)continue;                    // (a face it enters by: the ray began outside it)
  bt=t;hit={p:[O[0]+d[0]*t,O[1]+d[1]*t,O[2]+d[2]*t],n:norm(n)};
 }
 return hit;
}
/* a leg's frame from its hip and knee and his right: along the thigh, its front, toward the other leg (sd 1 his right) */
function legFrame(H     ,K     ,Rt     ,sd        ){
 let a=sub(K,H);const al=Math.hypot(a[0],a[1],a[2]);if(!(al>.1))return null;a=sc(a,1/al);
 const ef=norm([a[1]*Rt[2]-a[2]*Rt[1],a[2]*Rt[0]-a[0]*Rt[2],a[0]*Rt[1]-a[1]*Rt[0]]);
 let ei=sc(Rt,-sd);const di=ei[0]*a[0]+ei[1]*a[1]+ei[2]*a[2];ei=norm(sub(ei,sc(a,di)));
 return{H,a,ef,ei,al};
}
/* where a place is on the skin as modelled (kept): t on his trunk [s, y, side]; o over his shoulder [y, angle]; f his
   flank [s, sd]; l a leg [sd, angle, 1 front or -1 back]. In the trunk's frame (x his front, y his right, z up from his
   pelvis) or the leg's (along it, its front, toward the other leg) */
function bedPlace(B     ,key        ,k        ,A     ){
 let r=B.map.get(key);if(r!==undefined)return r;
 const o=B.o,T=B.T;let O,d,tris=B.trunk,leg=-1;
 if(k==='t'){O=[o[0],o[1]+A[1],o[2]+A[0]*T];d=[A[2],0,0];}
 else if(k==='o'){O=[o[0],o[1]+A[0],o[2]+.92*T];d=[Math.cos(A[1]),0,Math.sin(A[1])];}
 else if(k==='f'){O=[o[0]+.01,o[1],o[2]+A[0]*T];d=[0,A[1],0];}
 else{leg=A[0]>0?1:0;const F=legFrame(B.hip[leg],B.knee[leg],[0,1,0],A[0]);if(!F){B.map.set(key,null);return null;}
  O=add(F.H,sc(F.a,HARN.thighAt));const c=Math.cos(A[1]),s=Math.sin(A[1]);d=norm(add(sc(F.ef,A[2]*c),sc(F.ei,s)));tris=B.leg[leg];
  const h=rayOut(B,tris,O,d);
  if(h){const q=sub(h.p,F.H),dot=(x     ,y     )=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2];r={leg,p:[dot(q,F.a),dot(q,F.ef),dot(q,F.ei)],n:[dot(h.n,F.a),dot(h.n,F.ef),dot(h.n,F.ei)]};}
  else r=null;
  B.map.set(key,r);return r;}
 const h=rayOut(B,tris,O,d);
 r=h?{p:sub(h.p,o),n:h.n}:null;B.map.set(key,r);return r;
}
/* his widths over the skin's: through his trunk (x), across it (y), at his pelvis and at his chest; his thighs */
function widthsOf(R     ,B     ){
 const MT=B.made.trunk,ML=B.made.limbs;
 return{d0:R.m0/(MT.mid[0]/2),d1:R.m1/(MT.mid[1]/2),b0:(R.c+R.s0)/(MT.spread+MT.side[0]/2),b1:(R.c+R.s1)/(MT.spread+MT.side[1]/2),
  th:ML&&ML.thigh?(R.t0/(ML.thigh[0]/2)+R.t1/(ML.thigh[1]/2))/2:1};
}
/* THE PLACES OF HIS HARNESS ON HIM as he is drawn: on the skin where it has one, else on the columns. `lift` off his
   clothes above the harness's own standing off them */
function layer(p     ,u     ){
 const R=trunkFor(u),F=p&&R?trunkFrame(p):null;if(!F)return null;
 const B=bed(),Wd=B?widthsOf(R,B):null,J=window.CinderRagdoll.J;
 const legs     =[null,null];
 const legOf=(sd        )=>{const i=sd>0?1:0;if(legs[i]===null){const hi=sd>0?J.rHi:J.lHi,kn=sd>0?J.rKn:J.lKn;legs[i]=legFrame([p[hi*3],p[hi*3+1],p[hi*3+2]],[p[kn*3],p[kn*3+1],p[kn*3+2]],F.Rt,sd)||false;}return legs[i];};
 /* a point of the skin's trunk frame on him: s up it as a share, its rest beyond the top of his chest as it is; scaled
    by his widths there */
 const onHim=(h     ,n     ,lift        )=>{
  const s=h[2]/B.T,k=s<0?0:s>1?1:s,wd=Wd .d0+(Wd .d1-Wd .d0)*k,wb=Wd .b0+(Wd .b1-Wd .b0)*k,up=F.T*Math.min(s,1)+Math.max(0,h[2]-B.T);
  const nn=norm(add(add(sc(F.N,n[0]/wd),sc(F.Rt,n[1]/wb)),sc(F.U,n[2])));
  return{p:add(add(add(add(F.o,sc(F.U,up)),sc(F.Rt,h[1]*wb)),sc(F.N,h[0]*wd)),sc(nn,HARN.off+lift)),n:nn};
 };
 const L     ={F,R,
  /* on his trunk, s up it, y to his right, side 1 its front, -1 its back */
  t(s        ,y        ,side        ,lift        ){
   const b=B?bedPlace(B,'t'+s+':'+y+':'+side,'t',[s,y,side]):null;
   return b?onHim(b.p,b.n,lift):onTrunk(F,R,s,y,side,lift);
  },
  /* over his shoulder at y, at angle ph from his front (0) to his back (pi) */
  o(y        ,ph        ,lift        ){
   const b=B?bedPlace(B,'o'+y+':'+ph.toFixed(4),'o',[y,ph]):null;
   return b?onHim(b.p,b.n,lift):onTrunk(F,R,1,y,1,lift,ph);
  },
  /* his flank at s, on his right (sd 1) or his left */
  f(s        ,sd        ,lift        ){
   const b=B?bedPlace(B,'f'+s+':'+sd,'f',[s,sd]):null;
   if(b)return onHim(b.p,b.n,lift);
   const k=s<0?0:s>1?1:s,half=R.c+R.s0+(R.s1-R.s0)*k;
   return{p:add(add(F.o,sc(F.U,s*F.T)),sc(F.Rt,sd*(half+HARN.off+lift))),n:sc(F.Rt,sd)};
  },
  /* on a thigh (sd 1 his right) at angle ph in from its front (back 1) or its back (-1), where his leg strap goes */
  l(sd        ,ph        ,back        ,lift        ){
   const G=legOf(sd);if(!G)return null;
   const b=B?bedPlace(B,'l'+sd+':'+ph.toFixed(4)+':'+back,'l',[sd,ph,back]):null;
   if(b){const w=Wd .th,nn=norm(add(sc(G.a,b.n[0]),sc(add(sc(G.ef,b.n[1]),sc(G.ei,b.n[2])),1/w)));
    return{p:add(add(add(G.H,sc(G.a,b.p[0])),sc(add(sc(G.ef,b.p[1]),sc(G.ei,b.p[2])),w)),sc(nn,HARN.off+lift)),n:nn};}
   const r=R.t0+(R.t1-R.t0)*HARN.thighAt/G.al+HARN.off+lift,n=add(sc(G.ef,back*Math.cos(ph)),sc(G.ei,Math.sin(ph)));
   return{p:add(add(G.H,sc(G.a,HARN.thighAt)),sc(n,r)),n};
  }};
 return L;
}
/* where his risers are fixed to him: the fittings on the front of his shoulders, left then right (the riser drawing
   starts there: canopy-fx.ts); null if his joints make no trunk */
function harnessFit(p     ,u     ){
 const L=layer(p,u);if(!L)return null;
 const l=L.t(HARN.fitS,-HARN.sh,1,.008).p,r=L.t(HARN.fitS,HARN.sh,1,.008).p;
 return[l[0],l[1],l[2],r[0],r[1],r[2]];
}
/* the harness on the man drawn from joints p: v his kit (kitOf), o {seat: his seat's record while he sits in it (the back
   of his harness is in its back then, and its lap belt over him), u: the battle's man, if he is one} */
function harnessOn(A     ,p     ,v     ,o     ){
 const L=layer(p,o&&o.u);if(!L)return;
 const S=o&&o.seat,web=A.col(v.harness),metal=A.col('#9a9d98'),M=A.MAT_CLOTH,gloss=A.mat?A.mat(8,0,0,10):M;
 /* a length of webbing through places on him ({p, n}), w wide, flat on him: across it is its way along it across his
    way out there */
 const run=(Q     ,w        ,c     ,m     )=>{
  Q=Q.filter((q     )=>!!q);if(Q.length<2)return;
  const E=Q.map((q     ,i        )=>{const a=Q[Math.max(0,i-1)].p,b=Q[Math.min(Q.length-1,i+1)].p,t=sub(b,a),n=q.n;
   const x=norm([n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]]);return[sub(q.p,sc(x,w/2)),add(q.p,sc(x,w/2))];});
  for(let i=0;i<Q.length-1;i++){const a=E[i],b=E[i+1],na=Q[i].n,nb=Q[i+1].n;A.tri(a[0],a[1],b[1],c,m,na,na,nb,null);A.tri(a[0],b[1],b[0],c,m,na,nb,nb,null);}
 };
 /* a strap's way down his front (and up his back), as places [s, y]: close enough that a straight length between two
    does not dip into him */
 const FRONT=[[.9,.098],[.8,.095],[.7,.09],[.6,.086],[.5,.085],[.4,.086],[.3,.09],[.2,.1],[.12,.11]];
 const BACK=[[.02,.075],[.12,.065],[.25,.05],[.37,.042],[.5,.04],[.62,.05],[.75,.07],[.87,.09]];
 for(const sd of [1,-1]){
  const y=sd*HARN.sh,Q=[];
  /* from under him up his back (out of the seat; in it his back is against its back, and the strap in it), over the round
     of his shoulder, down his front to his hip */
  if(!S)for(const [s,yy] of BACK)Q.push(L.t(s,sd*yy,-1,0));
  for(let i=S?5:10;i>=0;i--)Q.push(L.o(y,i/10*Math.PI,0));
  for(const [s,yy] of FRONT)Q.push(L.t(s,sd*yy,1,0));
  run(Q,HARN.w,web,M);
  /* the risers' fitting, on its strap */
  run([L.t(HARN.fitS+.04,y,1,.004),L.t(HARN.fitS-.04,y*.99,1,.004)],.036,metal,gloss);
  /* his leg strap: from his hip down across the front of his thigh and in toward the other, and from under him in the
     same way behind (where it goes between his legs it is out of sight) */
  const ring=(back        )=>[0,1,2,3].map(i=>L.l(sd,i/3*60*DEG,back,0));
  run([Q[Q.length-1]].concat(ring(1)),HARN.w,web,M);
  if(!S)run([Q[0]].concat(ring(-1)),HARN.w,web,M);
  /* his life preserver, packed, under his arm: outside his flank */
  if(v.lpu&&A.seg&&(!S||S.kind==='jet')){
   const a0=L.f(.33/L.F.T,sd,.0275),b0=L.f(.21/L.F.T,sd,.0275),fw=sc(L.F.N,.012);
   const pa=add(a0.p,fw),pb=add(b0.p,fw);A.seg(pa[0],pa[1],pa[2],pb[0],pb[1],pb[2],.055,1,web,(A.SEG_ROUND|0)|(A.SEG_SHADED|0)|(A.SEG_CLOTH|0));
  }
 }
 /* his chest strap across, over the shoulder straps, and its buckle */
 run([-.13,-.09,-.05,0,.05,.09,.13].map(y=>L.t(HARN.chestS,y,1,.003)),.04,web,M);
 run([-.018,.018].map(y=>L.t(HARN.chestS,y,1,.007)),.034,metal,gloss);
 /* the seat's lap belt over him while he sits in it */
 if(S){
  const s=.07/L.F.T;
  run([-.17,-.12,-.07,0,.07,.12,.17].map(y=>L.t(s,y,1,.004)),.045,web,M);
  run([-.022,.022].map(y=>L.t(s,y,1,.008)),.04,metal,gloss);
 }
}
/* (In his hands 7.370) a man out of an aircraft's seat keeps his harness on him: the battle's drawing of him under his
   canopy asks for it (gl-world.ts glAir) */
GL.airmanGear=(u     ,p     )=>{const L=AIRMEN.get(u),A=GL.api;if(L&&A&&A.tri)harnessOn(A,p,L.v,{u});};
/* The man of pilot P, drawn by the battle (true when he is). Not when he has gone out of her (the battle draws him then) */
function drawPilot(P     ,Fr     ){
 const A=GL.api,E=EJk();if(!A||!A.skeleton||!FLk())return false;
 const S=seatOf(P),gone=E&&E.seatState?E.seatState(sim,P.craft,P.seat,tNow()):null;
 /* (In his hands 7.370) her displays, lamps and HUD give out their light whether or not he is still in her */
 const JP=JPk();if(JP&&S.kind==='jet'&&A.seg)JP.glow(A,P.craft,S.model,S,Fr,W(Fr,S.neck));
 if(gone&&gone.away)return false;
 const O=headOpts(P,Fr,gone),up=gone?sc(Wd(Fr,[-Math.sin(S.back),0,Math.cos(S.back)]),gone.along||0):[0,0,0];
 /* (In his hands 7.370) his hands his own module's, on the stick and the throttle, while he is in his seat */
 const PH=PHk(),hw=!gone&&PH&&S.kind==='jet'?PH.wrists(P.craft,S):null;
 const p=manPose(S,Fr,!!gone,up,undefined,hw);if(!p)return false;
 /* (In his hands 7.370) the hands camera is where his eyes are: his head is not drawn in its picture */
 const ey=GL.shot&&GL.shot.eye,mine=!!ey&&ey.craft===P.craft&&ey.seat===P.seat;
 A.skeleton(p,P.team||0,false,Object.assign({dress:dressFor(A,O.v),facing:Math.atan2(Fr.F[1],Fr.F[0])},O,mine?{headGone:true}:null,hw?{ownHands:true}:null));
 harnessOn(A,p,O.v,{seat:S});
 return true;
}
/* Which jets are near enough for the battle to seat its man in this picture: the one the camera is in, and any within
   180 m of an eye among the men (over the map a jet is a few pixels and keeps her model's own figure). battle-air.ts
   leaves her model's figure out for these and draws her seat (jetOutside). */
function near(c     ){
 if(!c||isRotor(c)||!GL.api||!GL.api.skeleton||!CCk()||!PLk()||!FLk())return false;
 if(GL.shot&&GL.shot.inside===c)return true;
 const e=GL.api.eye;if(!e)return false;
 return Math.hypot(c.x-e.x,c.y-e.y,(c.z||0)-e.z)<180;
}
function drawPilots(){
 if(!GL.active||!window.sim||!PLk()||!sim.aircraft)return;
 for(const c of sim.aircraft){if(c.empty||!near(c))continue;const Fr=frameOf(c);if(!Fr)continue;for(const P of seatsOf(c))if(P.kind==='jet')drawPilot(P,Fr);}
}
/* (the world's effects pass is where the men's batches are still open: the frame's, and a camera's picture's) */
{const base=typeof effects==='function'?effects:null;if(base)effects=function(){base();try{drawPilots();}catch(e){console.warn('Cinderline: the pilots',e);}};}
/* (In his hands 7.370) HER COCKPIT'S PROBE (gl-world.ts probeDraw), for a camera in a jet: where it stands (30 cm ahead of
   his neck and 5 under it, between his face and his panel, where most of what her glass and his visor give back can be
   seen from), what it queues (her pilot, his head drawn even for the camera at his eyes: the probe is not there; her
   displays' light) and what it draws (her, her glass left out, and her cockpit: battle-air.ts probePass) */
GL.probeOf=(c     )=>{
 const BA=(window       ).CinderBattleAir;if(!c||isRotor(c)||!JPk()||!BA||!BA.probePass)return null;
 const Fr=frameOf(c),P=seatsOf(c)[0];if(!Fr||!P)return null;
 const S=seatOf(P);
 return{at:W(Fr,add(S.neck,[.3,0,-.05])),craft:c,
  queue(){const sh=GL.shot,ey=sh?sh.eye:null;if(sh)sh.eye=null;try{for(const Q of seatsOf(c))if(Q.kind==='jet')drawPilot(Q,Fr);}finally{if(sh)sh.eye=ey;}},
  opaque(){BA.probePass(c);}};
};

/* his seat and his controls, about his neck; where the seat is going (ejection.ts) moves it. (The face 7.365) The man
   himself is the battle's (drawPilot above; a helicopter's crew river-cabin.ts's) */
function drawMan(K     ,P     ,Fr     ,S     ,alpha     ){
 const E=EJk(),gone=E&&E.seatState?E.seatState(sim,P.craft,P.seat,tNow()):null;
 const n0=W(Fr,S.neck),JP=JPk();
 /* (In his hands 7.370) a jet's cockpit and its controls, each where the flight has it (jet-pit.ts); else the stick and
    throttle as they were */
 if(S.kind==='jet'&&JP)JP.draw(K,P.craft,S.model,S,Fr,n0);
 else K.draw(K.upload(controlsMesh(S)),M4(n0,Fr.F,Fr.R,Fr.U),alpha);
 K.draw(K.upload(railsMesh(S)),M4(n0,Fr.F,Fr.R,Fr.U),alpha);
 /* (In his hands 7.370) his gloved hands on the stick and the throttle while he is in his seat (pilot-hands.ts) */
 if(S.kind==='jet'&&!gone&&PHk())PHk().draw(K,P.craft,S,Fr,n0);
 /* his seat: up its rails with him (a jet's), or left where it is (the K-37's, out of which the rocket pulls him) */
 const up=gone?sc(Wd(Fr,[-Math.sin(S.back),0,Math.cos(S.back)]),gone.along):[0,0,0];
 if(!gone||gone.seatStays)K.draw(K.upload(seatMesh(S)),M4(n0,Fr.F,Fr.R,Fr.U),alpha);
 else if(!gone.away)K.draw(K.upload(seatMesh(S)),M4(add(n0,up),Fr.F,Fr.R,Fr.U),alpha);
}
/* a jet with the camera in her: the cut round her cockpit (her model's frame), her canopy (gone, or going), and the
   cockpit and her pilot drawn after her */
function jetInside(p     ){
 const P=seatsOf(p)[0]||{craft:p,seat:0,role:'pilot',side:0,team:p.team,kind:'jet'};
 const S=seatOf(P),H=jetHead(p),hm=[H[0],H[2],-H[1]];
 const E=EJk(),cs=E&&E.canopyState?E.canopyState(sim,p,tNow()):null;
 return{cut:[hm[0]-.8,hm[1]-1.05,-.43,hm[0]+.95,hm[1]+1.4,.43],
  canopy:cs?false:undefined,
  /* (In his hands 7.370) the cockpit's middle, in the battle: where the list of what is drawn places it */
  at:(()=>{const Fr=frameOf(p);return Fr?W(Fr,add(S.neck,[.6,0,-.25])):null;})(),
  /* (The face 7.365) her canopy as glass is from inside it: a seventh of its tint, and what it throws back */
  glassIn:.15,
  draw(K     ){const Fr=frameOf(p);if(!Fr)return;const n=W(Fr,S.neck);if(!JPk())K.draw(K.upload(tubMesh(S)),M4(n,Fr.F,Fr.R,Fr.U),1);drawMan(K,P,Fr,S,1);}};
}
/* (The face 7.365) a jet seen from outside, near: her seat under the battle's man (its headbox behind his helmet is what an
   eye outside sees of it), where it is on its rails, and her canopy where the battle has it */
function jetOutside(p     ){
 const P=seatsOf(p)[0]||{craft:p,seat:0,role:'pilot',side:0,team:p.team,kind:'jet'};
 const E=EJk(),cs=E&&E.canopyState?E.canopyState(sim,p,tNow()):null;
 return{canopy:cs?false:undefined,
  draw(K     ){const Fr=frameOf(p);if(!Fr)return;const S=seatOf(P);drawMan(K,P,Fr,S,1);K.draw(K.upload(camMesh(S)),M4(W(Fr,camPoint(S).at),Fr.F,Fr.R,Fr.U),1);}};
}
/* a helicopter with the camera in it: its cockpit, and both its pilots */
function rotorInside(h     ,K     ){
 const Fr=frameOf(h);if(!Fr)return;
 const G=GLAZE[h.kind]||GLAZE.mi8,e=PLk().seatEye(h,0),E={x:e[0],z:e[2]};
 K.draw(K.upload(heloMesh(h.kind,G,E)),M4(Fr.o,Fr.F,Fr.R,Fr.U),1);
 /* (The face 7.365) its two pilots and their seats are the battle's (river-cabin.ts drawCrew); their controls here */
 for(const P of seatsOf(h)){const S=seatOf(P);K.draw(K.upload(controlsMesh(S)),M4(W(Fr,S.neck),Fr.F,Fr.R,Fr.U),1);}
}
/* from outside: a jet's pilot's head turned on his look, when he is near enough the eye to be seen to turn it */
function headYaw(p     ){
 const POV=GL.pov;if(!POV||!POV.on||!PLk())return 0;
 const e=POV.eye;if(Math.hypot(p.x-e.x,p.y-e.y,(p.z||0)-e.z)>400)return 0;
 const P=seatsOf(p)[0];if(!P)return 0;
 const L=lookOf(P);return L?L.head.az:0;
}

/* (The face 7.365) AN AIRMAN OUT OF HIS AIRCRAFT keeps the look he had in it: his kit by the man he is (kitFor: a seat's man
   of an aircraft, whether or not the battle still lists him as flying it), kept against his soldier (lookKeep) for the
   battle's own drawing of him under his canopy and on the ground (gl-world.ts meshHead asks GL.airmanLook). */
const AIRMEN=new WeakMap();
function kitFor(c     ,seat     ){
 const PL=PLk();if(!PL||!c)return null;
 const P={craft:c,seat,role:'pilot',side:0,team:c.team,kind:isRotor(c)?'rotor':'jet'};
 return kitOf(P,{style:PL.styleOf(sim,P)});
}
function lookKeep(u     ,c     ,seat     ){
 if(!u||AIRMEN.has(u)||!GL.api)return;
 const v=kitFor(c,seat);if(v)AIRMEN.set(u,{lens:v.down?'down':'up',tint:v.tint,stripe:GL.api.col(v.stripe),skin:GL.api.col(v.skin),v});
}
GL.airmanLook=(u     )=>AIRMEN.get(u)||null;
window.CinderFaceCam={camOf,handsCamOf,frameOf,seatOf,seatsOf,lookOf,kitOf,kitFor,lookKeep,jetInside,jetOutside,rotorInside,headYaw,headOpts,near,manPose,handsOf,hipOf,seatMesh,harnessOn,harnessFit,dressFor,M4,FOVH,JET,GLAZE};
GL.faceCam=window.CinderFaceCam;
})();
