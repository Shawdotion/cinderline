/* GENERATED from src/skull.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The head of the infected, as structures (decided 2026-12-15).

   WHAT WAS WRONG. The head was a box, and a round of 150 J anywhere in its upper band ended any of them: 62 % of the box
   ended it at the first round, a fifteenth of it cut the cord, and the rest did nothing at all. A blow was a threshold
   and a blade a severity. Nothing in the head was anywhere, so nothing in it could be missed, reached or lost.

   WHAT KEEPS ONE OF THEM GOING is its hindbrain and the cord below it. The rest of what is in its skull it can lose.
   So the head is solids, in the head's own frame, and what a round, a blow or a blade does is geometry and energy:

     the frame      origin at the middle of the head (halfway from the chin to the crown, on the midline, mid-length);
                    x to the face, y to its left, z to the crown. Metres. The reference head is 0.2275 m from chin to
                    crown (physique.ts: seg.head of a 1.75 m body); another head is the same one, scaled.
     the solids     the brain case and the face (ellipsoids) and the neck (a capsule) are what a thing can meet; inside
                    the brain case the cavity (an ellipsoid cut by a stepped floor: the roofs of the orbits in front,
                    the middle floor at the level of the ears, the hind fossa below and behind); in it the hindbrain
                    (a tapered capsule from the middle of the head down to the great opening) with the top of the cord
                    below it in its ring of bone (to the second neck bone), the cerebellum behind it, the two visual
                    poles at the back and the two arm strips under the crown; outside it the eyes, the inner ears, the
                    jaw and the muscles that close it.

   A ROUND IS A TRACK: a line through the head, marched in 2 mm steps with nothing but + - * / and a square root.
     bone           each plate it crosses takes work = 100 MJ/m3 x the area it shows x the plate's thickness there (EST:
                    the work to punch its own plug out against bone's crushing strength, 43-127 MPa for skull bone,
                    McElhaney 1970, taken at 100; it gives an air-rifle pellet 138 m/s to get through a 3 mm temple and
                    a 9 mm ball 45 J for a forehead). A round that cannot pay stops there, and what it had is a blow
                    on that plate.
     tissue         dE/ds = E x 1040 kg/m3 x (drag x area) / m. A bullet's drag area is 0.30 of its nose-on area when it
                    flies point first and 1.1 of its side area when it lies across; its yaw grows e-fold every eight
                    calibres from two degrees (EST from Fackler's wound profiles: the M193 turns after 12 cm and the
                    7.62 mm NATO after 15-16 cm, both about eight calibres a fold), and bone turns it early (Karger
                    1995: bone gives deformation, secondary missiles and early yaw; taken as two degrees for each
                    millimetre of plate, EST). A lead ball is 0.45 of its disc, half as much again once bone has
                    flattened it (EST); a steel fragment the sphere of its mass, a third rougher (EST).
     the cavity     what it destroys round the track follows from the energy it leaves there: a cavity of
                    1 cm3 for each joule (EST read off the published profiles; Harvey 1962 has its volume in
                    proportion to the energy given up), so radius = sqrt(1e-6 x E' / pi) with E' in J/m. A 9 mm ball
                    behind a forehead leaves about 11 J in each centimetre: 19 mm, where Oehmichen, Meissner and Konig
                    2000 found the damage about 18 mm out from the track for rounds under 500 J. What lies at a distance
                    r from the track is lost in full inside the round's own width and not at all beyond the cavity,
                    and by degree between (they found it lessen with distance).
     the hindbrain  is a conduit: it has lost the share lost at the worst point of its axis, and the shares of
                    successive rounds multiply. With half of it gone it stops (EST: the destroying zone has passed
                    its axis). The cord likewise, but only from what passes inside its ring of bone.
     the box        the skull is closed and its contents do not compress, so the cavity has to be made by letting the
                    contents out or by breaking the box. xi = (cavity volume asked for - what the openings let out)
                    / the volume of the cranium (1.45 l). Cracks begin at 0.05; at 0.5 the box bursts (EST, built
                    from parts: no single published burst energy was found; it is about 700 J left in an intact head,
                    and it sorts the published cases the right way: Karger 1995 found no centre-fire rifle and no
                    close shotgun among 53 people who went on acting after a round through the brain, and more than
                    70 % slow light bullets). Rounds that arrive in the same step add (a charge of shot); a skull
                    already opened vents (0.2 m3 let out for each m2 of opening, EST: contents moving at some 20 m/s
                    for the 10 ms a cavity lasts).

   A BLUNT BLOW is energy at a site against the strength of the plate there, and it accumulates. Yoganandan and others
   1995 broke twelve whole heads at the vertex, parietal, temporal, frontal and occipital sites: 14.1-68.5 J, 28.0 J
   the mean at 7-8 m/s, and the fractures were wider away from the load than under it. Raymond and others 2009 broke the
   temple with a blunt projectile at 5633 N and 7.8 mm: about 18 J. So: temple 18 J, parietal and crown 28 J; the
   frontal (40 J) and the occiput (45 J) are thicker and are placed above the mean inside the published range (EST
   ranking). Under 45 % of what a plate has left a blow leaves no mark (EST); from there to its strength it cracks
   (the plate has less left); at its strength it breaks, the plates round it crack (0.3 of what they had, EST), and
   what is left of the blow drives the broken bone in against 2.5 kN (EST: well under the 5.6 kN that broke it), over
   the face of the thing that struck. What lies in that pit is crushed, and later blows deepen it.

   A BLADE OR A POINT is a depth along a path (the depth is melee-contact.ts's own, by its bones). A point that enters
   the orbit is led to its apex by the walls of the cone (they converge about 22 degrees) and on to the front of the
   hindbrain, 9 to 10 cm from the cornea; a thrust through the temple reaches it in 6 to 7 cm.

   WHAT EACH LOSS DOES is zbody.ts's business (the hindbrain destroyed: it stops; the cord cut: down for good; the
   cerebellum: no balance; an eye or a visual pole: blind on that side; the jaw: no bite; an arm strip: that arm).
   This file is pure: no battle, no dice, no clock. The same call twice gives the same answer to the bit. */
