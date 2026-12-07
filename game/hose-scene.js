/* GENERATED from src/hose-scene.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* hose-scene.js (Tankers aloft, part 5): IN THE AIR, on the hose.

   A Stork K.2 tanker trailing both its hoses at dusk two kilometres up over the Grey Sea, the cumulus and stratocumulus of
   the evening below it and a thin altostratus deck above (the sky's own cloud at the place and hour, round two's clouds),
   and a probed rescue H-60 behind its left hose: watch its pilot fly the probe into the basket, take fuel and drop back,
   or take the helicopter yourself (F, as everywhere; P as well) with In hot's hands. Everything that moves is hose.ts's: the tanker its Wings body,
   the helicopter flight.ts's forces, the hose and basket their own; this file draws them and reads the keys.

     THE CAMERAS   C cycles the air viewer's: the director (shots of the plug from the ramp, beside the probe, the whole
                   formation), behind, the helicopter's cockpit, the tanker's ramp (its open ramp, looking aft down the
                   hose), and about it.
     YOUR HANDS    F (or P) takes the helicopter or gives it back. W S the cyclic fore and aft, A D side to side, Q E the pedals,
                   SHIFT Z the collective (cockpit.js's way: a key held moves the stick, let go it returns to its trim);
                   R sets the trim where the stick is (the H-60's force trim release). Close on the basket at a walking
                   pace; the pod's light turns green once the hose is pushed into its range and fuel flows.
     BOTH          T time x1 x4 x16; SPACE pause; BACKSPACE again; ESC out.

   The sounds: the helicopter's own (the air viewer's rotor), and the tanker's four turboprops heard through the air
   between (their blade-passing tones and harmonics, each band's loss by ISO 9613-1 over the distance at the air's own
   temperature, pressure and humidity: sound-air.ts alphas). Presentation and the player's hands only. */
