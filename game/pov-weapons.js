/* GENERATED from src/pov-weapons.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Air & Home Front 4.1 — the weapon in the player's hands, as the player sees it.

   The third-person rifle is a few capsules along a line, which is right for a man across a street. Held up
   to the eye it was a joke, and the sights were a picture painted over the screen. These are the weapons
   as a man sees his own: built part by part to the proportions of the real ones, in the weapon's own
   frame — x forward along the SIGHT LINE, y to the right, z up, the origin at the rear sight (or the rail
   position the optic is measured from) — so that bringing the weapon to the eye puts the eye ON the sight
   line, and what lines up is what the geometry lines up: the front post in the rear aperture, the dot in
   the reflex sight's window, the world through the telescope.

   Each weapon says:
     sightH    how far the sight line is above the bore (the bore is at z = -sightH)
     eyeX      where the eye is along the sight line at a cheek weld (negative: behind the origin)
     muzzleX   the end of the barrel
     zero      the range the sights are set for, and the zeros the shooter can choose
     optic     iron sights, a reflex sight, a telescope (with its magnification, field, eye relief and
               reticle), and where its lenses are
     grip,fore where the hands go
     weight    kilograms, which is how slowly it comes round and how much it lags a turn
   and `parts` builds the model: boxes (any orientation), cylinders, tubes (a ring of slabs, so a scope's
   bell is open at the end and the lens inside it can be seen), small discs, and LENSES — the surfaces the
   renderer draws specially: a telescope's eyepiece (the magnified world, the reticle, the shadow when the
   eye is off the axis), a reflex sight's window (the dot, at infinity), a rear sight close to the eye
   (its outline blurred by the eye's own focus, the hole or the notch clear: rearSight), an objective lens
   seen from outside.

   Living 2 FPS: the iron sights from each weapon's own geometry — its sight radius, where its rear sight is
   and so how far it is from the eye — and every pistol of the catalogue (pistols.js) its own model, from
   its own figures, with the parts that move tagged for the drawing (slide, hammer, cylinder, toggle).

   Presentation only. Nothing here is read by the simulation. */