(function(root     ){'use strict';
const sqrt=Math.sqrt,abs=Math.abs,PI=3.141592653589793;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;

/* ---- the solids (reference head, metres) ----------------------------------------------------------------------------
   Sizes: head length 197 mm and breadth 152-155 mm (ANSUR), the brain 167 x 140 x 93 mm over the hindbrain (Blinkov and
   Glezer), the pons and medulla 5.5 cm long from 28 mm across to 16 mm, the cerebellum 10 cm across, the eyes 24 mm
   and 64 mm apart, the ear canal on the plane of the lower rim of the orbit, the great opening 18 mm under it. The neck
   goes on down to the seventh neck bone at the base of the neck, the cord in its canal all the way (the second to the
   seventh neck bone about 13 cm on a man of 1.75 m, EST from the cervical column's published lengths), so that a blade
   at the neck is judged by the same cord. */
const G     ={
 href:.2275,
 hold:.28,                                    // a sphere about the origin that holds all of it, the neck to its base
 cranium:{c:[-.0005,0,.0345],r:[.0985,.0775,.0795]},
 face:{c:[.036,0,-.052],r:[.058,.067,.064]},
 neck:{a:[-.018,0,-.040],b:[-.026,0,-.215],r:.058},
 cavity:{c:[-.001,0,.0355],r:[.0845,.067,.0655]},
 floor:{front:.035,frontZ:.020,back:.008,backZ:-.014},
 fossa:{c:[-.036,0,-.010],r:[.042,.050,.027]},
 hind:{a:[0,0,.018],b:[-.016,0,-.033],ra:.014,rb:.008},
 cord:{a:[-.016,0,-.033],b:[-.022,0,-.085],c:[-.030,0,-.215],r:.0065,canal:.011,ring:.022},
 cbl:{c:[-.046,0,-.010],r:[.026,.046,.022]},
 eye:{c:[.073,.032,.002],r:.012,apex:[.035,.012,.002]},
 ear:{canal:[0,.070,-.017],inner:[-.005,.042,-.015],r:.008},
 jaw:{condyle:[.012,.052,-.022],angle:[-.005,.048,-.085],chin:[.068,0,-.098],r:.0075,mouth:-.064},
 occ:{c:[-.062,.022,.030],r:.024},            // the visual pole, each side (Holmes 1918 mapped the field on it from missile wounds)
 motor:{c:[-.005,.040,.080],r:.018}           // the arm's part of the motor strip, each side (Penfield and Boldrey 1937)
};
/* The plates of the box, metres thick. */
const BONE     ={frontal:.007,crown:.0065,parietal:.006,temple:.003,occiput:.008,suboccipital:.004,orbit:.0015,sphenoid:.004,base:.012,face:.002};
/* What it takes to break a plate with a blunt thing, joules (the sources above). */
const FRACTURE     ={frontal:40,crown:28,parL:28,parR:28,tempL:18,tempR:18,occiput:45,face:10,jaw:25};
const SITES=['frontal','crown','parL','parR','tempL','tempR','occiput','face','jaw'];
/* Which plates share an edge (a break in one cracks these more than the far ones). */
const NEAR     ={frontal:['crown','parL','parR','tempL','tempR','face'],crown:['frontal','parL','parR','occiput'],parL:['frontal','crown','tempL','occiput'],
 parR:['frontal','crown','tempR','occiput'],tempL:['frontal','parL','occiput','face'],tempR:['frontal','parR','occiput','face'],
 occiput:['crown','parL','parR','tempL','tempR'],face:['frontal','jaw','tempL','tempR'],jaw:['face']};
const K     ={
 step:.002,            // m: the march
 tissue:1040,          // kg/m3
 boneWork:100e6,       // J/m3 of bone punched out
 boneFill:.45,         // a bone that is not a plate (the jaw, a neck bone) is part marrow
 cavity:1e-6,          // m3 of cavity for each joule left
 yaw0:2,yawFold:8,yawBone:2000,   // degrees in flight; calibres to grow e-fold; degrees for each metre of plate crossed
 cNose:.30,cSide:1.1,cBase:.6,cBall:.45,ballFlat:1.5,cFrag:1.3,fragShow:1.2,
 lead:10500,steel:7850,ball:11340,   // kg/m3: a jacketed bullet, a fragment, a lead ball
 spent:2,              // J: under this it has stopped
 hindEnds:.5,cordCut:.5,eyeLost:.5,muscleLost:.5,
 crackAt:.05,burst:.5,vent:.2,volume:1.45e-3,holeShow:2,holeCrack:.5,
 elastic:.45,wear:.5,crush:2500,spread:.3,far:.15,pitPad:.005,ventBroken:.5,ventMax:30e-4,
 partial:.35,          // a blade that reaches the hindbrain's side without crossing its middle
 eyeRupture:35500,eyeFace:6e-4,   // J/m2 over the thing's face that bursts a globe (Kennedy and Duma 2011, from memory); the widest face the rim lets in
 funnel:.766           // a point within 40 degrees of the orbit's axis is led by its walls
};

/* ---- small geometry ------------------------------------------------------------------------------------------------- */
const inEll=(e     ,x     ,y     ,z     ,k      )=>{const a=(x-e.c[0])/e.r[0],b=(y-e.c[1])/e.r[1],c=(z-e.c[2])/e.r[2];return a*a+b*b+c*c<(k||1);};
const TT     ={t:0};
/* The square of the distance from a point to a segment; TT.t is how far along it the nearest point is (0 to 1). */
function segD2(a     ,b     ,x     ,y     ,z     ){
 const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],L2=ux*ux+uy*uy+uz*uz;
 let t=L2>0?((x-a[0])*ux+(y-a[1])*uy+(z-a[2])*uz)/L2:0;t=t<0?0:t>1?1:t;
 const dx=x-a[0]-ux*t,dy=y-a[1]-uy*t,dz=z-a[2]-uz*t;
 TT.t=t;
 return dx*dx+dy*dy+dz*dz;
}
/* A cube root by Newton's rule (no library call: the same on every machine). */
function cbrt(v     ){if(!(v>0))return 0;let y=v>1?v:1;for(let i=0;i<80;i++)y=(2*y+v/(y*y))/3;return y;}
/* The sine of an angle in degrees, 0 to 180, by Bhaskara's rule (within 0.2 %). */
function sinDeg(a     ){a=a<0?0:a>180?180:a;const p=a*(180-a);return 4*p/(40500-p);}
const norm=(v     )=>{const l=sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];};

/* ---- what is where --------------------------------------------------------------------------------------------------- */
function floorZ(x     ){const F=G.floor;return x>=F.front?F.frontZ:x<=F.back?F.backZ:F.backZ+(F.frontZ-F.backZ)*(x-F.back)/(F.front-F.back);}
function inHind(x     ,y     ,z     ){const H=G.hind,d2=segD2(H.a,H.b,x,y,z),r=H.ra+(H.rb-H.ra)*TT.t;return d2<r*r;}
/* Inside the box: brain. */
function inCavity(x     ,y     ,z     ){return inEll(G.cavity,x,y,z)&&z>=floorZ(x)||inEll(G.fossa,x,y,z)||inHind(x,y,z);}
/* Inside the head at all. */
function inHull(x     ,y     ,z     ){return inEll(G.cranium,x,y,z)||inEll(G.face,x,y,z)||segD2(G.neck.a,G.neck.b,x,y,z)<G.neck.r*G.neck.r;}
/* In the bone of the jaw (both sides: the ramus from the joint to the angle, the body from the angle to the chin). */
function inJaw(x     ,y     ,z     ){const J=G.jaw,r2=J.r*J.r,ay=abs(y);return segD2(J.condyle,J.angle,x,ay,z)<r2||segD2(J.angle,J.chin,x,ay,z)<r2;}
/* The neck bones round the cord, the first two (a to b) and on down to the seventh (b to c): 0 outside them, 1 in the
   bone of the ring, 2 in the canal. */
