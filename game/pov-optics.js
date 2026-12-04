/* GENERATED from src/pov-optics.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 2 Scope — magnified optics, built as optics.

   A telescope sight was drawn as a lens the size of its eyepiece, ten centimetres in front of a screen that shows sixty
   degrees: a small, soft picture (a texture of at most a thousand pixels, shrunk) in the middle of a thick black ring
   of tube, with the target marks of the whole view piled inside it. Through a real one the eye, at the eye relief, sees
   the eyepiece's whole apparent field — twenty to thirty degrees, most of what the eye is attending to — sharp to its
   edge, the reticle crisp on it, and only a thin dark rim round it.

   So each optic here is its own figures: magnification, objective, exit pupil, eye relief, true field (quoted, or EST
   where nothing is published) and its reticle. From them:

     THE PICTURE    the apparent field is M times the true one (the tangent condition: tan a = M tan t); the world is
                    drawn through the true field at full resolution and laid over the apparent field (gl-world.js).
     THE EYEBOX     every field angle's bundle of light leaves through the exit pupil (the objective's image, obj/M
                    across) and crosses the axis at the eye relief. An eye pupil off the axis, or in front of or behind
                    that point, catches only part of some bundles: the scope shadow — a crescent from one side, or the
                    field closing in to a ring — worked out per pixel as the overlap of two circles, the exit pupil's
                    and the eye's, which is why a 25-power's 2.3 mm exit pupil is hard to get behind and an ACOG's 8 mm
                    forgiving (and why the ACOG's short eye relief is not: its small eyepiece lens closes the field
                    as soon as the eye is back from it).
     THE RETICLE    in the first focal plane it grows with the picture and its mils are true at every power; in the
                    second it stays the same size in the eyepiece and its mils are true at one power only (`cal`), as
                    on the real one. A bullet-drop reticle's marks are where the cartridge it was calibrated for falls
                    with the optic's zero — worked out by the same flight the simulation flies (possess.js riseAt) —
                    and a mark's width is a man's shoulders (19 in) at its range, which is how a range is read off it.

   Presentation only. Nothing here is read by the simulation. */