(function(root){
'use strict';

/* (One gun 7.375) The dark finishes are the ones the gun seen across the street is drawn in (gl-world.ts GC: its black
   #262c2d). They were a third darker here, which nobody could tell while this model was only ever in its firer's
   hands; laid in another man's hands it was measured against the capsules it takes over from, the same gun at the same
   moment from the same camera: 18, 22, 21 against 24, 30, 28. A gun does not darken as it is walked up to. */
const COL={
 black:'#262a2c',dark:'#32383b',metal:'#3b4347',steel:'#525b60',park:'#363c41',tan:'#8c7b5b',tanDark:'#6f6248',
 od:'#566040',odDark:'#454c33',wood:'#7b4a28',woodDark:'#5c3519',plum:'#6c3326',rubber:'#1f2122',
 brass:'#b08d3e',white:'#e8e6dc',tritium:'#b9f27a',glass:'#1b2a33',red:'#a8352b',warhead:'#4c5638',tube:'#5d6450'
};

/* ---- a small builder ---------------------------------------------------------------------------------- */

function builder(){
 const P       =[];
 const o       ={
  parts:P,
  /* An axis-aligned box from x0 to x1, centred on (y,z), w wide and h high. */
  box(x0     ,x1     ,y     ,z     ,w     ,h     ,c     ,tag      ){P.push({k:'box',c:[(x0+x1)/2,y,z],s:[x1-x0,w,h],ax:[1,0,0],az:[0,0,1],col:c,tag});return o;},
  /* A box with its own axes: `ax` its length, `az` its height (unit vectors, at right angles). */
  obox(c     ,ax     ,az     ,s     ,col     ,tag      ){P.push({k:'box',c,s,ax,az,col,tag});return o;},
  /* A box hanging from a point in the x–z plane, `len` long in direction `ang` (radians from straight
     down, positive leaning forward), `d` deep and `w` wide. Grips and magazines. */
  hang(x     ,z     ,len     ,ang     ,d     ,w     ,col     ,tag      ,y=0){
   const dx=Math.sin(ang),dz=-Math.cos(ang);
   P.push({k:'box',c:[x+dx*len/2,y,z+dz*len/2],s:[d,w,len],ax:[Math.cos(ang),0,Math.sin(ang)],az:[-dx,0,-dz],col,tag});return o;
  },
  cyl(x0     ,x1     ,y     ,z     ,r     ,c     ,tag      ){P.push({k:'cyl',a:[x0,y,z],b:[x1,y,z],r,col:c,tag});return o;},
  rod(a     ,b     ,r     ,c     ,tag      ){P.push({k:'cyl',a,b,r,col:c,tag});return o;},
  /* A hollow tube along x: a ring of n slabs, r0 at x0 to r1 at x1 (a cone if they differ). */
  tube(x0     ,x1     ,y     ,z     ,r0     ,r1     ,t     ,c     ,n     ,tag      ){P.push({k:'tube',a:[x0,y,z],b:[x1,y,z],r0,r1,t,col:c,n:n||14,tag});return o;},
  disc(x     ,y     ,z     ,r     ,c     ,tag      ){P.push({k:'disc',c:[x,y,z],r,col:c,tag});return o;},
  /* A lens facing along x: `kind` scope | reflex | rear | objective | glass. */
  lens(x     ,y     ,z     ,r     ,kind     ,extra     ){P.push({k:'lens',c:[x,y,z],r,kind,...(extra||{})});return o;}
 }       ;
 return o;
}

/* ---- the furniture common to many ------------------------------------------------------------------- */

/* A Picatinny rail along the top: a strip with its cross-slots. */
function rail(b     ,x0     ,x1     ,z     ,w     ,c      ){
 b.box(x0,x1,0,z+.004,w,.008,c||COL.black);
 for(let x=x0+.004;x<x1-.004;x+=.01)b.box(x,x+.0052,0,z+.0094,w,.0028,c||COL.black);
}
/* A rear sight close to the eye (Living 2 FPS). A few centimetres from the eye it cannot be in focus while the eye is
   on the front sight, so it is not drawn as metal with hard edges — that made the M249's and the M240's rear sight a
   great black block in the middle of the picture, and the MP5's and the G3's drum hid its own hole — but as the eye
   sees it: its outline, blurred by the eye's own focus (gl-world.js works the blur out from the pupil and the two
   distances, so a near aperture is a soft ring and a notch at arm's length nearly sharp), with the hole or the notch
   clear on the sight line. `shape`, in the plane across the sight line (y right, z up, metres): solid `rects`
   [y, z, half-width, half-height] and `discs` [y, z, r], less a `hole` [y, z, r] (`big` the larger aperture, used
   for a zero up to `bigTo` m) or a U `notch` [half-width, depth] down from the sight line. */
function rearSight(b     ,x     ,shape     ){
 let ext=.004;
 for(const r of shape.rects||[])ext=Math.max(ext,Math.abs(r[0])+r[2],Math.abs(r[1])+r[3]);
 for(const d of shape.discs||[])ext=Math.max(ext,Math.abs(d[0])+d[2],Math.abs(d[1])+d[2]);
 b.lens(x,0,0,ext*1.12+.003,'rear',{shape});
 return b;
}
/* The rear sights, from the drawings (EST unless marked; the eye is 7-30 cm behind them, the weapon's `eyeX`). */
const REAR={
 /* The A2 sight in the carry handle or the flat-top's back-up sight: the leaf with its two apertures, 0.200 in for
    0-200 m and 0.070 in for the rest (as quoted, TM 9-1005-319-10), between the handle's two wings. */
 a2:{rects:[[0,-.0012,.0062,.0062],[0,-.0205,.0105,.0125],[-.0108,-.0065,.0022,.0105],[.0108,-.0065,.0022,.0105]],hole:[0,0,.00089],big:.00254,bigTo:200},
 /* The M249's: an aperture in its elevation slide on the back of the top cover, low guards either side. */
 m249:{rects:[[0,-.0015,.0055,.0062],[0,-.0175,.0115,.0095],[-.0098,-.0085,.0018,.0055],[.0098,-.0085,.0018,.0055]],hole:[0,0,.0013]},
 /* The M240's: a tall folding leaf forward of the cover, raised, with the aperture in its slide. */
 m240:{rects:[[0,-.022,.0062,.024],[0,-.0004,.0085,.0048],[0,-.05,.012,.006]],hole:[0,0,.0016]},
 /* The ghost ring of a combat shotgun (M1014, 590A1): a thin ring with a big hole, tall ears either side. */
 ghost:{discs:[[0,0,.0062]],rects:[[-.0122,-.004,.0022,.0115],[.0122,-.004,.0022,.0115],[0,-.0135,.0145,.0045]],hole:[0,0,.0031]},
 /* The HK drum (MP5, G3): seen from behind, the drum turned edge-on, the hole drilled through it near its top. */
 mp5:{rects:[[0,-.0068,.0075,.0113],[0,-.0205,.011,.0035]],hole:[0,0,.0012]},
 g3:{rects:[[0,-.0072,.008,.0118],[0,-.0215,.0115,.004]],hole:[0,0,.0013]},
 /* The AT4's pop-up rear sight: a small ring on a stem. */
 at4:{discs:[[0,0,.0055]],rects:[[0,-.0115,.0018,.0065]],hole:[0,0,.0011]},
 /* The RPG-7's iron rear sight: a blade with a U notch, on its stem. */
 rpg7:{rects:[[0,-.0065,.012,.0065],[0,-.022,.004,.01]],notch:[.0016,.0042]}
};
/* A protected front post with its ears (the AR's), the tip of the post on the sight line. */
function arPost(b     ,x     ,base     ){
 b.box(x-.016,x+.016,0,(base-.026)/2-.002,.017,base+.022,COL.black);       // the tower from the gas block
 b.box(x-.003,x+.003,-.0078,-.012,.0026,.032,COL.black);                       // ears
 b.box(x-.003,x+.003,.0078,-.012,.0026,.032,COL.black);
 b.box(x-.0022,x+.0022,0,-.0125,.0019,.025,COL.dark,'post');                   // the post: its top is z=0
}
/* A hooded post (AK, G3, MP5, PKM): a ring round the post. */
/* (One gun 7.375) `seat`: the top of what it stands on (the barrel, the gas block), which its block is carried down to:
   the ring and its stem hung 6 to 8 mm over the barrel of every gun that has one. */
function hooded(b     ,x     ,r     ,base     ,seat      ){
 b.tube(x-.006,x+.006,0,-.002,r,r,.0022,COL.black,10);
 b.box(x-.003,x+.003,0,(base-.011)/2,.006,Math.abs(base)+.006,COL.black);
 b.box(x-.0018,x+.0018,0,-.009,.0018,.018,COL.dark,'post');
 if(seat!=null){const top=-.002-r+.003;if(seat<top)b.box(x-.008,x+.008,0,(seat+top)/2,.013,top-seat,COL.black);}
}
/* An open notch (AK, pistol, PKM): two blocks with the gap between them on the sight line. */
function notch(b     ,x     ,gap     ,h     ,w     ,depth     ){
 const half=gap/2+w/2;
 b.box(x-depth/2,x+depth/2,-half,-h/2,w,h,COL.black);
 b.box(x-depth/2,x+depth/2,half,-h/2,w,h,COL.black);
 b.box(x-depth/2,x+depth/2,0,-h-.002,gap+w*2,.004,COL.black);
}
/* A folded bipod under the fore-end. */
function bipodFolded(b     ,x     ,z     ,len     ){
 b.rod([x,-.012,z],[x-len,-.016,z-.004],.0055,COL.black,'bipod');
 b.rod([x,.012,z],[x-len,.016,z-.004],.0055,COL.black,'bipod');
 b.box(x-.012,x+.012,0,z+.004,.032,.012,COL.black,'bipod');
}
/* A magazine: a chain of boxes from the bottom of the receiver, curving forward. */
function magazine(b     ,x     ,z     ,depth     ,width     ,len     ,curve     ,col     ,segments     ){
 const n=segments||3;let cx=x,cz=z,a=0;
 for(let i=0;i<n;i++){
  const L=len/n,dx=Math.sin(a),dz=-Math.cos(a);
  b.obox([cx+dx*L/2,0,cz+dz*L/2],[Math.cos(a),0,Math.sin(a)],[-dx,0,-dz],[depth,width,L*1.04],col,'mag');
  cx+=dx*L;cz+=dz*L;a+=curve/n;
 }
 b.box(cx-depth/2-.002,cx+depth/2+.002,0,cz-.004,width+.004,.008,col,'mag');      // the floor plate
}
/* A telescope along the sight line: tube, bells, turrets, rings down to the rail at `railZ`. */
function telescope(b     ,o     ){
 const {x0,x1,tubeR,objR,ocuR,railZ}=o;
 const c=o.col||COL.black,rc=o.ringCol||COL.black;
 const L=x1-x0,ocuL=o.ocuL||L*.24,objL=o.objL||L*.3;
 // Eyepiece: open at the back, the lens just inside it.
 b.tube(x0,x0+ocuL*.55,0,0,ocuR,ocuR,.004,c,24,'scope');
 b.tube(x0+ocuL*.55,x0+ocuL,0,0,ocuR,tubeR+.002,.004,c,14,'scope');
 if(o.eyecup)b.tube(x0-o.eyecup,x0,0,0,ocuR+.003,ocuR+.001,.005,COL.rubber,24,'scope');
 // The main tube.
 b.tube(x0+ocuL,x1-objL,0,0,tubeR,tubeR,.003,c,12,'scope');
 // The objective bell.
 b.tube(x1-objL,x1-objL*.6,0,0,tubeR+.001,objR,.004,c,14,'scope');
 b.tube(x1-objL*.6,x1,0,0,objR,objR,.004,c,16,'scope');
 if(o.shade)b.tube(x1,x1+o.shade,0,0,objR+.001,objR+.001,.003,c,16,'scope');
 // The lenses: the eyepiece is the one that matters.
 b.lens(x0+.004,0,0,ocuR-.0035,'scope');
 b.lens(x1-.004,0,0,objR-.004,'objective');
 // Turrets: elevation on top, windage on the right, parallax or the battery on the left.
 const tx=x0+ocuL+(x1-objL-x0-ocuL)*.5;
 b.cyl(tx-.012,tx+.012,0,tubeR+.004,tubeR*.9,c,'scope');
 b.rod([tx,0,tubeR],[tx,0,tubeR+.026],.0115,c,'scope');
 b.rod([tx,0,tubeR+.022],[tx,0,tubeR+.03],.0135,COL.dark,'scope');
 b.rod([tx,tubeR,0],[tx,tubeR+.024,0],.0115,c,'scope');
 b.rod([tx,tubeR+.02,0],[tx,tubeR+.028,0],.0135,COL.dark,'scope');
 if(o.leftKnob)b.rod([tx,-tubeR,0],[tx,-tubeR-.02,0],.011,c,'scope');
 // Rings and their bases.
 for(const rx of o.rings||[x0+ocuL+.02,x1-objL-.02]){
  b.tube(rx-.009,rx+.009,0,0,tubeR+.004,tubeR+.004,.004,rc,12,'scope');
  b.box(rx-.011,rx+.011,0,(railZ+(-tubeR-.004))/2,.022,Math.max(.004,-tubeR-.004-railZ),rc,'scope');
 }
}
/* On the rail 7.37.19: the sight the man's own kit puts on a weapon that is not a flat-top carbine (attach.ts fitOf):
   an AK's, a PKM's or an SVD's Warsaw side rail, a G3's or an MP5's claw mount, a machine gun's top rail, a precision
   rifle's rail. The sight sits on the sight line (z 0 of the weapon's frame) at its eye relief from his cheek weld; the
   weapon below it by the mount's height (fit, below: the sight line rises from the iron sights' to the sight's), and the
   mount reaches down to the receiver: a side rail's clamp plate on the left of the receiver and its arm over to the
   sight, or the claw's rings. The iron sights stay on the weapon, under it, as on the real one. */
function fittedSight(b     ,s     ,bz     ){
 const o=s.optic;if(!o)return;
 const m=s.mount,base=m==='ak'?bz+.026:m==='claw'?bz+.03:bz+.044;
 if(o.kind==='reflex'&&o.holo)holo(b,o.x0,o.len,base,o.def);
 else if(o.kind==='reflex')reflex(b,o.x0,o.len,base);
 else if(o.body==='acog')acog(b,o.x0,o.len,base,OPT()&&OPT().get(o.id));
 else if(o.body==='specter')specterBody(b,o.x0,o.len,base);
 else telescope(b,{...telAt(s,o.tel),railZ:base});
 const xa=o.kind==='reflex'?o.x0+.02:(telAt(s,o.tel)||{x0:o.x0}).x0+.05,xb=xa+.1;
 if(m==='ak'){
  /* the side rail's clamp on the receiver's left and the arm over the top to the sight */
  b.box(xa,xb,-.022,bz+.012,.006,.05,COL.black,'optic');
  b.box(xa,xb,-.01,base,.03,.006,COL.black,'optic');
  b.rod([xa+.05,-.026,bz+.02],[xa+.05,-.036,bz+.02],.0055,COL.steel,'optic');
 }else if(m==='claw'){
  for(const x of [xa,xb-.02])b.box(x,x+.02,0,(base+bz+.02)/2,.026,Math.max(.006,base-bz-.02),COL.dark,'optic');
 }
}
/* The telescopes' tubes as drawn, m (EST: the proportions of each). */
function telOf(id     ){
 const T     ={mk4lrt:LEU,mk4m3:{x0:0,x1:.36,tubeR:.015,objR:.03,ocuR:.021},pmii525:{x0:0,x1:.4,tubeR:.017,objR:.031,ocuR:.022,ocuL:.085,objL:.12},
  pso1:{x0:0,x1:.3,tubeR:.0135,objR:.018,ocuR:.019,ocuL:.06,objL:.08,eyecup:.022,shade:.03,leftKnob:true},
  p1p78:{x0:0,x1:.17,tubeR:.014,objR:.016,ocuR:.018,ocuL:.05,objL:.045,eyecup:.015},
  hunter:{x0:0,x1:.31,tubeR:.0127,objR:.024,ocuR:.019,ocuL:.07,objL:.09},
  zf424:{x0:0,x1:.24,tubeR:.013,objR:.017,ocuR:.019,ocuL:.06,objL:.06,eyecup:.02},
  g33:{x0:0,x1:.11,tubeR:.016,objR:.016,ocuR:.019,ocuL:.04,objL:.03}};
 return T[id]?{...T[id],col:COL.black}:null;
}
/* Living 2 Scope: the optics from pov-optics.js, when it is loaded (the tests load this file alone). */
const OPT=()=>root.CinderOptics||null;
/* A telescope placed by its eye relief: its eyepiece lens where the eye at a cheek weld (`eyeX`) is the optic's eye
   relief away — a zoom's for the middle of its range, as a shooter mounts it (pov-optics.js mountRelief). */
function telAt(s     ,tel     ){
 const d=OPT()&&s.optic&&OPT().get(s.optic.id);if(!d||!tel)return tel;
 const x0=(s.eyeX||-.09)+OPT().mountRelief(d)/1000-.004,dx=x0-(tel.x0||0);
 return{...tel,x0,x1:(tel.x1||.3)+dx,rings:tel.rings&&tel.rings.map((r     )=>r+dx)};
}
/* The colour of an optic's lit reticle, for the glint of its fibre on the outside. */
const hexOf=(c     )=>'#'+c.map((v     )=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('');
/* A Trijicon ACOG on its TA51 flat-top mount (TA31F, the M150 RCO): a 147 mm body, a 34 mm eyepiece housing, the
   objective housing at the front, the fibre-optic pipe under its cover along the top, the caps of the adjusters, the
   mount's two thumb nuts on the left (EST from the drawings). */
function acog(b     ,x0     ,len     ,railZ     ,o     ){
 const x1=x0+len,c=COL.black;
 b.tube(x0,x0+.036,0,0,.0165,.0165,.004,c,20,'scope');
 b.box(x0+.034,x1-.045,0,-.001,.034,.038,c,'scope');
 b.tube(x1-.048,x1,0,0,.021,.022,.004,c,20,'scope');
 b.box(x0+.05,x1-.03,0,.0235,.013,.009,COL.dark,'scope');
 b.box(x0+.056,x1-.036,0,.0285,.005,.0015,o&&o.chev?hexOf(o.chev):COL.red,'scope');
 const xm=x0+.08;
 b.rod([xm,0,.018],[xm,0,.0255],.0095,c,'scope');b.rod([xm,.018,0],[xm,.0255,0],.0095,c,'scope');
 b.box(x0+.035,x0+.112,0,(railZ-.019)/2,.03,Math.max(.004,-.019-railZ),c,'scope');
 for(const x of [x0+.05,x0+.095])b.rod([x,-.015,railZ+.007],[x,-.029,railZ+.007],.0075,COL.dark,'scope');
 b.lens(x0+.004,0,0,.0125,'scope');
 b.lens(x1-.004,0,0,.016,'objective');
}
/* An Elcan SpecterDR on its own mount: a squared body, a 40 mm eyepiece, the 32 mm objective in its housing, the throw
   lever that turns it from 4x to 1x on the left with the illumination knob behind it (EST from the drawings). */
function specterBody(b     ,x0     ,len     ,railZ     ){
 const x1=x0+len,c=COL.black;
 b.tube(x0,x0+.03,0,0,.02,.02,.004,c,20,'scope');
 b.box(x0+.028,x1-.05,0,-.002,.05,.054,c,'scope');
 b.tube(x1-.056,x1,0,0,.0225,.0235,.004,c,20,'scope');
 b.box(x0+.06,x0+.11,-.03,.002,.012,.024,c,'scope');
 b.rod([x0+.085,-.037,.002],[x0+.085,-.037,-.03],.0042,COL.dark,'scope');
 b.rod([x0+.04,-.025,.014],[x0+.04,-.036,.014],.0095,c,'scope');
 b.rod([x0+.11,0,.025],[x0+.11,0,.032],.009,c,'scope');
 b.box(x0+.04,x0+.15,0,(railZ-.029)/2,.034,Math.max(.004,-.029-railZ),c,'scope');
 for(const x of [x0+.06,x0+.13])b.rod([x,.017,railZ+.008],[x,.03,railZ+.008],.007,COL.dark,'scope');
 b.lens(x0+.004,0,0,.016,'scope');
 b.lens(x1-.004,0,0,.016,'objective');
}
/* An Aimpoint-type reflex sight: a tube with a window at each end, the dot on the front glass. */
function reflex(b     ,x0     ,len     ,railZ     ){
 const r=.0195,x1=x0+len;
 b.tube(x0,x1,0,0,r,r,.0042,COL.black,16,'optic');
 b.lens(x0+.006,0,0,r-.004,'glass');
 b.lens(x1-.006,0,0,r-.004,'reflex');
 // Its mount: a block down to the rail; knobs on the right and on top.
 b.box(x0+.03,x1-.03,0,(railZ-r)/2,.016,Math.max(.004,-r-railZ),COL.black,'optic');
 b.box(x0+.022,x1-.022,0,railZ+.006,.034,.012,COL.black,'optic');
 b.rod([x0+.05,.02,railZ+.006],[x0+.05,.03,railZ+.006],.006,COL.steel,'optic');
 b.rod([x0+len*.55,r-.002,0],[x0+len*.55,r+.012,0],.0085,COL.black,'optic');
 b.rod([x0+len*.55,0,r-.002],[x0+len*.55,0,r+.012],.0085,COL.black,'optic');
 // The front flip cap, open and lying forward; the rear one is off.
 b.obox([x1+.012,0,r+.004],[Math.cos(.35),0,Math.sin(.35)],[-Math.sin(.35),0,Math.cos(.35)],[.03,.03,.003],COL.rubber,'optic');
}

/* ---- the families ------------------------------------------------------------------------------------- */

/* The AR: M4, the suppressed carbine, the M4 with a grenade launcher under it, the SR-25 (M110). */
/* On the rail 7.37.19: a holographic sight (EOTech EXPS3): a square hood with its window over a base block, its ring and
   dot projected at infinity (the reflex lens with a ring: gl-world.js). */
function holo(b     ,x0     ,len     ,railZ     ,o     ){
 const x1=x0+len,w=.034,h=.03;
 b.box(x0,x1,0,h/2+.002,w+.006,.004,COL.black,'optic');
 b.box(x0,x1,-w/2-.002,0,.004,h,COL.black,'optic');b.box(x0,x1,w/2+.002,0,.004,h,COL.black,'optic');
 b.box(x0-.006,x1,0,-h/2-.006,w+.008,.012,COL.black,'optic');
 b.box(x0+.01,x1-.01,0,(railZ-h/2-.012)/2,.03,Math.max(.004,-h/2-.012-railZ),COL.black,'optic');
 b.rod([x0+.01,.026,-h/2],[x0+.01,.034,-h/2],.006,COL.steel,'optic');
 b.lens(x1-.008,0,0,.014,'reflex',{dot:(o&&o.dot||1)*Math.PI/10800,ring:(o&&o.ring||0)*Math.PI/21600});
}

function arBuild(s     ){
 const b     =builder(),bz=-s.sightH,K=s.k||1,dark=s.furniture||COL.black;
 const recF=.11*K,recB=-.074*K;
 // Upper receiver, rail, charging handle, ejection port, forward assist.
 b.box(recB,recF,0,bz+.0145,.028*K,.039*K,COL.black);
 rail(b,recB,recF,bz+.034*K,.021);
 b.box(recB-.016,recB+.004,0,bz+.031*K,.034,.009,COL.black,'charge');
 b.box(.0,.065*K,.0145*K,bz+.008,.002,.02,COL.dark);
 /* (7.6) the bolt carrier's bright flank in the ejection port, behind the open dust cover: it runs back with each shot
    and stays back on an empty magazine (gl-world.js partXf) */
 b.box(.004*K,.06*K,.0158*K,bz+.008,.0012,.014,COL.steel,'bolt');
 b.cyl(-.032*K,-.006*K,.016*K,bz+.022*K,.0065,COL.black);
 // Lower receiver, magazine well, trigger guard, trigger.
 b.box(-.055*K,.1*K,0,bz-.025*K,.027*K,.04*K,COL.black);
 b.box(.03*K,.098*K,0,bz-.055*K,.029*K,.022,COL.black);
 b.box(-.004,.05*K,0,bz-.072*K,.019,.004,COL.black);
 b.box(.044*K,.05*K,0,bz-.06*K,.006,.026,COL.black);
 b.box(.008*K,.013*K,0,bz-.045*K-.0105,.004,.022,COL.dark,'trigger');
 // Pistol grip.
 b.hang(-.03*K,bz-.045*K,.098*K,-.36,.034,.027,dark);
 // Magazine.
 if(s.mag==='sr25')magazine(b,.066*K,bz-.062*K,.07,.026,.115,.02,COL.black,2);
 else magazine(b,.064*K,bz-.062*K,.062,.023,.17,.26,s.magCol||COL.park,3);
 // Buffer tube and stock.
 /* (One gun 7.375) the stock's parts are marked: a sliding one (`stock`, on its `tube`) is run in to the shoulder the pose
    gives it, a fixed one (`stockF`) made that long (fitStock below) */
 b.cyl(-.3*K,recB,0,bz+.012*K,.0145,COL.black,'tube');
 if(s.stock==='sr25'||s.stock==='a2'){
  b.box(-.37*K,-.07*K,0,bz+.005*K,.036,.05*K,dark,'stockF');
  b.obox([-.31*K,0,bz-.045*K],[Math.cos(.3),0,Math.sin(.3)],[-Math.sin(.3),0,Math.cos(.3)],[.13*K,.034,.04],dark,'stockF');
  b.box(-.385*K,-.365*K,0,bz-.02*K,.04,.115*K,COL.rubber,'stockF');
  if(s.cheek)b.box(-.3*K,-.15*K,0,bz+.038*K,.032,.016,dark,'stockF');
 }else{
  b.box(-.315*K,-.205*K,0,bz+.0,.036,.065,dark,'stock');
  b.obox([-.27*K,0,bz-.055],[Math.cos(.28),0,Math.sin(.28)],[-Math.sin(.28),0,Math.cos(.28)],[.095,.034,.04],dark,'stock');
  b.box(-.335*K,-.315*K,0,bz-.025,.04,.125,COL.rubber,'stock');
 }
 // Fore-end.
 const hg0=recF,hg1=s.hgEnd;
 if(s.handguard==='free'){
  b.tube(hg0,hg1,0,bz,.028*K,.028*K,.006,dark,12);
  rail(b,hg0,hg1,bz+.028*K,.021,dark);
 }else{
  b.box(hg0,hg1,0,bz,.05,.052,dark);
  rail(b,hg0,hg1,bz+.026,.021,dark);
  for(const sy of [-1,1])b.box(hg0+.01,hg1-.01,sy*.027,bz,.006,.02,dark);
  b.box(hg0+.01,hg1-.01,0,bz-.03,.021,.008,dark);
 }
 // Barrel, front sight or gas block, muzzle.
 b.cyl(hg1-.01,s.muzzle-(s.can?s.can:(s.flash||.05)),0,bz,.0095*K,COL.park);
 if(s.fsb)arPost(b,s.fsb,bz);
 else b.box(hg1+.004,hg1+.024,0,bz+.009,.022,.02,COL.black);
 if(s.can)b.cyl(s.muzzle-s.can,s.muzzle,0,bz,.0195,COL.dark,'can');
 else{b.cyl(s.muzzle-(s.flash||.05),s.muzzle,0,bz,.011*K,COL.black);b.cyl(s.muzzle-.006,s.muzzle,0,bz,.0115*K,COL.dark);}
 // Under-barrel grenade launcher.
 if(s.m203){
  b.cyl(hg0+.02,hg1+.13,0,bz-.058,.024,COL.od);
  b.box(hg0+.0,hg0+.09,0,bz-.04,.04,.03,COL.od);
  b.hang(hg0+.03,bz-.07,.05,-.1,.016,.02,COL.black);
 }
 // Sights.
 if(s.optic&&s.optic.kind==='reflex'&&s.optic.holo){holo(b,s.optic.x0,s.optic.len,bz+.044,s.optic.def);}
 else if(s.optic&&s.optic.kind==='reflex'){reflex(b,s.optic.x0,s.optic.len,bz+.044);b.box(-.02,.016,0,bz+.049,.022,.008,COL.black);}
 else if(s.optic&&s.optic.behind){reflex(b,.05,.12,bz+.044);telescope(b,{...telAt(s,s.optic.tel),railZ:bz+.044*K});}
 else if(s.optic&&s.optic.kind==='scope'&&s.optic.body==='acog')acog(b,s.optic.x0,s.optic.len,bz+.034*K+.008,OPT()&&OPT().get(s.optic.id));
 else if(s.optic&&s.optic.kind==='scope'&&s.optic.body==='specter')specterBody(b,s.optic.x0,s.optic.len,bz+.034*K+.008);
 else if(s.optic&&s.optic.kind==='scope'){telescope(b,{...telAt(s,s.optic.tel),railZ:bz+.044*K});}
 else rearSight(b,0,s.rear||REAR.a2);
 if(s.bipod)bipodFolded(b,hg1-.02,bz-.036*K,.19);
 return b.parts;
}

/* The Kalashnikov: the rear sight is on the trunnion, in front of the receiver; the eye is a long way
   behind it. AK-74M and AK-103 (and the RPD, which is a Kalashnikov in nothing but its sights). */
function akBuild(s     ){
 const b     =builder(),bz=-s.sightH,fur=s.furniture||COL.black;
 // Receiver and dust cover, behind the rear sight block.
 b.box(-.24,-.01,0,bz-.004,.03,.05,COL.park);
 b.obox([-.125,0,bz+.025],[1,0,0],[0,0,1],[.23,.028,.016],COL.park,'cover');
 b.cyl(-.24,-.012,0,bz+.026,.0135,COL.park);
 b.box(-.03,.02,0,bz+.012,.032,.045,COL.park);                    // rear sight block
 // The tangent leaf and its notch.
 b.obox([.0,0,-.011],[1,0,0],[0,0,1],[.06,.018,.006],COL.black);
 if(!s.sightFitted)notch(b,.025,.0024,.006,.006,.004);
 // Charging handle on the right.
 b.rod([-.07,.015,bz+.004],[-.07,.04,bz+.004],.006,COL.steel,'charge');
 // Gas tube and upper handguard, lower handguard, barrel, front post, muzzle.
 b.box(.02,.2,0,bz+.03,.026,.026,fur);
 b.box(.02,.18,0,bz-.006,.042,.04,fur);
 b.cyl(.18,s.muzzle-s.brake,0,bz,.0095,COL.park);
 b.box(.31,.335,0,bz+.012,.018,.03,COL.park);
 hooded(b,s.sightR,.009,bz+.024,bz+.0085);
 b.cyl(s.muzzle-s.brake,s.muzzle,0,bz,.012,COL.park);
 /* (One gun 7.375) the cleaning rod under the barrel, the selector on the right of the receiver, the trigger */
 b.cyl(.18,s.muzzle-s.brake-.015,0,bz-.0125,.003,COL.steel);
 b.box(-.14,-.06,.0158,bz-.01,.0014,.009,COL.dark);
 b.box(-.122,-.117,0,bz-.039,.005,.02,COL.dark,'trigger');
 // Grip, guard, magazine (well curved), stock.
 b.hang(-.17,bz-.03,.1,-.32,.032,.026,fur);
 b.box(-.16,-.08,0,bz-.04,.018,.004,COL.park);
 magazine(b,-.065,bz-.03,.055,.024,.2,.55,s.magCol||COL.plum,4);
 if(s.stock==='wood'){b.obox([-.39,0,bz-.03],[Math.cos(.22),0,Math.sin(.22)],[-Math.sin(.22),0,Math.cos(.22)],[.325,.038,.07],fur,'stockF');b.box(-.56,-.54,0,bz-.06,.042,.12,COL.rubber,'stockF');}
 else{b.obox([-.39,0,bz-.025],[Math.cos(.2),0,Math.sin(.2)],[-Math.sin(.2),0,Math.cos(.2)],[.325,.034,.06],fur,'stockF');b.box(-.56,-.545,0,bz-.055,.04,.11,COL.rubber,'stockF');}
 if(s.sightFitted)fittedSight(b,s,bz);
 return b.parts;
}

/* ---- the belt-fed guns (One gun 7.375) ---------------------------------------------------------------------------

   Each is laid out along its own length from where the pose holds it (its butt in his shoulder, his hand on its grip:
   ragdoll.ts GUNS, gripHand), so the gun his mates see is the gun he sees. The M249's aperture is on the back of its
   feed cover and lifts with it. The M240's leaf stands in its bracket on the back of the receiver, BEHIND the feed
   cover, 16 cm from the eye: it was drawn at the front of the receiver with 31 cm of receiver behind it, which made
   a gun 11 cm longer than the battle's with its grip under the butt. The PKM's and the RPD's tangent leaf lies on the
   block ahead of the cover, its notch at the back end of it. Every sight stands on the gun: its base is carried down
   to the cover or the receiver under it (the M249's hung 25 mm over its receiver and the PKM's notch 22 mm).

   THE BELT is its rounds, each a case, a bullet and the link round it, a pitch apart along the belt's run: across the
   feed tray under the cover, over the tray's lip and down to the mouth of its box (beltPath, in the plane across the
   gun). Slot j is the j-th round from the gun. What is in it is the battle's count (gl-world.ts partXf: the rounds
   left in the gun, so the belt's end comes up out of the box and into the gun as it runs dry; one round in four a
   tracer, as the battle fires them, fall-of-shot.ts), and the belt is drawn across by the gun's own cycle (actions.ts
   `lag`). A PKM's or an RPD's belt does not come apart: the empty belt comes out of the other side of the tray and
   hangs there, a link longer for every round fired (`beltOut`).

   The receiver's wall on the side the cases leave by is built round its port, with the bolt inside: these guns fire
   from an open bolt, so the port is empty while the bolt is held back, and the bolt is seen in it only as each round
   goes (actions.ts `shut`). */
/* The rounds as drawn, m: the case's length and radius, how far the bullet stands out of it, the links' pitch (the
   figures actions.ts feeds the belt by), the case's metal (brass; a PKM's bimetal, an RPD's lacquered steel) and the
   colour of a tracer's tip (orange on an M856 or an M62, green on a Soviet T-46 or T-45). EST from the cartridges'
   drawings. */
const BELT     ={
 m249:{L:.045,r:.0048,nose:.012,pitch:.012,col:COL.brass,tip:'#c4622a'},
 m240b:{L:.051,r:.006,nose:.02,pitch:.015,col:COL.brass,tip:'#c4622a'},
 pkm:{L:.054,r:.0062,nose:.023,pitch:.018,col:'#8a6a44',tip:'#4c7a3a',whole:true},
 rpd:{L:.039,r:.0057,nose:.017,pitch:.013,col:'#6b6748',tip:'#4c7a3a',whole:true}
};
const BULLET='#9a6843';
/* A belt's run in the plane across the gun (y to its right, z up), from the middle of the feed tray (slot 0, the round
   over the bolt) out to the tray's lip on the side `sd` it feeds from, round the lip and down to the mouth of its box,
   and on into the box: sampled every 2 mm of its length, so a place along it is two samples and their mean. `sLip` and
   `sMouth`: how far along it the corner ends and the box begins. */
function beltPath(sd     ,yL     ,zT     ,yM     ,zM     ,tail     ){
 const B=[sd*yL,zT],M=[sd*yM,zM],bm=Math.hypot(M[0]-B[0],M[1]-B[1])||1e-6,dy=(M[0]-B[0])/bm,dz=(M[1]-B[1])/bm;
 const rc=Math.min(.014,yL*.5,bm*.4),P0=[B[0]-sd*rc,zT],P2=[B[0]+dy*rc,B[1]+dz*rc],E=[M[0]+dy*tail,M[1]+dz*tail];
 const pts       =[];
 for(let i=0;i<40;i++){const t=i/40;pts.push([P0[0]*t,zT]);}
 for(let i=0;i<40;i++){const t=i/40,u=1-t;pts.push([u*u*P0[0]+2*u*t*B[0]+t*t*P2[0],u*u*P0[1]+2*u*t*B[1]+t*t*P2[1]]);}
 const nLip=pts.length;
 for(let i=0;i<=80;i++){const t=i/80;pts.push([P2[0]+(E[0]-P2[0])*t,P2[1]+(E[1]-P2[1])*t]);}
 /* resampled at even steps of its own length */
 const ds=.002,Y=[pts[0][0]],Z=[pts[0][1]];let acc=0,sLip=0,need=ds;
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],c=pts[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]);
  while(l>0&&acc+l>=need){const t=(need-acc)/l;Y.push(a[0]+(c[0]-a[0])*t);Z.push(a[1]+(c[1]-a[1])*t);need+=ds;}
  acc+=l;if(i===nLip)sLip=acc;
 }
 return{ds,Y,Z,len:(Y.length-1)*ds,sLip,sMouth:sLip+bm-rc,sd};
}
/* Where the belt is `s` metres along its run, and which way it runs there: [y, z, ty, tz] into `o`. */
function beltAt(R     ,s     ,o     ){
 const n=R.Y.length-1,f=Math.max(0,Math.min(n-1e-6,s/R.ds)),i=Math.floor(f),t=f-i;
 const ty=R.Y[i+1]-R.Y[i],tz=R.Z[i+1]-R.Z[i],l=Math.hypot(ty,tz)||1;
 o[0]=R.Y[i]+ty*t;o[1]=R.Z[i]+tz*t;o[2]=ty/l;o[3]=tz/l;
 /* past either end it runs straight on */
 if(s<0){o[0]+=o[2]*s;o[1]+=o[3]*s;}else if(s>R.len){o[0]+=o[2]*(s-R.len);o[1]+=o[3]*(s-R.len);}
 return o;
}
/* A bar between two points of the gun's own upright plane (a stock's rail, a handle's post). */
function beam(b     ,x0     ,z0     ,x1     ,z1     ,w     ,h     ,col     ,tag      ,y=0){
 const l=Math.hypot(x1-x0,z1-z0)||1e-6,c=(x1-x0)/l,sn=(z1-z0)/l;
 b.obox([(x0+x1)/2,y,(z0+z1)/2],[c,0,sn],[-sn,0,c],[l,w,h],col,tag);
}
function mgBuild(s     ){
 const b     =builder(),bz=-s.sightH,rb=s.recB,rf=s.recF,hw=(s.recW||.05)/2,rt=bz+(s.recTop??.026),rl=bz+(s.recBot??-.034);
 const sd=s.feedRight?1:-1,ps=s.portSide||0,fur=s.wood?COL.woodDark:COL.black,H=s.held;
 const butt=H?Math.max(rb-.36,Math.min(rb-.14,H.butt)):rb-.25,mid=(rt+rl)/2,rh=rt-rl;
 /* The receiver. On the side its cases leave by, the wall is four pieces round the port and the bolt's flank lies
    inside it, built forward on the round (the drawing holds it back out of sight: partXf). */
 if(ps&&s.port){
  const [p0,p1,pz,ph]=s.port,wl=.004,yi=ps*(hw-wl/2),zt=bz+pz+ph/2,zb=bz+pz-ph/2;
  b.box(rb,rf,-ps*wl/2,mid,hw*2-wl,rh,COL.black);
  b.box(rb,p0,yi,mid,wl,rh,COL.black);b.box(p1,rf,yi,mid,wl,rh,COL.black);
  b.box(p0,p1,yi,(rt+zt)/2,wl,rt-zt,COL.black);b.box(p0,p1,yi,(zb+rl)/2,wl,zb-rl,COL.black);
  b.box(p0+.002,p1-.003,ps*(hw-wl+.0012),bz+pz,.0016,ph-.003,COL.steel,'bolt');
 }else b.box(rb,rf,0,mid,hw*2,rh,COL.black);
 /* The feed cover, hinged at its front, its pin across the receiver; the cocking handle in its slot on the right. */
 const [c0,c1]=s.cover,ct=rt+.016;
 b.box(c0,c1,0,rt+.008,hw*2+.005,.016,COL.black,'cover');s.coverHinge=[c1,0,ct];
 b.rod([c1+.004,-hw-.003,rt+.005],[c1+.004,hw+.003,rt+.005],.0045,COL.dark);
 if(s.cock!=null){
  b.box(s.cock-.07,s.cock+.012,hw+.0008,bz+.004,.0016,.008,COL.dark);
  b.rod([s.cock,hw,bz+.004],[s.cock,hw+.022,bz+.004],.0052,COL.black,'charge');
 }
 /* The rear sight, on what carries it. With a sight fitted on the rail the irons are left folded: their base alone. */
 if(s.rearOn==='cover'){
  /* on the back of the cover (the M249): its foot down to the cover, and both lift with it */
  if(!s.sightFitted){rearSight(b,0,s.rear);b.parts[b.parts.length-1].tag='cover';}
  b.box(-.012,.011,0,(ct-.0255)/2,.016,-.0255-ct,COL.black,'cover');
 }else if(s.rearOn==='leaf'){
  /* a folding leaf in its bracket on the receiver behind the cover (the M240): the bracket's floor and its two ears */
  if(!s.sightFitted)rearSight(b,0,s.rear);
  b.box(-.014,.016,0,rt+.003,.032,.006,COL.black);
  for(const sy of [-1,1])b.box(-.01,.012,sy*.0138,rt+.014,.0036,.028,COL.black);
 }else{
  /* a tangent leaf on its block ahead of the cover (the PKM, the RPD): the notch at the back end of the leaf, the
     slide with its two catches part way along it */
  const tl=s.tangent||.09;
  notch(b,0,.003,.008,.007,.006);
  b.box(.0,tl,0,-.0145,.011,.005,COL.black);
  b.box(-.004,tl+.014,0,(rt-.017)/2,.022,-.017-rt,COL.black);
  b.box(tl*.3,tl*.3+.009,0,-.0145,.02,.007,COL.dark);
  b.rod([tl+.006,-.012,-.019],[tl+.006,.012,-.019],.004,COL.dark);
 }
 /* The barrel in its socket, the flash hider, the gas cylinder under it and the block that joins them, the heat
    shield over it and the hand guard under it where the gun has them. */
 const br=s.barrelR||.012;
 b.cyl(rf-.01,s.muzzle-s.hider,0,bz,br,COL.park);
 b.cyl(rf-.004,rf+.03,0,bz,br+.005,COL.black);
 b.cyl(s.muzzle-s.hider,s.muzzle,0,bz,br+.0022,COL.black);
 b.cyl(rf-.012,s.gasX,0,bz-s.gasZ,.0095,COL.park);
 b.box(s.gasX-.014,s.gasX+.012,0,bz-s.gasZ/2,.022,s.gasZ+.014,COL.black);
 if(s.shield)b.box(s.shield[0],s.shield[1],0,bz+.014,.034,.017,COL.black);
 if(s.guard)b.box(s.guard[0],s.guard[1],0,bz-s.gasZ-.003,.046,.038,s.wood?COL.wood:COL.black);
 /* The carrying handle on the barrel: two posts and the bar across them. Built standing, as he carries the gun by
    it; the drawing lays it over to the side away from the belt to shoot (gl-world.ts partXf: it stood through the
    sight picture, on the PKM the biggest thing in the sights). */
 if(s.handle){
  const [h0,h1,hz]=s.handle;
  for(const x of [h0+.008,h1-.008])b.rod([x,0,bz+br-.002],[x,0,bz+hz],.0055,COL.black,'handle');
  b.rod([h0,0,bz+hz],[h1,0,bz+hz],.0085,s.wood?COL.woodDark:COL.black,'handle');
 }
 /* The front sight: a post between two ears on its block, or a post in a hood. */
 const fs=s.sightR;
 if(s.front==='hood')hooded(b,fs,.011,bz+.028,bz+br-.002);
 else{
  b.box(fs-.009,fs+.009,0,(bz+br-.004-.015)/2,.014,-.015-(bz+br-.004),COL.black);
  b.box(fs-.002,fs+.002,0,-.008,.002,.016,COL.dark,'post');
  for(const sy of [-1,1])b.box(fs-.0045,fs+.0045,sy*.0078,-.0085,.0026,.017,COL.black);
 }
 /* The pistol grip, the trigger in its guard. */
 const gx=s.grip[0]+.02;
 b.hang(gx,rl,.1,-.34,.034,.028,fur);
 b.box(gx-.004,gx+.088,0,rl-.04,.014,.003,COL.black);
 b.box(gx+.084,gx+.088,0,rl-.02,.014,.042,COL.black);
 b.box(gx+.04,gx+.045,0,rl-.013,.005,.026,COL.dark,'trigger');
 /* The stock, to the shoulder the pose gives it. */
 const wd=s.wood?COL.wood:COL.black;
 if(s.stock==='skeleton'){
  /* the PKM's: two rails of laminate, the upper one to the top of the butt and the lower from the grip to its toe,
     the hole between them */
  beam(b,butt+.012,bz-.014,rb+.004,bz+.004,.032,.026,wd);
  beam(b,butt+.012,bz-.098,rb+.004,rl+.006,.03,.024,wd);
  b.box(butt+.004,butt+.03,0,bz-.056,.034,.118,wd);
  b.box(butt,butt+.005,0,bz-.056,.036,.122,COL.metal);
 }else if(s.stock==='club'){
  /* the RPD's: a wooden butt dropping from the receiver, deeper at the shoulder */
  beam(b,butt+.008,bz-.03,rb+.004,bz-.002,.036,.044,wd);
  beam(b,butt+.008,bz-.075,rb-.06,bz-.03,.034,.04,wd);
  b.box(butt,butt+.012,0,bz-.052,.038,.11,COL.metal);
 }else{
  const tall=s.stock==='m240';
  b.box(butt+.016,rb,0,bz+(tall?-.004:.002),.04,tall?.056:.05,COL.black);
  beam(b,butt+.02,bz-(tall?.085:.07),rb-.02,rl+.012,.036,.036,COL.black);
  b.box(butt,butt+.02,0,bz-(tall?.04:.03),.044,tall?.14:.125,COL.rubber);
 }
 /* What its belt comes out of: a box under the receiver (the M249's 200, the PKM's 100), a pouch hung on its side
    (the M240's 50) or a drum (the RPD's), with the collar the belt leaves by. */
 const Bt=BELT[s.belt]||BELT.m249,fx=s.feedX,zT=rt+.006,my=sd*s.mouth[0],mz=bz+s.mouth[1];
 if(s.drum){
  const [dx,dr,dt]=s.drum,dzc=rl-dr-.002;
  b.tube(dx-dt/2,dx+dt/2,0,dzc,dr,dr,.004,s.boxCol||COL.odDark,16,'box');
  for(const x of [dx-dt/2+.002,dx+dt/2-.002])for(const a of [0,Math.PI/4])b.obox([x,0,dzc],[1,0,0],[0,Math.cos(a),Math.sin(a)],[.003,dr*1.82,dr*1.82],s.boxCol||COL.odDark,'box');
  b.box(dx-.02,dx+.02,0,rl-.004,.03,.012,COL.black,'box');
 }else{
  const [x0,x1,yc,w,zt,h]=s.box;
  b.box(x0,x1,sd*yc,bz+zt-h/2,w,h,s.boxCol||COL.od,'box');
  b.box(x0+.004,x1-.004,sd*yc,bz+zt+.002,w+.004,.006,COL.odDark,'box');
 }
 b.box(fx-Bt.L/2-.004,fx+Bt.L/2+Bt.nose,my,mz+.002,Bt.pitch*1.7,.007,COL.dark,'box');
 /* the tray's lip the belt comes in over, and the belt */
 b.box(fx-Bt.L/2-.006,fx+Bt.L/2+Bt.nose*.7,sd*(hw+.008),zT-Bt.r-.0022,.018,.0028,COL.park);
 const R=beltPath(sd,hw+.012,zT,s.mouth[0],mz,Bt.pitch*2.4),n=Math.floor(R.sMouth/Bt.pitch)+2,o=[0,0,0,0];
 const put=(q     ,j        ,tip          )=>{q.tag='belt';q.j=j;if(tip)q.tip=true;b.parts.push(q);};
 const xa=fx-Bt.L/2,xm=fx+Bt.L/2,xn=xm+Bt.nose;
 for(let j=1;j<=n;j++){
  beltAt(R,j*Bt.pitch,o);const y=o[0],z=o[1];
  put({k:'cyl',a:[xa+Bt.r,y,z],b:[xm-.003,y,z],r:Bt.r,col:Bt.col},j);
  put({k:'cyl',a:[xm-.004,y,z],b:[xn-Bt.r*.6,y,z],r:Bt.r*.6,col:BULLET},j);
  put({k:'cyl',a:[xn-.009,y,z],b:[xn-Bt.r*.62,y,z],r:Bt.r*.64,col:Bt.tip},j,true);
  put({k:'box',c:[fx+.003,y,z],ax:[1,0,0],az:[0,-o[3],o[2]],s:[.017,Bt.pitch*.97,Bt.r*2+.0018],col:COL.park},j);
 }
 s.beltRun={...R,x:fx,pitch:Bt.pitch,n,r:Bt.r};
 /* the empty belt out of the other side, where the belt stays whole: its links alone, hanging from the tray's far lip */
 if(Bt.whole){
  const Q=beltPath(-sd,hw+.01,zT,hw+.016,zT-.2,.02),m=9;
  b.box(fx-Bt.L/2-.004,fx+Bt.L/2+.004,-sd*(hw+.006),zT-Bt.r-.002,.014,.0028,COL.park);
  for(let k=1;k<=m;k++){
   beltAt(Q,(k+1)*Bt.pitch,o);
   b.parts.push({k:'box',c:[fx+.003,o[0],o[1]],ax:[1,0,0],az:[0,-o[3],o[2]],s:[.03,Bt.pitch*.97,Bt.r*2+.0012],col:COL.park,tag:'beltOut',j:k});
  }
  s.beltOut={...Q,x:fx,pitch:Bt.pitch,n:m};
 }
 bipodFolded(b,s.bipodX,bz-br-.004,.24);
 if(s.sightFitted)fittedSight(b,s,bz);
 return b.parts;
}

