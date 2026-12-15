/* GENERATED from src/jet-pit.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* jet-pit.ts (In his hands 7.370): a jet's cockpit as her pilot has it in front of him and under his hands.

     THE ROOM       built about his neck in the airframe's axes (face-cam.ts seatOf: x forward, y to starboard, z up), each
                    type's from what already bounds it: her canopy's sill and windscreen (air-models.ts canopy, measured
                    about his neck: the A-10's sill 0.18 m under it, the F-16's 0.30, the F/A-18's 0.27, the Su-27's 0.21,
                    the Su-25's 0.07) and his seat (where his knees, feet and hands are: face-cam.ts manPose). The panel
                    stands in front of his knees with a well for each knee under its top band (the panel's foot clears
                    each knee by two to three centimetres, measured on the seated man), a column between them and one
                    outboard of each; the glareshield over its top; the lining up to the sills; the consoles either side
                    with their switch panels; the floor and the rudder pedals under his boots. It replaces the tub of
                    boxes face-cam.ts drew.
     ITS FACE       each type's (EST from the makers' cockpit drawings and photographs, to a centimetre or two): the A-10C's
                    two colour displays either side of its attitude indicator, the HSI below between his knees, its
                    engine gauges outboard on the right, the gear handle outboard on the left; the F-16C's two displays
                    under its integrated control panel; the F/A-18C's two displays at the top corners and its map display
                    between his knees; the Su-27's and Su-25's turquoise panels of round dials, the Su-27's radar screen
                    on the right, the Su-25's gunsight where the others have a HUD. The up-front keypad on the HUD's body.
     WHAT MOVES     each control as the flight model has it (flight.ts): the stick fore and aft by the load being pulled
                    over the one the trim holds (n: its pilot's command, its onset limited as the aircraft's is), to the
                    side by the rate she is rolling at over her best (the F-16's side stick a few millimetres, as a stick
                    that senses force does); the throttle by her throttle (thr); the gear handle and the flap lever by
                    where her wheels and flaps are; every needle and the attitude indicator's card by what she is doing.
     WHAT SHINES    the displays' pages and the HUD's symbols, as light drawn into the world's own picture (gl-world.ts
                    glowing segments: added, as a display's and a HUD's light is). The HUD's are collimated: each symbol
                    is where the ray from his eye along the direction it marks crosses the combiner, so through the glass
                    it lies on the world it marks, as a real HUD's does.

   Presentation only: it reads the battle and writes nothing. CinderJetPit = {room, mesh, pose, draw, glow, grips}. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderAirModels)return;
const AM=window.CinderAirModels,hex=AM.hex,DEG=Math.PI/180;
const add=(a     ,b     )=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a     ,b     )=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],sc=(a     ,k        )=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a     ,b     )=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=(a     )=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];};
const clamp=(v        ,a        ,b        )=>v<a?a:v>b?b:v;
const FCk=()=>(window       ).CinderFaceCam,FLk=()=>(window       ).CinderFlight,TWk=()=>(window       ).CinderTween;
const tNow=()=>{const T=TWk();return T&&T.valid?T.time:(window       ).sim.time;};

/* ---- each type's room (m about his neck; EST) ----------------------------------------------------------------------------
   sill: her canopy's foot; wide: the lining's half-width; panel: its top edge's x and z, its lean back from upright (deg),
   the foot of its top band and of its columns; shield: how far forward the glareshield runs; hud: its combiner's foot (x, z),
   width, height and lean toward him (deg), or the Su-25's sight (x, z); thr: the throttle's levers; gear: its handle on the
   panel, on the F-16's auxiliary console, or on the Soviet types' left wall; east: their turquoise. */
const PIT     ={
 hog:{sill:-.18,wide:.43,panel:[.70,-.21,12,-.42,-.64],shield:1.0,hud:[.66,-.07,.17,.21,24],thr:2,gear:'panel',flap:true},
 viper:{sill:-.30,wide:.44,panel:[.82,-.31,6,-.50,-.66],shield:1.1,hud:[.72,-.12,.19,.22,26],thr:1,gear:'panel',side:true},
 hornet:{sill:-.27,wide:.44,panel:[.75,-.30,10,-.47,-.70],shield:1.05,hud:[.69,-.13,.16,.2,22],thr:2,gear:'panel',flap:true},
 flanker:{sill:-.21,wide:.44,panel:[.73,-.24,10,-.44,-.68],shield:1.05,hud:[.68,-.09,.16,.19,22],thr:2,gear:'wall',east:true},
 rook:{sill:-.07,wide:.37,panel:[.70,-.10,10,-.40,-.64],shield:.8,sight:[.6,-.06],thr:2,gear:'wall',east:true}};
/* the instruments on each panel, in its own plane: u across (to starboard), v down from its top edge (negative); a
   display's bezel half-size s; a dial's radius r and bezel s; what each shows */
const FACE     ={
 hog:[{k:'mfd',u:-.215,v:-.105,s:.088,page:'tad'},{k:'mfd',u:.215,v:-.105,s:.088,page:'dsms'},{k:'adi',u:0,v:-.1,r:.044,s:.055},
  {k:'hsi',u:0,v:-.3,r:.05,s:.06},{k:'dial',u:.33,v:-.25,r:.021,s:.026,n:'rpm'},{k:'dial',u:.39,v:-.25,r:.021,s:.026,n:'rpm'},
  {k:'dial',u:.33,v:-.31,r:.021,s:.026,n:'egt'},{k:'dial',u:.39,v:-.31,r:.021,s:.026,n:'egt'},{k:'dial',u:.33,v:-.37,r:.021,s:.026,n:'ff'},
  {k:'dial',u:.39,v:-.37,r:.021,s:.026,n:'ff'},{k:'dial',u:-.39,v:-.36,r:.022,s:.027,n:'g'},{k:'lamps',u:-.33,v:-.235}],
 viper:[{k:'mfd',u:-.17,v:-.115,s:.078,page:'fcr'},{k:'mfd',u:.17,v:-.115,s:.078,page:'hsd'},{k:'adi',u:0,v:-.085,r:.04,s:.05},
  {k:'hsi',u:0,v:-.22,r:.042,s:.052},{k:'dial',u:.33,v:-.06,r:.022,s:.027,n:'ff'},{k:'dial',u:.39,v:-.06,r:.022,s:.027,n:'noz'},
  {k:'dial',u:.33,v:-.12,r:.022,s:.027,n:'rpm'},{k:'dial',u:.39,v:-.12,r:.022,s:.027,n:'egt'},{k:'dial',u:-.37,v:-.08,r:.024,s:.029,n:'g'},
  {k:'lamps',u:-.33,v:-.215}],
 hornet:[{k:'mfd',u:-.21,v:-.105,s:.095,page:'stores'},{k:'mfd',u:.21,v:-.105,s:.095,page:'radar'},{k:'mfd',u:0,v:-.29,s:.088,page:'map'},
  {k:'adi',u:0,v:-.085,r:.032,s:.04},{k:'dial',u:.36,v:-.24,r:.022,s:.027,n:'rpm'},{k:'dial',u:.36,v:-.3,r:.022,s:.027,n:'egt'},
  {k:'dial',u:-.37,v:-.33,r:.022,s:.027,n:'g'},{k:'lamps',u:-.33,v:-.23}],
 flanker:[{k:'adi',u:0,v:-.1,r:.058,s:.068},{k:'hsi',u:0,v:-.27,r:.052,s:.062},{k:'dial',u:-.135,v:-.07,r:.036,s:.043,n:'ias'},
  {k:'dial',u:-.135,v:-.16,r:.036,s:.043,n:'alt'},{k:'dial',u:.135,v:-.07,r:.033,s:.04,n:'vsi'},{k:'dial',u:.135,v:-.155,r:.033,s:.04,n:'g'},
  {k:'scope',u:.275,v:-.1,s:.072},{k:'dial',u:-.25,v:-.07,r:.026,s:.031,n:'rpm'},{k:'dial',u:-.31,v:-.07,r:.026,s:.031,n:'rpm'},
  {k:'dial',u:-.25,v:-.15,r:.026,s:.031,n:'egt'},{k:'dial',u:-.31,v:-.15,r:.026,s:.031,n:'egt'},{k:'lamps',u:.34,v:-.26}],
 rook:[{k:'adi',u:0,v:-.11,r:.055,s:.065},{k:'hsi',u:0,v:-.27,r:.05,s:.06},{k:'dial',u:-.13,v:-.08,r:.034,s:.041,n:'ias'},
  {k:'dial',u:-.13,v:-.17,r:.034,s:.041,n:'alt'},{k:'dial',u:.13,v:-.08,r:.032,s:.039,n:'vsi'},{k:'dial',u:.13,v:-.165,r:.03,s:.037,n:'g'},
  {k:'dial',u:.24,v:-.08,r:.024,s:.029,n:'rpm'},{k:'dial',u:.29,v:-.08,r:.024,s:.029,n:'rpm'},{k:'dial',u:.24,v:-.15,r:.024,s:.029,n:'egt'},
  {k:'dial',u:.29,v:-.15,r:.024,s:.029,n:'egt'},{k:'switches',u:-.25,v:-.03,w:.17,n:7},{k:'lamps',u:.3,v:-.23}]};