(function(root){
'use strict';
/* On the rail 7.37.19: the optics' figures and the sums on them are the battle's (attach.ts, S.attachModel), so the
   battle and the view read one catalogue; a man's sight is his kit there, and this file draws what that kit is. */
const AT=root.CinderSim&&root.CinderSim.Simulation&&root.CinderSim.Simulation.attachModel||{optics:{},math:{}};
const OPTICS=AT.optics,M_=AT.math;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const apparent=(o     ,M     )=>M_.apparent(o,M),trueField=(o     ,M     )=>M_.trueField(o,M),exitPupil=(o     ,M     )=>M_.exitPupil(o,M),
 relief=(o     ,M     )=>M_.relief(o,M),mountRelief=(o     )=>M_.mountRelief(o);
/* The eyepiece's clear radius, mm (EST): what passes the whole apparent field to an eye where it is mounted for, with
   half the exit pupil to spare, at whichever power asks most of it. About 27 mm across for an ACOG, 40 for a Mark 4. */
function eyepieceR(o     ){
 const er=mountRelief(o);
 let r=0;for(const M of o.steps||o.mag)r=Math.max(r,er*Math.tan(apparent(o,M)/2)+exitPupil(o,M)/2);
 return r;
}
/* The eye's pupil, mm across: 3.5 by day, 5 at dusk and dawn, 6.5 at night (EST: the usual bands for an adult eye; the
   same figures as the rear sight's blur, gl-world.js rearLens). */
function eyePupil(tod     ){return tod==='night'?6.5:tod==='dusk'||tod==='dawn'?5:3.5;}
/* How many reticle mils are how many milliradians of the TRUE field at power M: 1 in the first focal plane and for a
   fixed power, cal/M in the second. A PSO-1 reads in thousandths (2π/6000 rad). */
function retScale(o     ,M     ){const unit=o.reticle==='pso1'?2*Math.PI/6000*1000:1;return unit*(o.plane==='second'?(o.cal||o.mag[1])/Math.max(.5,M):1);}

/* How much of a direction's light reaches the eye, 0..1: the share of the eye's pupil the exit pupil's bundle covers, and
   the eyepiece's rim, out of focus. `eye` [across, up, along] mm against the eye point, `ta` the apparent direction's
   tangents, `pupil` the eye's pupil, mm across. The same sums as gl-world.js's optic shader, for the tests. */
function sharedArea(R     ,r     ,d     ){
 if(d>=R+r)return 0;
 if(d<=Math.abs(R-r)){const m=Math.min(R,r);return Math.PI*m*m;}
 const a=Math.acos(clamp((d*d+r*r-R*R)/(2*d*r),-1,1)),b=Math.acos(clamp((d*d+R*R-r*r)/(2*d*R),-1,1));
 return r*r*a+R*R*b-.5*Math.sqrt(Math.max(0,(-d+r+R)*(d+r-R)*(d-r+R)*(d+r+R)));
}
function shade(o     ,M     ,eye     ,ta     ,pupil     ){
 const Re=exitPupil(o,M)/2,p=pupil/2,er=relief(o,M),rim=eyepieceR(o),D=Math.max(5,er+eye[2]);
 const h=Math.hypot(eye[0]+D*ta[0],eye[1]+D*ta[1]),rimV=1-smooth(rim-p,rim+p,h);
 const m=Math.min(Re,p),d=Math.hypot(eye[0]-eye[2]*ta[0],eye[1]-eye[2]*ta[1]);
 return clamp(sharedArea(Re,p,d)/(Math.PI*m*m),0,1)*rimV;
}
const smooth=(a     ,b     ,x     )=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};

/* How bright the lit part of the reticle is, 0..1, by the light: an ACOG's fibre gathers the daylight and is brightest
   in it, its tritium a faint glow at night; a battery-lit dot or a PSO-1's lamp is put on as the light goes (the
   SpecterDR's dot has a daylight setting). EST: the settings a man would use. */
function illumination(o     ,tod     ){
 const dark=tod==='night'?2:tod==='dusk'||tod==='dawn'?1:0;
 if(o.illum==='fibre')return[1,.6,.32][dark];
 /* (On the rail 7.37.19) a red dot, and the dot seen through a magnifier: turned up by day, down at night */
 if(o.illum==='battery'||o.kind==='magnifier')return[1,.7,.45][dark];
 if(o.illum==='lamp')return o.reticle==='specter'?[.9,.6,.35][dark]:[0,.55,.35][dark];
 return 0;
}

/* ---- the bullet-drop marks ----------------------------------------------------------------------------------------- */
/* Where the cartridge the reticle was made for falls, with the optic's zero, at each mark's range: milliradians below the
   line of sight, and the mark's half-width (a man's shoulders at that range). Flown as the simulation flies it
   (possess.js: zeroAngle, riseAt) — read, never written. Cached per optic. */
const BDC=new Map();
function bdcMarks(o     ){
 if(!o.bdc)return null;
 if(BDC.has(o))return BDC.get(o);
 const S=root.CinderSim&&root.CinderSim.Simulation,b=o.bdc;
 if(!S||!S.zeroAngle||!S.riseAt)return null;
 const W=S.weaponProfiles||{},p=b.profile&&W[b.profile]||{},w={speed:b.speed||p.speed||880,drag:b.drag!=null?b.drag:p.drag||0};
 const th=S.zeroAngle(w,b.sightH,b.zero);
 const at=(R     )=>({R,drop:(b.sightH-S.riseAt(w.speed,w.drag,th,R))/R*1000,half:b.shoulders/2/R*1000});
 const out={post:at(b.post),marks:b.marks.map(at)};
 BDC.set(o,out);
 return out;
}

/* ---- which optic is on which weapon -------------------------------------------------------------------------------- */
/* The telescopes the weapons are issued with (pov-weapons.js SPECS name them), and the optics a flat-top carbine can be
   given in the first person (pov-control.js: 2) — its issued red dot, or one of these. */
const FITS=['m150','ta31','specter'];
function get(id     ){return OPTICS[id]||null;}

root.CinderOptics={OPTICS,FITS,get,apparent,trueField,exitPupil,relief,mountRelief,eyepieceR,eyePupil,retScale,illumination,shade,bdcMarks};
})(typeof globalThis!=='undefined'?globalThis:this);