/* A bolt-action precision rifle or a semi-automatic marksman's rifle on a chassis. */
function sniperBuild(s     ){
 const b     =builder(),bz=-s.sightH,fur=s.furniture||COL.od;
 b.box(-.07,.15,0,bz,.032,.042,COL.park);
 rail(b,-.07,.25,bz+.02,.021,COL.black);
 /* The turn-bolt's handle on the right, lifted and drawn back by the hand after every shot, and the bolt's body, inside
    the receiver until it is drawn back out of it (Working parts 7.7.1); a self-loader's carrier in its port. */
 if(s.bolt){
  b.rod([.0,.012,bz+.008],[-.012,.06,bz-.02],.0045,COL.steel,'bolt');b.disc(-.013,.062,bz-.022,.009,COL.black,'bolt');
  b.cyl(-.06,.13,0,bz+.004,.0095,COL.steel,'boltBody');s.boltKnob=[-.013,.062,-.022];
 }else{b.box(.04,.1,.017,bz+.005,.004,.016,COL.dark);b.box(.046,.094,.0178,bz+.005,.0012,.012,COL.steel,'bolt');}
 b.box(.15,s.hgEnd,0,bz-.004,.05,.05,fur);
 for(const sy of [-1,1])b.box(.17,s.hgEnd-.02,sy*.026,bz-.004,.004,.018,COL.black);
 b.cyl(s.hgEnd,s.muzzle-s.brake,0,bz,s.barrelR||.011,COL.park);
 b.cyl(s.muzzle-s.brake,s.muzzle,0,bz,s.brakeR||.017,COL.black);
 b.hang(-.03,bz-.03,.105,-.3,.036,.028,COL.black);
 b.box(-.02,.06,0,bz-.035,.02,.004,COL.black);
 magazine(b,.06,bz-.03,.075,.03,s.magLen||.09,0,COL.black,1);
 // A chassis stock: spine, cheek rest, butt.
 /* (One gun 7.375) the cheek rest stands on its two posts and the butt hook hangs on its strut (they hung 11 and 13 mm
    clear of the spine); the stock is made the length the pose holds it at (fitStock) */
 b.box(-.43,-.07,0,bz-.01,.036,.04,fur,'stockF');
 b.box(-.4,-.15,0,bz+.032,.034,.022,fur,'stockF');
 for(const x of [-.36,-.2])b.box(x,x+.016,0,bz+.016,.012,.014,COL.black,'stockF');
 b.obox([-.35,0,bz-.07],[Math.cos(.15),0,Math.sin(.15)],[-Math.sin(.15),0,Math.cos(.15)],[.13,.032,.03],fur,'stockF');
 b.box(-.41,-.39,0,bz-.046,.028,.036,fur,'stockF');
 b.box(-.45,-.43,0,bz-.03,.042,.14,COL.rubber,'stockF');
 if(s.bipod)bipodFolded(b,s.hgEnd-.03,bz-.03,.22);
 if(s.sightFitted)fittedSight(b,s,bz);else telescope(b,{...telAt(s,s.tel),railZ:bz+.03});
 return b.parts;
}