function ringOn(a     ,b     ,x     ,y     ,z     ){
 const C=G.cord,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],L2=ux*ux+uy*uy+uz*uz;
 const t=((x-a[0])*ux+(y-a[1])*uy+(z-a[2])*uz)/L2;if(t<0||t>1)return 0;
 const dx=x-a[0]-ux*t,dy=y-a[1]-uy*t,dz=z-a[2]-uz*t,d2=dx*dx+dy*dy+dz*dz;
 return d2<C.canal*C.canal?2:d2<C.ring*C.ring?1:0;
}
function ringAt(x     ,y     ,z     ){const C=G.cord;return ringOn(C.a,C.b,x,y,z)||ringOn(C.b,C.c,x,y,z);}
/* Which plate of the box lies at a place just inside its wall, and the cosine a line makes with the wall there. */
const PL     ={site:'',key:null,side:'l',cos:1};
function plateAt(x     ,y     ,z     ,dx     ,dy     ,dz     ){
 const C=G.cavity,F=G.floor,ux=(x-C.c[0])/C.r[0],uy=(y-C.c[1])/C.r[1],uz=(z-C.c[2])/C.r[2],m2=ux*ux+uy*uy+uz*uz;
 PL.side=y>=0?'l':'r';
 let nx=0,ny=0,nz=1;
 if(m2<1&&z>=floorZ(x)){
  if(m2<.8&&z<floorZ(x)+.008){            // through the floor: the roof of the orbit, the sphenoid behind it, the thick base
   PL.site=x>=F.front?'orbit':x>F.back?'sphenoid':'base';PL.key=null;
   /* the step between the two floors is a wall that faces forward and up */
   if(PL.site==='sphenoid'){nx=-(F.frontZ-F.backZ)/(F.front-F.back);nz=1;}
  }else{
   const ax=abs(ux),ay=abs(uy);
   if(uz>0&&uz>=ax&&uz>=ay){PL.site='crown';PL.key='crown';}
   else if(ax>=ay){if(ux>0){PL.site='frontal';PL.key='frontal';}else{PL.site='occiput';PL.key='occiput';}}
   else if(z<.040&&x>-.035){PL.site='temple';PL.key=y>=0?'tempL':'tempR';}
   else if(z<.040){PL.site='occiput';PL.key='occiput';}
   else{PL.site='parietal';PL.key=y>=0?'parL':'parR';}
   nx=ux/C.r[0];ny=uy/C.r[1];nz=uz/C.r[2];
  }
 }else{
  const E=G.fossa,vx=(x-E.c[0])/E.r[0],vy=(y-E.c[1])/E.r[1],vz=(z-E.c[2])/E.r[2];
  if(vx<-.55&&z>-.030){PL.site='suboccipital';PL.key='occiput';nx=vx/E.r[0];ny=vy/E.r[1];nz=vz/E.r[2];}
  else{PL.site='base';PL.key=null;}
 }
 const nl=sqrt(nx*nx+ny*ny+nz*nz)||1;
 /* (the base is a block, not a plate: its thickness is the way through it from any side) */
 PL.cos=PL.site==='base'?1:abs(dx*nx+dy*ny+dz*nz)/nl;
 return PL;
}
/* Where on the head a place on its surface is: the plate a blow there loads, and the part melee-contact.ts knows it by. */
function siteOf(x     ,y     ,z     ){
 const side=y>=0?'l':'r',E=G.eye,J=G.jaw;
 const inC=inEll(G.cranium,x,y,z,1.08),inF=inEll(G.face,x,y,z,1.08);
 const ey=abs(y)-E.c[1],ez=z-E.c[2];
 if(x>.045&&ey*ey+ez*ez<.016*.016)return{key:'face',part:'eye',side};
 /* the brain case, above the brows in front and above the ear behind */
 if(inC&&(z>=.014||x<.030&&z>=-.020&&!(abs(y)>.040&&x>-.010&&z<-.012))){
  const C=G.cavity,ux=(x-C.c[0])/C.r[0],uy=(y-C.c[1])/C.r[1],uz=(z-C.c[2])/C.r[2],ax=abs(ux),ay=abs(uy);
  let key;
  if(uz>0&&uz>=ax&&uz>=ay)key='crown';
  else if(ax>=ay)key=ux>0?'frontal':'occiput';
  else if(z<.040&&x>-.035)key=y>=0?'tempL':'tempR';
  else if(z<.040)key='occiput';
  else key=y>=0?'parL':'parR';
  return{key,part:'brain',side};
 }
 if(inF||inC){
  if(z<J.mouth||abs(y)>.040&&x<.030&&z<-.022)return{key:'jaw',part:'jaw',side};
  return{key:'face',part:'face',side};
 }
 return{key:null,part:'neck',side};
}

/* ---- the points that stand for each structure ------------------------------------------------------------------------ */
const PTS     =(()=>{
 const lerp=(a     ,b     ,t     )=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 const hind       =[],hindR       =[],cord       =[],cbl       =[],vault       =[],jawL       =[],jawR       =[];
 for(let i=0;i<=8;i++){hind.push(lerp(G.hind.a,G.hind.b,i/8));hindR.push(G.hind.ra+(G.hind.rb-G.hind.ra)*i/8);}
 for(let i=1;i<=6;i++)cord.push(lerp(G.cord.a,G.cord.b,i/6));
 for(let i=1;i<=13;i++)cord.push(lerp(G.cord.b,G.cord.c,i/13));     // the cord down the neck, a point each centimetre
 for(const i of [-.5,0,.5])for(const j of [-.5,0,.5])for(const k of [-.5,0,.5])cbl.push([G.cbl.c[0]+i*G.cbl.r[0],G.cbl.c[1]+j*G.cbl.r[1],G.cbl.c[2]+k*G.cbl.r[2]]);
 for(const i of [-.6,-.2,.2,.6])for(const j of [-.6,-.2,.2,.6])for(const k of [-.6,-.2,.2,.6]){
  const p=[G.cavity.c[0]+i*G.cavity.r[0],G.cavity.c[1]+j*G.cavity.r[1],G.cavity.c[2]+k*G.cavity.r[2]];
  if(inEll(G.cavity,p[0],p[1],p[2])&&p[2]>=floorZ(p[0]))vault.push(p);
 }
 for(const t of [.25,.5,.75]){const p=lerp(G.jaw.condyle,G.jaw.angle,t);jawL.push(p);jawR.push([p[0],-p[1],p[2]]);}
 const mir=(p     )=>[p[0],-p[1],p[2]];
 return{hind,hindR,cord,cbl,vault,jawL,jawR,eyeL:G.eye.c,eyeR:mir(G.eye.c),earL:G.ear.inner,earR:mir(G.ear.inner),
  occL:G.occ.c,occR:mir(G.occ.c),motL:G.motor.c,motR:mir(G.motor.c)};
})();