/* ---- the room, laid out once for each type and seat ------------------------------------------------------------------------- */
const ROOMS     ={};
function room(model        ,S     ){
 const key=model+':'+Math.round(S.back/DEG);
 if(ROOMS[key])return ROOMS[key];
 const T=PIT[model]||PIT.hog,FC=FCk(),H=FC.hipOf(S),Hn=FC.handsOf(S),th=T.panel[2]*DEG,ct=Math.cos(th);
 const O=[T.panel[0],0,T.panel[1]],V=[Math.sin(th),0,ct],N=[-ct,0,Math.sin(th)];
 const at=(u        ,v        ,w         )=>[O[0]+V[0]*v+N[0]*(w||0),u,O[2]+V[2]*v+N[2]*(w||0)];
 const R     ={T,model,S,H,O,V,N,U:[0,1,0],at,vb:-(T.panel[1]-T.panel[3])/ct,vc:-(T.panel[1]-T.panel[4])/ct,uw:T.wide-.03,
  floor:H[2]-.43,con:H[2]+.02,eye:[.104,0,.1],face:FACE[model]||FACE.hog};
 /* the stick: its grip where his hand is (face-cam.ts handsOf), its pivot on the floor under it (the F-16's in the console) */
 if(T.side){R.stick={kind:'side',grip:Hn.rh,piv:add(Hn.rh,[0,0,-.1]),axis:norm([.12,-.06,1])};}
 else{const piv=[Hn.rh[0]+.02,Hn.rh[1],R.floor+.12];R.stick={kind:'centre',grip:Hn.rh,piv,axis:norm(sub(Hn.rh,piv))};}
 /* the throttle: its grip where his left hand is at three quarters of its travel, its levers' pivot under the console */
 const tp=[Hn.lh[0]-.04,Hn.lh[1],R.con-.13];
 R.thr={grip:Hn.lh,piv:tp,n:T.thr,idle:-22*DEG,span:34*DEG,ref:.75};
 /* the gear handle and the flap lever (the A-10's behind the throttle, the F/A-18's a switch by the gear handle) */
 R.gear=T.gear==='wall'?{at:[Hn.lh[0]+.12,-(T.wide-.035),R.con+.16],wall:true}:{at:at(-(R.uw-.055),R.vb-.07,.01),wall:false};
 if(T.flap)R.flap=model==='hog'?{at:[Hn.lh[0]-.17,Hn.lh[1]-.05,R.con],lever:true}:{at:at(-(R.uw-.055),R.vb-.15,.01),lever:false};
 return ROOMS[key]=R;
}

/* ---- colours -------------------------------------------------------------------------------------------------------------- */
const COL=(east         )=>east?{panel:hex('#4d9a97'),bezel:hex('#1d2121'),face:hex('#0d0f0f'),con:hex('#478f8c'),line:hex('#3d4446'),floor:hex('#252a2b'),
 shield:hex('#141616'),key:hex('#6d7472'),mark:hex('#e8ece6'),plate:hex('#202524')}:
 {panel:hex('#3a3f43'),bezel:hex('#26292c'),face:hex('#0b0c0d'),con:hex('#34393d'),line:hex('#2b3034'),floor:hex('#23272a'),shield:hex('#131415'),
 key:hex('#60666b'),mark:hex('#e4e6e0'),plate:hex('#1c1f21')};
const BLACK=hex('#0a0b0c'),METAL=hex('#7d8286'),GRIP=hex('#1a1c1d'),RED=hex('#b8312a'),YEL=hex('#d4b23c'),WHITE=hex('#e8e8e2');

/* ---- shapes on the panel's plane ------------------------------------------------------------------------------------------- */
const TAU=Math.PI*2;
/* the board less a square for each instrument: strips between the holes' edges, as the 172's panel is cut (c172-cockpit.ts) */
function board(m     ,R     ,r          ,holes            ,col     ){
 const [u0,u1,v0,v1]=r,vs=[v0,v1];
 for(const h of holes)for(const v of [h[2],h[3]])if(v>v0&&v<v1)vs.push(v);
 vs.sort((a,b)=>a-b);
 for(let i=0;i+1<vs.length;i++){
  const a=vs[i],b=vs[i+1];if(b-a<1e-6)continue;
  const vm=(a+b)/2,cut=holes.filter(h=>vm>h[2]&&vm<h[3]&&h[1]>u0&&h[0]<u1).sort((p,q)=>p[0]-q[0]);
  let u=u0;
  for(const h of cut){if(h[0]>u)m.quad(R.at(u,a),R.at(h[0],a),R.at(h[0],b),R.at(u,b),col);u=Math.max(u,h[1]);}
  if(u<u1)m.quad(R.at(u,a),R.at(u1,a),R.at(u1,b),R.at(u,b),col);
 }
}
const box=(m     ,R     ,u        ,v        ,w        ,h          ,col     )=>m.box(R.at(u,v,w),[h[2],h[0],h[1]],col,R.N,R.U,R.V);
/* a disc in the panel's plane at depth w, and a ring between two radii */
function disc(m     ,R     ,u        ,v        ,w        ,r        ,col     ,n         ){
 const N=n||28,c=R.at(u,v,w);
 for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU;m.tri(c,R.at(u+r*Math.sin(a),v+r*Math.cos(a),w),R.at(u+r*Math.sin(b),v+r*Math.cos(b),w),col);}
}
/* a square plate (half-size s) with a round hole (r), standing d proud of the board; its case's wall back to the dial */
function bezel(m     ,R     ,u        ,v        ,s        ,r        ,d        ,back        ,col     ){
 const N=40,sq=(t        )=>{const c=Math.cos(t),si=Math.sin(t),k=s/Math.max(Math.abs(c),Math.abs(si));return R.at(u+si*k,v+c*k,d);};
 for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU;
  m.quad(R.at(u+r*Math.sin(a),v+r*Math.cos(a),d),sq(a),sq(b),R.at(u+r*Math.sin(b),v+r*Math.cos(b),d),col);
  m.quad(R.at(u+r*Math.sin(a),v+r*Math.cos(a),d),R.at(u+r*Math.sin(b),v+r*Math.cos(b),d),R.at(u+r*Math.sin(b),v+r*Math.cos(b),back),R.at(u+r*Math.sin(a),v+r*Math.cos(a),back),BLACK);}
 for(const [a0,b0,a1,b1] of [[-s,-s,-s,s],[-s,s,s,s],[s,s,s,-s],[s,-s,-s,-s]])m.quad(R.at(u+a0,v+b0,d),R.at(u+a1,v+b1,d),R.at(u+a1,v+b1,0),R.at(u+a0,v+b0,0),col);
}
/* a dial's face: black, its marks white (major every 30 degrees of its sweep), on the case's floor */
function dialFace(m     ,R     ,I     ,C     ){
 const w=-.012;disc(m,R,I.u,I.v,w,I.r,C.face);
 for(let i=0;i<=27;i++){const a=(-135+i*10)*DEG,big=i%3===0,r0=I.r*(big?.78:.86),r1=I.r*.95,s=Math.sin(a),c=Math.cos(a),q=(big?.0032:.0018)*I.r/.03;
  const n=[c,-s];
  m.quad(R.at(I.u+s*r0-n[0]*q,I.v+c*r0-n[1]*q,w+.0005),R.at(I.u+s*r1-n[0]*q,I.v+c*r1-n[1]*q,w+.0005),R.at(I.u+s*r1+n[0]*q,I.v+c*r1+n[1]*q,w+.0005),R.at(I.u+s*r0+n[0]*q,I.v+c*r0+n[1]*q,w+.0005),C.mark);}
}
/* a display: its bezel, its twenty buttons, its glass sunk behind them */
function display(m     ,R     ,I     ,C     ){
 const s=I.s,g=s*.79,d=.007;
 for(const [a0,a1,b0,b1] of [[-s,s,g,s],[-s,s,-s,-g],[-s,-g,-g,g],[g,s,-g,g]])box(m,R,I.u+(a0+a1)/2,I.v+(b0+b1)/2,d/2,[(a1-a0)/2,(b1-b0)/2,d/2],C.bezel);
 box(m,R,I.u,I.v,-.002,[g,g,.002],BLACK);
 for(let k=0;k<5;k++){const t=(k-2)*g*.38;
  for(const [du,dv] of [[t,g+(s-g)*.5],[t,-g-(s-g)*.5],[-g-(s-g)*.5,t],[g+(s-g)*.5,t]])box(m,R,I.u+du,I.v+dv,d+.002,[.0065,.0045,.002],C.key);}
}
/* the up-front keypad on the HUD's body: its plate, its window, its keys in rows */
function keypad(m     ,o          ,ax          ,ay          ,az          ,C     ){
 m.box(o,[.004,.075,.05],C.bezel,ax,ay,az);
 m.box(add(o,add(sc(ax,.002),sc(az,.032))),[.003,.06,.011],BLACK,ax,ay,az);
 for(let i=0;i<4;i++)for(let j=0;j<6;j++)m.box(add(o,add(add(sc(ax,.006),sc(ay,(j-2.5)*.021)),sc(az,.012-i*.017))),[.003,.0085,.0065],C.key,ax,ay,az);
}