/* The SVD, with the PSO-1 on its side mount: the scope's axis is the sight line, the bore below and to
   the right of it. */
function svdBuild(s     ){
 /* (One gun 7.375) Laid out again. The PSO-1's eyepiece (the origin) stands over the back of the receiver, a little
    behind the grip: the receiver, the grip and the stock were drawn 19 cm behind it, a rifle 1.52 m long whose grip
    was under the firer's chin, and its telescope's rings stood on nothing (the mount stopped short of them). `o`: where
    the back of the receiver is. */
 const b     =builder(),bz=-s.sightH,by=.016,o=-.06;
 b.box(o,o+.27,by,bz,.03,.05,COL.park);
 b.box(o+.01,o+.25,by,bz+.03,.026,.014,COL.park,'cover');
 /* Working parts 7.7.1: the carrier's flank in the port and its handle on the right, both back with every shot (the
    handle is part of the carrier, as a Kalashnikov's is); held back on the last round */
 b.box(o+.12,o+.17,by+.0155,bz+.008,.0012,.012,COL.steel,'bolt');
 b.rod([o+.165,by+.016,bz+.012],[o+.165,by+.038,bz+.012],.005,COL.steel,'charge');
 b.box(o+.27,o+.51,by,bz+.002,.046,.05,COL.wood);
 b.cyl(o+.5,s.muzzle-.08,by,bz,.0105,COL.park);
 b.cyl(s.muzzle-.08,s.muzzle,by,bz,.012,COL.park);
 b.box(o+.56,o+.585,by,bz+.012,.016,.034,COL.park);
 b.box(s.muzzle-.105,s.muzzle-.085,by,bz+.016,.014,.04,COL.park);
 b.hang(o+.1,bz-.024,.11,-.25,.034,.026,COL.wood,null,by);
 b.box(o+.11,o+.19,by,bz-.05,.016,.004,COL.park);
 b.box(o+.186,o+.19,by,bz-.037,.016,.026,COL.park);
 b.box(o+.145,o+.15,by,bz-.036,.005,.022,COL.dark,'trigger');
 {const m0=b.parts.length;magazine(b,o+.215,bz-.024,.06,.026,.11,.12,COL.black,2);for(let i=m0;i<b.parts.length;i++)b.parts[i].c[1]=by;}
 // The thumbhole stock and its cheek rest.
 b.box(o-.37,o+.03,by,bz+.005,.036,.04,COL.wood,'stockF');
 b.box(o-.27,o-.07,by,bz+.034,.03,.022,COL.woodDark,'stockF');
 b.obox([o-.25,by,bz-.066],[Math.cos(.05),0,Math.sin(.05)],[-Math.sin(.05),0,Math.cos(.05)],[.25,.036,.06],COL.wood,'stockF');
 b.box(o-.39,o-.37,by,bz-.035,.04,.13,COL.rubber,'stockF');
 // The side rail on the left of the receiver and the mount reaching up and over to the telescope's two rings.
 b.box(o+.08,o+.27,by-.018,bz+.02,.006,.03,COL.black);
 b.box(o+.1,o+.27,(by-.022)/2-.004,-.032,.03,.012,COL.black);
 b.box(o+.1,o+.27,by-.024,(bz+.02-.03)/2,.006,-.03-(bz+.02)+.012,COL.black);
 if(s.sightFitted)fittedSight(b,s,bz);else telescope(b,{...telAt(s,{x0:0,x1:.3,tubeR:.0135,objR:.018,ocuR:.019,ocuL:.06,objL:.08,eyecup:.022,shade:.03,rings:[.09,.19],leftKnob:true,col:COL.black}),railZ:-.03});
 return b.parts;
}

/* An MP5: the drum rear sight at the origin, the hooded post at the front. */
function mp5Build(s     ){
 const b     =builder(),bz=-s.sightH;
 /* The receiver starts at the drum, under it (it reached back past the eye, and its round end filled the sights). */
 b.box(-.012,.25,0,bz+.004,.034,.045,COL.black);
 b.cyl(.004,.25,0,bz+.012,.016,COL.black);
 b.cyl(.2,.33,0,bz+.025,.0085,COL.black);
 b.box(.2,.32,0,bz-.012,.044,.04,COL.black);
 b.cyl(.32,.39,0,bz,.009,COL.park);
 b.cyl(.37,.395,0,bz,.011,COL.black);
 hooded(b,.34,.01,bz+.04,bz+.008);
 // The drum, seen by the eye a few centimetres behind it.
 if(!s.sightFitted)rearSight(b,0,REAR.mp5);
 /* Working parts 7.7.1: the bolt in the port on the right, back with every shot; the cocking handle forward on the left
    of its tube, still while it fires and worked in a reload */
 b.box(.1,.15,.0175,bz+.006,.0012,.012,COL.steel,'bolt');
 b.rod([.27,-.009,bz+.025],[.27,-.03,bz+.03],.004,COL.black,'charge');
 b.hang(-.03,bz-.02,.1,-.3,.032,.026,COL.black);
 b.box(-.05,.12,0,bz-.025,.03,.03,COL.black);
 magazine(b,.09,bz-.035,.035,.02,.17,.35,COL.park,3);
 b.cyl(-.3,-.004,0,bz+.01,.012,COL.black,'tube');
 b.box(-.33,-.24,0,bz-.015,.036,.08,COL.black,'stock');
 b.box(-.345,-.33,0,bz-.015,.04,.1,COL.rubber,'stock');
 if(s.sightFitted)fittedSight(b,s,bz);
 return b.parts;
}

function shotgunBuild(s     ){
 const b     =builder(),bz=-s.sightH;
 b.box(-.04,.18,0,bz+.006,.034,.055,COL.black);
 rearSight(b,0,REAR.ghost);
 b.cyl(.18,.58,0,bz+.006,.0105,COL.park);
 b.cyl(.18,.5,0,bz-.024,.013,COL.black);
 /* Working parts 7.7.1: a pump's fore-end racked back and home by his hand after every shot, the bolt in the port going
    with it; the M1014's fore-end is fixed, and its bolt and the handle on it run back with each shot */
 /* (a pump's fore-end sits forward of the receiver by its stroke, about 95 mm, EST, so that racked it meets it) */
 if(s.pump)b.box(.275,.455,0,bz-.024,.045,.036,COL.black,'pump');else b.box(.22,.4,0,bz-.024,.045,.036,COL.black);
 b.box(.03,.09,.0175,bz+.01,.0012,.016,COL.steel,'bolt');
 if(!s.pump)b.rod([.075,.018,bz+.012],[.075,.04,bz+.012],.005,COL.steel,'charge');
 /* The front blade with its ears: the top of the blade on the sight line (it stood 18 mm under it). */
 b.box(.548,.556,0,-.012,.003,.024,COL.black,'post');
 b.box(.548,.556,-.008,-.014,.003,.02,COL.black);b.box(.548,.556,.008,-.014,.003,.02,COL.black);
 b.box(.546,.558,0,(bz+.0165-.024)/2,.022,Math.abs(bz+.0165-(-.024)),COL.black);
 b.hang(-.03,bz-.02,.11,-.34,.033,.026,COL.black);
 b.cyl(-.3,-.04,0,bz+.012,.014,COL.black,'tube');
 b.box(-.315,-.21,0,bz-.005,.036,.07,COL.black,'stock');
 b.box(-.335,-.315,0,bz-.025,.04,.12,COL.rubber,'stock');
 return b.parts;
}

/* The pistol: three dots, notch and post. */
function pistolBuild(s     ){
 const b     =builder(),bz=-s.sightH;
 b.box(-.005,.205,0,bz+.01,.026,.03,COL.black,'slide');
 b.box(.0,.17,0,bz-.014,.024,.02,COL.black);
 b.cyl(.195,.207,0,bz+.006,.0058,COL.dark,'slide');
 b.hang(.02,bz-.02,.115,-.32,.05,.03,COL.black);
 b.box(.045,.1,0,bz-.04,.014,.004,COL.black);
 b.box(.096,.102,0,bz-.03,.004,.024,COL.black);
 // Sights: the notch at the back of the slide, the post at the front; white dots.
 notch(b,.006,.0036,.006,.0058,.007);
 b.disc(.004,-.0046,-.0026,.0011,COL.white);b.disc(.004,.0046,-.0026,.0011,COL.white);
 b.box(.19,.196,0,-.003,.0031,.006,COL.black,'post');b.disc(.187,0,-.0026,.0011,COL.white);
 return b.parts;
}

/* The G3 (Living 2 FPS): the drum on the back of the receiver, close to the eye, and everything else ahead of it — the
   receiver, the cocking tube over the handguard, the hooded post 573 mm away (as quoted, Heckler & Koch). It used to be
   drawn as a Kalashnikov with the drum laid over its leaf, the receiver behind the sight and the drum's solid body
   in front of its own hole. */