/* ---- a head's state --------------------------------------------------------------------------------------------------
   What is left of each structure (1 whole, 0 gone), the plates' cracks (0 sound, 1 broken through), the pits blows have
   driven in, the openings (m2), and why it ended if it has. `s` is its size against the reference head. */
function state(s      ){
 return{s:s>0?s:1,hits:0,hind:1,cord:1,cbl:1,vault:1,occ:{l:1,r:1},motor:{l:1,r:1},eyes:{l:true,r:true},ears:{l:true,r:true},
  jaw:{bone:false,l:true,r:true},crack:{frontal:0,crown:0,parL:0,parR:0,tempL:0,tempR:0,occiput:0,face:0,jaw:0},
  pit:{},open:0,pulse:{t:-1,E:0},end:null};
}
function copy(H     ){
 const o     =state(H.s);
 o.hits=H.hits;o.hind=H.hind;o.cord=H.cord;o.cbl=H.cbl;o.vault=H.vault;o.open=H.open;o.end=H.end;
 o.occ={l:H.occ.l,r:H.occ.r};o.motor={l:H.motor.l,r:H.motor.r};o.eyes={l:H.eyes.l,r:H.eyes.r};o.ears={l:H.ears.l,r:H.ears.r};
 o.jaw={bone:H.jaw.bone,l:H.jaw.l,r:H.jaw.r};o.pulse={t:H.pulse.t,E:H.pulse.E};
 for(const k of SITES)o.crack[k]=H.crack[k];
 for(const k in H.pit){const p=H.pit[k];o.pit[k]={p:p.p.slice(),n:p.n.slice(),rad:p.rad,depth:p.depth};}
 return o;
}

/* ---- the round as a thing ------------------------------------------------------------------------------------------- */
/* R: {E joules, m kg, cal metres (0: from its mass), kind 'bullet'|'ball'|'fragment'}. */
function shape(R     ){
 const m=R.m>0?R.m:.004,kind=R.kind==='fragment'?'fragment':R.kind==='ball'?'ball':'bullet';
 let d=R.cal>0?R.cal:0;
 if(kind==='fragment'){const r=cbrt(3*m/(4*PI*K.steel)),A=PI*r*r;return{kind,m,d:2*r,A0:A,As:A,len:2*r,fold:1};}
 if(kind==='ball'){if(!d)d=2*cbrt(3*m/(4*PI*K.ball));const A=PI*d*d/4;return{kind,m,d,A0:A,As:A,len:d,fold:1};}
 /* a bullet of unknown calibre: three calibres long and three-quarters full, as service bullets run */
 if(!d)d=cbrt(m/(K.lead*.5625*PI));
 const A0=PI*d*d/4,le=m/(K.lead*A0),len=le*(1.2+.1*le/d);
 return{kind,m,d,A0,As:len*d*.85,len,fold:K.yawFold*d};
}
/* The area it shows across its path (what it punches out), and its drag area, at a yaw. */
function shown(sh     ,yaw     ,flat     ){
 if(sh.kind==='ball')return sh.A0*(flat?K.ballFlat:1);
 if(sh.kind==='fragment')return sh.A0*K.fragShow;
 const s=sinDeg(yaw),s2=s*s;return sh.A0*(1-s2)+sh.As*s2;
}
function dragArea(sh     ,yaw     ,flat     ){
 if(sh.kind==='ball')return K.cBall*sh.A0*(flat?K.ballFlat:1);
 if(sh.kind==='fragment')return K.cFrag*sh.A0;
 const s=sinDeg(yaw),s2=s*s;return(yaw>90?K.cBase:K.cNose)*sh.A0*(1-s2)+K.cSide*sh.As*s2;
}

/* ---- what a track took of a point ------------------------------------------------------------------------------------ */
/* P is the marched path: n samples (x, y, z in the reference head; rc, rp real metres; fl 1 in the box, 2 outside it,
   4 inside the ring of the neck bones). The share lost at q: 1 inside the round's own width, 0 beyond the cavity. */
function lossAt(P     ,q     ,mask     ,s     ,pad     ){
 let best=0;const qx=q[0],qy=q[1],qz=q[2],X=P.x,Y=P.y,Z=P.z,RC=P.rc,RP=P.rp,FL=P.fl;
 for(let i=0;i<P.n;i++){
  if(!(FL[i]&mask))continue;
  const dx=X[i]-qx,dy=Y[i]-qy,dz=Z[i]-qz,rc=RC[i]+pad,r2=(dx*dx+dy*dy+dz*dz)*s*s;
  if(r2>=rc*rc)continue;
  let r=sqrt(r2)-pad;if(r<0)r=0;
  const rp=RP[i],f=r<=rp?1:(RC[i]-r)/(RC[i]-rp);
  if(f>best){best=f;if(best>=1)return 1;}
 }
 return best;
}
const meanLoss=(P     ,pts     ,mask     ,s     )=>{let a=0;for(const q of pts)a+=lossAt(P,q,mask,s,0);return a/pts.length;};
const maxLoss=(P     ,pts     ,mask     ,s     )=>{let a=0;for(const q of pts){const f=lossAt(P,q,mask,s,0);if(f>a)a=f;}return a;};

/* ---- a round through a head ------------------------------------------------------------------------------------------
   H the head's state (read, not changed: `take` writes), o a point on the round's line and d its direction, both in
   the head's frame (metres; d need not be unit), R the round, opt {now: the battle's time, so rounds of one step add;
   keep: true to have the marched path back for a picture}.
   Returns {touched (false: the line met nothing of the head), E, out, dep, brain (joules left inside the box),
   stopped, enter, exit, len, plates [{site, key, side, toll}], holes (m2), blunt (a round that stopped in a plate:
   {key, E, area, at, dir}), lost {hind, cord, cbl, vault, occL, occR, motL, motR, eyeL, eyeR, earL, earR, jawBone,
   jawL, jawR}, xi, crack, burst, ends, why}. */