(function(root){
'use strict';
if(typeof document==='undefined'||!root.CinderAirView||!root.CinderAirModels||!root.CinderHose||!root.CinderWings||!root.CinderFlight)return;
const AV=root.CinderAirView,AM=root.CinderAirModels,HS=root.CinderHose,W=root.CinderWings,FL=root.CinderFlight,SC=AV.SCENES;
if(!SC||!AV.v3)return;
const Mesh=AM.Mesh,hex=AM.hex,v3=AV.v3,m3=AV.m3,m4=AV.m4,DEG=Math.PI/180,TAU=Math.PI*2;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* the place and the hour: the Grey Sea at 54.5 N 18.5 E, 25 September, 18:30 (UTC+2), the sun half a degree up in the
   west-south-west; the sky there then: cumulus 0.3 to 1.1 km and stratocumulus 0.5 to 0.9 km, a third of the sky each,
   altostratus from 2.5 km and altocumulus at 4 km (sky.ts), the air at 2.1 km smooth (EDR 0.01). The tanker on station
   with 11 t of its fuel left (48 t in all), at its refuelling speed (its pod's configuration, wings-lift.ts refuel: half
   flap, 1.3 times its stall there), some 117 kt indicated: within the 120 kt the receiver's probe takes fuel at, as the
   planner requires (airlift.ts tankerSortie) */
const PLACE={lat:54.5,lon:18.5,at:[2028,9,25,18,30],zone:2,z:2100,fuel:11000};
const DTF=1/60;

/* ---- the models: the tanker's pods and tanks on the transport's own drawing, the hose, the basket, the probe ---------- */
/* (Wings' reference axes x forward, y right, z down from the wing's quarter chord on the fuselage's axis, into the drawn
   transport's x forward, y up, z right: its quarter chord 2.97 m ahead of its origin, its axis 0.25 m over it) */
const fromRef=(x     ,y     ,z     )=>[x+2.97,-z+.25,y];
/* (a loft is built on the x axis, at z nought whatever its rows say: built in a mesh of its own, then set out sideways by
   dz, as the transport's own nacelles are, air-models.js) */
function shifted(src     ,dz     ){const q=new Mesh();for(let i=0;i<src.p.length;i+=3)q.vert([src.p[i],src.p[i+1],src.p[i+2]+dz],[src.n[i],src.n[i+1],src.n[i+2]],[src.c[i/3*4],src.c[i/3*4+1],src.c[i/3*4+2],1]);q.i=src.i.slice();return q;}
let EXTRA     =null;
function tankerExtra(){
 if(EXTRA)return EXTRA;
 const m=new Mesh(),grey=hex('#8d9493'),dark=hex('#3b3f40'),red=hex('#a8382c');
 /* where the mark puts its pods and its pylon tanks (wings-lift.ts stork-k2), and where the hose leaves a pod (hose.ts
    HOSE.exit behind the pod's own place): the drawing hangs them where the physics does */
 const parts=W.resolve('stork-k2').parts,at=(id     )=>{const P=parts.find((q     )=>q.id===id);return P?P.at:null;};
 for(const [pod,tank] of [['podL','pylonL'],['podR','pylonR']]){
  const pa=at(pod),ta=at(tank);
  if(pa){
   /* the pods: some 5 m long under the outer wings, the hose's mouth at their tails, a ram-air turbine at their noses */
   const c=fromRef(pa[0],pa[1],pa[2]),xt=fromRef(pa[0]+HS.HOSE.exit,0,0)[0];
   const body=new Mesh();body.loft([{x:c[0]+3.4,y:c[1],w:.06,h:.06},{x:c[0]+3.0,y:c[1],w:.32,h:.32},{x:c[0]+2.0,y:c[1],w:.45,h:.45},{x:xt+.8,y:c[1],w:.45,h:.45},{x:xt,y:c[1],w:.3,h:.3}],grey,14);
   m.merge(shifted(body,c[2]));
   m.cyl([c[0]+.4,c[1]+.4,c[2]],[c[0]+.4,c[1]+1.15,c[2]],.12,.12,grey,8,true);
   m.box([c[0]+.6,c[1]+.75,c[2]],[1.4,.35,.06],grey);
   for(let k=0;k<3;k++){const t=k/3*TAU;m.slab([[-.03,.05],[-.03,.38],[.03,.38],[.03,.05]],.02,dark,[c[0]+3.45,c[1],c[2]],[0,Math.cos(t),Math.sin(t)],[0,-Math.sin(t),Math.cos(t)]);}
   m.cyl([xt+.02,c[1],c[2]],[xt-.04,c[1],c[2]],.3,.16,red,14,true);
  }
  if(ta){
   /* the pylon tanks between the engines */
   const p=fromRef(ta[0],ta[1],ta[2]);
   const tk=new Mesh();tk.loft([{x:p[0]+4,y:p[1]-.15,w:.08,h:.08},{x:p[0]+3,y:p[1]-.15,w:.55,h:.55},{x:p[0]-2.5,y:p[1]-.15,w:.55,h:.55},{x:p[0]-3.6,y:p[1]-.15,w:.1,h:.1}],grey,14);
   m.merge(shifted(tk,p[2]));
   m.box([p[0]+.2,p[1]+.55,p[2]],[2.4,.25,.05],grey);
  }
 }
 return EXTRA=m;
}
let HOSE_M     =null,BASKET_M     =null,PROBE_M     =null,PROP_M     =null,DISC_M     =null;
/* the transport's drawing without its propellers (drawn here in their own plane, turning: the air viewer's rotor disc
   lies flat, a helicopter's) */
let TMODEL     =null,COCK_M     =null;
/* the cockpit round the eye in the drawn H-60's frame (x forward, y up, z right; EST to its glazing): the windscreen's
   centre post and side posts, the roof's edge, the glareshield over the instrument panel */
function cockpitMesh(){
 if(COCK_M)return COCK_M;const m=new Mesh(),k=hex('#1c1e1e'),g=hex('#2a2d2c');
 m.cyl([4.95,.35,0],[4.55,1.35,0],.035,.035,k,6,true);
 for(const s of [1,-1]){m.cyl([4.75,.3,s*.98],[4.2,1.38,s*.92],.05,.05,k,6,true);m.cyl([4.2,1.38,s*.92],[2.9,1.42,s*.95],.05,.05,k,6,true);m.cyl([4.75,.3,s*.98],[3.1,.2,s*1.0],.04,.04,k,6,true);}
 m.cyl([4.2,1.38,-.92],[4.2,1.38,.92],.06,.06,k,6,true);
 m.box([4.55,.48,0],[.35,.1,.95],g);m.box([4.35,.2,0],[.2,.3,.9],k);
 return COCK_M=m;
}
function tankerModel(){if(TMODEL)return TMODEL;const md=AV.model('shadow');TMODEL=Object.assign({},md,{parts:md.parts.filter((p     )=>!p.rotor)});TMODEL.props=md.parts.filter((p     )=>p.rotor);return TMODEL;}
function propMesh(){if(PROP_M)return PROP_M;const m=new Mesh(),black=hex('#16181a');for(let k=0;k<4;k++){const a=k/4*TAU;m.slab([[-.16,.25],[-.2,1.2],[-.12,2.05],[.12,2.05],[.2,1.2],[.16,.25]],.05,black,[0,0,0],[0,-Math.sin(a),Math.cos(a)],[0,Math.cos(a),Math.sin(a)]);}return PROP_M=m;}
/* (Through the blades 7.193) its propellers' facts for rotor-look.ts (the blades of propMesh: four, widest 0.4 m at 1.2 m out,
   0.24 m at the tip, from 0.25 m), turning at 17 turns a second (1,020 rpm) about x, blade 0 along y */
const PROP_LOOK={blades:4,R:2.05,root:.25/2.05,chord:(x        )=>{const r=x*2.05;return r<1.2?.32+(.4-.32)*(r-.25)/.95:.4-(.4-.24)*(r-1.2)/.85;},e:[0,1,0]};
/* a metre of hose along x, 9 cm across: scaled along x to each segment */
let HOSEW_M     =null;function hoseWhite(){if(HOSEW_M)return HOSEW_M;const m=new Mesh();m.cyl([0,0,0],[1,0,0],.06,.06,[1,1,1,1],8,false);return HOSEW_M=m;}
function hoseMesh(){if(HOSE_M)return HOSE_M;const m=new Mesh();m.cyl([0,0,0],[1,0,0],.045,.045,hex('#1e1f1f'),8,false);return HOSE_M=m;}
/* the basket, its axis x from the coupling aft to the rim, at the pod's own figures (wings-lift.ts hdu Dd, its rim across)
   and the contact's (hose.ts HOSE.hb, its depth): the coupling and its collar, the canopy's cone of fabric, its eight
   struts and the rim's ring */
function basketMesh(){
 if(BASKET_M)return BASKET_M;
 const P=root.CinderWingsLift.figures('stork-k2').hdu[0],R=P.Dd/2,D=HS.HOSE.hb,r=(v     )=>v*R/.4,x=(v     )=>v*D/.55;
 const m=new Mesh(),metal=hex('#9aa0a2'),cloth=hex('#d9d3c4'),band=hex('#c2432f'),strut=hex('#2b2c2c');
 m.cyl([-.22,0,0],[0,0,0],.07,.09,metal,14,true);m.cyl([-.32,0,0],[-.22,0,0],.045,.07,metal,12,true);
 m.cyl([0,0,0],[x(.25),0,0],.09,r(.24),cloth,20,false);m.cyl([x(.25),0,0],[x(.42),0,0],r(.24),r(.33),band,20,false);m.cyl([x(.42),0,0],[D,0,0],r(.33),R,cloth,20,false);
 for(let k=0;k<8;k++){const t=k/8*TAU,c=Math.cos(t),s=Math.sin(t);m.cyl([0,.09*c,.09*s],[D,R*c,R*s],.012,.012,strut,4,false);}
 for(let k=0;k<16;k++){const a=k/16*TAU,b=(k+1)/16*TAU;m.cyl([D,R*Math.cos(a),R*Math.sin(a)],[D,R*Math.cos(b),R*Math.sin(b)],.018,.018,strut,5,false);}
 return BASKET_M=m;
}
/* the probe on the helicopter's right, its root at the nose and its tip run out (rotors.ts TYPES.hh60.probe, its frame x
   forward, y right, z up from the datum; the drawn H-60's origin 1.1 m over its datum) */
function probeMesh(P     ){
 if(PROBE_M)return PROBE_M;
 const m=new Mesh(),grey=hex('#6f7472'),tipC=hex('#b9bdbc');
 const to=(q     )=>[q[0],q[2]-1.1,q[1]],a=to(P.root),b=to(P.tip),k=.9,mid=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
 m.cyl(a,mid,.07,.055,grey,10,true);m.cyl(mid,b,.045,.045,tipC,10,false);m.sphere(b,.05,tipC,8);
 m.cyl([a[0]-.4,a[1]-.15,a[2]],[a[0]+.3,a[1]-.05,a[2]],.09,.09,grey,8,true);
 return PROBE_M=m;
}
/* a matrix taking x along a to b, its other axes square to it, unscaled across */
function along(a     ,b     ){
 const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(d[0],d[1],d[2])||1e-6,x=[d[0]/L,d[1]/L,d[2]/L];
 let u=Math.abs(x[1])<.95?[0,1,0]:[1,0,0];const z=v3.norm(v3.cross(x,u));u=v3.cross(z,x);
 const M=new Float32Array(16);M[0]=d[0];M[1]=d[1];M[2]=d[2];M[4]=u[0];M[5]=u[1];M[6]=u[2];M[8]=z[0];M[9]=z[1];M[10]=z[2];M[12]=a[0];M[13]=a[1];M[14]=a[2];M[15]=1;return M;
}
function frameAt(p     ,x     ){
 const L=Math.hypot(x[0],x[1],x[2])||1,ax=[x[0]/L,x[1]/L,x[2]/L];let u=Math.abs(ax[1])<.95?[0,1,0]:[1,0,0];const z=v3.norm(v3.cross(ax,u));u=v3.cross(z,ax);
 const M=new Float32Array(16);M[0]=ax[0];M[1]=ax[1];M[2]=ax[2];M[4]=u[0];M[5]=u[1];M[6]=u[2];M[8]=z[0];M[9]=z[1];M[10]=z[2];M[12]=p[0];M[13]=p[1];M[14]=p[2];M[15]=1;return M;
}

/* ---- the scene's frame: the air viewer's x east, y up, z south, its origin the place's middle --------------------------- */
const toV=(S     ,x     ,y     ,z     )=>[x-S.world.mid,z,y-S.world.mid];
/* the tanker drawn where its Wings body is (the transport's origin 2.97 m behind and 0.25 m under its reference) */
function poseTanker(F     ,S     ,a     ){
 const b=S.tanker.b,E=W.eulerOf(b),P={p:[0,0,0],v:[0,0,0]};
 HS.pointOf(b,[-2.97,0,.25],P);
 a.p=toV(S,P.p[0],P.p[1],P.p[2]);a.vel=[P.v[0],P.v[2],P.v[1]];
 a.yaw=Math.PI/2-E.psi;a.pitch=E.theta;a.roll=E.phi;
 a.flap=clamp(b.ctl[W.CH.flap]/(36*DEG),0,1);a.elev=clamp(b.ctl[W.CH.elevator]/(20*DEG),-1,1);a.ail=clamp(b.ctl[W.CH.aileron]/(20*DEG),-1,1);a.rud=clamp(b.ctl[W.CH.rudder]/(30*DEG),-1,1);
}
/* the helicopter drawn where flight.ts has it (the drawn H-60's origin 1.1 m over its datum, along its own up) */
function poseHeli(F     ,S     ,a     ){
 const R=S.receiver,Fm=R.F,A=FL.axes(Fm.yaw,Fm.th,Fm.ph),q=FL.toWorld({x:Fm.x,y:Fm.y,z:Fm.z},A,[0,0,1.1]);
 a.p=toV(S,q[0],q[1],q[2]);a.vel=[Fm.vx,Fm.vz,Fm.vy];a.yaw=-Fm.yaw;a.pitch=Fm.th;a.roll=Fm.ph;
 a.rotorRpm=1;a.rpm=clamp(Fm.P/Math.max(1,Fm.Pav),.2,1);a.gear=1;a.lights.nav=true;a.lights.beacon=true;
}

/* ---- the sound of the tanker through the air ---------------------------------------------------------------------- */
/* Its four propellers' blade passing (4 blades at 1,020 rpm: 68 Hz) and three harmonics falling some 4 dB each (sound-
   air.ts's propeller), the turbine's whine above; each heard at the level its distance and the air's absorption over it
   leave (ISO 9613-1 by octave band, sound-air.ts alphas at the air's temperature, pressure and humidity there). */
function propSound(F     ,S     ){
 const snd=F.sound;if(!snd||!snd.ready||S.psnd)return;
 const ac=snd.ac,out=ac.createGain();out.gain.value=0;out.connect(snd.master);
 const tones=[68,136,204,272,3200].map((f,k)=>{const o=ac.createOscillator();o.type=k<4?'sawtooth':'sine';o.frequency.value=f;const g=ac.createGain();g.gain.value=0;
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=k<4?f*3:8000;o.connect(lp);lp.connect(g);g.connect(out);o.start();snd.sources&&snd.sources.add(o);return{o,g,f,k};});
 S.psnd={out,tones};
}
/* (its tones stopped and let go, for a run begun again: each run makes its own) */
function propSoundStop(F     ,S     ){
 const P=S&&S.psnd;if(!P)return;const snd=F.sound;
 for(const q of P.tones){try{q.o.stop();}catch(e){}q.o.disconnect();q.g.disconnect();if(snd&&snd.sources)snd.sources.delete(q.o);}
 P.out.disconnect();S.psnd=null;
}
function propSoundUpdate(F     ,S     ){
 const P=S.psnd;if(!P||!F.sound.ready)return;
 const ac=F.sound.ac,t=ac.currentTime,SA=root.CinderSoundAir,K=root.CinderSky;
 const ear=F.rig.pos||[0,0,0],tp=S.tview.p,d=Math.max(5,v3.dist(ear,tp));
 /* the air between: the sky's at the formation's height */
 let al=null;
 if(SA&&SA.alphas){const hu=K&&K.humid?K.humid(PLACE.lat,PLACE.lon,PLACE.z,S.t0+S.H.t):null,A=root.CinderAir.airOf(S.H.world,PLACE.z,undefined,S.H.t);al=SA.alphas(A.T,A.p,hu?hu.rh:.7);}
 const band=(f     )=>f<89?0:f<177?1:f<354?2:f<707?3:f<1414?4:f<2828?5:f<5657?6:7;
 const inside=F.rig.inside?.45:1,mute=F.paused?0:1;
 for(const q of P.tones){
  const lvl=q.k<4?-4*q.k:-14, loss=al?al[band(q.f)]*d:0, g=Math.pow(10,(lvl-20*Math.log10(d/30)-loss)/20)*.22*inside*mute;
  q.g.gain.setTargetAtTime(clamp(g,0,.5),t,.1);
 }
 P.out.gain.setTargetAtTime(1,t,.2);
}

/* ---- the hands ----------------------------------------------------------------------------------------------------- */
const keys=new Set(),has=(c     )=>keys.has(c);
const stick     ={pitch:0,roll:0,pedal:0},trim     ={pitch:0,roll:0,pedal:0};
const RAMP=1.2,CENTRE=3,COL=.18;
let on     =null;
function takeHands(S     ){
 const R=S.receiver,Fm=R.F,Sx=FL.ROTOR[R.h.kind]||FL.ROTOR.h60;
 trim.pitch=Fm.th<0?clamp(-Fm.th/Sx.pitchDn,-1,1):clamp(-Fm.th/Sx.pitchUp,-1,1);trim.roll=clamp(Fm.ph/Sx.bank,-1,1);trim.pedal=0;
 Object.assign(stick,trim);
 /* (the collective where it already is: the blades' pitch whose thrust, in the air the rotor meets now, is the thrust it
    gives now; flight.ts bladeThrust, halved for twenty steps) */
 const Sx2=FL.ROTOR[R.h.kind]||FL.ROTOR.h60,U=FL.axes(Fm.yaw,Fm.th,Fm.ph).U,a=R.cmd.air||[0,0,0],v=[Fm.vx-a[0],Fm.vy-a[1],Fm.vz-a[2]],r=FL.rho(Fm.z,S.H.world);
 let lo=0,hi=1;for(let i=0;i<20;i++){const mid=(lo+hi)/2;if(FL.bladeThrust(Sx2,FL.pitchOf(Sx2,mid),U,v,r)<Fm.T)lo=mid;else hi=mid;}
 R.hands={pitch:stick.pitch,roll:stick.roll,pedal:0,collective:clamp((lo+hi)/2,0,1)};
}
function readHands(S     ,dt     ){
 const R=S.receiver,H=R.hands;if(!H)return;
 const want     ={pitch:(has('KeyW')||has('ArrowUp')?1:0)-(has('KeyS')||has('ArrowDown')?1:0),roll:(has('KeyD')||has('ArrowRight')?1:0)-(has('KeyA')||has('ArrowLeft')?1:0),pedal:(has('KeyE')?1:0)-(has('KeyQ')?1:0)};
 for(const k in stick){const w=want[k],v=stick[k];stick[k]=w?clamp(v+clamp(w*.6+trim[k]-v,-RAMP*dt,RAMP*dt),-1,1):v+clamp(trim[k]-v,-CENTRE*dt,CENTRE*dt);}
 H.pitch=stick.pitch;H.roll=stick.roll;H.pedal=stick.pedal;
 if(has('ShiftLeft')||has('ShiftRight'))H.collective=clamp(H.collective+COL*dt,0,1);
 if(has('KeyZ'))H.collective=clamp(H.collective-COL*dt,0,1);
}
/* (Same keys 7.295) the helicopter into the player's hands or back to its pilot: F, as everywhere (keys.ts; the air viewer
   asks each film through AV.onTake), and P as before */
function hands(S     ){
 if(S.receiver.hands){S.receiver.hands=null;S.receiver.pil.phase=S.receiver.hose.seat?'fuel':'back';S.receiver.pil.since=S.H.t;say('The helicopter is its pilot\'s again',2500);}
 else{takeHands(S);say('The helicopter is in your hands: W S A D the cyclic, Q E the pedals, SHIFT Z the collective, R trims; F gives it back',4000);}
}
if(AV.onTake)AV.onTake((F     ,go     )=>{if(!on||!F||!F.hoseS)return false;if(go)hands(F.hoseS);return true;});
addEventListener('keydown',(e     )=>{
 if(!on||!AV.isOpen()||!AV.film()||!AV.film().hoseS||(AV.full&&!AV.full()))return;
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 const F=AV.film(),S=F.hoseS;
 if(e.code==='KeyP'){e.preventDefault();if(e.repeat)return;hands(S);}
 else if(e.code==='KeyR'&&S.receiver.hands){e.preventDefault();Object.assign(trim,stick);say('Trimmed',1200);}
 else if(e.code==='KeyK'){e.preventDefault();if(e.repeat)return;F.showTension=!F.showTension;say(F.showTension?'The hose coloured by its tension: grey-blue slack, red 3,000 N':'The hose as it is',2000);}
 else if(e.code==='KeyV'){e.preventDefault();if(e.repeat)return;F.hoseCam=CAMS[(CAMS.indexOf(F.hoseCam||'director')+1)%CAMS.length];F.rig.mode='cine';F.rig.cut=true;say('Camera: '+CAMNAME[F.hoseCam],1500);}
 else if(e.code==='KeyT'){e.preventDefault();if(e.repeat)return;F.warp=F.warp===1?4:F.warp===4?16:1;say('Time ×'+F.warp,1500);}
 else if(e.code==='Backspace'){e.preventDefault();if(!e.repeat)on.restart=true;}
 if(['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','KeyZ','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){keys.add(e.code);if(S.receiver.hands)e.preventDefault();}
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>keys.clear());

/* ---- the words ---------------------------------------------------------------------------------------------------- */
const css=document.createElement('style');
/* (the key line under the air viewer's own bar of buttons, which runs along the top 30 px) */
css.textContent=`#hoseKeys{position:fixed;left:50%;top:40px;transform:translateX(-50%);z-index:2147480000;display:none;pointer-events:none;max-width:calc(100vw - 32px);
 font:600 11px/1.5 ui-monospace,monospace;color:#f3ead6;background:#1d1a16cc;border:1px solid #6b5a3a;border-radius:4px;padding:5px 10px;text-align:center}
#hoseSay{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:2147480001;display:none;pointer-events:none;max-width:calc(100vw - 32px);
 font:600 14px/1.5 ui-monospace,monospace;color:#f3ead6;background:#1d1a16e6;border:1px solid #a8823f;border-radius:4px;padding:10px 16px;text-align:center}
#hosePanel{position:fixed;right:14px;bottom:14px;z-index:2147480000;display:none;pointer-events:none;min-width:250px;
 font:600 11px/1.6 ui-monospace,monospace;color:#f3ead6;background:#1d1a16d9;border:1px solid #6b5a3a;border-radius:4px;padding:8px 12px}
#hosePanel b{color:#e8c071;font-weight:700}#hosePanel .lamp{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:-1px;background:#444}`;
document.head.append(css);
const keyLine=document.createElement('div');keyLine.id='hoseKeys';const sayBox=document.createElement('div');sayBox.id='hoseSay';const panel=document.createElement('div');panel.id='hosePanel';
const mount=()=>{if(!panel.isConnected)document.body.append(panel,keyLine,sayBox);};
/* (Same keys 7.295) a line of keys as caps (keys.ts), or its plain words where keys.ts is not loaded */
const keysHtml=(t        )=>(root       ).CinderKeys?(root       ).CinderKeys.html(t):t.replace(/[{}~]/g,'').replace(/[&<>]/g,(c        )=>({'&':'&amp;','<':'&lt;','>':'&gt;'}       )[c]);
let sayUntil=0;function say(t     ,ms     ){mount();sayBox.textContent=t;sayBox.style.display='block';sayUntil=performance.now()+(ms||5000);}
const PH     ={astern:'astern',pre:'pre-contact',back:'dropping back',close:'closing',push:'pushing the hose in',fuel:'taking fuel',off:'dropping back to disconnect',done:'clear, full'};
function panelDraw(F     ,S     ){
 const R=S.receiver,H=R.hose,sg     ={};HS.sight(S.H,R,sg);
 const K=root.CinderWingsLift.hdu(S.tanker.b,H.id),inRange=H.f.L-H.L>=H.f.push&&H.f.L-H.L<=H.f.range;
 const lamp=H.seat&&K.flow>0?'#4fd16a':H.L>=H.f.L-.01?'#e2a23a':'#444';
 const who=R.hands?'IN YOUR HANDS':(PH[R.pil.phase]||R.pil.phase);
 panel.innerHTML='<b>'+R.h.callsign+'</b> · '+who+'<br>'+
  'basket ahead '+sg.al.toFixed(2)+' m · right '+sg.lat.toFixed(2)+' · up '+sg.ver.toFixed(2)+'<br>'+
  'closing '+(-sg.val).toFixed(2)+' m/s · '+(H.seat?'<b>SEATED</b>':'free')+'<br>'+
  '<span class="lamp" style="background:'+lamp+'"></span>hose out '+H.L.toFixed(1)+' m '+(inRange?'(in range)':'')+' · '+Math.round(H.T[0])+' N at the pod<br>'+
  'fuel '+Math.round(R.h.fuel)+' kg · '+(K.flow||0).toFixed(1)+' kg/s · '+Math.round(R.h.mass)+' kg<br>'+
  'power '+(R.F.P/1e6).toFixed(2)+' of '+(R.F.Pav/1e6).toFixed(2)+' MW · '+(S.tanker.b.tas*Math.sqrt(root.CinderAir.airOf(S.world,-S.tanker.b.d,undefined,S.H.t).rho/1.225)/.514444).toFixed(0)+' kt ind. · '+Math.round(-S.tanker.b.d)+' m';
}

/* ---- the act ------------------------------------------------------------------------------------------------------ */
function begin(F     ,S     ){
 const AT=root.CinderAtlasTime,Y=PLACE.at,t0=AT.t(Y[0],Y[1],Y[2],Y[3],Y[4],PLACE.zone);
 const H=HS.make({lat:PLACE.lat,lon:PLACE.lon,t0,z:PLACE.z,fuel:PLACE.fuel,skill:.85,seed:7,rfuel:600,fill:2100,back:40});
 const hs     ={H,t0,world:H.world,tanker:H.tanker,receiver:H.receiver,get t(){return H.t;}};
 F.hoseS=hs;F.warp=1;F.facc=0;
 F.sky={lat:PLACE.lat,lon:PLACE.lon,t0};F.sky0=Y[3]*60+Y[4];
 /* (the sea under the formation, and no airfield: the scene's own world) */
 S.world='base';S.groundAt=()=>0;S.gy=0;
 if(!S.hoseSea)S.hoseSea=AV.seaPlane(60000);
 S.country={draw:(D     )=>D.opaque.push({mesh:S.hoseSea,m:m4.ident(),mat:5,spec:1})};
 S.extras.length=0;for(const p of S.people)p.visible=false;
 hs.tview=AV.aircraft('shadow',0);hs.tview.model=tankerModel();hs.tview.gear=0;hs.tview.lights.nav=true;hs.tview.lights.beacon=true;S.extras.push(hs.tview);
 S.star.model=AV.model('hawk');S.star.pilotIn=true;S.star.gear=1;S.star.canopy=0;
 S.drawExtra=drawExtra;
 /* the ramp's camera: from the tanker's open ramp, looking aft and down the left hose */
 S.groundCam=(film     )=>{const M=AV.aircraftMatrix(hs.tview);return m4.point(M,[-12.6,-.6,0]);};
 S.focus=(film     )=>{const R=hs.receiver,H=R.hose,i=3*H.N;return toV(hs,H.x[i],H.x[i+1],H.x[i+2]);};
 pose(F,S);
 F.hoseCam='director';
 mount();keyLine.style.display='block';panel.style.display='block';
 keyLine.innerHTML=keysHtml('{F} take the helicopter or give it back · {W S A D} cyclic · {Q E} pedals · {SHIFT Z} collective · {R} trim · {V} view · {K} the hose\'s tension · {C} the viewer\'s cameras · {T} time · {SPACE} pause · {BACKSPACE} again · {ESC} out');
 const tk=H.tanker;
 say('Dusk, 25 September, 2,100 m over the Grey Sea: the tanker at '+Math.round(tk.eas/.514444)+' knots indicated with '+Math.round(tk.flapShare*100)+' % flap, both hoses out. KING 41, a rescue H-60, is behind the left basket. Watch, or press F to fly it.',9000);
}
/* the cloud over the formation (the share of the sky its layers above it cover, each over the others): what greys the
   picture's sky; the cumulus below it are drawn as cloud (cloud-look.js), not as a grey sky */
function above(hs     ){
 const K=root.CinderSky,m=Math.floor((hs.t0+hs.H.t)/60);if(hs.abv&&hs.abv.m===m)return hs.abv.c;
 let clear=1;if(K&&K.clouds)for(const l of K.clouds(PLACE.lat,PLACE.lon,m*60).layers)if(l.top>PLACE.z)clear*=1-l.cover;
 hs.abv={m,c:1-clear};return hs.abv.c;
}
function pose(F     ,S     ){
 const hs=F.hoseS,H=hs.H;
 poseTanker(F,hs,hs.tview);poseHeli(F,hs,S.star);
 S.star.visible=!(F.rig.mode==='cine'&&F.rig.shot&&F.rig.shot.cockpitShot);
 /* the sky's sun and light at the place and minute (airmen.ts light), the picture's weather by its cloud */
 const L=root.CinderAirMen?root.CinderAirMen.light({sky:F.sky,t:H.t}):null;
 if(L&&L.sunAz!=null){const el=L.sun*DEG,az=L.sunAz*DEG,ce=Math.cos(el);F.sunDir=[Math.sin(az)*ce,Math.sin(el),-Math.cos(az)*ce];F.moonK=clamp(L.moonLux/.1,0,1);F.weather=above(hs)>.6?'OVERCAST':'CLEAR';}
 F.minutes=(F.sky0+H.t/60)%1440;
}
function run(F     ,S     ,t     ,dt     ){
 const hs=F.hoseS;
 if(on&&on.restart){on.restart=false;propSoundStop(F,hs);S.extras.length=0;sayBox.style.display='none';begin(F,S);return;}
 if(hs.receiver.hands)readHands(hs,Math.min(dt,.1));
 /* (a film held, for its frames: drawn as it stands) */
 F.facc+=F.frozen?0:Math.min(dt,.1)*(F.warp||1);
 let n=0;while(F.facc>=DTF&&n<64){HS.step(hs.H,DTF);F.facc-=DTF;n++;}
 pose(F,S);
 /* the propellers turning (drawn blurred: 1,020 rpm) and the rotor's */
 hs.tview.rotor=(hs.tview.rotor+17*TAU*dt)%TAU;
 propSound(F,hs);propSoundUpdate(F,hs);
 panelDraw(F,hs);
 const L=hs.H.log;hs.said=hs.said||0;for(;hs.said<L.length;hs.said++){const e=L[hs.said],w=({seated:'Contact: the latches have it',bounced:'The basket bounced off',whipped:'The hose whipped the basket off',disconnected:e.full?'Disconnected: full':'Disconnected','pulled off':'Drifted back: the pull opened the latches',broke:'The probe\'s tip broke off','basket in the blades':'The basket is in the blades!',missed:'Missed the basket',slid:'Slid off the rim',soft:'A soft contact: the latches did not take it',abandoned:'Not steady: back to pre-contact'}       )[e.what];if(w)say(w,2600);}
}
function drawExtra(F     ,S     ,D     ){
 const hs=F.hoseS;if(!hs)return;
 /* the sky's cloud over the place, at its heights (cloud-look.js) */
 D.clouds={sky:F.sky,t:hs.H.t,datum:0};
 const M=AV.aircraftMatrix(hs.tview);D.opaque.push({mesh:tankerExtra(),m:M,spec:.3});
 /* its propellers at 1,020 rpm: (Through the blades 7.193) their blades' smear over this picture (rotor-look.ts), where the
    blades at a third of their darkness stood over a disc of 10 % */
 const RL=(root       ).CinderRotorLook,d=17*TAU*(AV.tau||1/60);
 for(const p of hs.tview.model.props){
  if(RL&&!RL.solid(PROP_LOOK,d))D.glass.push({mesh:RL.mesh(PROP_LOOK,d),m:m4.mul(m4.mul(M,m4.rt(m3.rx(hs.tview.rotor),p.pivot)),RL.basis([0,1,0],[1,0,0])),alpha:1,spec:.1});
  else D.opaque.push({mesh:propMesh(),m:m4.mul(M,m4.rt(m3.rx(hs.tview.rotor),p.pivot)),spec:.3});
 }
 for(const H of hs.H.hoses){
  {const K=root.CinderWingsLift.hdu(hs.tanker.b,H.id),q=toV(hs,H.x[0],H.x[1],H.x[2]),grn=K.flow>0,amb=!grn&&H.L>=H.f.L-.01;
   if(grn||amb)D.add.push(q[0],q[1]+.32,q[2],.35,grn?.3:2.2,grn?2.4:1.3,grn?.5:.2,1,0,0,0,1);}
  const P=(i     )=>toV(hs,H.x[3*i],H.x[3*i+1],H.x[3*i+2]);
  /* (K: each segment coloured by its tension, from nothing a cold grey-blue to 3,000 N red, hose.ts's multipliers; drawn
     solid and lit, a little glow of its own to read at dusk, its colours dark enough that the dusk's light and the
     picture's exposure leave them apart: the glow pass adds onto what is behind, and over a bright sky that burnt every
     segment white) */
  if(F.showTension)for(let j=0;j<H.N;j++){const k=clamp(H.T[j]/3000,0,1);D.opaque.push({mesh:hoseWhite(),m:along(P(j),P(j+1)),spec:.1,emis:.15,tint:[.3+.25*k,.42-.34*k,.48-.43*k]});}
  else for(let j=0;j<H.N;j++)D.opaque.push({mesh:hoseMesh(),m:along(P(j),P(j+1)),spec:.25});
  const a=P(H.N-1),b=P(H.N);D.opaque.push({mesh:basketMesh(),m:frameAt(b,[b[0]-a[0],b[1]-a[1],b[2]-a[2]]),spec:.2});
 }
 const Mh=AV.aircraftMatrix(S.star),inside=F.rig.mode==='cine'&&F.rig.shot&&F.rig.shot.cockpitShot;
 if(inside)D.opaque.push({mesh:cockpitMesh(),m:Mh,spec:.15});
 D.opaque.push({mesh:probeMesh(root.CinderRotors.TYPES.hh60.probe),m:Mh,spec:.4});
}
/* ---- the cameras: held on the aircraft as they fly (a camera that follows at its own pace falls metres behind at 60 m/s)
   ---- */
const CAMS=['director','cockpit','ramp','beside','wide'];
const CAMNAME     ={director:'the director',cockpit:'the receiver\'s cockpit',ramp:'the tanker\'s ramp',beside:'beside the probe',wide:'the formation'};
function camOf(F     ,which     ){
 const hs=F.hoseS,R=hs.receiver,S=F.scene,A=FL.axes(R.F.yaw,R.F.th,R.F.ph),c=S.focus(F);
 const heli=(l     )=>{const q=FL.toWorld({x:R.F.x,y:R.F.y,z:R.F.z},A,l);return toV(hs,q[0],q[1],q[2]);};
 if(which==='cockpit'){
  /* the pilot's eye, the right seat (EST from the drawn H-60), looking ahead along the airframe */
  const e=heli([4.05,.45,2.12]),f=heli([104.05,.45,2.12-100*.035]),u=heli([4.05,.45,3.12]);
  return{pos:e,at:f,up:[u[0]-e[0],u[1]-e[1],u[2]-e[2]],fov:72*DEG,near:.05,lock:true,auto:false,hidePilot:true,inside:true};}
 if(which==='ramp'){const M=AV.aircraftMatrix(hs.tview);return{pos:m4.point(M,[-11.4,-.95,-.6]),at:c,fov:44*DEG,lock:true,auto:false,near:.3};}
 if(which==='beside')return{pos:heli([9.6,5.5,2.6]),at:c,fov:38*DEG,lock:true,auto:false,near:.2};
 const M=AV.aircraftMatrix(hs.tview);return{pos:m4.point(M,[-62,14,-38]),at:v3.lerp(F.star.p,hs.tview.p,.45),fov:50*DEG,lock:true,auto:false};
}
SC.acts.hose={state:'hose',label:'ON THE HOSE',sub:'',dur:1e9,hold:true,interruptible:false,enter(F     ,S     ){begin(F,S);},run,until(){return false;},
 shots(F     ){const hs=F.hoseS;if(!hs)return null;const w=F.hoseCam||'director';
  if(w!=='director')return[{dur:1e9,cam:(f     )=>camOf(f,w),cockpitShot:w==='cockpit'}];
  return[{dur:10,cam:(f     )=>camOf(f,'ramp')},{dur:9,cam:(f     )=>camOf(f,'beside')},{dur:8,cam:(f     )=>camOf(f,'cockpit'),cockpitShot:true},{dur:9,cam:(f     )=>camOf(f,'wide')}];}};
const plan0=SC.plan;
SC.plan=function(F     ,state     ,first     ){if(F.src&&F.src.demo&&F.src.demo.hose)return['hose'];return plan0.apply(this,arguments);};
const desc0=SC.describe;
SC.describe=function(F     ){
 if(F.src&&F.src.demo&&F.src.demo.hose&&F.hoseS){const hs=F.hoseS,R=hs.receiver,m=Math.floor(F.sky0+hs.H.t/60)%1440;
  return{title:'ON THE HOSE',sub:'Stork K.2 tanker · '+R.h.callsign+', HH-60 · '+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+' · 2,100 m',act:R.hands?'IN YOUR HANDS':(PH[R.pil.phase]||'').toUpperCase(),actSub:F.warp>1?'TIME ×'+F.warp:''};}
 return desc0?desc0.apply(this,arguments):{title:'',sub:'',act:''};
};
/* (the key line, the panel and the words only while the scene fills the screen: in the mini window they would cover the
   game and the picture both) */
setInterval(()=>{const live     =!!(on&&AV.isOpen()&&AV.film()&&AV.film().hoseS),full=live&&(!AV.full||AV.full());
 keyLine.style.display=full?'block':'none';panel.style.display=full?'block':'none';if(!full)sayBox.style.display='none';
 if(on&&!AV.isOpen())on=null;
 if(sayBox.style.display==='block'&&performance.now()>sayUntil)sayBox.style.display='none';},250);

/* ---- the public face ---------------------------------------------------------------------------------------------- */
function open(){
 const film=AV.demo({hose:1,model:'hawk',type:'helo',team:0,name:'On the hose',base:'airfield',baseName:'the Grey Sea',minutes:18.5*60,weather:'CLEAR'},{mode:'full',camera:'cine',sound:true});
 if(film)on={film,restart:false};
 return film;
}
root.CinderHoseScene={open,PLACE,models:{tankerExtra,hoseMesh,basketMesh,probeMesh}};
})(typeof globalThis!=='undefined'?globalThis:this);