function g3Build(s     ){
 const b     =builder(),bz=-s.sightH;
 b.box(-.02,.26,0,bz+.002,.03,.05,COL.black);
 b.cyl(.2,s.sightR+.01,0,bz+.03,.009,COL.black);
 b.rod([.08,-.012,bz+.03],[.08,-.042,bz+.034],.004,COL.black,'charge');
 b.box(.26,.45,0,bz-.006,.048,.046,COL.black);
 b.cyl(.45,s.muzzle-s.brake,0,bz,.009,COL.park);
 b.cyl(s.muzzle-s.brake,s.muzzle,0,bz,.012,COL.black);
 b.box(s.sightR-.014,s.sightR+.014,0,bz+.03,.02,.024,COL.black);
 hooded(b,s.sightR,.01,-.014);
 if(!s.sightFitted)rearSight(b,0,REAR.g3);
 b.box(-.012,.014,0,(bz+.027-.0245)/2,.022,-.0245-(bz+.027),COL.black);
 /* Working parts 7.7.1: the bolt in the port on the right, back with each shot (the cocking handle stays forward) */
 b.box(.12,.18,.0155,bz+.006,.0012,.013,COL.steel,'bolt');
 b.hang(.0,bz-.026,.1,-.3,.032,.026,COL.black);
 b.box(.0,.07,0,bz-.04,.018,.004,COL.black);
 magazine(b,.1,bz-.024,.032,.024,.19,.12,COL.black,3);
 b.box(-.33,-.02,0,bz-.006,.038,.05,COL.black,'stockF');
 b.obox([-.2,0,bz-.055],[Math.cos(.2),0,Math.sin(.2)],[-Math.sin(.2),0,Math.cos(.2)],[.26,.036,.05],COL.black,'stockF');
 b.box(-.35,-.33,0,bz-.03,.042,.12,COL.rubber,'stockF');
 if(s.sightFitted)fittedSight(b,s,bz);
 return b.parts;
}

/* ---- the pistols of the catalogue (Living 2 FPS) ---------------------------------------------------------------

   Every pistol in a man's hand was the M9's three-dot slab (pistolBuild, kept for the old M9). Each gun of the
   catalogue (pistols.js) is built here from its own figures — its sight radius, its length, the bore's height over the
   hand, its sights, its safety and its system — and the shape of its family. What a man sees of his own pistol is its
   top and its back, so that is where they differ: the Beretta's and the P38's open slide with the barrel showing, the
   1911's hammer, grip safety and thumb safety, the Glock's square slide and U-notch, the M17's coyote, the Makarov's
   round slide, a revolver's top strap, cylinder and hammer spur, the Luger's toggle, the .22's round receiver and bolt
   ears, the LCP's trough for a sight. Proportions the catalogue does not give are EST, off the makers' drawings. */
const PFAM     ={beretta92:'beretta',m1911a1:'m1911',colt1911:'m1911',g17:'glock',g19:'glock',g22:'glock',m17:'sig',m18:'sig',p320:'sig',
 mp9:'mp',sw10:'revolver',sw686:'revolver',lcp:'pocket',p38:'p38',p08:'luger',webley6:'topbreak',enfield2:'topbreak',tt33:'tt33',
 makarov:'makarov',hipower:'hipower',p365:'compact',g2c:'compact',mk4:'rimfire',m9:'beretta',glock17:'glock'};
/* The two pistols from before the catalogue, still issued with it off (and the escort's VIP's): the M9 is a Beretta 92FS
   and the duty pistol a Glock 17, so each is drawn as that gun of the catalogue. */
const PALIAS     ={m9:'beretta92',glock17:'g17'};
/* sw, sh: the slide's (or frame top's) width and height; blade: the sights' height over it; rear, front: how far the
   slide runs behind the rear sight and past the front one; tang: the frame behind the slide; ga: the grip's rake
   from the vertical (rad; the Luger's 55 degrees to the bore); gl: the grip's length; hammer: 'sa' cocked between
   shots, 'dasa' cocked after a shot and let down after a lull, 'da' a revolver's, down, null a striker. */
/* (One gun 7.375) The dark finishes are a third lighter than they were drawn: black oxide, nitride and blueing give back
   three or four hundredths of the light on them, and at a hundredth and a half every face of a pistol was the same black
   in daylight, its shape lost. */
const PF     ={
 glock:{sw:.0255,sh:.028,blade:.0061,rear:.009,front:.008,tang:.012,ga:.38,gl:.125,col:'#282c2f',frame:'#272b2d'},
 sig:{sw:.0255,sh:.030,blade:.0058,rear:.008,front:.009,tang:.012,ga:.33,gl:.125,col:'#24272a',frame:'#222527'},
 mp:{sw:.025,sh:.028,blade:.0058,rear:.009,front:.008,tang:.012,ga:.33,gl:.122,col:'#282b2e',frame:'#25282a'},
 beretta:{sw:.028,sh:.027,blade:.0055,rear:.008,front:.007,tang:.012,ga:.30,gl:.125,hammer:'dasa',col:'#2e3033',grips:'#1a1a1a',open:true},
 p38:{sw:.027,sh:.025,blade:.005,rear:.008,front:.007,tang:.01,ga:.33,gl:.12,hammer:'dasa',col:'#383b38',grips:'#3b2a20',open:true},
 m1911:{sw:.0235,sh:.024,blade:.004,rear:.012,front:.009,tang:.018,ga:.32,gl:.125,hammer:'sa',col:'#31343b',grips:'#6b3f22',beaver:true},
 hipower:{sw:.025,sh:.024,blade:.0045,rear:.011,front:.008,tang:.014,ga:.3,gl:.125,hammer:'sa',col:'#3d4042',grips:'#1c1c1c'},
 tt33:{sw:.0235,sh:.026,blade:.0042,rear:.012,front:.007,tang:.012,ga:.3,gl:.12,hammer:'sa',col:'#313335',grips:'#2b201a'},
 makarov:{sw:.030,sh:.024,blade:.0042,rear:.01,front:.008,tang:.01,ga:.3,gl:.105,hammer:'dasa',col:'#37393c',grips:'#4a2b1b',round:true},
 compact:{sw:.025,sh:.026,blade:.0055,rear:.008,front:.008,tang:.011,ga:.33,gl:.1,col:'#282b2e',frame:'#25282a'},
 pocket:{sw:.018,sh:.02,blade:.0018,rear:.006,front:.006,tang:.008,ga:.3,gl:.072,col:'#272a2c',frame:'#24272a'},
 luger:{sw:.022,sh:.022,blade:.0045,rear:.004,front:.003,tang:.006,ga:.6,gl:.11,col:'#282c34',grips:'#5c3a1f'},
 rimfire:{sw:.026,sh:.026,blade:.007,rear:.006,front:.004,tang:.02,ga:.32,gl:.12,col:'#26282a',frame:'#232526'},
 revolver:{sw:.02,sh:.02,blade:.0006,rear:.004,front:.003,tang:.004,ga:.42,gl:.11,hammer:'da',col:'#2e3139',grips:'#6d4024',cylR:.0183,cylL:.0396},
 topbreak:{sw:.02,sh:.02,blade:.0035,rear:.006,front:.003,tang:.004,ga:.48,gl:.115,hammer:'da',col:'#272a2f',grips:'#191919',cylR:.0205,cylL:.033}
};
/* Each gun's own: finish (the M1911A1 parkerised with brown grips, the M17 and M18 coyote, the 686 stainless), the
   686's L-frame cylinder (1.56 in) and underlug and adjustable sight, the Enfield's spurless double-action hammer,
   the compacts' shorter grips; the LCP has no slide stop (the first LCP's slide closes on an empty chamber). */
const PID     ={
 m1911a1:{col:'#4b5046',grips:'#4a2c1c'},m17:{col:'#7a684b',frame:'#7a684b'},m18:{col:'#7a684b',frame:'#7a684b',gl:.112},
 g19:{gl:.112},p365:{gl:.094},g2c:{gl:.102},makarov:{gl:.103},
 sw686:{col:'#a3a6a4',grips:'#161616',cylR:.0198,underlug:true,blade:.0055},sw10:{ejector:true},
 enfield2:{col:'#25272a',grips:'#3a2418',cylR:.0186,cylL:.034,hammer:'spurless'},lcp:{noHold:true}
};
/* The sights by the catalogue's kind: the notch's width, the front blade's, white dots or the Glock's white U. */
const PSIGHT     ={dot:{gap:.0033,post:.003,dots:true},fixed:{gap:.0035,post:.0033,u:true},small:{gap:.0017,post:.0018},
 target:{gap:.003,post:.0032},pocket:{gap:.004,post:.0024,trough:true}};