function track(H     ,o     ,d     ,R     ,opt      ){
 const s=H&&H.s>0?H.s:1,sh=shape(R),E0=R.E>0?R.E:0;
 const dl=sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])||1,dx=d[0]/dl,dy=d[1]/dl,dz=d[2]/dl;
 const ox=o[0]/s,oy=o[1]/s,oz=o[2]/s;
 const res     ={touched:false,E:E0,out:E0,dep:0,brain:0,stopped:false,enter:null,exit:null,len:0,plates:[],holes:0,blunt:null,
  lost:{hind:0,cord:0,cbl:0,vault:0,occL:0,occR:0,motL:0,motR:0,eyeL:0,eyeR:0,earL:0,earR:0,jawBone:false,jawL:0,jawR:0},
  xi:0,crack:0,burst:false,ends:false,why:null,site:null,part:null,side:'l'};
 /* where the line lies inside the sphere that holds the head */
 const b=ox*dx+oy*dy+oz*dz,c=ox*ox+oy*oy+oz*oz-G.hold*G.hold,disc=b*b-c;
 if(!(disc>0)||!(E0>0))return res;
 const t0=-b-sqrt(disc),t1=-b+sqrt(disc),h=K.step/s,ds=K.step;
 const P     ={n:0,x:[],y:[],z:[],rc:[],rp:[],fl:[],E:[]};
 let E=E0,yaw=K.yaw0,flat=false,wasCav=false,wasCore=false,wasHead=false,px=0,py=0,pz=0,jawSteps=0,lastIn=-1;
 for(let t=t0+h/2;t<t1;t+=h){
  const x=ox+dx*t,y=oy+dy*t,z=oz+dz*t;
  const cav=inCavity(x,y,z),head=cav||inHull(x,y,z);
  if(!head){wasCav=false;wasCore=false;wasHead=false;continue;}
  if(!res.touched){
   res.touched=true;res.enter=[x*s,y*s,z*s];
   const so=siteOf(x,y,z);res.site=so.key;res.part=so.part;res.side=so.side;
  }
  let show=shown(sh,yaw,flat);
  /* bone: a plate of the box, the thin bones of the face, the jaw, the ring of a neck bone */
  let need=0,plate     =null;
  if(cav!==wasCav&&(wasHead||cav)){
   const q=cav?plateAt(x,y,z,dx,dy,dz):plateAt(px,py,pz,dx,dy,dz);
   const th=BONE[q.site]*s/(q.cos>.34?q.cos:.34);
   need=K.boneWork*show*th;plate={site:q.site,key:q.key,side:q.side,toll:need,th};
  }else if(!cav){
   const core=inEll(G.face,x,y,z,.64);
   if(core&&!wasCore&&wasHead){need=K.boneWork*show*BONE.face*s;plate={site:'face',key:'face',side:y>=0?'l':'r',toll:need,th:BONE.face*s};}
   wasCore=core;
   const ring=ringAt(x,y,z);
   if(inJaw(x,y,z)){need+=K.boneWork*show*ds*K.boneFill;jawSteps++;}
   else if(ring===1)need+=K.boneWork*show*ds*K.boneFill;
  }
  if(need>0){
   if(E<=need){
    /* it has not the energy to get through: it stops in the bone, and what it had is a blow on that plate */
    res.dep+=E;res.stopped=true;
    /* (a plate of the floor has no outer face to be struck on; one met from inside only cracks) */
    const key=plate?plate.key:jawSteps?'jaw':null;
    if(key)res.blunt={key,E,area:show,at:[x*s,y*s,z*s],dir:[dx,dy,dz],inner:!!plate&&!cav&&plate.site!=='face'};
    if(plate){plate.toll=E;plate.held=true;res.plates.push(plate);}
    E=0;break;
   }
   E-=need;res.dep+=need;
   if(plate){
    res.plates.push(plate);res.holes+=show*K.holeShow;
    if(sh.kind==='bullet'){yaw+=K.yawBone*plate.th;if(yaw>180)yaw=180;}else if(sh.kind==='ball')flat=true;
    show=shown(sh,yaw,flat);
   }
  }
  /* tissue: what it leaves in these two millimetres, and the cavity that makes */
  const k=K.tissue*dragArea(sh,yaw,flat)/sh.m,E1=E/(1+k*ds),dE=E-E1;
  E=E1;res.dep+=dE;if(cav)res.brain+=dE;
  const i=P.n++;
  P.x[i]=x;P.y[i]=y;P.z[i]=z;P.rc[i]=sqrt(K.cavity*(dE/ds)/PI);P.rp[i]=sqrt(show/PI);P.E[i]=E;
  P.fl[i]=(cav?1:2)|(ringAt(x,y,z)?4:0);
  if(P.rc[i]<P.rp[i])P.rc[i]=P.rp[i];
  if(sh.kind==='bullet'&&yaw<180){yaw*=1+ds/sh.fold;if(yaw>180)yaw=180;}
  res.len+=ds;lastIn=i;
  wasCav=cav;wasHead=true;px=x;py=y;pz=z;
  if(E<K.spent){res.dep+=E;if(cav)res.brain+=E;E=0;res.stopped=true;break;}
 }
 if(!res.touched)return res;
 res.out=E;
 if(!res.stopped&&lastIn>=0)res.exit=[P.x[lastIn]*s,P.y[lastIn]*s,P.z[lastIn]*s];
 /* what it took: inside the box by what was left inside the box, outside it by what was left outside (bone between) */
 const L=res.lost;
 L.hind=maxLoss(P,PTS.hind,1,s);
 L.cord=maxLoss(P,PTS.cord,4,s);
 L.cbl=meanLoss(P,PTS.cbl,1,s);
 L.vault=meanLoss(P,PTS.vault,1,s);
 L.occL=lossAt(P,PTS.occL,1,s,G.occ.r*.5*s);L.occR=lossAt(P,PTS.occR,1,s,G.occ.r*.5*s);
 L.motL=lossAt(P,PTS.motL,1,s,G.motor.r*.5*s);L.motR=lossAt(P,PTS.motR,1,s,G.motor.r*.5*s);
 L.eyeL=lossAt(P,PTS.eyeL,2,s,G.eye.r*s);L.eyeR=lossAt(P,PTS.eyeR,2,s,G.eye.r*s);
 L.earL=lossAt(P,PTS.earL,3,s,G.ear.r*s)>=1?1:0;L.earR=lossAt(P,PTS.earR,3,s,G.ear.r*s)>=1?1:0;
 L.jawBone=jawSteps>=2;
 L.jawL=meanLoss(P,PTS.jawL,2,s);L.jawR=meanLoss(P,PTS.jawR,2,s);
 /* the box: the cavity asked for against what the openings let out */
 const now=opt&&opt.now!=null?opt.now:null,pulse=H&&H.pulse&&now!=null&&H.pulse.t===now?H.pulse.E:0;
 const open=(H?H.open:0)+res.holes;
 res.xi=Math.max(0,(K.cavity*(res.brain+pulse)-open*K.vent)/(K.volume*s*s*s));
 res.crack=clamp((res.xi-K.crackAt)/(K.burst-K.crackAt),0,1);
 res.burst=res.xi>=K.burst;
 const hindLeft=(H?H.hind:1)*(1-L.hind);
 if(res.burst){res.ends=true;res.why='burst';}
 else if(hindLeft<=K.hindEnds){res.ends=true;res.why='hindbrain';}
 if(opt&&opt.keep)res.path=P;
 return res;
}
/* Write what a track did into the head. Returns the head's end ('burst', 'hindbrain', 'crushed') or null. */
function take(H     ,res     ,now      ){
 if(!res||!res.touched)return H.end;
 const L=res.lost;
 H.hits++;
 H.hind*=1-L.hind;H.cord*=1-L.cord;H.cbl*=1-L.cbl;H.vault*=1-L.vault;
 H.occ.l*=1-L.occL;H.occ.r*=1-L.occR;H.motor.l*=1-L.motL;H.motor.r*=1-L.motR;
 if(L.eyeL>=K.eyeLost)H.eyes.l=false;if(L.eyeR>=K.eyeLost)H.eyes.r=false;
 if(L.earL>=1)H.ears.l=false;if(L.earR>=1)H.ears.r=false;
 if(L.jawBone)H.jaw.bone=true;
 if(L.jawL>=K.muscleLost)H.jaw.l=false;if(L.jawR>=K.muscleLost)H.jaw.r=false;
 if(now!=null){if(H.pulse.t===now)H.pulse.E+=res.brain;else{H.pulse.t=now;H.pulse.E=res.brain;}}
 /* the plates: holed where it went through, cracked all over by the pressure */
 for(const p of res.plates)if(p.key&&!p.held&&H.crack[p.key]<K.holeCrack)H.crack[p.key]=K.holeCrack;
 if(res.crack>0)for(const k of SITES)if(k!=='jaw'&&k!=='face')H.crack[k]+=(1-H.crack[k])*res.crack;
 H.open+=res.holes;
 if(res.burst){for(const k of SITES)if(k!=='jaw'&&k!=='face')H.crack[k]=1;H.vault=0;H.cbl=0;H.hind=0;H.end=H.end||'burst';}
 else if(H.hind<=K.hindEnds)H.end=H.end||'hindbrain';
 if(res.blunt&&res.blunt.key)res.blow=blow(H,res.blunt.at,res.blunt.dir,res.blunt.E,res.blunt.area,{key:res.blunt.key,inner:res.blunt.inner,round:true});
 return H.end;
}