/* ---- the static room ------------------------------------------------------------------------------------------------------- */
const MESH     ={};
function mesh(model        ,S     ){
 const R=room(model,S),key='pit:'+model+':'+Math.round(S.back/DEG);
 if(MESH[key])return MESH[key];
 const m=new AM.Mesh(),T=R.T,C=COL(!!T.east),uw=R.uw,P=(v        )=>R.at(0,v);
 /* THE PANEL: its top band, the column between his knees, one outboard of each, each less its instruments' squares */
 const holes=R.face.filter((I     )=>I.k!=='lamps'&&I.k!=='switches').map((I     )=>[I.u-I.s,I.u+I.s,I.v-I.s,I.v+I.s]);
 board(m,R,[-uw,uw,R.vb,0],holes,C.panel);
 board(m,R,[-.115,.115,R.vc,R.vb],holes,C.panel);
 for(const s of [1,-1])board(m,R,s>0?[.285,uw,R.vc+.02,R.vb]:[-uw,-.285,R.vc+.02,R.vb],holes,C.panel);
 /* behind it, black, so nothing shows through a gap; its foot's lip */
 m.quad(R.at(-uw,R.vc-.02,-.05),R.at(uw,R.vc-.02,-.05),R.at(uw,.02,-.05),R.at(-uw,.02,-.05),BLACK);
 for(const [u0,u1,v] of [[-uw,-.285,R.vc+.02],[-.285,-.115,R.vb],[-.115,.115,R.vc],[.115,.285,R.vb],[.285,uw,R.vc+.02]])
  m.quad(R.at(u0,v,0),R.at(u1,v,0),R.at(u1,v,-.05),R.at(u0,v,-.05),C.panel);
 for(const u of [-.285,-.115,.115,.285])m.quad(R.at(u,R.vb,0),R.at(u,Math.min(R.vc+.02,R.vc),0),R.at(u,Math.min(R.vc+.02,R.vc),-.05),R.at(u,R.vb,-.05),C.panel);
 /* each instrument */
 for(const I of R.face){
  if(I.k==='mfd')display(m,R,I,C);
  else if(I.k==='scope'){display(m,R,Object.assign({},I),C);}
  else if(I.k==='dial'||I.k==='adi'||I.k==='hsi'){bezel(m,R,I.u,I.v,I.s,I.r,.006,-.012,C.bezel);if(I.k==='dial')dialFace(m,R,I,C);
   else{disc(m,R,I.u,I.v,-.013,I.r,C.face);
    /* (the HSI's lubber line at its top: the heading is read under it) */
    if(I.k==='hsi')box(m,R,I.u,I.v+I.r*.97,-.004,[.0018,I.r*.12,.0012],WHITE);}
   /* (the attitude indicator's little aeroplane, fixed on its glass: orange, as the West's and the East's are) */
   if(I.k==='adi'){const o=hex('#e07a1c'),k=I.r;for(const s of [1,-1])box(m,R,I.u+s*k*.42,I.v,-.004,[k*.3,k*.035,.0015],o);box(m,R,I.u,I.v,-.004,[k*.06,k*.06,.0015],o);}}
  else if(I.k==='lamps'){
   /* the gear's three lamps over its handle (lit green when it is down: glow below), and a strip of warning lamps */
   box(m,R,I.u,I.v,.004,[.045,.02,.004],C.bezel);
   for(let k=0;k<3;k++)box(m,R,I.u+(k-1)*.026,I.v,.009,[.009,.009,.001],hex('#1a2a1c'));
  }else if(I.k==='switches'){
   box(m,R,I.u,I.v,.003,[I.w/2,.022,.003],C.plate);
   for(let k=0;k<I.n;k++){const u=I.u+(k-(I.n-1)/2)*I.w/I.n;m.cyl(R.at(u,I.v,.006),R.at(u,I.v+.008,.022),.0025,.002,METAL,6,true);box(m,R,u,I.v+.012,.006,[.004,.004,.003],RED);}
  }
 }
 /* THE GLARESHIELD: a hood from the windscreen's foot back over the panel's top, its lip standing 4 cm aft of it */
 const lip=[P(0)[0]-.045,P(0)[2]+.022],sh=T.sill-.012,xf=T.shield,hw=T.wide-.02,K=8;
 for(let i=0;i<K;i++){
  const a=(i/K-.5)*Math.PI,b=((i+1)/K-.5)*Math.PI,ya=Math.sin(a)*hw,yb=Math.sin(b)*hw,za=Math.cos(a),zb=Math.cos(b);
  const top=(x        ,y        ,zk        )=>{const z0=x<=lip[0]+.08?lip[1]+(sh-lip[1])*clamp((x-lip[0])/.08,0,1):sh;return[x,y,z0-.06*(1-zk)];};
  m.quad(top(lip[0],ya,za),top(lip[0],yb,zb),top(xf,yb,zb),top(xf,ya,za),C.shield);
  m.quad(top(lip[0],ya,za),top(lip[0],yb,zb),[lip[0]+.01,yb,P(0)[2]-.004],[lip[0]+.01,ya,P(0)[2]-.004],C.shield);
 }
 /* THE LINING: either side from the floor to the sill, the floor, the bulkhead behind the seat, the consoles */
 const x0=-.66,x1=R.at(0,R.vc)[0];
 for(const s of [1,-1]){
  m.quad([x0,s*T.wide,R.floor],[x1+.1,s*T.wide,R.floor],[x1+.1,s*T.wide,T.sill-.01],[x0,s*T.wide,T.sill-.01],C.line);
  /* the console: its box, its top in switch panels (a plate each, with its toggles and knobs), its face toward him */
  const ci=.27,cx0=-.42,cx1=R.at(0,R.vb)[0]-.03,top=R.con;
  m.quad([cx0,s*ci,top],[cx1,s*ci,top],[cx1,s*T.wide,top],[cx0,s*T.wide,top],C.con);
  m.quad([cx0,s*ci,top],[cx1,s*ci,top],[cx1,s*ci,R.floor],[cx0,s*ci,R.floor],C.con);
  m.quad([cx1,s*ci,top],[cx1,s*T.wide,top],[cx1,s*T.wide,R.floor],[cx1,s*ci,R.floor],C.con);
  let x=cx0+.02;
  for(const len of [.13,.1,.12,.11,.09]){
   if(x+len>cx1-.01)break;
   const busy=s<0&&Math.abs(x+len/2-R.thr.grip[0])<.16||s>0&&!!T.side&&Math.abs(x+len/2-R.stick.grip[0])<.13;
   if(!busy){m.box([x+len/2,s*(ci+T.wide)/2,top+.003],[len/2-.004,(T.wide-ci)/2-.008,.003],C.plate);
    for(let k=0;k<3;k++){const px=x+len*(k+.5)/3,py=s*((ci+T.wide)/2+(k%2?.03:-.03));
     if((k+Math.round(x*50))%2)m.cyl([px,py,top+.006],[px,py,top+.022],.0025,.002,METAL,6,true);else m.cyl([px,py,top+.006],[px,py,top+.016],.008,.007,BLACK,10,true);}}
   x+=len+.01;
  }
 }
 m.quad([x0,-T.wide,R.floor],[x1+.1,-T.wide,R.floor],[x1+.1,T.wide,R.floor],[x0,T.wide,R.floor],C.floor);
 m.quad([x0,-T.wide,R.floor],[x0,T.wide,R.floor],[x0,T.wide,T.sill-.01],[x0,-T.wide,T.sill-.01],C.line);
 /* THE PEDALS under his boots (face-cam.ts manPose's feet): each a plate leaning back, its arm up under the panel */
 const H=R.H;
 for(const s of [1,-1]){const ft=add(H,[.62,s*.14,-.34]),c=add(ft,[.12,0,-.02]),ax=norm([-Math.sin(25*DEG),0,Math.cos(25*DEG)]);
  m.box(c,[.008,.04,.085],METAL,norm([Math.cos(25*DEG),0,Math.sin(25*DEG)]),[0,1,0],ax);
  m.cyl(add(c,[.02,0,.06]),add(c,[.2,0,.24]),.011,.011,hex('#3a3e41'),8,true);}
 /* THE HUD's body on the glareshield, its combiner's frame and the keypad on its face; or the Su-25's sight */
 if(T.hud){
  const [hx,hz,hw2,hh,lean]=T.hud,l=lean*DEG,up=[-Math.sin(l),0,Math.cos(l)],acr=[0,1,0],fw=[Math.cos(l),0,Math.sin(l)];
  const bz0=T.sill-.03,bx0=hx-.03;
  m.box([(bx0+xf)/2,0,(bz0+hz)/2],[(xf-bx0)/2,.085,(hz-bz0)/2],hex('#1b1d1f'));
  keypad(m,[bx0-.004,0,(bz0+hz)/2-.005],[-1,0,0],[0,1,0],[0,0,1],C);
  for(const s of [1,-1])m.box(add([hx,s*(hw2/2+.008),hz],sc(up,hh/2)),[.007,.006,hh/2],hex('#2a2d30'),fw,acr,up);
  m.box(add([hx,0,hz],sc(up,hh)),[.008,hw2/2+.014,.006],hex('#2a2d30'),fw,acr,up);
  m.box([hx,0,hz+.004],[.012,hw2/2+.014,.006],hex('#2a2d30'));
 }else if(T.sight){
  const [sx,sz]=T.sight;
  m.box([sx+.06,0,(T.sill+sz)/2],[.11,.06,(sz-T.sill)/2+.01],hex('#202322'));
  m.box([sx-.02,0,sz+.04],[.004,.05,.04],hex('#2a2d30'),norm([1,0,.8]),[0,1,0],norm([-.8,0,1]));
 }
 return MESH[key]=m;
}