/* Tritium in the dots (SIGLITE on the M17, M18 and P320, X-Ray3 on the P365): they glow at night. */
const TRITIUM=new Set(['m17','m18','p320','p365']);
function pistolSpec(id     ){
 const SS=root.CinderSim&&root.CinderSim.Simulation,G=SS&&SS.pistolCatalogue&&SS.pistolCatalogue[PALIAS[id]||id],cat=PALIAS[id]||id;
 if(!G)return null;
 const pf=PFAM[id]||'glock',f={...PF[pf],...(PID[cat]||{})},w=SS.weaponProfiles&&SS.weaponProfiles[cat]||{};
 const LD=SS.pistolLoads&&SS.pistolLoads[G.load]||{};
 /* The sight line over the bore: a slide's blade over the top of the slide; a revolver's over its top strap, which
    clears the cylinder round the bore (so a revolver's sights stand high over its barrel). */
 const rev=pf==='revolver'||pf==='topbreak',R=G.sight/1000,sightH=rev?f.cylR+.008+f.blade:f.blade+f.sh*.55;
 const s0=-f.rear,s1=R+f.front,ga=f.ga,webZ0=-(sightH+G.bore/1000);
 /* The top of the grip (gx, gz) and the web of the hand under the tang, the bore's height over it the catalogue's. */
 let gx,gz;
 if(rev){gx=-.018;gz=webZ0+.006;}
 else if(pf==='luger'){gx=-.012;gz=-sightH-.012;}
 else if(pf==='rimfire'){gx=-.028;gz=-sightH-.01;}
 else{gx=s0-f.tang+.03;gz=-(f.blade+f.sh)-.012;}
 const webZ=Math.min(webZ0,gz),webX=gx-.022;
 return{fam:'pistolX',id,cat,pf,f,G,rev,sightH,radius:R,s0,s1,eyeX:-.47,muzzle:s1+.002,zero:25,zeros:[15,25,50],weight:G.kg,cls:'pistol',
  web:[webX,0,webZ],gx,gz,ga,gl:f.gl,magDir:[-Math.sin(ga),0,-Math.cos(ga)],release:G.release,cap:G.cap,hammer:f.hammer||null,
  caseLen:LD.cs||w.caseLen||.019,calR:(LD.bore||9)/2000,
  /* the slide's travel: the case's length and the run past the magazine (7.7.1: EST 21 mm, so about 40 mm for a 9 mm and
     46 for a .45, as the slides measure; it was the case and 9 mm) */
  holdOpen:!rev&&!f.noHold,travel:pf==='rimfire'?.024:Math.max(.03,(w.caseLen||.019)+.021),sights:G.sights,tritium:TRITIUM.has(cat),
  cyl:rev?{x0:.008,x1:.008+f.cylL,r:f.cylR,chamber:f.cylR*.62,crane:[-.007,-sightH-f.cylR-.002],hinge:[.008+f.cylL+.008,-sightH-f.cylR-.008]}:null,
  /* For the code that reads where the hands go on a long gun. */
  grip:[webX+.02,0,webZ-.05],fore:[webX+.02,-.012,webZ-.055]};
}
/* The sights: the rear a blade across the slide with the notch cut in it, its top on the sight line; the front post. */
function pistolSights(b     ,s     ,x0     ,top     ){
 const k=PSIGHT[s.sights]||PSIGHT.dot,R=s.radius,f=s.f,bl=Math.max(.0015,-top);
 const dot=s.tritium?'trit':null;
 if(k.trough){
  /* A pocket gun: a groove along the top of the slide, and a bump at the front. */
  for(const sy of [-1,1])b.box(x0-.008,x0+.006,sy*(k.gap/2+.0022),top/2,.0044,bl,f.col);
  b.box(R-.003,R+.002,0,top/2,k.post,bl,f.col,'post');
  return;
 }
 const W=Math.max(f.sw*.85,k.gap+.008),side=(W-k.gap)/2,nd=Math.min(bl*.75,.0034);
 for(const sy of [-1,1])b.box(x0-.0035,x0+.0035,sy*(k.gap/2+side/2),top/2,side,bl,COL.black);
 b.box(x0-.0035,x0+.0035,0,(top-nd)/2,k.gap,bl-nd,COL.black);
 if(k.u){
  /* The Glock's rear: a white U round the notch. */
  for(const sy of [-1,1])b.box(x0-.0039,x0-.0035,sy*(k.gap/2+.0004),-nd/2-.0002,.0008,nd,COL.white);
  b.box(x0-.0039,x0-.0035,0,-nd-.0004,k.gap+.0016,.0008,COL.white);
 }
 if(k.dots)for(const sy of [-1,1])b.disc(x0-.0037,sy*(k.gap/2+side/2),-nd*.55,.0011,COL.white,dot);
 // The front post: its top on the sight line.
 b.box(R-.0025,R+.0025,0,top/2,k.post,bl,COL.black,'post');
 if(k.dots||k.u)b.disc(R-.0027,0,-.0022,.0011,COL.white,dot);
 if(s.cat==='sw686')b.box(R-.0027,R-.0024,0,-.0022,k.post*.9,.0034,COL.red);
}
/* A darker shade of a finish, for what is cut into it. */
function darker(hex        ,k        ){
 const v=parseInt(hex.slice(1),16),c=(x        )=>Math.max(0,Math.min(255,Math.round(x*k))).toString(16).padStart(2,'0');
 return '#'+c(v>>16&255)+c(v>>8&255)+c(v&255);
}
/* A slide pistol. */
function slideBuild(s     ){
 const b     =builder(),f=s.f,bz=-s.sightH,top=-f.blade,bot=top-f.sh,sw=f.sw,col=f.col,frame=f.frame||col,s0=s.s0,s1=s.s1,R=s.radius;
 const mid=(top+bot)/2;
 /* (One gun 7.375) The barrel is the frame's, and stays when the slide runs back: as long as the catalogue has it, so
    the breech face is that far behind the muzzle, and as thick as its round. The slide is built round it in its real
    pieces, its port a hole in it: the chamber fills the port with the gun in battery; with the slide back the bare
    barrel stands out of its nose, the port is over the magazine and the next round shows in it. (It was one solid box,
    with a black stub for a muzzle: back, it showed nothing of the gun inside it.) */
 const B=Math.min((s.G.barrel||110)/1000,s1-s0-.04),xb=s1+.001-B,cl=s.caseLen||.019,cr=s.calR||.0045,br=cr+.0024;
 const p0=xb-.002,p1=Math.min(s1-.028,xb+cl+.015);
 if(f.open){
  /* The open top: a full slide at the back, then its two sides and the front ring with the barrel showing between,
     the chamber's square shoulders under the opening. */
  const xo=s0+(s1-s0)*.36,xr=s1-.024;
  b.box(s0,xo,0,mid,sw,f.sh,col,'slide');
  for(const sy of [-1,1])b.box(xo,xr,sy*(sw/2-.003),mid-.002,.006,f.sh-.004,col,'slide');
  b.box(xr,s1,0,mid,sw,f.sh,col,'slide');
  b.cyl(xo-.014,s1+.0008,0,bz,br,COL.steel,'barrel');
  b.box(xo-.012,xo+cl+.004,0,bz+.0005,br*2+.003,br*2+.001,COL.steel,'barrel');
  /* its case leaves up through the open top (a P38's to the left) */
  s.caseOut={at:[xo+.012,.003,top+.002],dir:s.pf==='p38'?[-.1,-.8,.6]:[-.15,.7,.7]};
 }else{
  /* A closed slide: the breech end and the nose solid, and round the port the left wall, the left of the top and the
     foot of the right wall. A Makarov's is round on top. */
  const wt=.0035,wh=f.round?f.sh*.7:f.sh,wz=f.round?mid-f.sh*.15:mid,ct=(f.round?top-f.sh*.3:top)-.0008;
  const solid=(x0        ,x1        )=>{
   b.box(x0,x1,0,wz,sw,wh,col,'slide');
   if(f.round)b.cyl(x0+.004,x1-.004,0,top-f.sh*.42,f.sh*.42,col,'slide');
  };
  solid(s0,p0);solid(p1,s1);
  b.box(p0,p1,-(sw/2-wt/2),wz,wt,wh,col,'slide');
  b.box(p0,p1,-sw*.3,ct-.0007,sw*.4,.003,col,'slide');
  b.box(p0,p1,sw/2-wt/2,bot+f.sh*.19,wt,f.sh*.38,col,'slide');
  /* the chamber, square in the port, and the barrel on from it */
  b.box(xb,xb+cl+.012,0,(ct+bz-br-.002)/2,sw-wt*2-.0016,ct-(bz-br-.002),COL.steel,'barrel');
  b.cyl(xb+cl+.008,s1+.0008,0,bz,br,COL.steel,'barrel');
  /* the extractor, in the right of the slide behind the port */
  b.box(p0-.017,p0-.001,sw/2+.0002,mid+f.sh*.1,.0012,.0032,COL.dark,'slide');
  /* a Colt's or a Tokarev's barrel bushing and the plug of its spring under it; a High Power's nose ring */
  if(s.pf==='m1911'||s.pf==='tt33'||s.pf==='hipower'){
   b.cyl(s1-.003,s1+.0003,0,bz,br+.002,col,'slide');
   if(s.pf!=='hipower')b.cyl(s1-.003,s1+.0003,0,bz-br-.0048,.0042,col,'slide');
  }
  /* its case leaves as the slide nears the end of its run, the port by then that far back */
  s.caseOut={at:[p0+(p1-p0)*.45-s.travel*.6,sw/2,top-.005],dir:[-.3,.85,.42]};
 }
 /* the bore, the recoil spring's rod under the barrel (a Makarov's spring is round its barrel), the next round at the
    top of the magazine and the dark of the well round it */
 b.cyl(s1-.006,s1+.0014,0,bz,cr*.92,COL.black,'barrel');
 if(!f.round)b.cyl(xb+cl+.012,s1-.003,0,Math.max(bot+.0015,bz-br-.0042),.0028,COL.dark);
 b.cyl(xb-cl-.011,xb-.011,0,bz-cr-.003,cr+.0006,'#b89a4e','next');b.cyl(xb-.012,xb-.0045,0,bz-cr-.003,cr*.88,'#a5673f','next');
 b.box(xb-cl-.014,xb-.001,0,bot+.0009,sw-.01,.0018,COL.dark);
 // Grasping grooves at the back of the slide, each side (and at the front of an M17's and an M&P's).
 for(let i=0;i<6;i++){const x=s0+.005+i*.0042;for(const sy of [-1,1])b.box(x,x+.0016,sy*(sw/2+.0003),mid,.0008,f.sh*.72,COL.black,'slide');}
 if(s.pf==='sig'||s.pf==='mp')for(let i=0;i<5;i++){const x=s1-.012-i*.0042;for(const sy of [-1,1])b.box(x,x+.0016,sy*(sw/2+.0003),mid,.0008,f.sh*.72,COL.black,'slide');}
 // The frame, the tang over the web of the hand (a 1911's grip safety), the trigger guard and trigger.
 /* (the guard ends under the frame's own front: a pocket gun's stood out past its frame, joined to nothing) */
 const fb=bot-.016,tb=s0-f.tang,fx1=Math.min(s1-.01,R*.92);
 b.box(tb+.004,fx1,0,(bot+fb)/2,sw-.002,bot-fb,frame);
 b.box(tb,s0+.006,0,bot-.0035,sw-.003,.007,f.beaver?COL.dark:frame);
 const gx=tb+.03,gf=Math.min(gx+.079,fx1-.004);
 b.box(gx+.028,gf+.003,0,fb-.022,sw*.5,.004,frame);
 b.box(gf-.003,gf+.003,0,fb-.011,sw*.5,.022,frame);
 b.box(gx+.034,gx+.039,0,fb-.008,.005,.016,COL.black,'trig');
 /* (One gun 7.375) The controls on the left of the frame: the slide stop over the trigger (it rises into the slide's
    notch when the slide is held open: gl-world.ts pistolXf), the take-down lever ahead of it, the magazine's button
    where the guard meets the grip; the rail under a service pistol's dust cover; a Beretta's trigger bar, outside its
    frame on the right. */
 if(s.holdOpen)b.box(gx+.036,gx+.06,-(sw/2+.0002),bot-.0034,.0022,.0044,COL.black,'stop');
 if(fx1>gx+.082)b.box(gx+.068,gx+.077,-(sw/2-.0002),bot-.0045,.0016,.0036,COL.black);
 if(s.release==='button')b.rod([gx+.021,-(sw/2+.0016),fb-.0035],[gx+.021,-(sw/2-.004),fb-.0035],.0032,COL.black);
 if(s.pf==='glock'||s.pf==='sig'||s.pf==='mp'||s.cat==='g2c')for(let i=0;i<3;i++){const x=gf+.009+i*.0085;if(x+.005<fx1-.003)b.box(x,x+.005,0,fb-.0012,sw-.005,.0028,frame);}
 if(s.pf==='beretta')b.box(gx+.02,gx+.075,sw/2-.0004,bot-.0075,.0012,.003,COL.dark);
 // The grip, raked back, its panels (the texture moulded into a polymer frame); the magazine in it and its base plate.
 b.hang(gx,fb+.004,s.gl,-s.ga,.05,sw+.002,frame);
 if(f.grips)for(const sy of [-1,1])b.hang(gx,fb-.004,s.gl*.8,-s.ga,.042,.003,f.grips,null,sy*(sw/2+.0015));
 else for(const sy of [-1,1])b.hang(gx-.001,fb-.012,s.gl*.62,-s.ga,.034,.0012,darker(frame,.72),null,sy*(sw/2+.0012));
 b.hang(gx+.002,fb+.002,s.gl+.006,-s.ga,.03,sw-.006,COL.dark,'mag');
 {const d=s.magDir,L=s.gl+.005;b.hang(gx+.002+d[0]*L,fb+.002+d[2]*L,.005,-s.ga,.038,sw+.0006,COL.dark,'mag');}
 // The hammer, pivoted low at the back of the slide (the drawing turns it).
 if(s.hammer){
  const hx=s0-.003,hz=bot+.003;
  b.obox([hx,0,hz+.008],[1,0,0],[0,0,1],[.007,.009,.016],COL.black,'hammer');
  b.obox([hx-.004,0,hz+.0145],[1,0,0],[0,0,1],[.007,.008,.004],COL.dark,'hammer');
  s.hammerPivot=[hx,0,hz];
 }
 // The safeties: a thumb safety on the frame, the slide-mounted safety or decocker on the slide.
 const sf=s.G.safety;
 if(sf==='thumb')for(const sy of (s.cat==='m1911a1'||s.cat==='colt1911'?[-1]:[-1,1]))b.box(tb+.004,tb+.02,sy*(sw/2+.002),bot-.006,.003,.006,COL.black);
 if(sf==='slide'||sf==='decocker')for(const sy of (s.cat==='beretta92'?[-1,1]:[-1]))b.box(s0+.003,s0+.017,sy*(sw/2+.0022),mid+.002,.003,.006,COL.black,'slide');
 /* how its barrel comes out of lock as the slide starts back: a Browning's breech drops (about a degree and a half of
    tilt), after 3 mm with the slide; a Beretta's and a P38's stays level; a Makarov's is fixed in its frame */
 s.tilt=f.open||f.round?0:.026;s.brec=f.round?0:.003;
 pistolSights(b,s,0,top);
 return b.parts;
}
/* A revolver: the top strap with the sight groove or the adjustable sight, the cylinder (its six flutes, the rims of
   the rounds in it behind the recoil shield), the barrel with its ejector rod or underlug, the hammer spur. A Webley or
   an Enfield breaks open at the hinge in front of the cylinder: those parts are tagged to go down with the barrel. */
function revolverBuild(s     ){
 const b     =builder(),f=s.f,bz=-s.sightH,top=-f.blade,col=f.col,C=s.cyl,cr=C.r,c0=C.x0,c1=C.x1,brk=s.pf==='topbreak'?'brk':null,R=s.radius;
 const ts=top-.0065,fb=bz-cr-.003;
 b.box(-.008,c1+.01,0,(top+ts)/2,.0155,top-ts,col,brk);
 b.box(-.018,c0-.0005,0,(ts+fb)/2,.025,ts-fb,col);
 b.box(c0,c1,0,fb-.004,.02,.008,col);
 b.box(c1+.001,c1+.012,0,(ts+fb)/2,.02,ts-fb,col,brk);
 b.cyl(c1+.002,s.s1,0,bz,.0082,col,brk);
 if(f.underlug)b.box(c1+.004,s.s1-.002,0,bz-.009,.012,.014,col,brk);
 if(f.ejector){b.rod([c1+.002,0,bz-.0125],[c1+.062,0,bz-.0125],.0028,col,brk);b.box(c1+.058,c1+.07,0,bz-.012,.008,.01,col,brk);}
 b.box(c1+.004,s.s1-.004,0,bz+.0085,.006,.003,col,brk);
 // The cylinder: a shell of slabs, its ends closed, six flutes; the rims of the rounds on its back face.
 b.tube(c0,c1,0,bz,cr,cr,.0055,col,12,'cyl');
 for(const a of [0,Math.PI/4])b.obox([c0+.001,0,bz],[1,0,0],[0,Math.cos(a),Math.sin(a)],[.002,cr*1.7,cr*1.7],col,'cyl');
 b.obox([c1-.001,0,bz],[1,0,0],[0,0,1],[.002,cr*1.7,cr*1.7],col,'cyl');
 for(let k=0;k<6;k++){const a=(k+.5)*Math.PI/3,cy=Math.cos(a),cz=Math.sin(a);
  b.obox([c0+(c1-c0)*.55,cy*cr*.96,bz+cz*cr*.96],[1,0,0],[0,cy,cz],[(c1-c0)*.62,.0034,.003],COL.black,'cyl');}
 for(let k=0;k<6;k++){const a=k*Math.PI/3;b.disc(c0-.0009,Math.cos(a)*C.chamber,bz+Math.sin(a)*C.chamber,.0047,COL.brass,'rim'+k);}
 b.box(c1-.006,c1+.004,-.007,fb+.003,.006,.006,col,'crane');
 // The hammer, on the frame behind the top strap; a spur on all but the Enfield No. 2 Mk I*.
 const hx=-.016,hz=bz-.012,hh=ts-hz+.002;
 b.obox([hx,0,hz+hh/2],[1,0,0],[0,0,1],[.007,.008,hh],col,'hammer');
 if(f.hammer!=='spurless')b.obox([hx-.007,0,hz+hh-.002],[Math.cos(-.4),0,Math.sin(-.4)],[-Math.sin(-.4),0,Math.cos(-.4)],[.012,.008,.004],COL.black,'hammer');
 s.hammerPivot=[hx,0,hz];
 // The frame down to the grip, the trigger guard, the trigger, the grip.
 const gz=Math.min(s.gz,fb);
 if(gz<fb-.001)b.box(-.024,.03,0,(fb+gz)/2,.018,fb-gz,col);
 b.box(-.004,.03,0,gz-.02,.008,.004,col);
 b.box(.026,.032,0,gz-.01,.008,.02,col);
 b.box(.002,.007,0,gz-.007,.005,.014,COL.black,'trig');
 b.hang(s.gx,gz+.004,s.gl,-s.ga,.044,.026,f.grips||col);
 // The sights: the groove in the top strap (fixed), the adjustable rear (target), the notch on the latch (a Webley's).
 if(s.sights==='fixed'){for(const sy of [-1,1])b.box(-.008,.004,sy*.0045,top/2,.0055,-top+.0004,col,brk);}
 else{
  const k=PSIGHT[s.sights]||PSIGHT.small,bl=-top,W=s.sights==='target'?.0135:.011,side=(W-k.gap)/2,nd=Math.min(bl*.75,.003);
  for(const sy of [-1,1])b.box(-.004,.004,sy*(k.gap/2+side/2),top/2,side,bl,COL.black,brk);
  b.box(-.004,.004,0,(top-nd)/2,k.gap,bl-nd,COL.black,brk);
 }
 const k=PSIGHT[s.sights]||PSIGHT.small,fh=bz+.0082;
 b.box(R-.004,R+.003,0,fh/2,k.post,-fh,COL.black,brk||'post');b.parts[b.parts.length-1].post=true;
 if(s.cat==='sw686')b.box(R-.0042,R-.0038,0,-.003,k.post*.9,.005,COL.red,brk);
 return b.parts;
}
/* The Luger P08: no slide — a toggle that folds up at the knee and comes back, its rear sight on the rear link; the
   thin four-inch barrel; the grip raked at 55 degrees to the bore. The drawing works the toggle (gl-world.js). */
function lugerBuild(s     ){
 const b     =builder(),f=s.f,bz=-s.sightH,col=f.col,R=s.radius,z0=-f.blade-.0045;
 const T={p0:-.014,k:.016,b:.05,z:z0};s.toggle=T;
 b.box(-.018,.075,0,bz-.006,f.sw,.02,col);
 b.cyl(.072,s.s1,0,bz,.0066,col);
 b.box(.07,.088,0,bz,.016,.016,col);
 b.box(T.p0,T.k,0,z0,.014,.009,col,'tglR');
 b.box(T.k,T.b,0,z0,.014,.009,col,'tglF');
 b.box(T.b,.072,0,z0-.002,.016,.012,col,'tglB');
 for(const sy of [-1,1])b.rod([T.k,sy*.007,z0+.0005],[T.k,sy*.019,z0+.0005],.0058,col,'tglK');
 // The rear sight, a V notch on the rear link; the front blade at the muzzle.
 const bl=-z0-.0045;
 for(const sy of [-1,1])b.box(-.003,.003,sy*.0035,z0+.0045+bl/2,.004,bl,col,'tglR');
 b.box(-.003,.003,0,z0+.0045+(bl-.002)/2,.0015,bl-.002,col,'tglR');
 b.box(R-.002,R+.002,0,(bz+.0066)/2,.0018,-(bz+.0066),COL.black,'post');
 const fb=bz-.016,gx=-.012;
 b.box(gx+.02,gx+.075,0,fb-.02,.012,.004,col);
 b.box(gx+.07,gx+.075,0,fb-.009,.012,.02,col);
 b.box(gx+.03,gx+.035,0,fb-.006,.005,.014,'#b8862b','trig');
 /* its case goes straight up out of the open breech as the toggle breaks */
 s.caseOut={at:[.03,0,z0+.012],dir:[-.15,.1,1]};
 b.hang(gx,fb+.004,s.gl,-s.ga,.045,f.sw+.002,col);
 for(const sy of [-1,1])b.hang(gx,fb-.004,s.gl*.8,-s.ga,.038,.003,f.grips,null,sy*(f.sw/2+.0015));
 b.hang(gx+.002,fb+.002,s.gl+.008,-s.ga,.028,f.sw-.006,COL.dark,'mag');
 b.box(gx-.002,gx+.012,-(f.sw/2+.002),fb+.004,.003,.006,'#b8862b');
 return b.parts;
}
/* The Ruger Mark IV 22/45: a round receiver with the bolt in its back end (its ears stand out either side), the
   tapered barrel, an adjustable rear sight and a square front blade, the 22/45's polymer grip at a 1911's rake. */