/* ---- a blunt blow ----------------------------------------------------------------------------------------------------
   H the head (changed), p where on it (the head's frame, metres: any point on the blow's line will do, the head is met
   along it), dir the way the blow travels (opt.inner: a round stopped by a plate from inside, which only cracks it), En the joules that go into the head there (the energy across the surface,
   less what the thing that struck and the scalp took), area the face of the thing in m2.
   Returns {key (the plate), part, side, En, strength (what the plate had left), broke, crack, depth (m: how far the pit
   now goes), lost {...}, ends, why}. */
function blow(H     ,p     ,dir     ,En     ,area     ,opt      ){
 const s=H.s>0?H.s:1,m=opt&&opt.key?p:meet(H,p,dir),so=siteOf(m[0]/s,m[1]/s,m[2]/s),key=opt&&opt.key?opt.key:so.key;
 const out     ={key,part:so.part,side:so.side,En,strength:0,broke:false,crack:0,depth:0,at:m,lost:{hind:0,cbl:0},ends:false,why:null};
 if(!key||!(En>0))return out;
 if(!(opt&&opt.round))H.hits++;
 const A=area>0?area:20e-4,Ef=FRACTURE[key]*s*s*s;
 let c=H.crack[key],X=0;
 const Sr=Ef*(1-c);out.strength=Sr;
 if(c<1){
  if(En>=Sr){
   out.broke=true;X=En-Sr;H.crack[key]=1;
   /* the plates round it crack too (the fractures were wider away from the load than under it) */
   for(const k of SITES)if(k!==key&&H.crack[k]<1){const near=NEAR[key].includes(k)?K.spread:K.far;H.crack[k]+=(1-H.crack[k])*near;}
   if(key!=='jaw')H.open+=Math.min(A,K.ventMax)*K.ventBroken;
  }else if(En>K.elastic*Sr){c+=(1-c)*(En/Sr-K.elastic)/(1-K.elastic)*K.wear;H.crack[key]=c;}
 }else X=En;
 out.crack=H.crack[key];
 if(key==='jaw'){if(out.broke)H.jaw.bone=true;return out;}
 /* a small hard thing on the eye bursts it: the rim keeps a wide face off */
 if(so.part==='eye'&&A<=K.eyeFace&&En/A>=K.eyeRupture)H.eyes[so.side]=false;
 if(!(X>0)||opt&&opt.inner)return out;
 /* the pit: the broken bone driven in, along the blow where it goes inward, over the face of the thing */
 let pit=H.pit[key];
 if(!pit){
  const C=key==='face'?G.hind.a:G.cavity.c,n0=norm([C[0]*s-m[0],C[1]*s-m[1],C[2]*s-m[2]]),dn=norm(dir);
  const dot=dn[0]*n0[0]+dn[1]*n0[1]+dn[2]*n0[2];
  const n=dot>.2?norm([dn[0]+n0[0],dn[1]+n0[1],dn[2]+n0[2]]):n0;
  pit=H.pit[key]={p:[m[0],m[1],m[2]],n,rad:sqrt(Math.min(A,K.ventMax)/PI),depth:0};
 }
 pit.depth+=X/K.crush;out.depth=pit.depth;
 const inPit=(q     )=>{const qx=q[0]*s-pit.p[0],qy=q[1]*s-pit.p[1],qz=q[2]*s-pit.p[2],a=qx*pit.n[0]+qy*pit.n[1]+qz*pit.n[2];
  if(a<0||a>pit.depth)return false;const rx=qx-a*pit.n[0],ry=qy-a*pit.n[1],rz=qz-a*pit.n[2],rr=pit.rad+K.pitPad;return rx*rx+ry*ry+rz*rz<=rr*rr;};
 const share=(pts     )=>{let n=0;for(const q of pts)if(inPit(q))n++;return n/pts.length;};
 let hind=0;for(const q of PTS.hind)if(inPit(q)){hind=1;break;}
 out.lost.hind=hind;out.lost.cbl=share(PTS.cbl);
 if(out.lost.cbl>0)H.cbl=Math.min(H.cbl,1-out.lost.cbl);
 const v=share(PTS.vault);if(v>0)H.vault=Math.min(H.vault,1-v);
 if(inPit(PTS.occL))H.occ.l=0;if(inPit(PTS.occR))H.occ.r=0;
 if(inPit(PTS.motL))H.motor.l=0;if(inPit(PTS.motR))H.motor.r=0;
 if(inPit(PTS.eyeL))H.eyes.l=false;if(inPit(PTS.eyeR))H.eyes.r=false;
 if(inPit(PTS.earL))H.ears.l=false;if(inPit(PTS.earR))H.ears.r=false;
 if(hind){H.hind=0;H.end=H.end||'crushed';out.ends=true;out.why='crushed';}
 return out;
}