/* ---- the controls, each a mesh about its own pivot, posed each picture -------------------------------------------------------- */
/* the stick's grip: a handle swelling to a head that leans forward, the trigger under the head's front, the weapon release
   (red) on the head's top left for the thumb, the trim hat on its top, two more hats to the right of it, the paddle low on
   the front; the Soviet grip with its guarded trigger and its own buttons. Its axis is +z, its front +x, his left -y. */
function stickGrip(east         ){
 const m=new AM.Mesh(),c=GRIP;
 const sec=[[-.06,.016,.016],[-.035,.019,.017],[-.005,.021,.018],[.025,.022,.018],[.05,.024,.02],[.07,.026,.022],[.085,.022,.02],[.095,.012,.014]];
 for(let i=0;i+1<sec.length;i++){const a=sec[i],b=sec[i+1],lean=(z        )=>Math.max(0,z-.04)*.35;
  for(let k=0;k<12;k++){const t0=k/12*TAU,t1=(k+1)/12*TAU,P=(s     ,t        )=>[Math.cos(t)*s[1]+lean(s[0]),Math.sin(t)*s[2],s[0]];
   m.quad(P(a,t0),P(a,t1),P(b,t1),P(b,t0),c);}}
 /* its finger ridges on the front, under the head */
 for(let k=0;k<3;k++)m.cyl([.018,-.012,-.03+k*.019],[.018,.012,-.03+k*.019],.004,.004,c,6,true);
 m.cyl([.03,0,.055],[.045,0,.035],.006,.005,METAL,6,true);m.box([.044,0,.043],[.008,.009,.011],METAL);   // the trigger
 /* (the head leans forward as the grip's sections do: each switch on it where the head is at its height) */
 const lz=(z        )=>Math.max(0,z-.04)*.35;
 m.cyl([-.004+lz(.096),-.014,.092],[-.004+lz(.1),-.014,.1],.0065,.0065,east?hex('#a8302a'):RED,10,true);  // the weapon release
 m.cyl([lz(.096),.006,.096],[lz(.104),.006,.104],.006,.005,BLACK,8,true);                             // the trim hat
 for(const [x,y] of [[.016,.015],[-.012,.017]])m.cyl([x+lz(.088),y,.088],[x+lz(.095),y,.095],.005,.004,BLACK,8,true);
 m.cyl([.004+lz(.07),-.017,.07],[.004+lz(.07),-.024,.07],.005,.004,BLACK,8,true);                     // the dispenser's switch
 m.box([.03,0,-.045],[.006,.01,.012],METAL);                                                          // the paddle
 if(east)m.cyl([.04,-.018,.02],[.04,.018,.02],.003,.003,METAL,6,true);                               // the trigger's guard
 return m;
}
/* the throttle's grip: a block with rounded corners on its lever, its switches where his thumb and fingers are: on its
   inboard face the microphone switch and the speed brake's, on its top the slew, on its front the boat switch */