function rimfireBuild(s     ){
 const b     =builder(),f=s.f,bz=-s.sightH,col=f.col,R=s.radius;
 b.cyl(-.022,.08,0,bz,.0125,col);
 b.cyl(.078,s.s1,0,bz,.0092,col);
 b.box(-.034,-.02,0,bz,.012,.016,COL.steel,'bolt');
 b.rod([-.03,-.017,bz+.003],[-.03,.017,bz+.003],.0035,COL.steel,'bolt');
 const top=bz+.0125,bl=-top,W=.016,k=PSIGHT.target,side=(W-k.gap)/2,nd=.003;
 for(const sy of [-1,1])b.box(-.005,.005,sy*(k.gap/2+side/2),top/2,side,bl,COL.black);
 b.box(-.005,.005,0,(top-nd)/2,k.gap,bl-nd,COL.black);
 b.box(R-.003,R+.002,0,(bz+.0092)/2,k.post,-(bz+.0092),COL.black,'post');
 const fb=bz-.014,gx=-.028;
 b.box(gx+.004,.06,0,(bz-.008+fb)/2,.022,.012,f.frame);
 b.box(gx+.03,gx+.08,0,fb-.022,.012,.004,f.frame);
 b.box(gx+.075,gx+.08,0,fb-.0125,.012,.023,f.frame);
 b.box(gx+.034,gx+.039,0,fb-.008,.005,.016,COL.black,'trig');
 b.hang(gx,fb+.004,s.gl,-s.ga,.05,.03,f.frame);
 s.caseOut={at:[-.005,.0125,bz+.003],dir:[-.1,.9,.35]};
 b.hang(gx+.002,fb+.002,s.gl+.006,-s.ga,.028,.02,COL.steel,'mag');
 b.box(gx+.004,gx+.02,-.018,fb+.004,.003,.006,COL.black);
 return b.parts;
}
function pistolX(s     ){
 if(s.rev)return revolverBuild(s);
 if(s.pf==='luger')return lugerBuild(s);
 if(s.pf==='rimfire')return rimfireBuild(s);
 return slideBuild(s);
}

/* A disposable launcher on the shoulder: flip-up sights on top. */
function launcherBuild(s     ){
 const b     =builder(),bz=-s.sightH;
 b.cyl(-.42,.6,0,bz,.042,COL.od);
 b.cyl(-.44,-.4,0,bz,.046,COL.odDark);b.cyl(.56,.62,0,bz,.046,COL.odDark);
 b.box(-.16,-.04,0,bz-.05,.03,.04,COL.black);
 b.hang(-.12,bz-.06,.07,-.15,.03,.026,COL.black);
 b.hang(.12,bz-.04,.07,.2,.026,.024,COL.black);
 // Rear sight (a small aperture on a post) and the front sight's frame with range posts.
 rearSight(b,0,REAR.at4);
 b.box(-.004,.004,0,(bz+.04-.017)/2,.008,-.017-(bz+.04),COL.black);
 const fx=.34;
 b.box(fx-.004,fx+.004,0,(bz+.042-.02)/2,.03,Math.abs(bz+.042)-.02,COL.black);
 b.box(fx-.002,fx+.002,-.016,.0,.003,.04,COL.black);b.box(fx-.002,fx+.002,.016,.0,.003,.04,COL.black);
 b.box(fx-.002,fx+.002,0,.019,.035,.003,COL.black);
 for(let i=0;i<4;i++)b.box(fx-.002,fx+.002,0,-.004-i*.0055,i?.006:.0015,.0012,COL.black,'post');
 b.box(fx-.002,fx+.002,0,-.011,.0012,.022,COL.black,'post');
 return b.parts;
}

function rpgBuild(s     ){
 const b     =builder(),bz=-s.sightH;
 b.cyl(-.6,.3,0,bz,.021,COL.tube);
 b.cyl(-.62,-.56,0,bz,.032,COL.tube);
 b.cyl(-.25,.04,0,bz,.028,COL.wood);
 b.hang(-.1,bz-.025,.08,-.2,.028,.024,COL.wood);b.hang(.08,bz-.019,.086,.05,.028,.024,COL.wood);
 // The rocket: motor, warhead.
 b.cyl(.3,.42,0,bz,.024,COL.odDark,'round');
 b.tube(.42,.56,0,bz,.032,.042,.02,COL.warhead,12,'round');
 b.tube(.56,.68,0,bz,.042,.02,.02,COL.warhead,12,'round');
 b.rod([.68,0,bz],[.76,0,bz],.008,COL.warhead,'round');
 rearSight(b,0,REAR.rpg7);
 b.box(.3,.31,0,(bz+.024)/2,.01,Math.abs(bz+.024),COL.black);
 b.box(.302,.308,0,-.008,.0024,.016,COL.black,'post');
 /* Working parts 7.7.1: the hammer, on its pin at the back of the trigger housing under the tube: thumbed back as he
    comes to fire, and swung up toward the tube when it falls (the drawing turns it, gl-world.js partXf) */
 const hx=-.115,hz=bz-.026;
 b.obox([hx-.006,0,hz-.006],[Math.cos(.5),0,Math.sin(.5)],[-Math.sin(.5),0,Math.cos(.5)],[.016,.008,.007],COL.black,'hammer');
 s.hammerPivot=[hx,0,hz];
 return b.parts;
}

/* ---- the weapons ------------------------------------------------------------------------------------- */

/* Telescopes: magnification (fixed, or [min,max]), the apparent field the eye sees through the eyepiece,
   the eye relief, the reticle, and the tube for the model. */
const LEU={x0:0,x1:.3,tubeR:.015,objR:.025,ocuR:.021,ocuL:.075,objL:.09,col:COL.black};
const SPECS     ={
 m4a1:{fam:'ar',sightH:.068,eyeX:-.075,muzzle:.52,hgEnd:.29,fsb:.37,zero:300,zeros:[100,200,300,400,500,600],weight:3.4,
  optic:{kind:'reflex',x0:.05,len:.12,dot:.0009},grip:[-.04,0,-.12],fore:[.21,0,-.1],cls:'rifle',magCol:COL.park},
 carbineSuppressed:{fam:'ar',sightH:.068,eyeX:-.075,muzzle:.64,can:.17,hgEnd:.29,fsb:null,zero:100,zeros:[50,100,150,200,250,300],weight:3.9,
  optic:{kind:'reflex',x0:.05,len:.12,dot:.0009},grip:[-.04,0,-.12],fore:[.21,0,-.1],cls:'rifle',magCol:COL.black},
 /* Pristan 7.10 (marksmanship.js). The special forces' carbine as it is carried: the M4A1's 14.5-inch barrel with a can
    on the end of it, half a kilogram and about seventeen centimetres more (EST), zeroed as the carbine is, since the round
    is the carbine's at full speed. The quiet task's .300 Blackout: a 9-inch barrel inside a longer handguard, the same can,
    zeroed close for a heavy round falling steeply (marksmanship.js: about 2.5 m at 200 m). */
 m4sd:{fam:'ar',sightH:.068,eyeX:-.075,muzzle:.64,can:.17,hgEnd:.29,fsb:null,zero:300,zeros:[100,200,300,400,500,600],weight:3.9,
  optic:{kind:'reflex',x0:.05,len:.12,dot:.0009},grip:[-.04,0,-.12],fore:[.21,0,-.1],cls:'rifle',magCol:COL.black},
 blk300:{fam:'ar',sightH:.068,eyeX:-.075,muzzle:.5,can:.17,hgEnd:.3,fsb:null,zero:100,zeros:[50,100,150,200],weight:3.3,
  optic:{kind:'reflex',x0:.05,len:.12,dot:.0009},grip:[-.04,0,-.12],fore:[.2,0,-.1],cls:'rifle',magCol:COL.black},
 gl40:{fam:'ar',sightH:.068,eyeX:-.075,muzzle:.52,hgEnd:.29,fsb:.37,m203:true,zero:300,zeros:[100,200,300,400,500,600],weight:4.8,
  optic:null,grip:[-.04,0,-.12],fore:[.2,0,-.14],cls:'rifle'},
 m110:{fam:'ar',k:1.12,sightH:.072,eyeX:-.09,muzzle:.74,hgEnd:.5,handguard:'free',stock:'sr25',cheek:true,mag:'sr25',flash:.07,bipod:true,
  zero:100,zeros:[100,200,300,400,500,600,700,800],weight:6.9,furniture:COL.tanDark,
  optic:{kind:'scope',id:'mk4lrt',mag:[3.5,10],apparent:.4,relief:.09,reticle:'mildot',tel:{...LEU,col:COL.black}},grip:[-.045,0,-.13],fore:[.32,0,-.11],cls:'rifle'},
 dmr762:{fam:'sniper',sightH:.07,eyeX:-.09,muzzle:.745,hgEnd:.5,brake:.06,bipod:true,zero:100,zeros:[100,200,300,400,500,600,700,800],weight:6.4,furniture:COL.tan,
  optic:{kind:'scope',id:'mk4lrt',mag:[3.5,10],apparent:.4,relief:.09,reticle:'mildot'},tel:{...LEU,col:COL.black},grip:[-.05,0,-.125],fore:[.3,0,-.1],cls:'rifle',magLen:.1},
 sniper338:{fam:'sniper',sightH:.075,eyeX:-.09,muzzle:.875,hgEnd:.42,brake:.085,brakeR:.019,barrelR:.012,bolt:true,bipod:true,zero:100,zeros:[100,200,300,400,500,600,700,800,900,1000],weight:7.4,furniture:COL.od,
  optic:{kind:'scope',id:'pmii525',mag:[5,25],apparent:.37,relief:.09,reticle:'mildot'},tel:{x0:0,x1:.4,tubeR:.017,objR:.031,ocuR:.022,ocuL:.085,objL:.12,col:COL.black},grip:[-.05,0,-.13],fore:[.3,0,-.1],cls:'rifle'},
 amr127:{fam:'sniper',sightH:.085,eyeX:-.09,muzzle:1.0,hgEnd:.55,brake:.12,brakeR:.03,barrelR:.016,bipod:true,zero:300,zeros:[100,300,500,700,900,1100,1300,1500],weight:14,furniture:COL.black,magLen:.12,
  optic:{kind:'scope',id:'mk4m3',mag:10,apparent:.38,relief:.095,reticle:'mildot'},tel:{x0:0,x1:.36,tubeR:.015,objR:.03,ocuR:.021,col:COL.black},grip:[-.05,0,-.14],fore:[.4,0,-.12],cls:'rifle'},
 /* (One gun 7.375) The chassis rifles' and the SVD's barrels end where the battle's guns do (ragdoll.ts GUNS: 1.10, 1.25,
    1.45 and 1.22 m from the butt): the firer's models were 8 to 30 cm longer than the guns the battle holds. */
 svd:{fam:'svd',sightH:.07,eyeX:-.068,muzzle:.926,zero:100,zeros:[100,200,300,400,500,600,700,800,900,1000],weight:4.5,
  optic:{kind:'scope',id:'pso1',mag:4,apparent:.42,relief:.068,reticle:'pso1'},grip:[.03,.016,-.13],fore:[.33,.016,-.1],cls:'rifle'},
 /* Sight radii as quoted where marked in the notes above them; the eye relief at a cheek weld (`eyeX`) EST from the
    stocks' drawings. G3: 573 mm, the drum at the back of the receiver. */
 g3:{fam:'g3',sightH:.06,eyeX:-.09,muzzle:.66,brake:.05,sightR:.573,zero:300,zeros:[100,200,300,400],weight:4.4,
  grip:[-.02,0,-.11],fore:[.34,0,-.09],cls:'rifle'},
 ak74:{fam:'ak',sightH:.058,eyeX:-.3,muzzle:.5,brake:.08,sightR:.379,zero:300,zeros:[100,200,300,400,500,600],weight:3.6,furniture:COL.black,magCol:COL.plum,
  grip:[-.18,0,-.11],fore:[.1,0,-.09],cls:'rifle'},
 ak103:{fam:'ak',sightH:.058,eyeX:-.3,muzzle:.48,brake:.06,sightR:.378,zero:300,zeros:[100,200,300,400,500,600],weight:3.8,furniture:COL.black,magCol:COL.black,
  grip:[-.18,0,-.11],fore:[.1,0,-.09],cls:'rifle'},
 /* (One gun 7.375) the RPD is the belt-fed gun it is, its drum under it: it was drawn as a Kalashnikov with a magazine */
 rpd:{fam:'mg',sightH:.058,eyeX:-.3,muzzle:.62,recB:-.22,recF:.1,recW:.046,sightR:.52,zero:300,zeros:[100,200,300,400,500,600,800],weight:7.4,
  rearOn:'tangent',tangent:.08,cover:[-.2,-.03],belt:'rpd',feedX:-.085,drum:[-.085,.078,.066],mouth:[.04,-.05],boxCol:COL.odDark,
  cock:-.06,hider:.03,gasX:.28,gasZ:.028,guard:[.1,.26],bipodX:.43,stock:'club',front:'hood',wood:true,barrelR:.011,
  grip:[-.18,0,-.11],fore:[.14,0,-.09],cls:'mg'},
 /* The belt-fed guns (Living 2 FPS; laid out again in One gun 7.375, see mgBuild). Along the gun from its rear sight, m:
    `recB`, `recF` the receiver; `cover` the feed cover, hinged at its front; `feedX` where the belt goes in and `mouth`
    [out to the feed side, over the bore] where it leaves its `box` [from, to, out to the feed side, across, its top over
    the bore, deep]; `port` [from, to, over the bore, high] on `portSide` (1 right, -1 left; none: the cases drop out
    of the bottom); `cock` the cocking handle; `handle` the carrying handle [from, to, over the bore]; `bipodX` where
    gl-world.ts BIPOD has its legs. The M249's sight radius 490 mm (EST, drawings); the PKM's 663 (as quoted); the
    M240's EST 830, from its length (1.24 m), the leaf 30 cm from the butt plate and the blade 11 cm from the muzzle.
    The PKM feeds from the right and throws its cases out to the left. */
 m249:{fam:'mg',sightH:.078,eyeX:-.1,muzzle:.66,recB:-.13,recF:.22,sightR:.49,zero:300,zeros:[300,400,500,600,700,800,1000],weight:7.5,
  rear:REAR.m249,rearOn:'cover',cover:[-.014,.2],belt:'m249',feedX:.095,box:[-.01,.13,.045,.075,-.045,.11],mouth:[.05,-.043],
  port:[.045,.105,-.014,.022],portSide:1,cock:.13,hider:.05,gasX:.44,gasZ:.03,shield:[.225,.39],guard:[.225,.42],handle:[.245,.355,.062],
  bipodX:.515,stock:'solid',grip:[-.09,0,-.128],fore:[.3,0,-.12],cls:'mg'},
 m240b:{fam:'mg',sightH:.085,eyeX:-.16,muzzle:.94,recB:-.06,recF:.32,recW:.054,recTop:.03,recBot:-.045,sightR:.83,zero:300,zeros:[300,500,700,900,1100],weight:12.3,
  rear:REAR.m240,rearOn:'leaf',cover:[.03,.28],belt:'m240b',feedX:.2,box:[.13,.25,.07,.06,-.05,.105],boxCol:COL.tanDark,mouth:[.07,-.048],
  cock:.12,hider:.07,gasX:.6,gasZ:.035,shield:[.325,.5],guard:[.33,.52],handle:[.33,.43,.075],barrelR:.013,
  bipodX:.72,stock:'m240',grip:[-.015,0,-.146],fore:[.17,0,-.155],cls:'mg'},
 pkm:{fam:'mg',sightH:.06,eyeX:-.3,muzzle:.72,recB:-.2,recF:.12,recW:.048,sightR:.663,zero:300,zeros:[300,500,700,900,1100,1500],weight:8.4,
  rearOn:'tangent',tangent:.09,cover:[-.195,-.012],belt:'pkm',feedX:-.06,feedRight:true,box:[-.135,.015,.03,.075,-.04,.1],boxCol:COL.odDark,mouth:[.052,-.038],
  port:[-.1,-.04,-.006,.02],portSide:-1,cock:-.03,hider:.06,gasX:.3,gasZ:.028,handle:[.14,.24,.05],
  bipodX:.5,stock:'skeleton',front:'hood',wood:true,grip:[-.145,0,-.11],fore:[.14,0,-.1],cls:'mg'},
 mp5:{fam:'mp5',sightH:.05,eyeX:-.07,muzzle:.395,sightR:.34,zero:100,zeros:[25,50,100,200],weight:2.9,grip:[-.04,0,-.1],fore:[.26,0,-.09],cls:'smg'},
 shotgun:{fam:'shotgun',sightH:.05,eyeX:-.075,muzzle:.58,sightR:.552,zero:50,zeros:[25,50,75,100],weight:3.8,grip:[-.04,0,-.11],fore:[.3,0,-.1],cls:'rifle'},
 m9:{fam:'pistol',sightH:.019,eyeX:-.36,muzzle:.207,zero:25,zeros:[15,25,50],weight:1,grip:[.02,0,-.06],fore:[.03,-.01,-.07],cls:'pistol'},
 launcher:{fam:'launcher',sightH:.062,eyeX:-.07,muzzle:.62,sightR:.34,zero:200,zeros:[100,200,300,400],weight:6.7,grip:[-.12,0,-.11],fore:[.12,0,-.1],cls:'tube'},
 rpg7:{fam:'rpg',sightH:.06,eyeX:-.08,muzzle:.76,sightR:.305,zero:200,zeros:[100,200,300,400,500],weight:7,grip:[-.1,0,-.1],fore:[.08,0,-.1],cls:'tube'}
};
/* Families that draw from another's parameters. */
SPECS.dmr762.optic.tel=SPECS.dmr762.tel;
SPECS.sniper338.optic.tel=SPECS.sniper338.tel;
SPECS.amr127.optic.tel=SPECS.amr127.tel;
SPECS.svd.optic.tel={x0:0,x1:.3,tubeR:.0135,objR:.018,ocuR:.019};
/* Working parts 7.7.1: guns that had a carbine drawn for them, drawn as the gun they are, so that what moves on them is
   their own: a townsman's pump as the shotgun with its fore-end worked by hand, an AKM as the AK-103, the patrol rifle as
   the M4, a deer rifle as the bolt gun in wood with a hunter's 3.5-10 power scope (EST, a 22-inch barrel). */