/* ---- a blade or a point ----------------------------------------------------------------------------------------------
   H the head (changed), p where it meets the head and dir the way it goes (the head's frame), depth metres into the
   head (the caller's: its bones stopped it or did not), half the half-width of what goes in (a point 8 mm; an edge the
   half-length of it that is in the wound), opt {point: true for a thrust, which the orbit leads; edge: for a cut, the
   way its edge lies (the head's frame), when the caller knows it}.
   A point makes a rod of its own half-width along its path. An edge makes a plane: it reaches along itself as far as
   half, and across its plane only by the wedge of the blade (CUT.wedge), so a level cut into the neck that opens the cord
   does not reach the hindbrain four centimetres above it. With no edge given, the edge lies across the path as level as
   it can (a swing about an upright body: EST), and front to back for a chop straight down.
   Returns {part, side, reach (m: how deep the path went in the head), lost {hind, cord, cbl}, eye, ends, why}. */
const CUT={wedge:.003};   // m each side of a cut's plane: an axe's or a machete's wedge where it has gone in (EST)
function stab(H     ,p     ,dir     ,depth     ,half     ,opt      ){
 const s=H.s>0?H.s:1,m=meet(H,p,dir),so=siteOf(m[0]/s,m[1]/s,m[2]/s);
 const out     ={part:so.part,side:so.side,reach:depth,at:m,lost:{hind:0,cord:0,cbl:0},eye:false,ends:false,why:null};
 if(!(depth>0))return out;
 H.hits++;
 const w=half>0?half:.008,cut=!(opt&&opt.point);
 let dn=norm(dir);
 if(!cut&&so.part==='eye'){
  /* the orbit is a cone of bone: a point inside it, going in, is led to its apex and on */
  const sg=so.side==='l'?1:-1,E=G.eye,ax=norm([E.apex[0]-E.c[0],(E.apex[1]-E.c[1])*sg,E.apex[2]-E.c[2]]);
  if(dn[0]*ax[0]+dn[1]*ax[1]+dn[2]*ax[2]>=K.funnel)dn=norm([E.apex[0]*s-m[0],E.apex[1]*sg*s-m[1],E.apex[2]*s-m[2]]);
 }
 /* a cut's edge (e, across the path) and the normal of the plane it cuts (n) */
 let e=[0,1,0],n=[0,0,1];
 if(cut){
  /* the first of: the caller's edge, level across the path, front to back, side to side; each taken square to the path */
  for(const v0 of [opt&&opt.edge,[dn[1],-dn[0],0],[1,0,0],[0,1,0]]){
   if(!v0)continue;const k=v0[0]*dn[0]+v0[1]*dn[1]+v0[2]*dn[2],v=[v0[0]-k*dn[0],v0[1]-k*dn[1],v0[2]-k*dn[2]];
   if(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]>.01){e=norm(v);break;}
  }
  n=[dn[1]*e[2]-dn[2]*e[1],dn[2]*e[0]-dn[0]*e[2],dn[0]*e[1]-dn[1]*e[0]];
 }
 /* how near the path comes to a point of a structure (real metres): from a point's line, or from an edge's plane */
 const near=(q     )=>{const qx=q[0]*s-m[0],qy=q[1]*s-m[1],qz=q[2]*s-m[2];let a=qx*dn[0]+qy*dn[1]+qz*dn[2];a=a<0?0:a>depth?depth:a;
  const rx=qx-a*dn[0],ry=qy-a*dn[1],rz=qz-a*dn[2];if(!cut)return sqrt(rx*rx+ry*ry+rz*rz);
  let ae=abs(rx*e[0]+ry*e[1]+rz*e[2])-w,an=abs(rx*n[0]+ry*n[1]+rz*n[2])-CUT.wedge;ae=ae>0?ae:0;an=an>0?an:0;return sqrt(ae*ae+an*an);};
 const W=cut?0:w;   // a point's own width is added to the reach; an edge's is in its plane already
 let hind=0;
 for(let i=0;i<PTS.hind.length;i++){const r=near(PTS.hind[i]),R=PTS.hindR[i]*s;if(r<=R*.5+W){hind=1;break;}if(r<=R+W&&hind<K.partial)hind=K.partial;}
 let cord=0;for(const q of PTS.cord)if(near(q)<=G.cord.r*s+W){cord=1;break;}
 let nc=0;for(const q of PTS.cbl)if(near(q)<=.012*s+W)nc++;
 out.lost.hind=hind;out.lost.cord=cord;out.lost.cbl=nc/PTS.cbl.length;
 H.hind*=1-hind;H.cord*=1-cord;H.cbl*=1-out.lost.cbl;
 if(near(PTS.eyeL)<=G.eye.r*s){H.eyes.l=false;out.eye=true;}
 if(near(PTS.eyeR)<=G.eye.r*s){H.eyes.r=false;out.eye=true;}
 if(near(PTS.earL)<=G.ear.r*s)H.ears.l=false;if(near(PTS.earR)<=G.ear.r*s)H.ears.r=false;
 if(near(PTS.occL)<=G.occ.r*.5*s+W)H.occ.l=0;if(near(PTS.occR)<=G.occ.r*.5*s+W)H.occ.r=0;
 if(near(PTS.motL)<=G.motor.r*.5*s+W)H.motor.l=0;if(near(PTS.motR)<=G.motor.r*.5*s+W)H.motor.r=0;
 if(H.hind<=K.hindEnds){H.end=H.end||'hindbrain';out.ends=true;out.why='hindbrain';}
 return out;
}

/* ---- where a line first meets the head -------------------------------------------------------------------------------- */
/* p a point (the head's frame, metres) and dir a direction: the first place along the line through p that is inside the
   head; if the line passes it by, the place where p, brought straight toward the middle of the head, first meets it. */
function meet(H     ,p     ,dir     ){
 const s=H&&H.s>0?H.s:1,dn=norm(dir),ox=p[0]/s,oy=p[1]/s,oz=p[2]/s,h=K.step;
 const b=ox*dn[0]+oy*dn[1]+oz*dn[2],c=ox*ox+oy*oy+oz*oz-G.hold*G.hold,disc=b*b-c;
 if(disc>0){
  const t0=-b-sqrt(disc),t1=-b+sqrt(disc);
  for(let t=t0;t<t1;t+=h){const x=ox+dn[0]*t,y=oy+dn[1]*t,z=oz+dn[2]*t;if(inHull(x,y,z))return[x*s,y*s,z*s];}
 }
 /* beside it: toward the middle of the part it is level with (below the face, the nearest point of the neck's axis) */
 let cz=oz>-.02?G.cranium.c:oz>-.11?G.face.c:null;
 if(!cz){const N=G.neck;segD2(N.a,N.b,ox,oy,oz);const t=TT.t;cz=[N.a[0]+(N.b[0]-N.a[0])*t,N.a[1]+(N.b[1]-N.a[1])*t,N.a[2]+(N.b[2]-N.a[2])*t];}
 const vx=cz[0]-ox,vy=cz[1]-oy,vz=cz[2]-oz,l=sqrt(vx*vx+vy*vy+vz*vz)||1;
 for(let t=0;t<l;t+=h){const x=ox+vx/l*t,y=oy+vy/l*t,z=oz+vz/l*t;if(inHull(x,y,z))return[x*s,y*s,z*s];}
 return[cz[0]*s,cz[1]*s,cz[2]*s];
}
/* The part of the head a thing coming along a line meets, as melee-contact.ts names parts ('brain' the brain case,
   'eye', 'face', 'jaw', 'neck', and 'cspine' when its line lies on the neck bones), the side, and the plate. */