function thrGrip(){
 const m=new AM.Mesh(),c=GRIP;
 const sec=[[-.03,.02,.017],[-.01,.023,.02],[.015,.026,.022],[.04,.025,.022],[.055,.018,.016]];
 for(let i=0;i+1<sec.length;i++){const a=sec[i],b=sec[i+1];
  for(let k=0;k<12;k++){const t0=k/12*TAU,t1=(k+1)/12*TAU,P=(s     ,t        )=>[Math.cos(t)*s[1],Math.sin(t)*s[2],s[0]];m.quad(P(a,t0),P(a,t1),P(b,t1),P(b,t0),c);}}
 m.cyl([-.004,.022,.035],[-.004,.03,.035],.006,.005,BLACK,8,true);     // the microphone switch, inboard
 m.box([-.012,.024,.012],[.007,.004,.01],METAL);                         // the speed brake's slider
 m.cyl([.0,0,.055],[.0,0,.062],.007,.006,BLACK,8,true);                  // the slew on its top
 m.box([.026,0,.03],[.004,.012,.006],METAL);                             // the boat switch
 m.cyl([.012,.022,.045],[.012,.029,.045],.005,.004,BLACK,8,true);        // the dispenser's switch
 return m;
}
const PARTS     ={};
function parts(model        ,S     ){
 const R=room(model,S),key='parts:'+model+':'+Math.round(S.back/DEG);
 if(PARTS[key])return PARTS[key];
 const T=R.T,east=!!T.east,out     ={};
 /* the stick: its boot on the floor, its column, its grip (the F-16's on a short base in the console) */
 const st=new AM.Mesh(),k=R.stick,gr=stickGrip(east),ax=k.axis,fw=norm(sub([1,0,0],sc(ax,ax[0]))),lf=[fw[1]*ax[2]-fw[2]*ax[1],fw[2]*ax[0]-fw[0]*ax[2],fw[0]*ax[1]-fw[1]*ax[0]];
 /* (the grip's own -y is his left: lf is the cross of its front and its axis, which in the airframe's left-handed axes is his left) */
 const Gm=(q          )=>add(k.grip,add(add(sc(fw,q[0]),sc(lf,-q[1])),sc(ax,q[2])));
 for(let i=0;i<gr.p.length;i+=3){const q=Gm([gr.p[i],gr.p[i+1],gr.p[i+2]]);gr.p[i]=q[0];gr.p[i+1]=q[1];gr.p[i+2]=q[2];
  const n=[gr.n[i],gr.n[i+1],gr.n[i+2]],w=add(add(sc(fw,n[0]),sc(lf,-n[1])),sc(ax,n[2]));gr.n[i]=w[0];gr.n[i+1]=w[1];gr.n[i+2]=w[2];}
 st.merge(gr);
 if(k.kind==='centre'){st.cyl(k.piv,add(k.grip,sc(ax,-.055)),.014,.012,hex('#2a2d2f'),8,true);
  st.cyl(add(k.piv,[0,0,-.06]),add(k.piv,[0,0,.08]),.07,.03,hex('#1d1f20'),12,true);}
 else st.cyl(add(k.grip,sc(ax,-.11)),add(k.grip,sc(ax,-.055)),.018,.016,hex('#2a2d2f'),8,true);
 out.stick=st;
 /* the throttle: its quadrant on the console with a slot for each lever, its levers, its grip */
 const th=new AM.Mesh(),tq=R.thr,tg=thrGrip();
 for(let i=0;i<tg.p.length;i+=3){const q=add(tq.grip,[tg.p[i],tg.p[i+1],tg.p[i+2]]);tg.p[i]=q[0];tg.p[i+1]=q[1];tg.p[i+2]=q[2];}
 th.merge(tg);
 for(let j=0;j<tq.n;j++){const dy=tq.n>1?(j-.5)*.024:0;th.cyl(add(tq.piv,[0,dy,0]),add(tq.grip,[0,dy,-.02]),.007,.007,hex('#3c4043'),6,true);}
 out.thr=th;
 const qd=new AM.Mesh(),C=COL(east);
 qd.box([tq.piv[0]+.02,tq.piv[1],R.con+.012],[.12,.045,.012],C.bezel);
 for(let j=0;j<tq.n;j++){const dy=tq.n>1?(j-.5)*.024:0;qd.box([tq.piv[0]+.02,tq.piv[1]+dy,R.con+.0245],[.1,.0035,.001],BLACK);}
 out.quad=qd;
 /* the gear handle: its lever out from the panel (or the wall) with its wheel, white with the red band of the West's, the
    East's a red knob */
 const gh=new AM.Mesh(),G=R.gear,out1=G.wall?[0,1,0]:R.N;
 gh.cyl(G.at,add(G.at,sc(out1,.07)),.005,.005,METAL,6,true);
 if(east)gh.sphere(add(G.at,sc(out1,.075)),.014,RED,8);
 else{gh.cyl(add(G.at,sc(out1,.064)),add(G.at,sc(out1,.08)),.021,.021,WHITE,14,true);gh.cyl(add(G.at,sc(out1,.069)),add(G.at,sc(out1,.075)),.0215,.0215,RED,14,false);}
 out.gear=gh;out.gearOut=out1;
 if(R.flap){const fl=new AM.Mesh(),F=R.flap;
  if(F.lever){fl.cyl(F.at,add(F.at,[0,0,.07]),.004,.004,METAL,6,true);fl.box(add(F.at,[0,0,.075]),[.012,.016,.006],hex('#d7d4c8'));}
  else{fl.cyl(F.at,add(F.at,sc(R.N,.025)),.003,.0025,METAL,6,true);fl.sphere(add(F.at,sc(R.N,.027)),.005,METAL,6);}
  out.flap=fl;}
 /* the needles (white, a black hub) and the attitude card (sky over earth, the horizon white), each about its own middle */
 out.needle={};
 for(const I of R.face)if(I.k==='dial'&&!out.needle[I.r]){const n=new AM.Mesh(),r=I.r;
  n.quad([0,-.0015,-r*.15],[0,.0015,-r*.15],[0,.0008,r*.88],[0,-.0008,r*.88],WHITE);n.sphere([0,0,0],r*.1,BLACK,6);out.needle[I.r]=n;}
 const adi=R.face.find((I     )=>I.k==='adi');
 if(adi){const cd=new AM.Mesh(),r=adi.r*1.9,sky=east?hex('#3d6fa8'):hex('#8a9095'),earth=east?hex('#6b4a2c'):hex('#2a2a2a'),N2=24;
  for(let i=0;i<N2;i++){const a=i/N2*Math.PI,b=(i+1)/N2*Math.PI;
   cd.tri([0,0,0],[0,Math.cos(a)*r,Math.sin(a)*r],[0,Math.cos(b)*r,Math.sin(b)*r],sky);cd.tri([0,0,0],[0,Math.cos(a)*r,-Math.sin(a)*r],[0,Math.cos(b)*r,-Math.sin(b)*r],earth);}
  cd.box([.0004,0,0],[.0004,r,.0012],WHITE);
  for(const p of [-20,-10,10,20]){const z=p/45*adi.r,w=(Math.abs(p)===10?.3:.45)*adi.r;cd.box([.0004,0,z],[.0004,w,.0007],WHITE);}
  out.card=cd;}
 const hsi=R.face.find((I     )=>I.k==='hsi');
 if(hsi){const cd=new AM.Mesh(),r=hsi.r*.93;
  for(let i=0;i<72;i++){const a=i*5*DEG,big=i%2===0,r0=r*(big?.8:.87);cd.quad([0,Math.sin(a)*r0-.0006*Math.cos(a),Math.cos(a)*r0+.0006*Math.sin(a)],[0,Math.sin(a)*r-.0006*Math.cos(a),Math.cos(a)*r+.0006*Math.sin(a)],[0,Math.sin(a)*r+.0006*Math.cos(a),Math.cos(a)*r-.0006*Math.sin(a)],[0,Math.sin(a)*r0+.0006*Math.cos(a),Math.cos(a)*r0-.0006*Math.sin(a)],WHITE);}
  out.rose=cd;}
 return PARTS[key]=out;
}

/* ---- where each control is now ----------------------------------------------------------------------------------------------
   THE STICK. Fore and aft by the load he is asking for over the one his trim holds (1 g: each type trims for level flight),
   as a share of what is left to its limit: d = (n - 1)/(nMax - 1) pulling, (n - 1)/(1 - nMin) pushing; over the lag the
   flight model gives the load (its onset), the stick leads it. To the side by her roll rate over her best roll rate (the
   type's own, flight.ts WING roll), the rate read from her bank between pictures. Full throw is 14 degrees aft, 10
   forward and 12 to each side for a centre stick (EST: some 15 cm at an A-10's grip); 2 degrees for the F-16's, which
   senses his force and barely moves (EST: a few millimetres at the grip).
   THE THROTTLE. Her throttle's share of its travel, 34 degrees of its levers' swing (EST: some 14 cm at the grip). */