SPECS.r870={...SPECS.shotgun,pump:true,fore:[.365,0,-.1]};
/* (One gun 7.375) the AKM its own: wooden furniture, a steel magazine, and the short slant compensator on a 415 mm barrel
   (it was the AK-103 over again, black polymer and 4 cm longer than the 88 cm the battle holds it at) */
SPECS.akm={...SPECS.ak103,muzzle:.445,brake:.025,furniture:COL.wood,magCol:COL.park,weight:3.6};
SPECS.ar15p={...SPECS.m4a1};
SPECS.hunting308={...SPECS.sniper338,muzzle:.88,hgEnd:.4,brake:.035,brakeR:.0115,barrelR:.0105,bipod:false,weight:3.6,furniture:COL.wood,
 zero:100,zeros:[100,200,300,400],optic:{kind:'scope',id:'hunter',mag:[3,9],reticle:'duplex'},
 /* (On the rail 7.37.19) a sporting shop's 3-9x40 on its bases, not the M110's Mark 4 */
 tel:{x0:0,x1:.31,tubeR:.0127,objR:.024,ocuR:.019,ocuL:.07,objL:.09,col:COL.black}};
SPECS.hunting308.optic.tel=SPECS.hunting308.tel;

const ROLE     ={RIFLE:'m4a1',MG:'m249',AT:'launcher',MARKSMAN:'m110',SNIPER:'sniper338',SCOUT:'m4a1',MEDIC:'m4a1',ENGINEER:'m4a1',
 GRENADIER:'gl40',BREACHER:'shotgun',SUPPLY:'m4a1',PISTOL:'m9',SMG:'mp5',SHOTGUN:'r870'};

const CACHE=new Map();
/* A pistol of the catalogue gets its own model the first time it is asked for (its figures are the simulation's). */
function keyOf(id     ,role     ){
 const want=id&&PFAM[id]?id:role==='PISTOL'&&(!id||!SPECS[id])?'m9':null;
 if(want&&(!SPECS[want]||SPECS[want].fam!=='pistolX')){const p=pistolSpec(want);if(p)SPECS[want]=p;}
 return SPECS[id]?id:ROLE[role]&&SPECS[ROLE[role]]?ROLE[role]:'m4a1';
}
function spec(id     ,role     ){return SPECS[keyOf(id,role)];}
/* ---- One gun 7.375: the gun as the pose holds it ------------------------------------------------------------------

   The same model is drawn in a man's hands seen from outside (gl-world.ts nearGun), where his hands, his shoulder and
   the muzzle are the pose's (ragdoll.ts GUNS, gripOf, gripHand). So each model says where it sits on the pose's line from
   butt to muzzle, `held`: `ot`, the model's origin (its rear sight) along that line, found by laying the model's grip on
   the pose's firing hand; `butt`, the pose's butt plate in the model's own frame; `muz`, how far the model's muzzle is
   past the pose's (negative: short of it); `be`, how far the model's own butt lies from the pose's once its stock is
   fitted (negative: behind it, in his shoulder); `ok`, whether the two agree closely enough for the model to be the gun
   in his hands (FIT: a butt within 3.5 cm behind and 5 cm ahead of his shoulder, a muzzle no more than 4.5 cm past the
   battle's; a pistol has no butt to fit). A stock that slides (`stock` parts, on its `tube`) is run in to the pose's
   shoulder, as a man sets his own, by no more than its travel; a fixed one (`stockF`) is made that long. The firer never
   sees his own stock, so the models' were whatever length their drawing gave them: 6 to 12 cm long of the real guns. */
/* (`can`: a suppressor is on the end of the same carbine, and the battle's muzzle is the carbine's own: a model with one
   may stand that much further past it. The battle's clearance does not know the can: the 7 cm are outside what it keeps
   clear, as they always were in the firer's own view.) */
const FIT={butt:[-.035,.05],muz:.045,can:.04,slide:.09,scale:[.5,1.25]};
function poseFit(k     ,s     ){
 const RD=root.CinderRagdoll;
 if(!RD||!RD.gripOf||!RD.gripHand||!RD.gunOf||!s.grip||s.cls==='tube')return null;
 const role=s.cls==='pistol'?'PISTOL':s.cls==='mg'?'MG':s.cls==='smg'?'SMG':'RIFLE',id=String(k).split('@')[0];
 const g=RD.gunOf(role,id),G=RD.gripOf(role,id);
 if(!g||!G)return null;
 const ot=RD.gripHand(G,g,[0,0,0],[1,0,0])[0]-s.grip[0];
 return{ot,butt:-ot,muz:ot+s.muzzle-g.len,be:0,ok:false,len:g.len};
}
/* the rearmost and foremost reach of a part along the gun */
function reachX(q     ){
 if(q.k==='box'){const ax=q.ax,az=q.az,ayx=az[1]*ax[2]-az[2]*ax[1],e=(Math.abs(ax[0]*q.s[0])+Math.abs(ayx*q.s[1])+Math.abs(az[0]*q.s[2]))/2;return[q.c[0]-e,q.c[0]+e];}
 if(q.a)return[Math.min(q.a[0],q.b[0]),Math.max(q.a[0],q.b[0])];
 return[q.c[0],q.c[0]];
}
function fitStock(p       ,f     ){
 let x0=1e9,xr=-1e9,slides=false,any=false;
 for(const q of p)if(q.tag==='stock'||q.tag==='stockF'){any=true;if(q.tag==='stock')slides=true;const r=reachX(q);if(r[0]<x0)x0=r[0];if(r[1]>xr)xr=r[1];}
 if(any&&slides){
  const dx=Math.max(0,Math.min(FIT.slide,f.butt-x0));
  for(const q of p){
   if(q.tag==='stock'){if(q.c)q.c[0]+=dx;else{q.a[0]+=dx;q.b[0]+=dx;}}
   /* its tube ends inside the stock run in on it */
   else if(q.tag==='tube'&&q.a){const lo=x0+dx+.012;if(q.a[0]<lo)q.a[0]=lo;if(q.b[0]<lo)q.b[0]=lo;}
  }
 }else if(any){
  const fx=Math.max(FIT.scale[0],Math.min(FIT.scale[1],(xr-f.butt)/Math.max(.02,xr-x0)));
  for(const q of p)if(q.tag==='stockF'){
   if(q.c){q.c[0]=xr+(q.c[0]-xr)*fx;if(q.s&&Math.abs(q.ax[0])>.7)q.s[0]*=fx;}
   else{q.a[0]=xr+(q.a[0]-xr)*fx;q.b[0]=xr+(q.b[0]-xr)*fx;}
  }
 }
 let lo=1e9;for(const q of p){const r=reachX(q);if(r[0]<lo)lo=r[0];}
 f.be=lo-f.butt;
}
function parts(id     ,role     ){
 const k=keyOf(id,role);
 let p=CACHE.get(k);if(p)return p;
 const s=SPECS[k];
 /* (One gun 7.375) where the pose holds this gun, before it is built: a builder may lay its stock by it (mgBuild) */
 s.held=poseFit(k,s);
 p=build(s);
 /* (One gun 7.375) Where its case leaves it and which way (x forward, y right, z up), for the drawing's brass: a builder's
    own (the pistols'), else out of the port its bolt shows in, thrown to that side, a little forward and up (an AR's
    to the right, a PKM's to the left); a belt-fed gun whose receiver is whole on both sides (an M240, an RPD) drops it
    out of the bottom. */
 if(!s.caseOut&&s.cls!=='tube'){
  const q=p.find((x     )=>x.tag==='bolt')||p.find((x     )=>x.tag==='charge');
  const c=q?(q.c||[(q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2,(q.a[2]+q.b[2])/2]):null;
  if(s.fam==='mg'&&!(s.portSide&&s.port))s.caseOut={at:[(s.feedX||0)-.03,0,-s.sightH+(s.recBot??-.04)],dir:[0,.12,-1]};
  else if(c)s.caseOut={at:[c[0],c[1],c[2]],dir:[.15,c[1]<0?-.85:.85,.35]};
 }
 if(s.held){fitStock(p,s.held);const f=s.held;const mz=FIT.muz+(s.can?FIT.can:0);f.ok=s.cls==='pistol'?f.muz<=FIT.muz:f.be>=FIT.butt[0]&&f.be<=FIT.butt[1]&&f.muz<=mz;}
 CACHE.set(k,p);
 return p;
}
function build(s     ){
 let p;
 switch(s.fam){
  case'ar':p=arBuild(s);break;
  case'ak':p=akBuild(s);break;
  case'mg':p=mgBuild(s);break;
  case'sniper':p=sniperBuild(s);break;
  case'svd':p=svdBuild(s);break;
  case'mp5':p=mp5Build(s);break;
  case'shotgun':p=shotgunBuild(s);break;
  case'pistol':p=pistolBuild(s);break;
  case'pistolX':p=pistolX(s);break;
  case'g3':p=g3Build(s);break;
  case'launcher':p=launcherBuild(s);break;
  case'rpg':p=rpgBuild(s);break;
  default:p=arBuild(SPECS.m4a1);
 }
 return p;
}
/* The optic as the camera needs it: the optic's own figures (pov-optics.js), where its eyepiece and objective are on
   the model, its powers. */
function optic(id     ,role     ){
 const s=spec(id,role),o=s.optic;
 if(!o)return{kind:'iron',mag:1};
 if(o.kind==='reflex')return{kind:'reflex',mag:1,dot:o.dot||.0009};
 const d=OPT()&&OPT().get(o.id);
 /* Where the eyepiece lens and the objective are along the sight line. */
 let ocularX,objX;
 if(o.body){ocularX=o.x0+.004;objX=o.x0+o.len;}
 else{const t=telAt(s,o.tel||{})||{};ocularX=(t.x0||0)+.004;objX=t.x1||.3;}
 const mag=d?d.mag:Array.isArray(o.mag)?o.mag:[o.mag,o.mag];
 return{kind:'scope',id:o.id||null,def:d||null,min:mag[0],max:mag[1],steps:d&&d.steps||null,reticle:d?d.reticle:o.reticle||'mildot',
  ocularX,objX,eyeX:s.eyeX||-.09,body:o.body||'tube'};
}
/* Living 2 Scope: an optic the player has put on a flat-top carbine in the first person (pov-control.js: 2) — the M150
   RCO, an ACOG TA31F or a SpecterDR in place of the issued red dot; the irons' carbine (the M4 with the M203) takes one
   on its flat top. Its eyepiece goes where the eye at the carbine's cheek weld is its eye relief away. The same sight
   height as the red dot's (the simulation's zero is untouched). `key@fit` is the weapon with it. */
const FITTABLE     ={m4a1:1,carbineSuppressed:1,gl40:1,ar15p:1,m4sd:1,blk300:1};
/* On the rail 7.37.19: any weapon takes the sight its man's kit has on it, where the battle says it fits (attach.ts
   fits): a red dot, a ring, a prism or a telescope on a flat-top, a reflex sight or a telescope on a Warsaw side rail,
   the claw-mount scope on a G3, a sight on a machine gun's rail, another telescope on a precision rifle. 'g33' is the
   flip-up magnifier swung in behind the red dot. The sight line rises to the sight off a side or claw mount (EST: 8 and
   7.2 cm over the bore; a machine gun's rail sight 8.5 cm), so the man's zero is the sight's. */
const MOUNT_H     ={ak:.08,claw:.072,rail:.085};
const ATM=()=>root.CinderSim&&root.CinderSim.Simulation&&root.CinderSim.Simulation.attachModel||null;
function ownOptic(s     ){return s.optic?(s.optic.kind==='reflex'?'compm4':s.optic.id||null):null;}
function fit(id     ,fitId     ){
 const k=String(id||'').split('@')[0];
 if(fitId==='iron'&&SPECS[k]&&SPECS[k].optic){const key=k+'@iron';SPECS[key]=SPECS[key]||{...SPECS[k],optic:null,fit:'iron',base:k};return key;}
 if(!fitId||!SPECS[k]||!OPT()||!OPT().get(fitId))return k;
 const s=SPECS[k];
 if(fitId===ownOptic(s))return k;
 const key=k+'@'+fitId;
 if(SPECS[key])return key;
 const d=OPT().get(fitId),A=ATM(),flat=!!FITTABLE[k];
 const top=A&&A.mounts[k]&&A.mounts[k].top;
 if(fitId==='g33'){if(!flat)return k;SPECS[key]={...s,optic:{kind:'scope',id:'g33',x0:0,len:.11,tel:telOf('g33'),behind:'compm4'},fit:'g33',base:k,tel:telOf('g33')};return key;}
 if(!(A?A.fits(k,fitId):flat))return k;
 const arOwn=flat||s.fam==='ar';
 /* a precision rifle and the SVD carry their sight at its own height already */
 const sightH=arOwn||s.fam==='sniper'||s.fam==='svd'?s.sightH:Math.max(s.sightH||.06,MOUNT_H[top]||.08);
 let optic;
 if(d.kind==='reflex'||d.kind==='holo')optic={kind:'reflex',id:fitId,holo:d.kind==='holo',def:d,dot:(d.dot||2)*Math.PI/10800,x0:arOwn?.05:(s.eyeX||-.1)+.2,len:arOwn?.12:.1};
 else if(d.body)optic={kind:'scope',id:fitId,body:d.body,x0:(s.eyeX||-.075)+OPT().mountRelief(d)/1000-.004,len:d.len};
 else optic={kind:'scope',id:fitId,x0:0,len:.3,tel:telOf(fitId)};
 SPECS[key]={...s,sightH,optic,fit:fitId,base:k,mount:top,sightFitted:!arOwn,tel:optic.tel||s.tel};
 return key;
}
const fittable=(id     )=>!!FITTABLE[String(id||'').split('@')[0]];

root.CinderViewmodels={spec,parts,optic,key:keyOf,fit,fittable,COL,SPECS,FIT,beltAt};
})(typeof globalThis!=='undefined'?globalThis:this);