function partAt(H     ,p     ,dir     ){
 const s=H&&H.s>0?H.s:1,m=meet(H,p,dir),so=siteOf(m[0]/s,m[1]/s,m[2]/s);
 let part=so.part;
 if(part==='neck'){
  const dn=norm(dir),C=G.cord;
  for(let t=0;t<.14;t+=.004){const x=m[0]/s+dn[0]*t,y=m[1]/s+dn[1]*t,z=m[2]/s+dn[2]*t;if(ringAt(x,y,z)){part='cspine';break;}if(z>C.a[2]+.03&&dn[2]>0)break;}
 }
 return{part,side:so.side,key:so.key,at:m};
}

/* ---- what a round does over the whole face of a head (the men's sums; the far tier's table) ------------------------------
   R the round; view {d the way it travels, a and b two axes across it (the head's frame), a0, a1, b0, b1 the patch in
   metres about the origin, na, nb the cells}. Each cell is one round on a sound head. Returns {n, touched, stops,
   boxShare (stops over all cells), headShare (stops over those that met the head), lo, hi (the band of b that holds
   the stops), mid (their middle across), w (the widest row of them, metres), share (stops over that band by that
   width), map (0 passed by, 1 met it, 2 ended it), na, nb}. */
function zone(R     ,view      ,opt      ){
 const V=view||{},d=V.d||[-1,0,0],a=V.a||[0,1,0],b=V.b||[0,0,1],s=opt&&opt.s>0?opt.s:1;
 const a0=V.a0!=null?V.a0:-.115,a1=V.a1!=null?V.a1:.115,b0=V.b0!=null?V.b0:-.126,b1=V.b1!=null?V.b1:.164;
 const na=V.na||23,nb=V.nb||29,ca=(a1-a0)/na,cb=(b1-b0)/nb,map=new Uint8Array(na*nb),H=opt&&opt.head||state(s),dn=norm(d);
 let touched=0,stops=0,lo=nb,hi=-1,wide=0,sumA=0;
 for(let j=0;j<nb;j++){
  let row=0;
  for(let i=0;i<na;i++){
   const u=a0+(i+.5)*ca,v=b0+(j+.5)*cb;
   const o=[a[0]*u+b[0]*v-dn[0]*.3,a[1]*u+b[1]*v-dn[1]*.3,a[2]*u+b[2]*v-dn[2]*.3];
   const r=track(H,o,dn,R);
   if(!r.touched)continue;
   touched++;map[j*na+i]=1;
   if(r.ends){map[j*na+i]=2;stops++;row++;sumA+=u;if(j<lo)lo=j;if(j>hi)hi=j;}
  }
  if(row>wide)wide=row;
 }
 const n=na*nb,rows=hi>=lo?hi-lo+1:0;
 return{n,touched,stops,boxShare:stops/n,headShare:touched?stops/touched:0,lo:rows?b0+lo*cb:0,hi:rows?b0+(hi+1)*cb:0,mid:stops?sumA/stops:0,
  w:wide*ca,share:rows&&wide?stops/(rows*wide):0,map,na,nb,a0,a1,b0,b1};
}

/* ---- the head's frame in the world ------------------------------------------------------------------------------------
   A frame is {o: the origin, f: the unit way the face looks, l: its left, u: its crown} in the world's own axes. */
/* From a body's joints (flesh.ts: the head's middle, the neck, the two shoulders), wherever it lies. */
function frameFromJoints(hea     ,nec     ,lsh     ,rsh     ){
 let u=norm([hea[0]-nec[0],hea[1]-nec[1],hea[2]-nec[2]]);
 const r0=[rsh[0]-lsh[0],rsh[1]-lsh[1],rsh[2]-lsh[2]],k=r0[0]*u[0]+r0[1]*u[1]+r0[2]*u[2];
 const r=norm([r0[0]-u[0]*k,r0[1]-u[1]*k,r0[2]-u[2]*k]);
 /* the face looks the way right x crown points (a standing man facing +x has his right at +y in this world) */
 const f=[r[1]*u[2]-r[2]*u[1],r[2]*u[0]-r[0]*u[2],r[0]*u[1]-r[1]*u[0]];
 return{o:[hea[0],hea[1],hea[2]],f,l:[-r[0],-r[1],-r[2]],u};
}
function toHead(F     ,X     ,Y     ,Z     ){const x=X-F.o[0],y=Y-F.o[1],z=Z-F.o[2];return[x*F.f[0]+y*F.f[1]+z*F.f[2],x*F.l[0]+y*F.l[1]+z*F.l[2],x*F.u[0]+y*F.u[1]+z*F.u[2]];}
function dirToHead(F     ,x     ,y     ,z     ){return[x*F.f[0]+y*F.f[1]+z*F.f[2],x*F.l[0]+y*F.l[1]+z*F.l[2],x*F.u[0]+y*F.u[1]+z*F.u[2]];}
function toWorld(F     ,p     ){return[F.o[0]+p[0]*F.f[0]+p[1]*F.l[0]+p[2]*F.u[0],F.o[1]+p[0]*F.f[1]+p[1]*F.l[1]+p[2]*F.u[1],F.o[2]+p[0]*F.f[2]+p[1]*F.l[2]+p[2]*F.u[2]];}

/* What is left, in a line (for a log or a test). */
function say(H     ){
 const f=(x     )=>Math.round(x*100)/100,c=SITES.filter(k=>H.crack[k]>0).map(k=>k+' '+f(H.crack[k])).join(', ');
 return'hindbrain '+f(H.hind)+', cord '+f(H.cord)+', cerebellum '+f(H.cbl)+', vault '+f(H.vault)+', eyes '+(H.eyes.l?'L':'-')+(H.eyes.r?'R':'-')+
  ', jaw '+(H.jaw.bone?'broken':'whole')+(c?', cracks: '+c:'')+(H.end?', ended: '+H.end:'');
}

const API     ={G,K,BONE,FRACTURE,SITES,PTS,state,copy,shape,track,take,blow,stab,meet,partAt,siteOf,zone,frameFromJoints,toHead,dirToHead,toWorld,say,
 inCavity,inHull,inHind,inJaw,ringAt,floorZ,shown,dragArea};
/* What the tables that are made from this are checked against: the numbers and the rules' own text. */
API.signature=function(){
 const src=JSON.stringify([G,K,BONE,FRACTURE])+track.toString()+take.toString()+shape.toString()+lossAt.toString()+plateAt.toString();
 let h=2166136261;for(let i=0;i<src.length;i++){h^=src.charCodeAt(i);h=Math.imul(h,16777619);}
 return(h>>>0).toString(16).padStart(8,'0');
};
root.CinderSkull=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
