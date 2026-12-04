/* GENERATED from src/airbase-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The airbase 7.23 — what moves on the airfield, drawn: the windsocks in the battle's own wind, the tower's beacon
   turning after dark, and the field's lights as points to be seen from the approach.

   places-fx.js draws what stands still on the field (the masts, the lamps on their stems, the tower's cab) into the
   place's one mesh, made once. This file draws what cannot be made once, every frame:

     THE WINDSOCKS   one on each mast (sim.place.field.socks), streaming the way the air is going there and hanging as
                     far as the air lets it: sim.windAt at the mast's top, the one wind the grass, the smoke and an
                     aircraft's wings have (sward.js). A sock is how a pilot reads that wind, so it is drawn from it
                     and from nothing else.
     THE BEACON      on the cab's roof, after dark: a white lamp and a green one back to back on a turning head. Each
                     is a flash only to an eye its beam is sweeping past, so every camera sees its own flashes.
     THE LIGHTS      after dark, a point of light at each of the field's lamps. The lens on its stem is the size of a
                     fist: a kilometre off it is a hundredth of a pixel, and those points are how a runway is found
                     at night. A glow is never drawn smaller than a pixel.
     THE CABLES      (the cable 7.24) each arresting gear the field keeps (sim.airbase.cables): the steel pendant
                     across the runway on its rubber discs, and when a hook has it, the pendant drawn out into a V
                     and the two nylon tapes after it, each straight from its sheave. It moves every frame a jet is
                     in it, so it is drawn here; the housings it runs out of stand still and are made once, with
                     the place's mesh (the decor kind 'absorber', below).
     THE TOWBAR      (the cable 7.24) the bar of every tow the battle has (sim.tows, src/towbar.ts), from the tug's
                     hitch to the nose wheel's axle. A tow is the battle's and not the airfield's, so its bar is
                     drawn wherever there is one.
     THE CRASH LAMP  (the cab 7.25) the lamp on the red telephone in the tower's cab, flashing twice a second while
                     the field has a crash on (sim.airbase.crash) and dark otherwise. It is the one thing in the
                     cab that changes, so it is drawn here; the telephone it is on stands still and is made once,
                     with the cab (places-fx.js), which says where its lamp is.
     THE AERIALS    (On the scope, S3) the field's two radars (src/radar.ts, sim.radar.sets): the surveillance radar's
                    reflector on its tower, turning, and the precision approach radar's shelter with its two aerials,
                    the azimuth one sweeping its sector. Each is drawn pointing where the battle's own set is pointing
                    (CinderRadar.beamAt, the set's own law of its turn), at the moment the picture is drawn: never on a
                    clock of the drawing's own. The tower and the shelter are the battle's (radar.ts RM.fieldWorks,
                    laid by the airbase: legs, deck, turning gear and shelter, steel men walk round and sight lines
                    meet); they are drawn here from the same figures (CinderRadar.model.airfield), and the battle's
                    boxes of them are left to this drawing (drawnBy 'radar').
     THE SCREENS BELOW  (the cab 7.25) the approach room's four screens stand on its two consoles: what holds each
                     (a monitor in its case, hooded, the two radar scopes with a round shroud) stands still and is
                     made once, with the place's mesh (the decor kind 'towerscreens', below). The pictures on
                     them are another file's (tower-cab.js).

   Drawn through the renderer's own submission (GL.api: tri, seg, glowParticle) from the hook that every picture of
   the battle is filled through (appendTacticalEntries, as river-fx.js draws its helicopters): the map, a man's eyes,
   the telescope, the helmet cameras and the sight's window each make their picture by it, so the socks are in all of
   them, in the battle's light and its haze. The cloth is the renderer's cloth, lit on whichever side faces the eye,
   since a sock is looked into as often as at.

   Presentation only: it reads the wind and the clock, and changes nothing. */