const MEM=new WeakMap();
/* (the attitude card turns against her bank: a turn of +1 is clockwise as he sees the panel) */
const ADI=-1;
function ctlOf(c     ){
 const F=c.fm&&c.fm.owner===c?c.fm:null,FL=FLk(),Wg=FL&&FL.WING?FL.WING[c.model]||FL.WING.hog:null,t=tNow();
 let M=MEM.get(c);if(!M){M={t,ph:F?F.ph:0,rate:0,dp:0,dr:0};MEM.set(c,M);}
 const dt=t-M.t;
 if(dt>1e-3&&F){let d=F.ph-M.ph;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;const k=1-Math.exp(-dt/.12);M.rate+=(d/dt-M.rate)*k;M.ph=F.ph;M.t=t;}
 else if(dt<0||!F){M.t=t;M.ph=F?F.ph:0;}
 const n=F&&Number.isFinite(F.n)?F.n:1,nMax=Wg?Wg.nMax:7,nMin=Wg?Wg.nMin:-3;
 const dp=n>=1?clamp((n-1)/Math.max(1,nMax-1),0,1):-clamp((1-n)/Math.max(.5,1-nMin),0,1),dr=Wg?clamp(M.rate/Math.max(.5,Wg.roll),-1,1):0;
 return{pitch:dp,roll:dr,thr:F?clamp(F.thr,0,1):.75,brake:F?clamp(F.brake||0,0,1):0,gear:c.gear==null?1:c.gear,flap:F&&F.flap!=null?F.flap:0,F,Wg};
}
/* a turn about an axis through a pivot (Rodrigues), as 3x3 rows */
function turn(ax          ,a        ){
 const [x,y,z]=norm(ax),c=Math.cos(a),s=Math.sin(a),k=1-c;
 return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]];
}
const mul3=(A     ,B     )=>A.map((r     )=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
const app=(A     ,v          )=>[A[0][0]*v[0]+A[0][1]*v[1]+A[0][2]*v[2],A[1][0]*v[0]+A[1][1]*v[1]+A[1][2]*v[2],A[2][0]*v[0]+A[2][1]*v[1]+A[2][2]*v[2]];
const ID=[[1,0,0],[0,1,0],[0,0,1]];
/* every control's pose this picture, about his neck: a turn and the pivot it is about; and the two grips' frames after it */
function pose(c     ,model        ,S     ){
 const R=room(model,S),Q=ctlOf(c),k=R.stick,side=k.kind==='side';
 const aP=Q.pitch>=0?-Q.pitch*(side?2:14)*DEG:-Q.pitch*(side?2:10)*DEG,aR=-Q.roll*(side?2:12)*DEG;
 /* (a positive turn about the airframe's +y takes up toward forward, about its +x takes up toward port: so pulling is a
    negative turn about y, and rolling right a negative turn about x) */
 const Rs=mul3(turn([1,0,0],aR),turn([0,1,0],aP));
 const tq=R.thr,aT=tq.idle+tq.span*Q.thr,Rt=turn([0,1,0],aT-(tq.idle+tq.span*tq.ref));
 const down=Q.gear>.5,Rg=turn(R.gear.wall?[1,0,0]:[0,1,0],down?-.5:.5);
 const fl=clamp(Q.flap,0,1),Rf=R.flap?(R.flap.lever?turn([0,1,0],(fl-.5)*.9):turn([0,1,0],(fl-.5)*1.2)):ID;
 const frame=(Rm     ,piv          ,G          ,ax          )=>{const fw=norm(sub([1,0,0],sc(ax,ax[0])));
  return{c:add(piv,app(Rm,sub(G,piv))),g:app(Rm,ax),f:app(Rm,fw)};};
 return{Q,R,stick:{R:Rs,piv:k.piv},thr:{R:Rt,piv:tq.piv},gear:{R:Rg,piv:R.gear.at},flap:R.flap?{R:Rf,piv:R.flap.at}:null,
  grip:{r:frame(Rs,k.piv,k.grip,k.axis),l:frame(Rt,tq.piv,tq.grip,[0,0,1])}};
}
/* a mesh about the neck, turned by Rm about piv, into the world: its matrix */
function placed(Fr     ,n0          ,Rm     ,piv          ){
 const m=new Float32Array(16),W=(v          )=>[Fr.F[0]*v[0]+Fr.R[0]*v[1]+Fr.U[0]*v[2],Fr.F[1]*v[0]+Fr.R[1]*v[1]+Fr.U[1]*v[2],Fr.F[2]*v[0]+Fr.R[2]*v[1]+Fr.U[2]*v[2]];
 for(let j=0;j<3;j++){const col=W([Rm[0][j],Rm[1][j],Rm[2][j]]);m[j*4]=col[0];m[j*4+1]=col[1];m[j*4+2]=col[2];}
 const t=W(sub(piv,app(Rm,piv)));m[12]=n0[0]+t[0];m[13]=n0[1]+t[1];m[14]=n0[2]+t[2];m[15]=1;
 return m;
}
/* the moving parts, drawn after the room (face-cam.ts jetInside and jetOutside) */
function draw(K     ,c     ,model        ,S     ,Fr     ,n0          ){
 const p=pose(c,model,S),Pt=parts(model,S),R=p.R,M0=placed(Fr,n0,ID,[0,0,0]);
 K.draw(K.upload(mesh(model,S)),M0,1);
 K.draw(K.upload(Pt.quad),M0,1);
 K.draw(K.upload(Pt.stick),placed(Fr,n0,p.stick.R,p.stick.piv),1);
 K.draw(K.upload(Pt.thr),placed(Fr,n0,p.thr.R,p.thr.piv),1);
 K.draw(K.upload(Pt.gear),placed(Fr,n0,p.gear.R,p.gear.piv),1);
 if(Pt.flap&&p.flap)K.draw(K.upload(Pt.flap),placed(Fr,n0,p.flap.R,p.flap.piv),1);
 /* the needles and the cards: each turned in its instrument's plane (about the panel's normal, toward the pilot) */
 const Q=p.Q,c0=c,F=Q.F,FL=FLk(),N=R.N,TT=[N,[0,1,0],R.V];
 const inPanel=(I     ,a        ,w        ,dv         )=>{const ctr=R.at(I.u+(dv||0)*Math.sin(a),I.v+(dv||0)*Math.cos(a),w),Rm=turn(N,a);
  /* the mesh's own axes (x out of the panel, y across, z up the panel) into the panel's, then turned */
  const B=[[TT[0][0],TT[1][0],TT[2][0]],[TT[0][1],TT[1][1],TT[2][1]],[TT[0][2],TT[1][2],TT[2][2]]],Mx=mul3(Rm,B);
  const m=placed(Fr,n0,Mx,[0,0,0]),W=(v          )=>[Fr.F[0]*v[0]+Fr.R[0]*v[1]+Fr.U[0]*v[2],Fr.F[1]*v[0]+Fr.R[1]*v[1]+Fr.U[1]*v[2],Fr.F[2]*v[0]+Fr.R[2]*v[1]+Fr.U[2]*v[2]],o=W(ctr);
  m[12]=n0[0]+o[0];m[13]=n0[1]+o[1];m[14]=n0[2]+o[2];return m;};
 const v=Math.hypot(c0.vx||0,c0.vy||0,c0.vz||0)||c0.speed||0,alt=c0.z||0,eng=F&&F.eng===0?0:1,spool=eng*(.62+.38*Q.thr);
 for(const I of R.face){
  if(I.k==='dial'){
   const val=I.n==='rpm'?spool:I.n==='egt'?eng*(.45+.5*Q.thr):I.n==='ff'?eng*(.15+.8*Q.thr*Q.thr):I.n==='noz'?1-Q.thr*.7:I.n==='g'?((F?F.n:1)+3)/12:
    I.n==='ias'?v/350:I.n==='alt'?(alt%1000)/1000:I.n==='vsi'?.5+clamp((c0.vz||0)/60,-.5,.5):.5;
   K.draw(K.upload(Pt.needle[I.r]),inPanel(I,(-135+270*clamp(val,0,1.05))*DEG,-.006),1);
  }else if(I.k==='adi'&&Pt.card){
   const pitch=c0.pitch||0;
   K.draw(K.upload(Pt.card),inPanel(I,ADI*(c0.roll||0),-.011,-clamp(pitch/DEG,-40,40)/45*I.r),1);
  }else if(I.k==='hsi'&&Pt.rose){
   const hdg=Math.atan2(Math.cos(c0.angle||0),-Math.sin(c0.angle||0));
   K.draw(K.upload(Pt.rose),inPanel(I,-hdg,-.011),1);
  }
 }
 void FL;
 return p;
}

/* ---- light: the displays' pages, the HUD's symbols, the lamps --------------------------------------------------------------- */
const SK=()=>(window       ).CinderC172Cockpit&&(window       ).CinderC172Cockpit.strokes;
/* a surface to draw light on: its middle o, across ex, up ey (world, unit), its half-extents; lines clipped to it */
function surf(A     ,o          ,ex          ,ey          ,hw        ,hh        ,col     ,w        ){
 const P=(x        ,y        )=>[o[0]+ex[0]*x+ey[0]*y,o[1]+ex[1]*x+ey[1]*y,o[2]+ex[2]*x+ey[2]*y];
 const F=A.SEG_GLOW;
 const S     ={col,w,
  line(x0        ,y0        ,x1        ,y1        ){
   /* (Liang and Barsky: the part of the line inside the surface) */
   let t0=0,t1=1;const dx=x1-x0,dy=y1-y0;
   for(const [p,q] of [[-dx,x0+hw],[dx,hw-x0],[-dy,y0+hh],[dy,hh-y0]]){if(Math.abs(p)<1e-12){if(q<0)return;continue;}const r=q/p;if(p<0){if(r>t1)return;if(r>t0)t0=r;}else{if(r<t0)return;if(r<t1)t1=r;}}
   const a=P(x0+dx*t0,y0+dy*t0),b=P(x0+dx*t1,y0+dy*t1);A.seg(a[0],a[1],a[2],b[0],b[1],b[2],S.w,1,S.col,F);
  },
  ring(x        ,y        ,r        ,n         ){const N=n||12;for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU;S.line(x+r*Math.cos(a),y+r*Math.sin(a),x+r*Math.cos(b),y+r*Math.sin(b));}},
  rect(x        ,y        ,w2        ,h2        ){S.line(x-w2,y-h2,x+w2,y-h2);S.line(x+w2,y-h2,x+w2,y+h2);S.line(x+w2,y+h2,x-w2,y+h2);S.line(x-w2,y+h2,x-w2,y-h2);},
  text(s        ,x        ,y        ,h        ,al         ){const st=SK();if(!st)return;
   for(const [a,b] of st(s,[0,0,0],[1,0,0],[0,1,0],h,al==='l'?'l':al==='r'?'r':'c'))S.line(x+a[0],y+a[1],x+b[0],y+b[1]);}
 };
 return S;
}
const WV=(Fr     ,n0          )=>(l          )=>[n0[0]+Fr.F[0]*l[0]+Fr.R[0]*l[1]+Fr.U[0]*l[2],n0[1]+Fr.F[1]*l[0]+Fr.R[1]*l[1]+Fr.U[1]*l[2],n0[2]+Fr.F[2]*l[0]+Fr.R[2]*l[1]+Fr.U[2]*l[2]];
const WD=(Fr     )=>(v          )=>[Fr.F[0]*v[0]+Fr.R[0]*v[1]+Fr.U[0]*v[2],Fr.F[1]*v[0]+Fr.R[1]*v[1]+Fr.U[1]*v[2],Fr.F[2]*v[0]+Fr.R[2]*v[1]+Fr.U[2]*v[2]];
/* compass bearing (deg from north, clockwise) of the battle's heading angle (x east, y south) */
const bearing=(a        )=>{let b=Math.atan2(Math.cos(a),-Math.sin(a))/DEG;if(b<0)b+=360;return b;};
/* a display's page: what each type's shows on it, as its lines and figures (green on the West's, its words white) */
function page(S     ,I     ,c     ,east         ){
 const s=I.s*.79*.94,sim=(window       ).sim,G=S.col,hdg=c.angle||0;
 S.w=.0007;
 /* the buttons' words round the edge */
 const WORDS     ={tad:['TAD','TGP','DSMS','MSG','STAT'],dsms:['DSMS','TAD','INV','PROF','STAT'],fcr:['FCR','CRM','RWS','SMS','HSD'],hsd:['HSD','FCR','DEP','CNTL','SMS'],
  stores:['STRS','HUD','FUEL','ENG','FPAS'],radar:['RDR','RWS','AUTO','STT','HUD'],map:['MAP','HSI','SA','TAC','CHKL']},words=WORDS[I.page]||['','','','',''];
 for(let k=0;k<5;k++)S.text(words[k],(k-2)*s*.38,-s*.9,s*.07);
 if(I.page==='tad'||I.page==='hsd'||I.page==='map'||I.page==='sa'){
  /* a map of the air about her, north turned to her heading: herself low in the middle, rings, our others and where she is going */
  const cy=I.page==='map'?0:-s*.45,rng=I.page==='map'?8000:12000,k=s*1.3/rng;
  S.ring(0,cy,s*.65,24);S.ring(0,cy,s*.33,18);
  S.line(-s*.04,cy-s*.03,0,cy+s*.05);S.line(0,cy+s*.05,s*.04,cy-s*.03);S.line(-s*.03,cy,s*.03,cy);
  const ch=Math.cos(hdg),sh=Math.sin(hdg),to=(x        ,y        )=>{const dx=x-c.x,dy=y-c.y,a=dx*ch+dy*sh,r=-dx*sh+dy*ch;return[r*k,cy+a*k];};
  for(const o of sim.aircraft||[]){if(o===c||o.gone||o.empty||o.team!==c.team)continue;const q=to(o.x,o.y);if(Math.hypot(q[0],q[1]-cy)<s*.9)S.ring(q[0],q[1],s*.025,6);}
  if(c.aim){const q=to(c.aim.x,c.aim.y);S.rect(q[0],q[1],s*.03,s*.03);S.line(0,cy,q[0],q[1]);}
  S.text(String(Math.round(bearing(hdg))).padStart(3,'0'),0,s*.82,s*.08);
 }else if(I.page==='dsms'||I.page==='stores'){
  /* her stores, station by station: what is left on her (the battle's count) */
  const n=c.stores!=null?c.stores:0,st=I.page==='stores'?9:11,mid=(st-1)/2;
  S.line(-s*.8,s*.1,s*.8,s*.1);
  for(let i=0;i<st;i++){const x=(i-mid)*s*.15,full=Math.abs(i-mid)>=1&&Math.abs(i-mid)<=Math.ceil(n/2);S.rect(x,s*.1-s*.16,s*.035,s*.12);if(full)S.line(x,s*.1-s*.27,x,s*.1-s*.05);}
  S.text(String(n||0)+' LEFT',0,-s*.45,s*.08);S.text(c.run&&c.run.phase?String(c.run.phase):'NAV',0,s*.6,s*.08);
 }else{
  /* a radar's picture: its sweep from below, the range marks, and what it has */
  const sw=Math.sin(tNow()*1.4)*s*.7;
  S.line(-s*.8,-s*.75,-s*.8,s*.75);S.line(s*.8,-s*.75,s*.8,s*.75);
  for(const y of [-.35,0,.35])S.line(-s*.82,y*s,-s*.74,y*s);
  S.line(sw,-s*.75,sw,s*.75);
  const tg=c.aim;if(tg){const dx=tg.x-c.x,dy=tg.y-c.y,ch=Math.cos(hdg),sh=Math.sin(hdg),a=dx*ch+dy*sh,r=-dx*sh+dy*ch;
   if(a>0){const x=clamp(Math.atan2(r,a)/(60*DEG),-1,1)*s*.78,y=clamp(a/20000,0,1)*s*1.5-s*.75;S.rect(x,y,s*.03,s*.02);}}
  S.text(east?'':'20',-s*.88,s*.68,s*.07,'l');
 }
 void G;
}
/* THE HUD. From his eye along a direction to the combiner's glass: t = ((C - E) . n) / (d . n), the point E + t d; on the
   glass where its two coordinates lie within its half-width and half-height. Lines between two directions stay lines
   (a plane through the eye cuts the glass in a line), so each is clipped there. */
function hud(A     ,c     ,R     ,Fr     ,n0          ,east         ){
 const T=R.T;if(!T.hud)return;
 const [hx,hz,w2,hh,lean]=T.hud,l=lean*DEG,WVf=WV(Fr,n0),WDf=WD(Fr);
 const upL=[-Math.sin(l),0,Math.cos(l)],nL=[-Math.cos(l),0,-Math.sin(l)];
 const C0=WVf(add([hx,0,hz],sc(upL,hh*.5))),ex=WDf([0,1,0]),ey=WDf(upL),nn=WDf(nL),E=WVf(R.eye);
 /* its picture is seen only from its eye box: the light leaves the combiner toward his eyes, collimated, and a few
    centimetres either way of them it is gone. A camera on the panel looking back at him sees none of it; his visor,
    which is in the box, does (a cockpit's probe draws it, gl-world.ts probeDraw, for what the visor gives back) */
 const EY=A.eye;
 if(EY&&!(window       ).CinderGL.probing){const d=[EY.x-E[0],EY.y-E[1],EY.z-E[2]],fx=dot(d,Fr.F),fy=dot(d,Fr.R),fz=dot(d,Fr.U);
  if(fx>.1||fx<-.2||Math.abs(fy)>.08||Math.abs(fz)>.07)return;}
 const col=(A.col       )(east?'#7dff8a':'#5dff78'),S=surf(A,C0,ex,ey,w2/2-.004,hh/2-.004,col,.00055);
 const on=(d          )=>{const dn=dot(d,nn);if(dn>-1e-6)return null;const t=dot(sub(C0,E),nn)/dn;if(t<=0)return null;const q=sub(add(E,sc(d,t)),C0);return[dot(q,ex),dot(q,ey)];};
 const dir=(az        ,el        )=>[Math.cos(az)*Math.cos(el),Math.sin(az)*Math.cos(el),Math.sin(el)];
 const F=c.fm&&c.fm.owner===c?c.fm:null,hdg=c.angle||0,R0=c.run||{};
 /* the pitch ladder: a rung every 5 degrees, its two halves either side of a gap; the horizon whole */
 for(let el=-30;el<=30;el+=5){
  const a=el*DEG,span=el===0?14*DEG:4*DEG,gap=el===0?0:1.4*DEG;
  const L0=on(dir(hdg-span,a)),L1=on(dir(hdg-gap,a)),R1=on(dir(hdg+gap,a)),R2=on(dir(hdg+span,a));
  if(!L0||!R2||!L1||!R1)continue;
  if(el===0)S.line(L0[0],L0[1],R2[0],R2[1]);else{S.line(L0[0],L0[1],L1[0],L1[1]);S.line(R1[0],R1[1],R2[0],R2[1]);if(el%10===0){S.text(String(Math.abs(el)),L0[0]-.004,L0[1],.0045,'r');}}
 }
 /* where she is going (the flight path marker) and where her nose is (the gun cross) */
 const V=F?Math.hypot(F.vx,F.vy,F.vz):0;
 if(V>1){const q=on([F.vx/V,F.vy/V,F.vz/V]);if(q){const r=.0028;S.ring(q[0],q[1],r,10);S.line(q[0]-r*2.6,q[1],q[0]-r,q[1]);S.line(q[0]+r,q[1],q[0]+r*2.6,q[1]);S.line(q[0],q[1]+r,q[0],q[1]+r*2);}}
 const FL=FLk(),ax=FL&&FL.axes?FL.axes(c.angle||0,c.pitch||0,c.roll||0):null;
 if(ax){const q=on(ax.F);if(q){S.line(q[0]-.004,q[1],q[0]+.004,q[1]);S.line(q[0],q[1]-.004,q[0],q[1]+.004);}}
 /* the bomb's fall line and its impact point; the box on the target */
 const I=R0.ccip;
 if(I&&Number.isFinite(I.x)){const q=on(norm(sub([I.x,I.y,I.z],E)));if(q){S.ring(q[0],q[1],.004,12);if(V>1){const f=on([F.vx/V,F.vy/V,F.vz/V]);if(f)S.line(f[0],f[1]-.003,q[0],q[1]+.004);}}}
 if(c.aim&&FL&&FL.ground){const g=FL.ground((window       ).sim,c.aim.x,c.aim.y),q=on(norm(sub([c.aim.x,c.aim.y,g+1],E)));if(q)S.rect(q[0],q[1],.0035,.0035);}
 /* the heading along the top; her speed and height either side of the middle; the load; what she is doing */
 const b=bearing(hdg),top=hh/2-.012;
 for(let d=Math.floor((b-12)/5)*5;d<=b+12;d+=5){const x=(d-b)*.0016;if(Math.abs(x)>w2/2-.01)continue;S.line(x,top,x,top-(d%10===0?.004:.0025));if(d%10===0)S.text(String(Math.round((((d%360)+360)%360)/10)).padStart(2,'0'),x,top+.004,.0035);}
 const sim=(window       ).sim,rho=FL&&FL.rho?FL.rho(c.z,sim):1.225,imp=c.model!=='rook'&&c.model!=='flanker',cas=(c.speed||0)*Math.sqrt(rho/1.225);
 S.text(String(imp?Math.round(cas*1.94384):Math.round(cas*3.6)),-w2/2+.022,-.005,.0042,'l');
 S.text(String(imp?Math.round(c.z*3.28084/10)*10:Math.round(c.z/5)*5),w2/2-.022,-.005,.0042,'r');
 S.text('G '+(F?F.n:1).toFixed(1),-w2/2+.022,-hh/2+.03,.0035,'l');
 if(R0.phase==='RELEASE'||R0.pickleAt!=null)S.text('REL',0,-hh/2+.03,.005);
}
/* what a display, a lamp and the HUD give out this picture (gl-world.ts's men's pass: face-cam.ts drawPilot calls it) */
function glow(A     ,c     ,model        ,S     ,Fr     ,n0          ){
 const R=room(model,S),east=!!R.T.east,WVf=WV(Fr,n0),WDf=WD(Fr);
 for(const I of R.face){
  if(I.k==='mfd'||I.k==='scope'){
   const o=WVf(R.at(I.u,I.v,.0008)),ex=WDf([0,1,0]),ey=WDf(R.V),g=I.s*.79;
   const S2=surf(A,o,ex,ey,g*.98,g*.98,A.col(east?'#5cff80':I.page==='dsms'||I.page==='stores'?'#7dff9a':'#5cff7a'),.0007);
   page(S2,I,c,east);
  }else if(I.k==='lamps'){
   /* the gear's lamps: green while each leg is down and locked, red while it is moving, dark while it is up */
   const gr=c.gear==null?1:c.gear,cl=gr>.98?'#3dff5a':gr>.02?'#ff4030':null;
   if(cl)for(let k=0;k<3;k++){const q=WVf(R.at(I.u+(k-1)*.026,I.v,.0105));A.disc(q[0],q[1],q[2],.007,1,A.col(cl),1,A.DISC_GLOW);}
  }
 }
 hud(A,c,R,Fr,n0,east);
}
/* where his hands hold the stick and the throttle this picture: each grip's middle, its axis (up it), its front (world) */
function grips(c     ,model        ,S     ,Fr     ,n0          ){
 const p=pose(c,model,S),WVf=WV(Fr,n0),WDf=WD(Fr);
 const g=(q     )=>({c:WVf(q.c),g:norm(WDf(q.g)),f:norm(WDf(q.f))});
 return{r:Object.assign(g(p.grip.r),{kind:room(model,S).stick.kind}),l:g(p.grip.l),Q:p.Q};
}
(window       ).CinderJetPit={room,mesh,parts,pose,draw,glow,grips,ctlOf,PIT,FACE};
})();