(function(root){
'use strict';

/* ---- the windsock's shape ------------------------------------------------------------------------------------- */

/* A windsock is a cone of cloth open at both ends, its mouth held open by a hoop that turns freely on the mast. The
   air through it holds it out against its own weight, so how far it hangs is how hard the wind blows: that is what
   it is for, and why its droop is worked out here and not drawn to taste. Two figures fix the curve (the FAA's
   specification for wind cones, AC 150/5345-27, as recalled): it must turn into a wind of 3 knots, and stand straight
   out in one of 15. So: limp below 1.5 m/s, hanging at 80 degrees from the level; straight out at 8 m/s and above;
   the angle between in proportion. Its sizes are EST: 2.4 m long, the mouth 0.9 m across and the tail 0.4, in five
   bands of orange and white; `far` is how far off an eye is still shown it (m). */
const SOCK={len:2.4,mouth:.45,tail:.2,bands:5,sides:8,calm:1.5,full:8,hang:80*Math.PI/180,most:88*Math.PI/180,far:2600};
const clamp=(v     ,a     ,b     )=>v<a?a:v>b?b:v;
/* How full of wind it is at v m/s, 0 limp to 1 straight out; and how far its middle hangs below the level (radians). */
function fill(v     ){return clamp((v-SOCK.calm)/(SOCK.full-SOCK.calm),0,1);}
function droop(v     ){return SOCK.hang*(1-fill(v));}
/* Its centre line in the upright plane of the wind, from the hoop (the origin) to the tail: at each ring, how far
   downwind (a) and how far up (z: negative as it hangs), and the cosine and sine of the angle the cloth hangs at there
   (c, s). The hoop is rigid and upright, so the first ring is square to the level; the bands behind it hang more one
   after another, from 0.6 of the middle's angle at the mouth to 1.4 of it at the tail (never past `most`), since the
   hoop carries the mouth and only the air carries the tail; and the air's own rise or fall (wz, m/s) lifts or lowers
   a sock that is flying. */
function sockLine(v     ,wz     ,out      ){
 const n=SOCK.bands,seg=SOCK.len/n,k=fill(v),th=droop(v),lift=k*Math.atan2(wz||0,Math.max(v,.1));
 out=out||{a:[],z:[],c:[],s:[],k:0};
 let a=0,z=0,prev=0;
 for(let j=0;j<=n;j++){
  const ang=j<n?clamp(th*(.6+.8*(n>1?j/(n-1):.5))-lift,-.2,SOCK.most):prev,ring=j===0?0:j===n?prev:(prev+ang)/2;
  out.a[j]=a;out.z[j]=z;out.c[j]=Math.cos(ring);out.s[j]=Math.sin(ring);
  if(j<n){a+=seg*Math.cos(ang);z-=seg*Math.sin(ang);prev=ang;}
 }
 out.k=k;return out;
}

/* ---- the beacon -------------------------------------------------------------------------------------------------- */

/* An aerodrome beacon shows white and green by turns to anyone looking at it (the signal of a land aerodrome: ICAO
   Annex 14, as recalled, 20 to 30 flashes a minute). It is two lamps back to back on a head that turns: `rpm` turns
   a minute (EST 12, so 24 flashes), `up` metres above the tower's own point (sim.place.field.tower). A beam is bright
   only along itself: what an eye off its line by an angle d gets of it is cos(d) to the power `sharp` (EST 60: half
   the light 9 degrees off the line, so a flash a quarter of a second long), and nothing from behind. */
const BEACON={rpm:12,up:3,sharp:60,far:2600};
function flash(d     ){const c=Math.cos(d);return c>0?Math.pow(c,BEACON.sharp):0;}
/* The field's lights after dark: the radius of the glow at a lamp (m; the renderer draws it a pixel at least). */
const LIGHTS={r:.3,far:2600};

/* ---- the arresting gear (the cable 7.24) ------------------------------------------------------------------------ */

/* An arresting gear is a steel cable across the runway (the pendant), each end of it joined to a nylon tape that
   runs round a sheave at the runway's side into the reel that pays it out (src/flight.ts, THE ARRESTING GEAR). A hook
   takes the pendant at its middle and carries it down the runway, and the tapes come after it. A line under load has
   one shape, straight: so the whole gear is two straight runs, from the two sheaves to wherever the pendant's middle
   is. At rest the middle is on the pendant's own line and the two runs are one line across the runway.

   Each run is steel for the pendant's half-length out from the middle and tape for the rest. The pendant is as long
   as the sheaves are apart: it lies from one to the other at rest, and then the tape that shows on a side is exactly
   what that reel has paid out, which is the figure the battle keeps (`out`). A gear's record may give a pendant of
   its own (c.pendant, metres either side of the middle), and CABLE.pendant, set to a number, gives every gear one.
   A hook that takes the pendant off the centre line has it there and not at its middle: so much less steel on the
   side it is nearer, so much more on the other, and the same steel in all.

   The pendant is 32 mm through (a BAK-12's is 1 1/4 inch, as recalled) and held 8 cm off the runway (EST: a hand's
   breadth, enough for a hook's shoe to get under it) on rubber discs 15 cm across, every 2.4 m; the discs stay
   where it lay when it is taken. The tape is 20 cm wide and lies 5 cm up; where it is joined to the pendant there is
   a steel link 30 cm long. Drawn in pieces no longer than `piece` metres, each on the ground under it, the steel
   never thinner than `px` pixels. `far`: how far off an eye is still shown the gear; `near`: how far off it is still
   shown the discs, and `discPx` how large one must be on the map to be drawn (a disc 300 m off is a third of a
   pixel); `most`: the most discs a gear has. */
const CABLE={r:.016,up:.08,pendant:0,every:2.4,disc:.075,tape:.2,tapeUp:.05,link:.3,piece:12,px:2,far:2600,near:300,discPx:.6,most:96};
const finite=Number.isFinite;
/* A gear's shape, from its record c = {x, y, ax, ay, half, state, hook} and from where its middle is drawn (`hook`,
   {x, y}, or nothing for the middle at rest): the two sheaves (sx, sy), the middle (hx, hy), where the steel ends and
   the tape begins on each side (jx, jy), how much of each there is on each side (pend, tape, m), how far any of it is
   from the record's own point (reach, m), and the n discs (dx, dy). Side 0 is the sheave at (x - ay half, y + ax half).
   Into `out`, made once and filled again every frame; ok false, and nothing to draw, for a record that is not all there. */
function cableLay(c     ,hook      ,out      ){
 out=out||{ok:false,sx:[0,0],sy:[0,0],hx:0,hy:0,jx:[0,0],jy:[0,0],pend:[0,0],tape:[0,0],reach:0,n:0,dx:new Float64Array(CABLE.most),dy:new Float64Array(CABLE.most)};
 out.ok=false;out.n=0;
 if(!c)return out;
 const x=+c.x,y=+c.y,half=+c.half,al=Math.hypot(c.ax,c.ay);
 if(!finite(x)||!finite(y)||!(half>0)||!finite(half)||!(al>1e-9)||!finite(al))return out;
 const ax=c.ax/al,ay=c.ay/al,own=c.pendant>0&&finite(c.pendant)?+c.pendant:CABLE.pendant>0?CABLE.pendant:half;
 const hx=hook&&finite(hook.x)&&finite(hook.y)?hook.x:x,hy=hook&&finite(hook.x)&&finite(hook.y)?hook.y:y;
 out.sx[0]=x-ay*half;out.sy[0]=y+ax*half;out.sx[1]=x+ay*half;out.sy[1]=y-ax*half;out.hx=hx;out.hy=hy;
 /* Where along the pendant the hook has it: e metres from its middle toward sheave 0. The steel on that side of the
    hook is that much the less and on the other that much the more. (Split evenly whatever the hook's place, a hook
    10 m off the centre line showed 10 m of tape on the pendant's own line before any had been paid out, and with a
    14 m pendant steel ran from a hook near the runway's edge right into the sheave.) */
 const e=(hx-x)*-ay+(hy-y)*ax;
 for(let i=0;i<2;i++){
  const dx=out.sx[i]-hx,dy=out.sy[i]-hy,run=Math.hypot(dx,dy),p=Math.min(run,Math.max(0,Math.min(2*own,i?own+e:own-e))),k=run>1e-9?p/run:0;
  out.jx[i]=hx+dx*k;out.jy[i]=hy+dy*k;out.pend[i]=p;out.tape[i]=run-p;
 }
 out.reach=half+Math.hypot(hx-x,hy-y);
 /* the discs: under the pendant where it lies at rest, the first pair half a spacing either side of the middle (so
    that none is under the hook's own path down the centre line), none in the last half metre before a sheave */
 let n=0;
 for(let s=CABLE.every/2;s<=Math.min(own,half-.5)&&n+1<CABLE.most;s+=CABLE.every){
  out.dx[n]=x-ay*s;out.dy[n]=y+ax*s;n++;out.dx[n]=x+ay*s;out.dy[n]=y-ax*s;n++;
 }
 out.n=n;out.ok=true;return out;
}

/* The housing a tape runs out of: one at each sheave, made once with the place's mesh. A decor record
   {kind: 'absorber', x, y, face}: (x, y) is the sheave's own centre, which is where the gear's record has the cable
   end (x -/+ ay half, y +/- ax half), and `face` the bearing from there to the pendant's middle, inboard. Behind the
   sheave, outboard, is the pit the reel and its brake are in: what shows of it is a concrete kerb `len` by `wide` and
   `high` (a hand's height, which a wheel runs over: the sheaves are on the runway's strip, where nothing may stand),
   a steel lid on it to get at them, and in its inboard end the slot the tape comes through. The sheave is a flat wheel half a
   metre across on an upright pin, since the tape leaves it level, toward wherever the hook has gone; `gap` is the
   space between the housing and the pin. On a thin slab of concrete, as anything bolted down beside a runway is.
   Sizes are the airfield's (EST from the type); colours by eye in the place's own light. */
const ABSORBER={len:2.4,wide:1.6,high:.12,sheave:.25,gap:.45};
const TAU=Math.PI*2;
/* An upright drum of n flat sides (n even) from z0 to z1, its top closed; the mesh is the place's (quad). Wound as
   the place's boxes are, so that it takes the light as they do. */
function drum(M     ,x     ,y     ,z0     ,z1     ,r     ,n     ,col     ,top     ){
 for(let k=0;k<n;k++){
  const a0=k/n*TAU,a1=(k+1)/n*TAU,am=(a0+a1)/2,x0=x+Math.cos(a0)*r,y0=y+Math.sin(a0)*r,x1=x+Math.cos(a1)*r,y1=y+Math.sin(a1)*r;
  M.quad([x0,y0,z0],[x1,y1,z0],[x1,y1,z1],[x0,y0,z1],[Math.cos(am),Math.sin(am),0],col);
  if(k%2===0){const a2=(k+2)/n*TAU;M.quad([x,y,z1],[x0,y0,z1],[x1,y1,z1],[x+Math.cos(a2)*r,y+Math.sin(a2)*r,z1],[0,0,1],top||col);}
 }
}
function absorber(M     ,d     ,z     ){
 if(!d||!finite(d.x)||!finite(d.y)||!finite(z))return;
 const f=finite(d.face)?d.face:0,fx=Math.cos(f),fy=Math.sin(f),B=ABSORBER,x=d.x,y=d.y;
 /* a point `a` metres inboard of the sheave's pin and `s` to one side of that */
 const at=(a     ,s     )=>[x+fx*a-fy*s,y+fy*a+fx*s];
 /* (a face that looks up comes out of the place's shader at about half its colour, places-fx.js PAINT: the tops are
    given lighter than the sides they belong to, to come out the same) */
 const CONCRETE='#a3a59e',CONCRETE_TOP='#f4f5ef',STEEL='#6b7176',STEEL_TOP='#c3cad0',DARK='#3b4043',DARK_TOP='#737a80',PALE='#d8d2b4';
 const back=-B.gap-B.len,[sx,sy]=at((back-.3+.5)/2,0),[hx,hy]=at(-B.gap-B.len/2,0);
 /* the slab, and the housing on it with its lid, the lid's two hinges along one side and its two handles */
 M.box(sx,sy,z,B.len+B.gap+.8,B.wide+.6,.03,f,'#8f918b',CONCRETE_TOP);
 M.box(hx,hy,z+.03,B.len,B.wide,B.high-.03,f,CONCRETE,CONCRETE_TOP);
 M.box(hx,hy,z+B.high,B.len-.24,B.wide-.24,.035,f,STEEL,STEEL_TOP);
 for(const a of [-.6,.6]){
  const [qx,qy]=at(-B.gap-B.len/2+a,B.wide/2-.12);M.box(qx,qy,z+B.high,.22,.08,.06,f,DARK);
  const p0=at(-B.gap-B.len/2+a-.12,-B.wide/2+.32),p1=at(-B.gap-B.len/2+a+.12,-B.wide/2+.32),zz=z+B.high+.035;
  M.rod([p0[0],p0[1],zz],[p0[0],p0[1],zz+.06],.025,DARK);M.rod([p1[0],p1[1],zz],[p1[0],p1[1],zz+.06],.025,DARK);
  M.rod([p0[0],p0[1],zz+.06],[p1[0],p1[1],zz+.06],.025,DARK);
 }
 /* the slot in its inboard end, and the tape from it to the sheave */
 {const [qx,qy]=at(-B.gap+.008,0);M.box(qx,qy,z+.03,.02,.34,Math.min(.17,B.high-.04),f,'#17191a');}
 {const [qx,qy]=at(-B.gap/2,0);M.box(qx,qy,z+CABLE.tapeUp-.005,B.gap,CABLE.tape,.01,f,PALE);}
 /* the sheave: its foot, the two flanges and the groove between them (where the pendant's 8 cm and the tape's 5 come
    to it), and the pin's cap */
 M.box(x,y,z+.03,.72,.72,.02,f,DARK,DARK_TOP);
 drum(M,x,y,z+.05,z+.065,B.sheave,12,STEEL,STEEL_TOP);
 drum(M,x,y,z+.065,z+.115,B.sheave-.05,12,DARK,DARK_TOP);
 drum(M,x,y,z+.115,z+.13,B.sheave,12,STEEL,STEEL_TOP);
 drum(M,x,y,z+.13,z+.16,.07,8,DARK,DARK_TOP);
}

/* ---- the towbar (the cable 7.24) --------------------------------------------------------------------------------- */

/* A towbar is a steel tube with an eye at one end for the tug's hitch and a head at the other that clamps the nose
   wheel's axle. The tow's record has where its two ends are (hitch, axle: src/towbar.ts); the tube is 8 cm through
   and is carried at the height of an axle and a hitch, 45 cm; the head is a short bar across its end, as wide as a
   nose wheel and its fork (EST 50 cm). Dark yellow, as ground equipment is, to be seen on an apron. `far`: how far
   off an eye is still shown it. `reach`: the head is drawn on the nose wheel she is drawn with when that is within
   this many metres of the axle the record gives (drawTow, below, says why; 0 draws the record's axle whatever). */
const TOWBAR={thick:.08,up:.45,head:.5,far:1500,reach:2};

/* ---- the tower from the inside (the cab 7.25) --------------------------------------------------------------------- */

/* The approach room's screens. The cab's plan (S.airbaseModel.cab.below, src/airbase-tower.ts) gives each its place in
   the world, its size, the way its face looks and how far it leans back; the lit picture is laid there by another
   file, and what is made here is what holds it. The place hands this drawer a console and the plan's screens that
   stand on it (places-fx.js consoleScreens: a record {x, y, w, d, top, ground, screens}), and the housings take the
   place of the two sets a console is otherwise drawn with.

   A housing is a monitor in its case: the frame round the glass (the place's own screenFrame, the one the cab's
   screens have, so that every screen's frame and its picture agree), a case behind it whose front leans as the screen
   does and whose back stands upright, no deeper than the console lets it be (`deep` for a radar scope with its tube,
   `flat` for a display), and a hood over the glass: a plate out from the frame's head and a cheek each side, to keep
   the room's light off the picture (`hood`, how far it stands out). Where the plan leaves room under the case it
   stands on a short pedestal (`stem` wide); the two radar scopes come down to the console itself, the plan having
   their glass 3 cm above it.

   A radar scope (a screen as wide as it is high) has a round shroud inside its square frame: the four corners
   outside the circle that touches the frame's sides, filled. It lies on the glass, behind the picture, and is seen
   when nothing lights the scope. Laid over the picture it would hide the title strip the approach radar's picture
   has across its top and most of the words under the precision radar's two traces, which the specification wants
   read from 1.2 m; `over`, set true, lays it over all the same (9 mm proud). Sizes EST from the type. */
const SCOPE={deep:.3,flat:.24,hood:.06,stem:.22,facets:32,over:false};
function towerScreens(M     ,rec     ,z     ){
 const SH=root.CinderGL&&root.CinderGL.placeShapes;
 /* (said by throwing: the place then takes back what was drawn and the console keeps its sets, places-fx.js `foreign`) */
 if(!SH||!SH.screenFrame||!SH.slab||!SH.faced)throw new Error('the place has no screen frame to give (places-fx.js)');
 if(!rec||!rec.screens||!rec.screens.length||!finite(z)||!finite(rec.top))throw new Error('a console with no screens');
 /* the plan measures a screen's height from the ground under the cab (rec.ground); the console stands on its own */
 const g0=finite(rec.ground)?rec.ground:z,top=z+rec.top,sc=(v     ,k     )=>[v[0]*k,v[1]*k,v[2]*k];
 const CASE='#4a5055',CASE_TOP='#8e969c',BEZEL='#24272a',DARK='#232628',DARK_TOP='#454a4f',SHROUD='#34383c';
 for(const s of rec.screens){
  if(!s||!finite(s.x)||!finite(s.y)||!finite(s.z)||!(s.w>0)||!(s.h>0))continue;
  const c=[s.x,s.y,g0+s.z],X=SH.screenFrame(M,c,s,BEZEL),r=X.r,a=s.yaw||0,t=s.tilt||0,st=Math.sin(t),ct=Math.cos(t);
  /* (a screen lying on its back is let into a table: it has its frame and no case) */
  if(ct<.2)continue;
  const f=[Math.cos(a),Math.sin(a),0],H=s.h/2+X.bezel,W=s.w/2+X.bezel-.002,round=Math.abs(s.w-s.h)<.02;
  /* a point of the case: F toward the man, Z up, from the screen's centre, k to his right */
  const P=(F     ,Z     ,k     )=>[c[0]+f[0]*F+r[0]*k,c[1]+f[1]*F+r[1]*k,c[2]+Z];
  /* the frame's back from its foot (or from the console's top, where the frame comes down past it) to its head */
  const Zt=top-c[2],room=(c[0]-rec.x)*f[0]+(c[1]-rec.y)*f[1]+(Math.abs(f[1])>.5?rec.d:rec.w)/2-.01;
  let a0=-H;if(-H*ct-X.sink*st<Zt)a0=(Zt+X.sink*st)/ct;
  const F0=-a0*st-X.sink*ct,Z0=a0*ct-X.sink*st,F1=-H*st-X.sink*ct,Z1=H*ct-X.sink*st;
  const Fb=Math.min(F1-.06,-Math.max(.1,Math.min(round?SCOPE.deep:SCOPE.flat,finite(room)&&room>0?room:1)));
  for(const k of [-1,1])SH.faced(M,P(F0,Z0,k*W),P(F1,Z1,k*W),P(Fb,Z1,k*W),P(Fb,Z0,k*W),sc(r,k),CASE);
  SH.faced(M,P(F1,Z1,-W),P(F1,Z1,W),P(Fb,Z1,W),P(Fb,Z1,-W),[0,0,1],CASE_TOP);
  SH.faced(M,P(Fb,Z0,-W),P(Fb,Z0,W),P(Fb,Z1,W),P(Fb,Z1,-W),[-f[0],-f[1],0],CASE);
  if(Z0>Zt+.01){
   /* room under it: the case's underside, and the pedestal it stands on (a foot plate and a stem) */
   SH.faced(M,P(F0,Z0,-W),P(F0,Z0,W),P(Fb,Z0,W),P(Fb,Z0,-W),[0,0,-1],CASE);
   const m=P((F0+Fb)/2,0,0),yaw=a-Math.PI/2;
   M.box(m[0],m[1],top,.3,.2,.012,yaw,DARK,DARK_TOP);M.box(m[0],m[1],top+.012,SCOPE.stem,.14,Z0-Zt-.012,yaw,DARK);
  }
  /* the hood */
  const hood=SCOPE.hood;
  SH.slab(M,X.at(0,H+.004,(hood-X.sink)/2),sc(r,W+.006),sc(X.u,.004),sc(X.n,(hood+X.sink)/2),CASE,CASE_TOP);
  for(const k of [-1,1])SH.faced(M,X.at(k*(W+.004),H,X.proud),X.at(k*(W+.004),H,hood),X.at(k*(W+.004),-H*.35,X.proud),X.at(k*(W+.004),-H*.35,X.proud),sc(r,k),CASE);
  /* the shroud of a round scope (wound as the place winds a face that looks along its normal: u x r = n) */
  if(round){
   const hw=s.w/2,n=SCOPE.facets,out=SCOPE.over?.009:.002,edge=(th     )=>hw/Math.max(Math.abs(Math.cos(th)),Math.abs(Math.sin(th)));
   for(let k=0;k<n;k++){
    const t0=k/n*TAU,t1=(k+1)/n*TAU,e0=edge(t0),e1=edge(t1);
    M.quad(X.at(Math.cos(t0)*hw,Math.sin(t0)*hw,out),X.at(Math.cos(t1)*hw,Math.sin(t1)*hw,out),X.at(Math.cos(t1)*e1,Math.sin(t1)*e1,out),X.at(Math.cos(t0)*e0,Math.sin(t0)*e0,out),X.n,SHROUD);
   }
  }
 }
}

/* ---- the aerials (On the scope, S3) ---------------------------------------------------------------------------

   THE SURVEILLANCE RADAR, of the ASR-9's class (radar.ts KINDS.asr: S band, a 1.4 degree beam, 12.5 turns a minute, its
   aerial 17 m up, the secondary radar's on the same mount, a low and a high receiving beam). Its reflector is a doubly
   curved dish: across, a parabola that makes the narrow beam in azimuth, depth s^2 / 4F off its middle (F its focal
   length); up and down, shaped so that the beam is a fan with a long upper edge (the cosec^2 fan to 30 degrees: the top
   of the dish bent further forward than the foot). Its feed is out in front of it, low, on a boom from the dish's foot:
   two horns one over the other, the low beam's and the high beam's (radar.ts K.hb, S2). On top of the dish rides the
   secondary radar's open array, a long bar with its own beam on the same bearing. The dish and the array turn on a
   pedestal, the turning gear and its rotary joint, on a deck at the top of a lattice tower. Sizes EST from the class:
   the dish 5.2 m across and 2.7 m high with F 2.0 m, the array 8.0 m by 0.55, the tower 4.2 m square at its foot and
   2.4 at its deck, the deck 2.4 m under the dish's middle. `far`: how far off an eye is still shown it.

   THE PRECISION APPROACH RADAR, of the FPN-63 / GCA-2000 class (radar.ts KINDS.par: X band, a sector 20 degrees wide
   swept to and fro once each way in two seconds, its aerial 4 m up). A shelter beside the runway, and on it the two
   aerials: the azimuth one, wide and low, which makes the beam that is narrow across, and the elevation one, tall and
   narrow, its beam narrow up and down. The battle's set sweeps its sector in azimuth and covers the glide path with a
   fan in elevation (it does not nod its beam up and down), so the azimuth aerial is drawn turned to the set's beam and
   the elevation aerial stands still along the set's axis, leaning back to the glide path. Drawn as aerials turned on
   their mounts, as the class's earlier sets were; the newest of the family steer the beam electronically and show no
   movement at all, which would show nothing of what the set is doing. Sizes EST: the shelter 3.0 by 2.4 by 2.6 m, the
   azimuth aerial 4.0 by 0.7 m, the elevation aerial 0.7 by 2.6 m. (Review) The tower's foot, top and deck and the
   shelter's size are the battle's (radar.ts RM.airfield: the battle lays them as steel), read from there when the
   radar is loaded; the figures here are the same, for a page without it. */
const AERIAL={asr:{foot:4.2,top:2.4,under:2.4,dishW:5.2,dishH:2.7,F:2,ssrW:8,ssrH:.55,cols:12,rows:6,far:9000},
 par:{shelter:[3,2.4,2.6],azW:4,azH:.7,elW:.7,elH:2.6,glide:3*Math.PI/180,far:5000}};
let AER_COL     =null;
function aerialColours(A     ){
 return AER_COL||(AER_COL={steel:A.col('#8e938f'),dark:A.col('#3a3f42'),dish:A.col('#c4c8c4'),array:A.col('#d9d7cc'),feed:A.col('#2f3336'),
  shelter:A.col('#9aa08a'),panel:A.col('#d4d4c8'),rail:A.col('#c7a531')});
}
/* where each aerial was last drawn pointing, for the probe that holds it against the set ({t, az}: the bearing, rad) */
const AERIAL_DRAWN     ={};
const PT=()=>[0,0,0];
const DISH     =[];for(let j=0;j<=AERIAL.asr.rows;j++){DISH.push([]);for(let i=0;i<=AERIAL.asr.cols;i++)DISH[j].push(PT());}
const QA2=PT(),QB2=PT(),QC2=PT(),QD2=PT();
/* the point C + f a + r s + up h, into o (f forward along the beam, r to its right, both level) */
function at3(o     ,C     ,f     ,r     ,a     ,s     ,h     ){o[0]=C[0]+f[0]*a+r[0]*s;o[1]=C[1]+f[1]*a+r[1]*s;o[2]=C[2]+h;return o;}
function drawSurveillance(A     ,C     ,set     ,t     ){
 const RD=root.CinderRadar,b=RD.beamAt(set,t),TW=RD.model&&RD.model.airfield&&RD.model.airfield.asr.tower;
 /* (the tower's figures the battle's, its laid steel's: radar.ts RM.airfield.asr.tower) */
 const K=TW?{...AERIAL.asr,foot:TW.foot,top:TW.top,under:TW.under,leg:TW.leg,gear:TW.gear[0]}:{...AERIAL.asr,leg:.2,gear:1.15};
 AERIAL_DRAWN[set.id]={t,az:b};
 const g=A.hAt(set.x,set.y),zc=g+set.h,deck=zc-K.under,S=A.SEG_SHADED|A.SEG_ROUND,cloth=A.MAT_CLOTH||0;
 /* a bearing b (clockwise from north) points (sin b, -cos b) on the battle's ground, x east and y south */
 const f=[Math.sin(b),-Math.cos(b)],r=[Math.cos(b),Math.sin(b)],O=[set.x,set.y,zc];
 /* the tower: four legs leaning in, girts at six levels and a cross on each face of each bay */
 const lv=5,corner=(k     ,z     )=>{const hw=(K.foot+(K.top-K.foot)*(z-g)/(deck-g))/2,sx=k===0||k===3?-1:1,sy=k<2?-1:1;return[set.x+sx*hw,set.y+sy*hw,z];};
 for(let k=0;k<4;k++){const a=corner(k,g),c=corner(k,deck);A.seg(a[0],a[1],a[2],c[0],c[1],c[2],K.leg,1.2,C.steel,S);}
 for(let j=0;j<=lv;j++){
  const z=g+(deck-g)*j/lv,z1=g+(deck-g)*(j+1)/lv;
  for(let k=0;k<4;k++){
   const a=corner(k,z),c=corner((k+1)%4,z);A.seg(a[0],a[1],a[2],c[0],c[1],c[2],.08,.8,C.steel,S);
   if(j<lv){const a1=corner(k,z1),c1=corner((k+1)%4,z1);A.seg(a[0],a[1],a[2],c1[0],c1[1],c1[2],.06,.6,C.steel,0);A.seg(c[0],c[1],c[2],a1[0],a1[1],a1[2],.06,.6,C.steel,0);}
  }
 }
 /* the deck, its rail, and the pedestal (the turning gear and the rotary joint) */
 {const h=K.top/2+.3,c=[[-h,-h],[h,-h],[h,h],[-h,h]].map(([x,y])=>[set.x+x,set.y+y,deck]);A.quad(c[0],c[1],c[2],c[3],C.dark,0,UP);
  for(let k=0;k<4;k++){const a=c[k],e=c[(k+1)%4];A.seg(a[0],a[1],deck+1.1,e[0],e[1],deck+1.1,.05,.6,C.rail,S);A.seg(a[0],a[1],deck,a[0],a[1],deck+1.1,.05,.6,C.rail,S);}}
 A.seg(set.x,set.y,deck,set.x,set.y,deck+.95,K.gear,1,C.dark,S);
 A.seg(set.x,set.y,deck+.95,set.x,set.y,deck+1.15,.7,1,C.steel,S);
 /* the dish: across, a parabola, depth s^2/4F; up and down, the fan's shaping, its top bent forward further than its foot */
 const W=K.dishW,H=K.dishH,nc=K.cols,nr=K.rows;
 for(let j=0;j<=nr;j++){
  const v=j/nr*2-1,h=v*H/2,bend=v>0?.38*v*v:.1*v*v;
  for(let i=0;i<=nc;i++){const s=(i/nc*2-1)*W/2;at3(DISH[j][i],O,f,r,s*s/(4*K.F)+bend,s,h);}
 }
 for(let j=0;j<nr;j++)for(let i=0;i<nc;i++)A.quad(DISH[j][i],DISH[j][i+1],DISH[j+1][i+1],DISH[j+1][i],C.dish,cloth);
 /* its rim top and foot, and the back frame to the pedestal: a spine to its back and arms to its corners and sides */
 for(let j=0;j<=nr;j+=nr)for(let i=0;i<nc;i++){const a       =DISH[j][i],e       =DISH[j][i+1];A.seg(a[0],a[1],a[2],e[0],e[1],e[2],.05,.6,C.steel,0);}
 const back=at3(PT(),O,f,r,-.45,0,0),hub=[set.x,set.y,deck+1.15];
 A.seg(hub[0],hub[1],hub[2],back[0],back[1],back[2],.18,1,C.steel,S);
 for(const [j,i] of [[0,0],[0,nc],[nr,0],[nr,nc],[nr>>1,0],[nr>>1,nc]]){const a       =DISH[j][i];A.seg(back[0],back[1],back[2],a[0],a[1],a[2],.07,.6,C.steel,0);}
 /* the feed: a boom from the dish's foot out to the focus, low, and the two horns on it, the high beam's over the low */
 const foot       =DISH[0][nc>>1],fd=K.F-.1,fp=at3(PT(),O,f,r,fd,0,-.95);
 A.seg(foot[0],foot[1],foot[2],fp[0],fp[1],fp[2]-.25,.1,.8,C.steel,S);
 for(const [dz,w] of [[-.12,.34],[.2,.3]]){const a=at3(PT(),O,f,r,fd-.18,0,-.95+dz),e=at3(PT(),O,f,r,fd+.12,0,-.95+dz);A.seg(a[0],a[1],a[2],e[0],e[1],e[2],w,1,C.feed,0);}
 /* the secondary radar's array along the dish's top, facing the same way */
 const lo=H/2+.12,ab=at3(PT(),O,f,r,.42,0,0);
 at3(QA2,ab,f,r,0,-K.ssrW/2,lo);at3(QB2,ab,f,r,0,K.ssrW/2,lo);at3(QC2,ab,f,r,0,K.ssrW/2,lo+K.ssrH);at3(QD2,ab,f,r,0,-K.ssrW/2,lo+K.ssrH);
 A.quad(QA2,QB2,QC2,QD2,C.array,cloth);
 A.seg(QA2[0],QA2[1],QA2[2],QB2[0],QB2[1],QB2[2],.08,.8,C.steel,0);A.seg(QD2[0],QD2[1],QD2[2],QC2[0],QC2[1],QC2[2],.06,.8,C.steel,0);
 for(const s of [-1.6,1.6]){const a=at3(PT(),O,f,r,s*s/(4*K.F)+.36,s,H/2-.05),e=at3(PT(),ab,f,r,0,s,lo);A.seg(a[0],a[1],a[2],e[0],e[1],e[2],.06,.6,C.steel,0);}
}
function drawApproach(A     ,C     ,set     ,t     ){
 const K=AERIAL.par,RD=root.CinderRadar,b=RD.beamAt(set,t),ax=set.axis||0,FS=RD.model&&RD.model.airfield&&RD.model.airfield.par.shelter;
 AERIAL_DRAWN[set.id]={t,az:b};
 const g=A.hAt(set.x,set.y),[sw,sd,sh]=FS||K.shelter,cloth=A.MAT_CLOTH||0,S=A.SEG_SHADED|A.SEG_ROUND;
 /* the shelter, as the battle lays it (radar.ts RM.fieldWorks): square to the map, its depth along the runway, which
    the set's axis is within a degree or two of whichever way it faces */
 const fa=[Math.sin(ax),-Math.cos(ax)],ra=[Math.cos(ax),Math.sin(ax)];
 A.boxI(set.x,set.y,g,sd,sw,sh,A.quatYaw(fa[0]<0?Math.PI:0),C.shelter);
 /* the azimuth aerial on its mount, turned to the beam, its middle at the set's height */
 const zc=g+set.h,f=[Math.sin(b),-Math.cos(b)],r=[Math.cos(b),Math.sin(b)],O=[set.x+fa[0]*.4,set.y+fa[1]*.4,zc];
 A.seg(O[0],O[1],g+sh,O[0],O[1],zc-K.azH/2,.25,1,C.dark,S);
 at3(QA2,O,f,r,0,-K.azW/2,-K.azH/2);at3(QB2,O,f,r,0,K.azW/2,-K.azH/2);at3(QC2,O,f,r,0,K.azW/2,K.azH/2);at3(QD2,O,f,r,0,-K.azW/2,K.azH/2);
 A.quad(QA2,QB2,QC2,QD2,C.panel,cloth);
 A.seg(QA2[0],QA2[1],QA2[2],QB2[0],QB2[1],QB2[2],.07,.8,C.dark,0);A.seg(QD2[0],QD2[1],QD2[2],QC2[0],QC2[1],QC2[2],.07,.8,C.dark,0);
 /* the elevation aerial beside it, still, along the axis and leaning back to the glide path */
 const E=[set.x+ra[0]*(sw/2+.15)+fa[0]*.2,set.y+ra[1]*(sw/2+.15)+fa[1]*.2,g+sh+K.elH/2-.2],lean=Math.sin(K.glide)*K.elH/2;
 at3(QA2,E,fa,ra,lean,-K.elW/2,-K.elH/2);at3(QB2,E,fa,ra,lean,K.elW/2,-K.elH/2);at3(QC2,E,fa,ra,-lean,K.elW/2,K.elH/2);at3(QD2,E,fa,ra,-lean,-K.elW/2,K.elH/2);
 A.quad(QA2,QB2,QC2,QD2,C.panel,cloth);
 A.seg(QA2[0],QA2[1],QA2[2],QD2[0],QD2[1],QD2[2],.07,.8,C.dark,0);A.seg(QB2[0],QB2[1],QB2[2],QC2[0],QC2[1],QC2[2],.07,.8,C.dark,0);
}
/* (Review) The steel stands whether the radar is run or not (radar.ts RM.fieldWorks, laid with the field): before the
   battle's first run of its radar has placed its sets, or with the radar switched off, the aerials are drawn where the
   field's sets stand, still (a held beam's bearing, north), the shelter as the runway in use faces. */
let STILL     =null;
function stillSets(S     ,RD     ){
 const F=S.place&&S.place.field,M=RD.model&&RD.model.airfield,AB=root.CinderSim&&root.CinderSim.Simulation&&root.CinderSim.Simulation.airbaseModel;
 if(!F||!F.radarWorks||!F.radarWorks.length||!M||!AB)return null;
 if(STILL&&STILL.S===S)return STILL.sets;
 const y=AB.runway.y,held={scan:'held'},west=!S.airbase||S.airbase.runway.dir>0;
 const sets=[{id:'asr',kind:'asr',x:M.asr.x,y:y+M.asr.dy,h:RD.KINDS.asr.h,K:held,aim:null},
  {id:'par',kind:'par',x:M.par.x,y:y+M.par.dy,h:RD.KINDS.par.h,K:held,aim:null,axis:west?1.5*Math.PI:.5*Math.PI}];
 STILL={S,sets};return sets;
}
function drawAerials(A     ,S     ,eye     ){
 const R=S.radar,RD=root.CinderRadar;
 if(!RD||!RD.beamAt)return;
 const sets=R&&R.sets&&R.sets.length?R.sets:stillSets(S,RD);
 if(!sets)return;
 const t=A.dT?A.dT():S.time,C=aerialColours(A);
 for(const set of sets){
  const K=set.kind==='asr'?AERIAL.asr:set.kind==='par'?AERIAL.par:null;if(!K)continue;
  if(eye?Math.hypot(set.x-eye.x,set.y-eye.y)>K.far:!A.inView(set.x,set.y,40))continue;
  if(set.kind==='asr')drawSurveillance(A,C,set,t);else drawApproach(A,C,set,t);
 }
}

/* The crash telephone's lamp. The red telephone on the assistant's end of the cab's console is the direct line to
   the fire section, and the lamp on it flashes while the line is up. The battle has that as one fact: the field's
   crash record (sim.airbase.crash, src/airbase.ts), there from the moment an emergency or a practice one is declared
   until the runway is given back. So the lamp is lit from that and from nothing else, on for the first half of each
   half second of the battle's own clock (`hz` flashes a second), and dark with no record. `r` and `halo`: the radii
   of the lens's light and of the glow round it (m); `far`: how far off an eye is still shown it; `px`: on the map,
   how large the glow must be to be drawn. */
const CRASHLAMP={hz:2,r:.022,halo:.13,far:150,px:.5};
function crashLampLit(S     ,t     ){return !!(S&&S.airbase&&S.airbase.crash)&&finite(t)&&(Math.floor(t*CRASHLAMP.hz*2)&1)===0;}

/* What a caller might want: the figures, the sock's curve and the gear's shape for a test or a whiteboard, and a
   switch on each thing drawn (set one false to leave it out). The draw functions are added below, on the page. */
const FX=root.CinderAirbaseFX={SOCK,BEACON,LIGHTS,CABLE,ABSORBER,TOWBAR,SCOPE,CRASHLAMP,AERIAL,AERIAL_DRAWN,fill,droop,sockLine,flash,cableLay,absorber,
 towerScreens,crashLampLit,socks:true,beacon:true,lampGlow:true,cables:true,towbars:true,crashLamp:true,aerials:true};
if(typeof document==='undefined')return;

/* ---- drawing --------------------------------------------------------------------------------------------------- */

/* the battle's steel of the radars' tower and shelter (radar.ts RM.fieldWorks, drawnBy 'radar') is drawn here as what it
   is, not as the renderer's plain boxes */
if(root.CinderGL)root.CinderGL.drawnBy=Object.assign(root.CinderGL.drawnBy||{},{radar:true});
const G=()=>root.CinderGL&&root.CinderGL.active&&root.CinderGL.api?root.CinderGL.api:null;
/* Nothing without a battle, a place and an airfield on it. */
const field=()=>{const s=root.sim;return s&&s.place&&s.place.field?s.place.field:null;};
/* a colour made each frame (a flash's alpha): packed directly, never through the named-colour cache */
const RGBA=(r     ,g     ,b     ,a     )=>root.CinderGLCore.rgba(r,g,b,a);
let COL     =null;
function colours(A     ){
 return COL||(COL={orange:A.col('#d9622b'),white:A.col('#e9e6dc'),hoop:A.col('#4b5257'),
  glow:{white:RGBA(255,242,200,.85),green:RGBA(88,224,122,.85),blue:RGBA(90,140,255,.9)},
  crash:RGBA(255,84,60,.95),crashHalo:RGBA(255,48,36,.4)});
}
/* The rings of the sock being drawn and their outward normals, kept from one frame to the next (the renderer copies
   what it is handed), and the way each sock last pointed. */
const RING     =[],NORM     =[],LINE=sockLine(0,0),HEAD       =[];
for(let j=0;j<=SOCK.bands;j++){RING.push([]);NORM.push([]);for(let q=0;q<SOCK.sides;q++){RING[j].push([0,0,0]);NORM[j].push([0,0,0]);}}

/* One sock, on the mast at s = {x, y, h}. Its hoop hangs from the mast's top (its middle one hoop's radius below it,
   between the two bearings places-fx.js draws) and turns to the wind there. */
function drawSock(A     ,C     ,s     ,i     ,t     ){
 const S=root.sim,g=A.hAt(s.x,s.y),w=S.windAt?S.windAt(s.x,s.y,s.h,t):(S.wind||{x:0,y:0}),v=Math.hypot(w.x||0,w.y||0);
 /* it turns with the wind while there is any; in a calm it hangs the way the last air left it */
 const hd     =HEAD[i]||(HEAD[i]={x:1,y:0});
 if(v>.15){hd.x=w.x/v;hd.y=w.y/v;}
 const dx=hd.x,dy=hd.y,nx=-dy,ny=dx,L=sockLine(v,w.z,LINE),n=SOCK.bands,m=SOCK.sides,cloth=A.MAT_CLOTH||0;
 const ox=s.x+dx*.07,oy=s.y+dy*.07,oz=g+s.h-SOCK.mouth;
 /* Cloth the air has left hangs flat, not round; and the tail flutters, more and faster as the wind rises (a wave
    running out along it, as the flags have: its size the tail's, nothing at the hoop). */
 const flat=.35+.65*L.k,amp=Math.min(.14,.03+.012*v)*Math.min(1,v/SOCK.calm),ph=i*1.7;
 for(let j=0;j<=n;j++){
  const u=j/n,r=SOCK.mouth+(SOCK.tail-SOCK.mouth)*u,f=1-(1-flat)*Math.min(1,j/2);
  const wave=amp*u*u*Math.sin(u*5.2-t*(2.2+v*.35)+ph),bob=.5*amp*u*u*Math.sin(u*7.1-t*(3.1+v*.4)+ph+1.3);
  /* the ring's own up: square to the cloth's run there and to the side (the side is level, square to the wind) */
  const mx=dx*L.s[j],my=dy*L.s[j],mz=L.c[j];
  const cx=ox+dx*L.a[j]+nx*wave+mx*bob,cy=oy+dy*L.a[j]+ny*wave+my*bob,cz=oz+L.z[j]+mz*bob;
  for(let q=0;q<m;q++){
   const a=q/m*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),P       =RING[j][q],N       =NORM[j][q];
   P[0]=cx+(nx*ca+mx*sa*f)*r;P[1]=cy+(ny*ca+my*sa*f)*r;P[2]=cz+mz*sa*f*r;
   N[0]=nx*ca+mx*sa;N[1]=ny*ca+my*sa;N[2]=mz*sa;
  }
 }
 for(let j=0;j<n;j++){
  const col=j%2?C.white:C.orange;
  for(let q=0;q<m;q++){
   const q2=(q+1)%m,a       =RING[j][q],b       =RING[j][q2],c       =RING[j+1][q2],d       =RING[j+1][q];
   A.tri(a,b,c,col,cloth,NORM[j][q],NORM[j][q2],NORM[j+1][q2]);A.tri(a,c,d,col,cloth,NORM[j][q],NORM[j+1][q2],NORM[j+1][q]);
  }
 }
 /* the hoop that holds the mouth open */
 for(let q=0;q<m;q++){const a       =RING[0][q],b       =RING[0][(q+1)%m];A.seg(a[0],a[1],a[2],b[0],b[1],b[2],.03,.8,C.hoop,0);}
}

/* The bearing from a point on the ground to whoever is looking at it: an eye, or the map's camera, which stands off
   to one side of the whole map (gl-core.js cameraMatrix: nearer is along (cos r + sin r, cos r - sin r), r the map's
   turn, which is the bearing pi/4 - r). */
function bearingToEye(A     ,x     ,y     ,eye     ){return eye?Math.atan2(eye.y-y,eye.x-x):Math.PI/4-((A.view&&A.view.rot)||0);}
/* The beacon: each lamp's flash as this eye gets it, a small hard light with a wide soft one round it, and between
   flashes the faint glow of the lamp house itself. */
function drawBeacon(A     ,T     ,t     ,eye     ){
 const x=T.x,y=T.y,z=A.hAt(x,y)+(T.z||0)+BEACON.up;
 if(eye?Math.hypot(x-eye.x,y-eye.y)>BEACON.far:!A.inView(x,y,30))return;
 const beam=t*BEACON.rpm*Math.PI/30,to=bearingToEye(A,x,y,eye);
 for(const [turn,r,g,b] of [[0,255,246,214],[Math.PI,88,224,122]]){
  const k=flash(beam+turn-to);if(k<.004)continue;
  A.glowParticle(x,y,z,.4+1.1*k,RGBA(r,g,b,Math.min(1,.3+k)),1);
  A.glowParticle(x,y,z,2+7*k,RGBA(r,g,b,.5*k),1);
 }
 A.glowParticle(x,y,z,.28,RGBA(214,236,204,.35),1);
}

/* The field's lights: a glow at each lamp's lens, in its colour. The ground under each is looked up once a field. */
let lampsOf     =null,lampZ     =null;
function drawLights(A     ,C     ,lamps     ,eye     ){
 if(lampsOf!==lamps||!lampZ||lampZ.length!==lamps.length){
  lampsOf=lamps;lampZ=new Float32Array(lamps.length);
  for(let i=0;i<lamps.length;i++)lampZ[i]=A.hAt(lamps[i].x,lamps[i].y)+(lamps[i].tall||.3)-.05;
 }
 const far2=LIGHTS.far*LIGHTS.far;
 for(let i=0;i<lamps.length;i++){
  const l=lamps[i];
  if(eye?(l.x-eye.x)*(l.x-eye.x)+(l.y-eye.y)*(l.y-eye.y)>far2:!A.inView(l.x,l.y,2))continue;
  A.glowParticle(l.x,l.y,lampZ[i],LIGHTS.r,C.glow[l.c]||C.glow.white,1);
 }
}

/* The crash telephone's lamp (the cab 7.25), while it is lit: a small hard light on the lens and a soft one round
   it, as the beacon's lamps are drawn. Where the lens is comes from the cab as the place last made it for this
   battle (places-fx.js towerCab: CinderGL.towerCabFittings), so with no cab standing there is no lamp. */
function drawCrashLamp(A     ,C     ,S     ,t     ,eye     ){
 const T=root.CinderGL.towerCabFittings,p=T&&T.sim===S?T.crashLamp:null;
 if(!p||!crashLampLit(S,t))return;
 if(eye?Math.hypot(p[0]-eye.x,p[1]-eye.y)>CRASHLAMP.far:!A.inView(p[0],p[1],2)||((A.view&&A.view.k)||0)*CRASHLAMP.halo<CRASHLAMP.px)return;
 A.glowParticle(p[0],p[1],p[2],CRASHLAMP.r,C.crash,1);
 A.glowParticle(p[0],p[1],p[2],CRASHLAMP.halo,C.crashHalo,1);
}

/* ---- the cable 7.24: the gear and the bar, drawn ------------------------------------------------------------------ */

/* The absorber is the place's: offered to its mesh as the hard standing is (airbase-ui.js), drawn by the function
   above. (The cab 7.25) And the housings of the approach room's screens, asked for by the console they stand on. */
if(root.CinderGL){root.CinderGL.placeDecorKinds=root.CinderGL.placeDecorKinds||{};root.CinderGL.placeDecorKinds.absorber=absorber;
 root.CinderGL.placeDecorKinds.towerscreens=towerScreens;}

/* What is kept from one frame to the next for them (the renderer copies what it is handed): the gear's shape, a
   corner each of a piece of tape, a disc's eight corners top and bottom and its sides' normals, and the way up. */
const LAY=cableLay(null),HOOK={x:0,y:0},QA=[0,0,0],QB=[0,0,0],QC=[0,0,0],QD=[0,0,0],UP=[0,0,1],OCT       =[],DT       =[],DB       =[],DN       =[];
for(let k=0;k<8;k++){OCT.push([Math.cos(k/8*TAU),Math.sin(k/8*TAU)]);DT.push([0,0,0]);DB.push([0,0,0]);DN.push([Math.cos((k+.5)/8*TAU),Math.sin((k+.5)/8*TAU),0]);}
let GEAR_COL     =null;
function gearColours(A     ){
 return GEAR_COL||(GEAR_COL={steel:A.col('#1d2023'),link:A.col('#3a3f43'),rubber:A.col('#161718'),tape:A.col('#ddd7b6'),bar:A.col('#a88a1e'),eye:A.col('#2a2d2f')});
}
/* Where the pendant's middle is drawn. The record has the battle's point (c.hook), and while a hook holds the gear
   the picture differs from that in two small ways that would show at the one place everybody looks. An aircraft is
   drawn where it is between the battle's steps (draw-tween.js), up to a step behind the battle, and a jet in the wire
   covers two metres in a step: a pendant drawn to the battle's point would run on ahead of the hook it is caught on,
   and jump when she did not. And the hook is drawn as the rigid bar it is (battle-air.js), so with her nose up its
   shoe trails a little further behind her than the battle's point, which is the shoe's place when she stands level.
   So the middle goes to the record's point moved by as much as she is drawn short of her place, and from there to
   where her hook's shoe is drawn (CinderBattleAir.hookShoe) if that is near enough, as it is unless something is
   wrong. Near enough is a metre and a half and what she covers in two and a half steps at thirty a second (her speed
   over twelve): the record's point is where her hook was when the gear was last asked for its pull, and that answer
   is what she is then moved with (flight.ts: arrestPull's figure is wingRoll's `pull`), so asked in that order the
   record is a step behind her. (Measured in the page with a viper taking the gear at 65 m/s: at sixty steps a second
   the record was 1.0 m behind her shoe and a metre and a half alone caught it; at thirty it was 2.05 m behind, the
   pendant's point was drawn that far short of the hook, and it went onto the hook only when she was down to 44 m/s.)
   Whose hook: the record's `by` (her id) when it has one, otherwise whichever hooked aircraft has its shoe there. A
   gear lying slack or being wound in is on no hook, and is drawn where the record has it. */
function drawnHook(S     ,c     ){
 const h=c.hook;
 if(!h||c.state==='ready'||!finite(h.x)||!finite(h.y))return null;
 HOOK.x=h.x;HOOK.y=h.y;
 const TW=root.CinderTween,FL=root.CinderFlight,BA=root.CinderBattleAir,list=S.aircraft;
 if(!list||c.state==='slack'||c.state==='rewinding')return HOOK;
 for(let i=0;i<list.length;i++){
  const p=list[i];
  if(!p||(c.by!=null?p.id!==c.by:!(p.hook>0))||!finite(p.x)||!finite(p.y))continue;
  const v=Math.hypot(p.vx||0,p.vy||0),lim=1.5+(finite(v)?v/12:0);
  if(c.by==null){
   const K=FL&&FL.GEAR&&FL.GEAR[p.model],k=K&&K.hook;if(!k||!(k.aft>0))continue;
   const a=p.angle||0,ex=p.x-Math.cos(a)*k.aft-h.x,ey=p.y-Math.sin(a)*k.aft-h.y;
   if(ex*ex+ey*ey>(lim+1.5)*(lim+1.5))continue;
  }
  if(TW&&TW.x){const dx=TW.x(p)-p.x,dy=TW.y(p)-p.y;if(finite(dx)&&finite(dy)){HOOK.x+=dx;HOOK.y+=dy;}}
  const s=BA&&BA.hookShoe?BA.hookShoe(p):null;
  if(s&&finite(s.x)&&finite(s.y)&&(s.x-HOOK.x)*(s.x-HOOK.x)+(s.y-HOOK.y)*(s.y-HOOK.y)<lim*lim){HOOK.x=s.x;HOOK.y=s.y;}
  break;
 }
 return HOOK;
}
/* A rubber disc lying on the runway: eight sides and a top. */
function drawDisc(A     ,x     ,y     ,z     ,r     ,h     ,col     ){
 for(let k=0;k<8;k++){const o       =OCT[k],b       =DB[k],t       =DT[k];b[0]=t[0]=x+o[0]*r;b[1]=t[1]=y+o[1]*r;b[2]=z;t[2]=z+h;}
 for(let k=0;k<8;k++){const m=(k+1)&7;A.tri(DB[k],DB[m],DT[m],col,0,DN[k]);A.tri(DB[k],DT[m],DT[k],col,0,DN[k]);}
 for(let k=1;k<7;k++)A.tri(DT[0],DT[k],DT[k+1],col,0,UP);
}
/* One gear. The pendant is a round bar and is drawn as the renderer draws a limb, never thinner than two pixels
   (CABLE.px): from the tower's cab 32 mm of cable is a twentieth of a pixel, and a controller who cannot see whether
   the wire is across his runway has no gear. The tape is a flat band and is drawn flat, with a thread of its own
   colour under its middle for the same reason (close to, the band covers the thread; far off, the thread is what is
   left of it). */
function drawCable(A     ,C     ,S     ,c     ,eye     ){
 const L=cableLay(c,drawnHook(S,c),LAY);
 if(!L.ok)return;
 if(eye?Math.hypot(c.x-eye.x,c.y-eye.y)>CABLE.far+L.reach:!A.inView(c.x,c.y,L.reach+2))return;
 const seg=A.SEG_SHADED|A.SEG_ROUND,hw=CABLE.tape/2,cloth=A.MAT_CLOTH||0;
 for(let i=0;i<2;i++){
  /* the steel, from the middle out to its end. (The renderer gives a piece one width, its middle's: to an eye
     beside the cable and looking along it, a long piece is a bar that does not taper, and the next one a thinner
     bar. So a piece is no longer than an eighth of its distance from the eye; on the map nothing tapers.) */
  if(L.pend[i]>1e-3){
   const P=L.pend[i],ux=(L.jx[i]-L.hx)/P,uy=(L.jy[i]-L.hy)/P;
   let s=0,x0=L.hx,y0=L.hy,z0=A.hAt(x0,y0)+CABLE.up;
   while(s<P-1e-6){
    const far=eye?Math.hypot(x0-eye.x,y0-eye.y,z0-(eye.z||0)):0,step=far>0?Math.max(.25,Math.min(CABLE.piece,.125*far)):CABLE.piece;
    s=Math.min(P,s+step);if(P-s<.12)s=P;
    const x1=L.hx+ux*s,y1=L.hy+uy*s,z1=A.hAt(x1,y1)+CABLE.up;
    A.seg(x0,y0,z0,x1,y1,z1,2*CABLE.r,CABLE.px,C.steel,seg);
    x0=x1;y0=y1;z0=z1;
   }
  }
  /* the tape, from there to the sheave, and the link that joins the two */
  if(L.tape[i]>1e-3){
   const T=L.tape[i],n=Math.max(1,Math.ceil(T/CABLE.piece)),ux=(L.sx[i]-L.jx[i])/T,uy=(L.sy[i]-L.jy[i])/T,nx=-uy*hw,ny=ux*hw;
   let x0=L.jx[i],y0=L.jy[i],z0=A.hAt(x0,y0)+CABLE.tapeUp;
   A.seg(x0-ux*CABLE.link/2,y0-uy*CABLE.link/2,z0+.02,x0+ux*CABLE.link/2,y0+uy*CABLE.link/2,z0+.02,.07,1.4,C.link,seg);
   for(let k=1;k<=n;k++){
    const x1=L.jx[i]+ux*T*k/n,y1=L.jy[i]+uy*T*k/n,z1=A.hAt(x1,y1)+CABLE.tapeUp;
    QA[0]=x0+nx;QA[1]=y0+ny;QA[2]=z0;QB[0]=x1+nx;QB[1]=y1+ny;QB[2]=z1;QC[0]=x1-nx;QC[1]=y1-ny;QC[2]=z1;QD[0]=x0-nx;QD[1]=y0-ny;QD[2]=z0;
    A.quad(QA,QB,QC,QD,C.tape,cloth,UP);
    A.seg(x0,y0,z0-.014,x1,y1,z1-.014,.012,1.3,C.tape,0);
    x0=x1;y0=y1;z0=z1;
   }
  }
 }
 /* the discs, where the pendant lay: only to an eye near enough to see one, or on the map drawn large enough */
 /* (they stay on the pendant's own line, so it is that line's distance that counts and not how far the hook has gone) */
 if(L.n&&(eye?Math.hypot(c.x-eye.x,c.y-eye.y)<CABLE.near+(+c.half):(A.view&&A.view.k||0)*2*CABLE.disc>CABLE.discPx)){
  const h=CABLE.up-CABLE.r;
  for(let k=0;k<L.n;k++)drawDisc(A,L.dx[k],L.dy[k],A.hAt(L.dx[k],L.dy[k])+.012,CABLE.disc,h-.012,C.rubber);
 }
}
/* One towbar: the tube from the hitch to the axle, the head across the axle's end and the eye on the hitch. Each end
   goes where the thing it is fast to is drawn between the steps, as the gear's middle does.

   And the head goes on the nose wheel she is drawn with (CinderBattleAir.noseWheel). The battle has her steering
   axle GEAR.base ahead of her own point (src/flight.ts: the viper's 4.0 m, her published wheelbase), and that is the
   axle a tow is hitched to; the picture of her is older than her wheels' physics and stands its nose leg elsewhere
   (air-models.js: the viper's 4.95 m ahead, the hog's 6.8 against 5.4). Drawn to the battle's axle, the bar ran
   through the viper's nose wheel and ended 0.95 m behind it. The two ought to be one figure, and the cure is to move
   the models' legs to where the battle rolls them; until then the bar's end is put on the wheel that is seen. What
   that costs: the bar is drawn that much shorter than it is (2.25 m for 3.2 behind a viper, the tug straight ahead),
   and its drawn length changes as it swings (0.2 m longer with the bar at her nose wheel's stops, 32 degrees). Only
   within TOWBAR.reach of the record's axle, so a record that is not of her nose wheel is drawn as it is given. */
function vehicleOf(S     ,id     ){
 for(const list of [S.vehicles,S.transports])if(list)for(let i=0;i<list.length;i++)if(list[i].id===id)return list[i];
 return null;
}
function drawTow(A     ,C     ,S     ,T     ,eye     ){
 const H=T&&T.hitch,X=T&&T.axle;
 if(!H||!X||!finite(H.x)||!finite(H.y)||!finite(X.x)||!finite(X.y))return;
 if(eye?Math.hypot(H.x-eye.x,H.y-eye.y)>TOWBAR.far:!A.inView(H.x,H.y,12))return;
 let hx=H.x,hy=H.y,ax=X.x,ay=X.y;
 const TW=root.CinderTween,tug=T.tug!=null&&typeof T.tug==='object'?T.tug:T.tug!=null?vehicleOf(S,T.tug):null,body=T.body!=null&&typeof T.body==='object'?T.body:null;
 if(tug&&A.dX&&finite(tug.x)){const dx=A.dX(tug)-tug.x,dy=A.dY(tug)-tug.y;if(finite(dx)&&finite(dy)){hx+=dx;hy+=dy;}}
 if(body&&finite(body.x)){
  const dx=(body.fm&&TW&&TW.x?TW.x(body):A.dX?A.dX(body):body.x)-body.x,dy=(body.fm&&TW&&TW.y?TW.y(body):A.dY?A.dY(body):body.y)-body.y;
  if(finite(dx)&&finite(dy)){ax+=dx;ay+=dy;}
  const BA=root.CinderBattleAir,nw=TOWBAR.reach>0&&body.fm&&BA&&BA.noseWheel?BA.noseWheel(body):null;
  if(nw&&finite(nw.x)&&finite(nw.y)&&(nw.x-ax)*(nw.x-ax)+(nw.y-ay)*(nw.y-ay)<TOWBAR.reach*TOWBAR.reach){ax=nw.x;ay=nw.y;}
 }
 const len=Math.hypot(ax-hx,ay-hy);if(!(len>.05))return;
 const ux=(ax-hx)/len,uy=(ay-hy)/len,zh=A.hAt(hx,hy)+TOWBAR.up,za=A.hAt(ax,ay)+TOWBAR.up,seg=A.SEG_SHADED|A.SEG_ROUND,w=TOWBAR.head/2;
 A.seg(hx,hy,zh,ax,ay,za,TOWBAR.thick,1.4,C.bar,seg);
 A.seg(ax-uy*w,ay+ux*w,za,ax+uy*w,ay-ux*w,za,TOWBAR.thick*.8,1,C.bar,seg);
 A.seg(hx-ux*.07,hy-uy*.07,zh,hx+ux*.07,hy+uy*.07,zh,TOWBAR.thick*1.7,1,C.eye,seg);
}

/* ---- per frame ---------------------------------------------------------------------------------------------------- */

/* A fault here is said once and the file is quiet after it: this is called in the middle of the battle's own frame,
   which a throw would stop. (The cable 7.24: the gear and the bar have a fault of their own, so that a record of
   theirs that is not what was expected does not take the windsocks with it.) */
let lastSim     =null,broken=false,brokenGear=false,brokenLamp=false,brokenAerials=false;
function gearOf(S     ){const c=S&&S.airbase&&S.airbase.cables;return c&&c.length?c:null;}
function towsOf(S     ){const t=S&&S.tows;return t&&t.length?t:null;}
function radarsOf(S     ){const r=S&&S.radar&&S.radar.sets;return r&&r.length?r:null;}
function drawGear(A     ,S     ,eye     ){
 if(brokenGear)return;
 const cables=FX.cables!==false?gearOf(S):null,tows=FX.towbars!==false?towsOf(S):null;
 if(!cables&&!tows)return;
 try{
  const C=gearColours(A);
  if(cables)for(let i=0;i<cables.length;i++)if(cables[i])drawCable(A,C,S,cables[i],eye);
  if(tows)for(let i=0;i<tows.length;i++)drawTow(A,C,S,tows[i],eye);
 }catch(e){brokenGear=true;console.warn('Cinderline: the arresting gear and the towbars are not drawn (airbase-fx.js).',e);}
}
function drawAll(){
 const A=G(),S=root.sim;
 if(!A||!S)return;
 const P=root.CinderGL.pov,eye=P&&P.on&&P.eye?P.eye:null;
 drawGear(A,S,eye);
 /* (the cab 7.25: the crash telephone's lamp, with a fault of its own as the gear has) */
 if(S.airbase&&S.airbase.crash&&FX.crashLamp!==false&&!brokenLamp){
  try{drawCrashLamp(A,colours(A),S,A.dT?A.dT():S.time,eye);}
  catch(e){brokenLamp=true;console.warn('Cinderline: the crash telephone\'s lamp is not drawn (airbase-fx.js).',e);}
 }
 /* (On the scope, S3: the radars' aerials, with a fault of their own) */
 if((S.radar||S.place&&S.place.field&&S.place.field.radarWorks)&&FX.aerials!==false&&!brokenAerials){
  try{drawAerials(A,S,eye);}
  catch(e){brokenAerials=true;console.warn('Cinderline: the radars\' aerials are not drawn (airbase-fx.js).',e);}
 }
 const F=field();
 if(broken||!F)return;
 try{
  const t=A.dT?A.dT():S.time,C=colours(A);
  if(S!==lastSim){lastSim=S;HEAD.length=0;lampsOf=null;}
  if(FX.socks!==false)for(let i=0;i<(F.socks?F.socks.length:0);i++){
   const s=F.socks[i];
   /* from an eye, out to where the far plane cuts it off; on the map, those in view */
   if(eye?Math.hypot(s.x-eye.x,s.y-eye.y)>SOCK.far:!A.inView(s.x,s.y,6))continue;
   drawSock(A,C,s,i,t);
  }
  if(S.isDark&&S.isDark()){
   if(FX.beacon!==false&&F.tower)drawBeacon(A,F.tower,t,eye);
   /* (the lamps are the tower's to switch: a field in reach of the guns is dark until an aircraft needs them,
      src/airbase.ts lightsStep; without an airbase to say, they are lit whenever it is dark) */
   const lit=S.airbase&&S.airbase.lit?S.airbase.lit.runway:true;
   if(lit&&FX.lampGlow!==false&&F.lamps&&F.lamps.length)drawLights(A,C,F.lamps,eye);
  }
 }catch(e){broken=true;console.warn('Cinderline: the airfield\'s moving parts are off (airbase-fx.js).',e);}
}
/* Onto the hook; and if this file is loaded before the hook's own (tactical-ui.js), once the page has all of it. */
let hooked=false;
function hook(){
 if(hooked||typeof appendTacticalEntries!=='function')return;
 hooked=true;
 const previousEntries=appendTacticalEntries;
 appendTacticalEntries=function(entries     ){
  previousEntries(entries);
  /* (the cable 7.24: or a gear, or a tow; a battle with none of the three is handed nothing) */
  if(field()||gearOf(root.sim)||towsOf(root.sim)||radarsOf(root.sim))entries.push({depth:1e9,draw:drawAll});
 };
}
hook();
if(!hooked)document.addEventListener('DOMContentLoaded',hook);
Object.assign(FX,{draw:drawAll,drawAerials,drawSurveillance,drawApproach,drawSock,drawBeacon,drawLights,bearingToEye,drawCable,drawTow,drawGear,drawnHook,drawCrashLamp});
})(typeof globalThis!=='undefined'?globalThis:this);
