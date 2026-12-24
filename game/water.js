/* GENERATED from src/water.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — water you can see.

   The sea off the beach was drawn as a few hundred soft translucent blobs laid flat at sea level. From the
   map's camera, looking down at a slant, that read as water; from a man's eye at the water's edge the same
   blobs were edge-on and vanished, and past the edge of the map the ground drawn out to the horizon was
   sand. So a man standing in the surf heard it and stood in what looked like a desert. The War's rivers
   were worse: mud squares, no water at all.

   Water is now a surface, drawn by the GPU with the rest of the world (gl-world.js runs it in its own pass,
   after everything solid and before the smoke):

     THE SURFACE   at the water's own level over whatever is under it — the sea bed, a river's bed —
                   rippled by a few trains of small waves and by noise, and moving: a river runs in its
                   own direction. Through the shallows the bottom shows, tinted; with depth it goes to the
                   water's own dark colour and stops showing anything.
     THE LIGHT     the sky in it (more of the sky the flatter you look across it — Fresnel), the sun's glint
                   by day, the lamps and fires and flares in it by night (the same lights everything else
                   is lit by), and the dark when it is dark.
     THE SURF      on a sea: lines of breaking water running in up the shelf at the period of a swell,
                   breaking where it gets shallow enough, and the wash at the edge, foaming when each one
                   arrives. Heard as it is seen: each wave that breaks is heard breaking (ambience.js).
     THE HORIZON   from a man's eye the sea goes on past the edge of the map to the horizon, and the coast
                   runs on north and south; the ground under it stays sea bed.
     THE WAVES     (Open water) a sea with waves (waves.ts: body.waves) is drawn as the battle has it: the same
                   waves, summed again on the GPU at the battle's clock as drawn, each vertex of the water carried
                   round its orbit, so a crest you see is a crest a hull rides. A grid round the eye out to the
                   horizon (in the map's view, a square over what is in view); each wave fades out of a vertex's sum
                   where the vertices are too far apart to hold it (eight to four of them to its length) and its
                   steepness goes into the surface's roughness there instead, with the roughness of the waves too
                   short for the sum (Cox and Munk's slopes for the wind), which also sets how wide the sun's glitter
                   spreads. White where a crest is folding over (the surface's Jacobian under nought), and on the
                   crests the share of the sea the wind whitens (Monahan and O Muircheartaigh's coverage, 3.84e-6
                   U^3.41, for the breakers too short for the sum).
   The water's clock is the battle's (game.js drawnTime): a paused battle's sea stands still.

   Presentation only: it reads `sim.waterBodies` (waters.js, landing.js) and the camera. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!window.CinderGL.scene||!window.CinderGL.internal)return;
const GL=window.CinderGL,I=GL.internal,gl=I.gl,C=I.core;

/* The swell: one wave every PERIOD seconds, its crest lines `SPACING` metres of depth apart; breaking where
   the water is shallower than BREAK. A realistic short-period swell on a gently shelving beach. */
const SURF={period:8.5,depthSpacing:1.9,breakAt:.95};

const VS=`#version 300 es
layout(location=0)in vec3 aPos;
layout(location=1)in vec2 aData;     // depth of water here (m), 1 past the edge of the map
uniform mat4 uMVP;
out vec3 vPos;out vec2 vData;
void main(){vPos=aPos;vData=aData;gl_Position=uMVP*vec4(aPos,1.);}`;
const FS=`#version 300 es
precision highp float;
in vec3 vPos;in vec2 vData;
uniform float uClock;                 // wall seconds: the sea is not the battle
uniform vec2 uFlow;                   // m/s, a river's run
uniform float uSurf;                  // 1 on a sea
uniform float uKind;                  // 0 sea, 1 river
uniform vec3 uDeep,uShallow;
uniform float uPersp;
uniform vec3 uSunDir;
uniform float uSwellK,uSwellF,uBreak;
uniform vec4 uWake[24];               // a man or a craft in the water: x, y, radius, how hard it is moving
uniform int uWakeN;
${C.LIGHT_GLSL}
out vec4 outColor;
float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
/* The slope of the surface: three trains of small waves at angles to each other and a noise chop. */
vec2 slope(vec2 p,float t){
 vec2 g=vec2(0.);
 vec2 d1=normalize(vec2(1.,.35)),d2=normalize(vec2(.6,-1.)),d3=normalize(vec2(-.4,1.));
 float k1=1.9,k2=3.1,k3=5.3;
 g+=d1*k1*.035*cos(dot(p,d1)*k1-t*1.7);
 g+=d2*k2*.022*cos(dot(p,d2)*k2-t*2.3);
 g+=d3*k3*.012*cos(dot(p,d3)*k3-t*3.1);
 vec2 q=p*1.7+vec2(t*.21,-t*.17);
 float e=.05;
 g+=vec2(wn(q+vec2(e,0.))-wn(q-vec2(e,0.)),wn(q+vec2(0.,e))-wn(q-vec2(0.,e)))/(2.*e)*.05;
 return g;
}
void main(){
 float depth=vData.x;
 if(depth<=.005)discard;
 vec2 p=vPos.xy;
 float t=uClock;
 vec2 flowP=p-uFlow*t;
 float calm=uKind>.5?.55:1.;
 vec2 g=slope(flowP,t)*calm*(.35+.65*clamp(depth*1.2,0.,1.));
 vec3 n=normalize(vec3(-g.x,-g.y,1.));
 vec3 V=uPersp>.5?normalize(uHaze.xyz-vPos):normalize(uView);
 float cosv=max(dot(n,V),0.);
 float fres=.02+.98*pow(1.-cosv,5.);
 vec3 sky=uPersp>.5?uSky:vec3(.66,.76,.84);
 if(uLook.w>0.)sky=lookSky(reflect(-V,n));   // in the duel's light (Duel 6.5): the graded sky it mirrors, glow and all
 float day=clamp(log(max(uAmbLux,1e-3))/log(2000.),0.,1.);
 /* The body of the water: the bottom through the shallows, the water's own colour with depth. */
 float dk=1.-exp(-depth*(uKind>.5?1.25:.95));
 vec3 body=mix(uShallow,uDeep,dk);
 /* From the map's camera, looking down at a slant, a share of the sky is always in it; from a man's eye it is
    the Fresnel term, which is most of what you see of water looked across. */
 vec3 col=mix(body,sky,clamp(uPersp>.5?fres:.2+fres*.6,0.,.92));
 vec3 R=reflect(-V,n);
 float glint=pow(max(dot(R,normalize(uSunDir)),0.),uPersp>.5?320.:90.)*(uPersp>.5?3.2:.9)*day;
 if(uLook.w>0.)glint*=lookShadow(vPos,vec3(0.,0.,1.));   // no glint where the sun is cut off
 col+=(uLook.w>0.?uLookSunCol:vec3(1.,.96,.88))*glint;
 /* Foam. On a sea: the swell's crest lines running in and breaking where it is shallow, and the wash. */
 float foam=0.;
 if(uSurf>.5){
  float wob=wn(p*.07+vec2(0.,t*.03))*.35+wn(p*.21)*.15;
  float ph=fract(depth/uSwellK-t*uSwellF+wob);
  float crest=smoothstep(0.,.05,ph)*(1.-smoothstep(.05,.3,ph));
  float breaking=smoothstep(uBreak+.5,uBreak-.15,depth);
  foam+=crest*breaking*(.55+.45*wn(p*1.3+vec2(t*.6,0.)));
  /* Behind each breaker the water is white and settling for a while. */
  float trail=(1.-smoothstep(.0,.55,ph))*breaking*.38*wn(p*2.2-vec2(t*.4,0.));
  foam+=trail;
  /* The wash: the edge of the water foams as each one arrives and drains back. */
  float wash=smoothstep(.22,.0,depth)*(.45+.55*smoothstep(.0,.12,fract(-t*uSwellF+wob*.5)));
  foam+=wash*(.6+.4*wn(p*3.1+vec2(t,0.)));
 }else{
  /* A river: a little white where it runs over the shallows of a ford and at the banks. */
  foam+=smoothstep(.18,.0,depth)*.35*wn(flowP*2.3);
  foam+=smoothstep(.9,.4,depth)*.18*smoothstep(.55,.85,wn(flowP*1.1+t*.2));
 }
 /* The wash round whatever is standing or moving in it. */
 for(int i=0;i<24;i++){
  if(i>=uWakeN)break;
  vec4 w=uWake[i];
  float d=length(p-w.xy);
  float r=w.z*(1.+.12*sin(t*3.+float(i)));
  foam+=(1.-smoothstep(0.,.14,abs(d-r)))*(.45+.35*w.w)*(.6+.4*wn(p*6.+t));
  foam+=(1.-smoothstep(r*.4,r,d))*.25*w.w;
 }
 foam=clamp(foam,0.,1.);
 col=mix(col,vec3(.92,.94,.93),foam);
 /* Through the shallows the sand shows; over a few metres it does not. */
 float alpha=mix(uKind>.5?.55:.38,.97,dk);
 alpha=max(alpha,foam*.92);
 alpha*=smoothstep(.005,.06,depth);
 gFilm=.3;gSlick=.7;                             // (By their own light 7.422: its ripples finer than the waves drawn break a lamp's image up a little)
 col=finish(col,sceneLux(vPos,n,2.)*.6);
 col=haze(col,vPos);
 outColor=vec4(col*alpha,alpha);
}`;

let prog=null;
try{prog=C.program(gl,VS,FS,'water');}catch(e){console.warn('Cinderline: water shader unavailable.',e);return;}

/* ---- (Open water) the sea's waves ---------------------------------------------------------------------------- */

const SEA_VS=`#version 300 es
precision highp float;
precision highp sampler2D;
layout(location=0)in vec3 aGrid;     // a vertex of the grid: its place from the grid's centre (m, or units of uGrid.z) and the spacing there
uniform mat4 uMVP;
uniform vec3 uGrid;                   // the grid's centre in the world (x, y) and its scale (m a unit; 1 for the eye's grid)
uniform sampler2D uWaves;             // the sea's waves: texel (i, 0) kx, ky, omega, phase; (i, 1) a, ah, k
uniform int uWaveN;
uniform float uT;                     // the battle's clock, as drawn
uniform float uLevel,uHs,uLift;
uniform sampler2D uNear,uFar;         // the still water's depth (m): over the body's box, and round the map
uniform vec4 uNearBox,uFarBox;        // x0, y0, 1/w, 1/h
uniform float uDeepAll;               // over nought: open sea everywhere, this deep
/* (Surf) the battle's surf (waves.ts surfTables): per wave by depth its k across the shore, its shoaling, tanh(k h) and the
   sea's shoaled height (row i; A, the sea's); per stretch of shore its depth along it (row n + b: R; G at its first texel
   where it starts, at its second how many places); per stretch and wave the phase gathered coming in (uSurfP) */
uniform sampler2D uSurfT,uSurfP;
uniform float uSurfOn;
uniform vec4 uSurfA;                  // the first stretch's y, the stretches' spacing, how many, the places' spacing along x
uniform vec4 uSurfB;                  // the open sea's depth, the depth tables' step, their size, how many waves
uniform vec2 uSurfC;                  // McCowan's ratio, a bore's stable ratio
out vec3 vPos;out vec3 vN;out float vDepth;out float vJ;out float vTail;out float vCrest;out float vBrk;
int sWN(){return int(uSurfB.w);}
float sBand(int b,float x,out int i,out float f){
 int row=sWN()+b;
 float x0=texelFetch(uSurfT,ivec2(0,row),0).g,nx=texelFetch(uSurfT,ivec2(1,row),0).g;
 float xi=(x-x0)/uSurfA.w;
 if(!(xi>0.)){i=-1;f=0.;return uSurfB.x;}
 float ii=min(nx-2.,floor(xi));f=min(1.,xi-ii);i=int(ii);
 return mix(texelFetch(uSurfT,ivec2(i,row),0).r,texelFetch(uSurfT,ivec2(i+1,row),0).r,f);
}
float sPhase(int b,int i,int w,float f){
 if(i<0)return 0.;
 int row=b*sWN()+w;
 return mix(texelFetch(uSurfP,ivec2(i,row),0).r,texelFetch(uSurfP,ivec2(i+1,row),0).r,f);
}
float depthAt(vec2 p){
 if(uDeepAll>0.)return uDeepAll;
 vec2 a=(p-uNearBox.xy)*uNearBox.zw;
 if(a.x>=0.&&a.y>=0.&&a.x<=1.&&a.y<=1.)return texture(uNear,a).r;
 return texture(uFar,clamp((p-uFarBox.xy)*uFarBox.zw,0.,1.)).r;
}
void main(){
 vec2 p0=uGrid.xy+aGrid.xy*uGrid.z;float sp=aGrid.z*uGrid.z;
 float d=depthAt(p0);
 /* (Surf) where the battle has the shore's tables and the water is shallower than the open sea's: each wave as the bottom
    has made it there, as waves.ts sums it (surfSurface) */
 bool surf=false;int b0=0,b1=0,ia=-1,ib=-1,jh=0;float wb=0.,fa=0.,fb=0.,fh=0.,hq=0.,lim=1.;
 if(uSurfOn>.5){
  float yb=(p0.y-uSurfA.x)/uSurfA.y;
  if(yb>-.5&&yb<uSurfA.z-.5){
   yb=clamp(yb,0.,uSurfA.z-1.);b0=int(floor(yb));b1=min(int(uSurfA.z)-1,b0+1);wb=yb-float(b0);
   float ha=sBand(b0,p0.x,ia,fa),hb=sBand(b1,p0.x,ib,fb);hq=mix(ha,hb,wb);
   if(hq<uSurfB.x-.001){
    surf=true;hq=max(.04,hq);
    float j=min(uSurfB.z-1.001,hq/uSurfB.y);jh=int(floor(j));fh=j-float(jh);
    float hs=mix(texelFetch(uSurfT,ivec2(jh,0),0).a,texelFetch(uSurfT,ivec2(jh+1,0),0).a,fh),hr=hs*.70710678;
    float qb=hr>0.?exp(-(uSurfC.x*hq/hr)*(uSurfC.x*hq/hr)):0.;
    lim=(uSurfC.x-(uSurfC.x-uSurfC.y)*qb)*hq;
   }
  }
 }
 /* elsewhere the open sea held where the depth will not carry it (waves.ts holdAt: Thornton and Guza's ratio) */
 float hold=surf?1.:(uHs>0.?clamp(.594*max(d,0.)/uHs,0.,1.):0.);
 vec3 D=vec3(0.);float dxx=0.,dyy=0.,dxy=0.,zx=0.,zy=0.,tail=0.,C=0.,Sn=0.,lift=0.;
 for(int i=0;i<160;i++){
  if(i>=uWaveN)break;
  vec4 A=texelFetch(uWaves,ivec2(i,0),0),B=texelFetch(uWaves,ivec2(i,1),0);
  vec2 kv=A.xy;float k=B.z,a0=B.x,ah0=B.y,psi=0.;
  if(surf){
   vec4 Ta=texelFetch(uSurfT,ivec2(jh,i),0),Tb=texelFetch(uSurfT,ivec2(jh+1,i),0);
   float kn=mix(Ta.r,Tb.r,fh),g=mix(Ta.g,Tb.g,fh),tk=mix(Ta.b,Tb.b,fh);
   psi=mix(sPhase(b0,ia,i,fa),sPhase(b1,ib,i,fb),wb);
   kv=vec2(kn,A.y);k=length(kv);a0=B.x*g;ah0=a0/max(.05,tk);
  }
  float f=1.-smoothstep(.25,.5,k*sp*.31830989);
  tail+=(1.-f)*k*k*a0*a0*.5;
  if(f<=0.)continue;
  float a=a0*f*hold,ah=ah0*f*hold,th=dot(A.xy,p0)+psi-A.z*uT+A.w,s=sin(th),c=cos(th);
  vec2 u=kv/k;
  D.xy-=u*ah*s;D.z+=a*c;C+=a*c;Sn+=a*s;lift+=k*a*ah*.5;
  zx-=kv.x*a*s;zy-=kv.y*a*s;
  float q=ah*c;dxx-=u.x*kv.x*q;dyy-=u.y*kv.y*q;dxy-=u.x*kv.y*q;
 }
 /* broken down to the limit there, wave by wave (waves.ts clipOf), and how hard it is breaking */
 float kp=1.;vBrk=0.;
 if(surf){float env=2.*sqrt(C*C+Sn*Sn);if(env>lim){kp=lim/env;vBrk=min(1.,(env/lim-1.)*2.);}}
 D*=kp;dxx*=kp;dyy*=kp;dxy*=kp;zx*=kp;zy*=kp;
 vN=normalize(cross(vec3(1.+dxx,dxy,zx),vec3(dxy,1.+dyy,zy)));
 vJ=(1.+dxx)*(1.+dyy)-dxy*dxy;
 vPos=vec3(p0+D.xy,uLevel+D.z+(surf?lift*kp*kp:uLift*hold*hold));
 vDepth=d;vTail=tail*hold*hold;vCrest=uHs>0.?D.z/(uHs*.25):0.;
 gl_Position=uMVP*vec4(vPos,1.);
}`;
const SEA_FS=`#version 300 es
precision highp float;
in vec3 vPos;in vec3 vN;in float vDepth;in float vJ;in float vTail;in float vCrest;in float vBrk;
uniform float uT;
uniform float uPersp;
uniform float uSurfOn;
uniform vec3 uDeep,uShallow;
uniform vec3 uSunDir;
uniform float uTexMss;                // the roughness of the waves too short for the sum (Cox and Munk, less the sum's own)
uniform float uWhite;                 // the share of the sea the wind whitens (Monahan)
uniform vec2 uWindDir;
uniform float uSurf,uSwellK,uSwellF,uBreak;
uniform vec4 uMapBox;                 // the map, for the map's view: 0, 0, w, h
uniform vec4 uWake[24];
uniform int uWakeN;
${C.LIGHT_GLSL}
out vec4 outColor;
uniform vec4 uDry[16];                // the insides of the open boats nearest the eye: x, y, cos, sin; half length, half breadth
uniform int uDryN;
uniform vec4 uCaps;                   // the breakers: their spacing (m), a breaker's life (s), the share of cells that break, the foam's drift (m/s)
float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 wh2(vec2 p){return vec2(wh(p),wh(p+vec2(37.,17.)));}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
/* gradient noise and its slope (a quintic fade, the slope worked out with it): the texture's short waves */
vec2 gslope(vec2 p){
 vec2 i=floor(p),f=fract(p);
 vec2 u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
 vec2 ga=wh2(i)*2.-1.,gb=wh2(i+vec2(1,0))*2.-1.,gc=wh2(i+vec2(0,1))*2.-1.,gd=wh2(i+vec2(1,1))*2.-1.;
 float va=dot(ga,f),vb=dot(gb,f-vec2(1,0)),vc=dot(gc,f-vec2(0,1)),vd=dot(gd,f-vec2(1,1));
 return ga+u.x*(gb-ga)+u.y*(gc-ga)+u.x*u.y*(ga-gb-gc+gd)+du*(vec2(vb-va,vc-va)+u.yx*(va-vb-vc+vd));
}
/* The waves too short for the sum, as the texture of the surface: five octaves from 4 m to half a metre, their crests long
   across the wind, each running downwind at its own deep-water speed. Each octave carries a fifth of the slope variance
   asked for (mss); an octave too fine for the pixels here is left out of the normal and its variance goes into how rough
   the surface is to the light (lost), so the far sea glitters rather than shimmers. */
vec2 micro(vec2 p,float t,float mss,float fp,out float lost){
 vec2 wd=uWindDir,wp=vec2(-wd.y,wd.x),g=vec2(0.);
 float so=sqrt(mss*.1);lost=0.;
 for(int i=0;i<5;i++){
  float L=4.*pow(.6,float(i)),c=sqrt(1.5613*L);
  float fade=1.-smoothstep(.3,.6,fp/L);
  lost+=(1.-fade*fade)*2.*so*so;
  if(fade<=0.)continue;
  vec2 q=vec2(dot(p,wd)-c*t,dot(p,wp)*.55)/L+vec2(float(i)*17.3,float(i)*9.1);
  vec2 d=gslope(q)/.95*so*fade;
  g+=wd*d.x+wp*d.y;
 }
 return g;
}
/* the sky a facet sees: the haze's colour at the horizon going to a deeper blue overhead (EST: the clear sky's zenith about
   half as bright and bluer), or the duel's own sky; a facet tipped to see below the horizon sees the sea */
vec3 skyIn(vec3 r,vec3 body){
 if(uLook.w>0.)return lookSky(r);
 if(uPersp<.5)return vec3(.66,.76,.84);
 if(r.z<0.)return mix(uSky,body*1.4+uSky*.15,smoothstep(0.,.3,-r.z));
 return mix(uSky,uSky*vec3(.5,.66,.95),pow(r.z,.5));
}
/* foam's lace: the network of bubble walls a breaker leaves, bright along the cells' edges (Voronoi's F2 - F1) */
float cells(vec2 p){
 vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;
 for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 o=vec2(float(a),float(b)),r=o+wh2(i+o)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
 return sqrt(d2)-sqrt(d1);
}
/* two sizes of bubble wall, bent by a noise and broken where the foam has thinned */
float lace(vec2 p){
 vec2 b=vec2(wn(p*.7),wn(p*.7+5.3))-.5;
 float e=min(cells(p+b*.9),cells(p*2.9+b*1.6)*1.3);
 return (1.-smoothstep(0.,.11,e))*smoothstep(.3,.7,wn(p*.6+2.)+.25*wn(p*2.1))+.3*smoothstep(.5,.85,wn(p*4.3));
}
/* Whitecaps: the breakers too short for the sum, in cells spaced along the waves; a cell's breaker is white as it breaks on
   a crest and its foam is left behind, thinning, drifting downwind with the surface; the share of cells that break is set
   so the share of the sea that is white is Monahan's for the wind */
float caps(vec2 p,float t,float crest){
 if(uCaps.z<=0.)return 0.;
 vec2 wd=uWindDir,wp=vec2(-wd.y,wd.x);
 /* the cells bent by a noise, so no patch is a disc */
 vec2 bend=vec2(wn(p*.21+3.1),wn(p*.21+7.7))-.5;
 vec2 q=vec2(dot(p,wd)-uCaps.w*t,dot(p,wp))/uCaps.x+bend*.6;
 vec2 i=floor(q),f=fract(q);
 float c=0.,age=1.;
 for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){
  vec2 o=vec2(float(a),float(b)),h=wh2(i+o);
  float ph=t/uCaps.y+h.x*7.13,life=fract(ph),round=floor(ph);
  if(wh(i+o+vec2(round*1.37,round*.71))>uCaps.z)continue;
  /* long across the wind (a breaking crest), spreading and thinning as it is left behind */
  vec2 dd=(f-o-.15-.7*h)*vec2(1.25,.42);
  float r=.2+.24*life,m=1.-smoothstep(r*.7,r,length(dd)+.12*(wn(p*.9+h*9.)-.5));
  float fresh=(1.-smoothstep(0.,.25,life))*crest;
  float v=m*mix(.55,1.,fresh)*(1.-smoothstep(.5,1.,life));
  if(v>c){c=v;age=life;}
 }
 if(c<=0.)return 0.;
 /* a fresh breaker is white through; the foam behind it breaks up into lace */
 float L=lace(p*2.7+wd*t*.15);
 return c*mix(.9+.1*L,L*.85+.1,smoothstep(.15,.6,age));
}
void main(){
 float depth=vDepth;
 if(depth<=.005)discard;
 if(uPersp<.5&&(vPos.x<uMapBox.x||vPos.y<uMapBox.y||vPos.x>uMapBox.z||vPos.y>uMapBox.w))discard;
 /* (Already fought) no sea in the well of a boat: her deck is under its level, and it was drawn over her deck and the men's boots */
 for(int i=0;i<uDryN;i++){vec4 a=uDry[i*2],b=uDry[i*2+1];vec2 d=vPos.xy-a.xy;if(abs(d.x*a.z+d.y*a.w)<b.x&&abs(d.y*a.z-d.x*a.w)<b.y)discard;}
 vec2 p=vPos.xy;float t=uT;
 /* the roughness the sum does not carry here: the waves the vertices could not hold, and the shortest */
 float mss=max(vTail+uTexMss,1e-4),fp=max(length(fwidth(p)),1e-3),lost;
 vec2 g=micro(p,t,mss,fp,lost);
 vec3 n=normalize(vN+vec3(-g.x,-g.y,0.));
 if(n.z<.05)n=normalize(vec3(n.xy,.05));
 vec3 V=uPersp>.5?normalize(uHaze.xyz-vPos):normalize(uView);
 float cosv=max(dot(n,V),0.);
 float fres=.02+.98*pow(1.-cosv,5.);
 float day=clamp(log(max(uAmbLux,1e-3))/log(2000.),0.,1.);
 float dk=1.-exp(-depth*.95);
 vec3 body=mix(uShallow,uDeep,dk);
 /* a crest with the sun behind it shows the water's own green through its thin top */
 float thin=smoothstep(.8,2.4,vCrest)*max(dot(-V,normalize(uSunDir)),0.)*day;
 body+=vec3(.02,.09,.07)*thin;
 vec3 R=reflect(-V,n);
 vec3 sky=skyIn(R,body);
 vec3 col=mix(body,sky,clamp(uPersp>.5?fres:.2+fres*.6,0.,.92));
 /* the sun's glitter: as wide as the surface is rough to the light (a Blinn lobe of exponent 2 / mss) */
 float rough=max(lost+.002,1e-3),ex=clamp(2./rough,12.,2400.);
 float glint=pow(max(dot(R,normalize(uSunDir)),0.),ex)*(.2+ex/2400.)*(uPersp>.5?6.:2.)*day;
 if(uLook.w>0.)glint*=lookShadow(vPos,vec3(0.,0.,1.));
 col+=(uLook.w>0.?uLookSunCol:vec3(1.,.96,.88))*glint;
 /* White water: a crest of the sum folding over, and the wind's whitecaps */
 float foam=smoothstep(.35,-.15,vJ);
 foam+=caps(p,t,smoothstep(.2,1.2,vCrest));
 /* and streaks of old foam along the wind once it blows a gale (the sea's own lace) */
 if(uWhite>.03){
  /* streaks of old foam laid out along the wind by a gale: narrow, wandering, broken along their length */
  vec2 w2=vec2(uWindDir.y,-uWindDir.x);
  float ac=dot(p,w2)+6.*wn(vec2(dot(p,uWindDir)*.012,dot(p,w2)*.02)),al=dot(p,uWindDir)-uCaps.w*t;
  float st=wn(vec2(ac*.9,al*.035))*smoothstep(.35,.75,wn(vec2(ac*.25,al*.08)+11.));
  foam+=smoothstep(.62,.8,st)*clamp((uWhite-.03)*6.,0.,.45)*(.5+.5*lace(p*1.3));
 }
 /* (Surf) the battle's own breakers (waves.ts): white where a wave is over the depth's limit and breaking, its lace
    churned behind it; and at the very edge the wash */
 if(uSurfOn>.5){
  foam+=smoothstep(0.,.35,vBrk)*(.55+.45*lace(p*1.1+vec2(t*.3,0.)));
  foam+=smoothstep(.22,.0,depth)*(.5+.5*wn(p*3.1+vec2(t,0.)));
 }
 else if(uSurf>.5){
  float wob=wn(p*.07+vec2(0.,t*.03))*.35+wn(p*.21)*.15;
  float ph=fract(depth/uSwellK-t*uSwellF+wob);
  float cr=smoothstep(0.,.05,ph)*(1.-smoothstep(.05,.3,ph));
  float breaking=smoothstep(uBreak+.5,uBreak-.15,depth);
  foam+=cr*breaking*(.55+.45*wn(p*1.3+vec2(t*.6,0.)));
  foam+=(1.-smoothstep(.0,.55,ph))*breaking*.38*wn(p*2.2-vec2(t*.4,0.));
  float wash=smoothstep(.22,.0,depth)*(.45+.55*smoothstep(.0,.12,fract(-t*uSwellF+wob*.5)));
  foam+=wash*(.6+.4*wn(p*3.1+vec2(t,0.)));
 }
 for(int i=0;i<24;i++){
  if(i>=uWakeN)break;
  vec4 w=uWake[i];
  float d=length(p-w.xy);
  /* a ship's (its radius given below nought): churned water, no ring; a man's or a boat's: the ring round him too */
  if(w.z<0.){float rr=-w.z;foam+=(1.-smoothstep(rr*.3,rr,d))*w.w*(.35+.65*lace(p*1.8+t*.2));continue;}
  float r=w.z*(1.+.12*sin(t*3.+float(i)));
  foam+=(1.-smoothstep(0.,.14,abs(d-r)))*(.45+.35*w.w)*(.6+.4*wn(p*6.+t));
  foam+=(1.-smoothstep(r*.4,r,d))*.25*w.w;
 }
 foam=clamp(foam,0.,1.);
 col=mix(col,vec3(.92,.94,.93),foam);
 float alpha=mix(.38,.97,dk);
 alpha=max(alpha,foam*.92);
 alpha*=smoothstep(.005,.06,depth);
 gFilm=.3;gSlick=.7;                             // (By their own light 7.422: its ripples finer than the waves drawn break a lamp's image up a little)
 col=finish(col,sceneLux(vPos,n,2.)*.6);
 col=haze(col,vPos);
 outColor=vec4(col*alpha,alpha);
}`;
let seaProg     =null;
try{seaProg=C.program(gl,SEA_VS,SEA_FS,'sea');}catch(e){console.warn('Cinderline: the sea\'s wave shader is unavailable; the sea is drawn flat.',e);}
/* texture units the battle's passes leave free here (setCommon binds 1, 2, 6, 7-9, 12, 14; the ground 3; the sun 4, 5) */
const UNIT={waves:10,near:11,far:13,surfT:15,surfP:16};
/* The grid round the eye: rings out to 3 km, square cells (each ring's step the arc between its spokes), 0.15 m apart at
   the eye; each vertex carries the spacing there. The map's grid: a square of 256 a side, spacing in its own units. */
const GRIDS     ={eye:null,map:null};
function gridMesh(verts     ,idx     ){
 const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();
 gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),gl.STATIC_DRAW);
 gl.bindVertexArray(null);
 return{vao,vb,ib,count:idx.length};
}
function eyeGrid(){
 if(GRIDS.eye)return GRIDS.eye;
 const NS=256,q=1+2*Math.PI/NS,r1=.15,R=3200,verts=[],idx=[],rings=[0];
 for(let i=1;;i++){const r=r1*(Math.pow(q,i)-1)/(q-1);rings.push(r);if(r>R)break;}
 const NR=rings.length;
 for(let i=0;i<NR;i++){
  const r=rings[i],sp=Math.max(i+1<NR?rings[i+1]-r:r-rings[i-1],r*2*Math.PI/NS);
  for(let j=0;j<NS;j++){const a=j/NS*2*Math.PI;verts.push(r*Math.cos(a),r*Math.sin(a),sp);}
 }
 for(let i=0;i<NR-1;i++)for(let j=0;j<NS;j++){
  const a=i*NS+j,b=i*NS+(j+1)%NS,c=a+NS,d=b+NS;
  if(i===0){idx.push(a,c,d);continue;}
  idx.push(a,c,d,a,d,b);
 }
 return GRIDS.eye=gridMesh(verts,idx);
}
function mapGrid(){
 if(GRIDS.map)return GRIDS.map;
 const N=256,verts=[],idx=[];
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)verts.push(i/N-.5,j/N-.5,1/N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;idx.push(a,b,d,a,d,c);}
 return GRIDS.map=gridMesh(verts,idx);
}
/* the sea's waves as a texture the shaders read: two rows of RGBA32F, one texel a wave */
const WTEX=new WeakMap();
function wavesTex(sea     ){
 let t=WTEX.get(sea);if(t)return t;
 const n=Math.min(160,sea.n),data=new Float32Array(Math.max(1,n)*8);
 for(let i=0;i<n;i++){
  data.set([sea.KX[i],sea.KY[i],sea.W[i],sea.PH[i]],i*4);
  data.set([sea.A[i],sea.AH[i],sea.K[i],0],(n+i)*4);
 }
 t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,Math.max(1,n),2,0,gl.RGBA,gl.FLOAT,data);
 const rec={tex:t,n};WTEX.set(sea,rec);return rec;
}
/* (Surf) the battle's surf tables (waves.ts surfTables) as two float textures, remade with each new version of them (the
   tide): RGBA32F, per wave by depth (k across the shore, shoaling, tanh(k h), the sea's shoaled height) and per stretch of
   shore its depth along it, where it starts and its length; R32F, per stretch and wave the phase gathered coming in */
const STEX=new WeakMap();
function surfTex(S     ){
 let r=STEX.get(S);if(r)return r;
 const n=S.n,nh=S.nh,nb=S.nb;let nxm=2;for(let b=0;b<nb;b++)nxm=Math.max(nxm,S.NX[b]);
 const W1=Math.max(nh,nxm,2),H1=n+nb,a=new Float32Array(W1*H1*4);
 for(let i=0;i<n;i++)for(let j=0;j<nh;j++){const o=(i*W1+j)*4;a[o]=S.KN[i*nh+j];a[o+1]=S.GG[i*nh+j];a[o+2]=S.TH[i*nh+j];a[o+3]=S.HS[j];}
 for(let b=0;b<nb;b++){const row=n+b,nx=S.NX[b];for(let q=0;q<W1;q++)a[(row*W1+q)*4]=S.DEP[S.DO[b]+Math.min(q,nx-1)];a[(row*W1)*4+1]=S.X0[b];a[(row*W1+1)*4+1]=nx;}
 const p=new Float32Array(nxm*nb*n);
 for(let b=0;b<nb;b++)for(let i=0;i<n;i++){const nx=S.NX[b],s0=S.PO[b]+i*nx,row=b*n+i;for(let q=0;q<nxm;q++)p[row*nxm+q]=S.PSI[s0+Math.min(q,nx-1)];}
 const mk=(w     ,h     ,fmt     ,f2     ,data     )=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,fmt,w,h,0,f2,gl.FLOAT,data);return t;};
 r={t:mk(W1,H1,gl.RGBA32F,gl.RGBA,a),p:mk(nxm,nb*n,gl.R32F,gl.RED,p)};
 STEX.set(S,r);return r;
}
/* the still water's depth, as two textures: the body's own box a metre a texel (the water's edge as sharp as the old
   mesh's), and round the map out to 1.8 km eight metres a texel (the open sea past the edge and the coast beyond) */
function depthTex(w     ,h     ,fill     ){
 const data=new Float32Array(w*h);fill(data);
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,w,h,0,gl.RED,gl.FLOAT,data);
 return t;
}
function seaDepths(b     ){
 if(b.deepAll)return{deepAll:b.deepAll};
 const mw=sim.map.w,mh=sim.map.h,x0=Math.max(-2,b.bbox.x0),x1=Math.min(mw+2,b.bbox.x1),y0=Math.max(-2,b.bbox.y0),y1=Math.min(mh+2,b.bbox.y1);
 const nw=Math.max(2,Math.ceil(x1-x0)+1),nh=Math.max(2,Math.ceil(y1-y0)+1);
 const near=depthTex(nw,nh,(a     )=>{for(let j=0;j<nh;j++)for(let i=0;i<nw;i++)a[j*nw+i]=Math.max(-2,Math.min(4000,b.depthAt(x0+i*(x1-x0)/(nw-1),y0+j*(y1-y0)/(nh-1))));});
 const R=1800,S=8,fx0=-R,fy0=-R,fw=Math.ceil((mw+2*R)/S)+1,fh=Math.ceil((mh+2*R)/S)+1,open=b.openDepth||30;
 const far=depthTex(fw,fh,(a     )=>{for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const x=fx0+i*S,y=fy0+j*S;
  const inMap=x>=0&&y>=0&&x<=mw&&y<=mh;
  a[j*fw+i]=inMap?(x>=b.bbox.x0&&x<=b.bbox.x1&&y>=b.bbox.y0&&y<=b.bbox.y1?Math.max(-2,b.depthAt(x,y)):-2):b.beyond&&b.beyond(x,y)?open:-2;}});
 return{near,far,nearBox:[x0,y0,1/((x1-x0)||1),1/((y1-y0)||1)],farBox:[fx0,fy0,1/((fw-1)*S),1/((fh-1)*S)]};
}
const SEAD=new WeakMap();
function freeDepths(r     ){if(!r)return;if(r.near)gl.deleteTexture(r.near);if(r.far)gl.deleteTexture(r.far);}

/* ---- the meshes --------------------------------------------------------------------------------------- */

const M     ={key:'',sim:null,list:[]};
function key(){
 const b=sim.waterBodies||[];
 return sim.operationSeed+':'+sim.map.w+'x'+sim.map.h+':'+b.map((w     )=>w.id+'@'+(+w.level).toFixed(2)+':'+(w.channel?w.channel.bridges.map((x     )=>x.up?1:0).join(''):'')).join(',');
}
function upload(verts     ,idx     ){
 const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();
 gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),gl.STATIC_DRAW);
 gl.bindVertexArray(null);
 return{vao,vb,ib,count:idx.length};
}
function free(m     ){if(!m)return;gl.deleteBuffer(m.vb);gl.deleteBuffer(m.ib);gl.deleteVertexArray(m.vao);}
/* The water inside the map: a grid over the body's extent, the depth at every vertex, and only the cells with
   water in them. The surface is flat at the level; the ground above it hides it where it is dry, and the
   shader stops where the depth runs out, so the water's edge is wherever the ground comes up through it. */
function bodyMesh(b     ){
 const step=b.kind==='sea'?1:1.5;
 const x0=Math.max(0,b.bbox.x0),x1=Math.min(sim.map.w,b.bbox.x1),y0=Math.max(0,b.bbox.y0),y1=Math.min(sim.map.h,b.bbox.y1);
 const nx=Math.max(2,Math.ceil((x1-x0)/step)+1),ny=Math.max(2,Math.ceil((y1-y0)/step)+1);
 const verts=[],depth=new Float32Array(nx*ny),idx=[];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const x=Math.min(x1,x0+i*step),y=Math.min(y1,y0+j*step);
  const d=b.depthAt(x,y);depth[j*nx+i]=d;
  verts.push(x,y,b.level,d,0);
 }
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const a=j*nx+i,c=a+1,e=a+nx,f=e+1;
  if(Math.max(depth[a],depth[c],depth[e],depth[f])<=0)continue;
  idx.push(a,c,f,a,f,e);
 }
 return idx.length?upload(verts,idx):null;
}
/* Past the edge of the map, from a man's eye: each stretch of the edge that is sea goes straight out to the
   horizon (the ground under it does the same, gl-world.js buildSkirt), and the corners are filled. */
function beyondMesh(b     ){
 if(!b.beyond)return null;
 const mw=sim.map.w,mh=sim.map.h,R=1800,step=2,verts       =[],idx       =[];
 const quad=(ax     ,ay     ,bx     ,by     ,cx     ,cy     ,dx     ,dy     )=>{const n=verts.length/5;for(const [x,y] of [[ax,ay],[bx,by],[cx,cy],[dx,dy]])verts.push(x,y,b.level,30,1);idx.push(n,n+1,n+2,n,n+2,n+3);};
 const edges=[[0,0,1,0,0,-1,mw],[mw,0,0,1,1,0,mh],[mw,mh,-1,0,0,1,mw],[0,mh,0,-1,-1,0,mh]];
 for(const [sx,sy,ux,uy,nx,ny,len] of edges){
  let run=null;
  for(let s=0;s<=len;s+=step){
   const x=sx+ux*s,y=sy+uy*s,sea=b.beyond(x+nx*3,y+ny*3);
   if(sea&&run==null)run=s;
   if((!sea||s+step>len)&&run!=null){
    const e=sea?s:s-step,ax=sx+ux*run,ay=sy+uy*run,bx=sx+ux*e,by=sy+uy*e;
    if(e>run)quad(ax,ay,bx,by,bx+nx*R,by+ny*R,ax+nx*R,ay+ny*R);
    run=null;
   }
  }
 }
 for(const [x,y,sx,sy] of [[0,0,-1,-1],[mw,0,1,-1],[mw,mh,1,1],[0,mh,-1,1]])
  if(b.beyond(x+sx*3,y+sy*3))quad(x,y,x+sx*R,y,x+sx*R,y+sy*R,x,y+sy*R);
 return idx.length?upload(verts,idx):null;
}
function rebuild(){
 for(const m of M.list){free(m.inside);free(m.beyond);}
 M.list=[];
 for(const b of sim.waterBodies||[]){
  try{M.list.push({body:b,inside:bodyMesh(b),beyond:beyondMesh(b)});}
  catch(e){console.warn('Cinderline: could not build the water for '+b.id,e);}
 }
}

/* ---- drawing ------------------------------------------------------------------------------------------- */

const COLOURS     ={
 sea:{deep:[.06,.17,.2],shallow:[.3,.38,.35]},
 river:{deep:[.13,.19,.16],shallow:[.33,.34,.26]}
};
/* The fixed sun of the map view's shadows (gl-world.js SUN): about 46° up, from the -x side. */
const SUN=(()=>{const x=-.964,y=-.114,z=.971,l=Math.hypot(x,y,z);return[x/l,y/l,z/l];})();
/* (Open water) the water's clock is the battle's, as drawn between its steps: the sea is the battle's sea */
function clock(){return typeof drawnTime==='function'&&sim?drawnTime():sim?sim.time:0;}
/* (Already fought) the open boats nearest the eye, for the sea to leave their insides dry: up to eight */
const DRY={n:0,f:new Float32Array(64)};
function dryBoats(cx     ,cy     ){
 const L       =[];for(const t of sim.transports||[])if(t.landingCraft&&!t.departed&&t.state!=='GONE'&&t.state!=='SUNK'&&!(t.spec&&t.spec.beaches)){const D=drawnAt(t);L.push([Math.hypot(D.x-cx,D.y-cy),t,D.x,D.y]);}
 L.sort((a,b)=>a[0]-b[0]);DRY.n=Math.min(8,L.length);
 for(let i=0;i<DRY.n;i++){const [,t,x,y]=L[i],a=drawnAngle(t)||0,o=i*8;DRY.f[o]=x;DRY.f[o+1]=y;DRY.f[o+2]=Math.cos(a);DRY.f[o+3]=Math.sin(a);DRY.f[o+4]=t.w/2-.2;DRY.f[o+5]=t.d/2-.15;}
}
/* A sea with waves: the same waves the battle has, on the eye's grid or the map's (see THE WAVES above). */
function drawSea(b     ,W4     ,wn     ){
 const sea=b.waves,P     =seaProg,u=P.u,POV=I.POV;
 let d=SEAD.get(b);
 if(!d||d.key!==M.key){freeDepths(d);d=seaDepths(b);d.key=M.key;SEAD.set(b,d);}
 gl.useProgram(P.p);I.setCommon(P,true);
 gl.uniform1f(u.uT,clock());
 gl.uniform1f(u.uPersp,POV.on?1:0);
 gl.uniform3fv(u.uSunDir,GL.look&&GL.look.on?GL.look.sun:SUN);
 const wt=wavesTex(sea);
 gl.activeTexture(gl.TEXTURE0+UNIT.waves);gl.bindTexture(gl.TEXTURE_2D,wt.tex);gl.uniform1i(u.uWaves,UNIT.waves);
 gl.uniform1i(u.uWaveN,wt.n);
 gl.uniform1f(u.uLevel,b.level);gl.uniform1f(u.uHs,sea.Hs||0);gl.uniform1f(u.uLift,sea.lift||0);
 if(d.deepAll)gl.uniform1f(u.uDeepAll,d.deepAll);
 else{
  gl.uniform1f(u.uDeepAll,0);
  gl.activeTexture(gl.TEXTURE0+UNIT.near);gl.bindTexture(gl.TEXTURE_2D,d.near);gl.uniform1i(u.uNear,UNIT.near);
  gl.activeTexture(gl.TEXTURE0+UNIT.far);gl.bindTexture(gl.TEXTURE_2D,d.far);gl.uniform1i(u.uFar,UNIT.far);
  gl.uniform4fv(u.uNearBox,d.nearBox);gl.uniform4fv(u.uFarBox,d.farBox);
 }
 gl.activeTexture(gl.TEXTURE0);
 const Wv=window.CinderWaves,U=sea.U||0,white=Math.min(.6,3.84e-6*Math.pow(U,3.41));
 gl.uniform1f(u.uTexMss,Wv?Wv.tailSlope(sea):.02);
 gl.uniform1f(u.uWhite,white);
 /* the breakers: spaced at an eighth of the peak waves' length (EST), each white for a wave period and its foam for
    longer, drifting at 3 % of the wind (EST); a patch over its life whitens about 0.3 of its cell, so that many cells
    break as make Monahan's share */
 {const Tp=sea.Tp||4,Lp=9.81*Tp*Tp/(2*Math.PI);gl.uniform4f(u.uCaps,Math.max(3,Math.min(25,.12*Lp)),1.2*Tp,Math.min(1,white/.3),.03*U);}
 const wd=sea.windDir!=null?sea.windDir:sea.dir||0;gl.uniform2f(u.uWindDir,Math.cos(wd),Math.sin(wd));
 gl.uniform1f(u.uSurf,b.surf?1:0);gl.uniform1f(u.uSwellK,SURF.depthSpacing);gl.uniform1f(u.uSwellF,1/SURF.period);gl.uniform1f(u.uBreak,SURF.breakAt);
 /* (Surf) the battle's surf, where it has the tables (the old figure's surf lines only where it has none) */
 {const SM=Wv&&Wv.surfModel,S=SM&&SM.on&&sea.surf&&sea.surf.n===Math.min(160,sea.n)?sea.surf:null;
  if(S){const st=surfTex(S);
   gl.activeTexture(gl.TEXTURE0+UNIT.surfT);gl.bindTexture(gl.TEXTURE_2D,st.t);gl.uniform1i(u.uSurfT,UNIT.surfT);
   gl.activeTexture(gl.TEXTURE0+UNIT.surfP);gl.bindTexture(gl.TEXTURE_2D,st.p);gl.uniform1i(u.uSurfP,UNIT.surfP);
   gl.activeTexture(gl.TEXTURE0);
   gl.uniform1f(u.uSurfOn,1);gl.uniform4f(u.uSurfA,S.y0,S.dy,S.nb,SM.dx);gl.uniform4f(u.uSurfB,S.hOpen,SM.hStep,S.nh,S.n);gl.uniform2f(u.uSurfC,SM.gamma,SM.stable);}
  else gl.uniform1f(u.uSurfOn,0);}
 gl.uniform4f(u.uMapBox,0,0,sim.map.w,sim.map.h);
 const c=b.colours||COLOURS.sea;gl.uniform3fv(u.uDeep,c.deep);gl.uniform3fv(u.uShallow,c.shallow);
 if(u.uWake)gl.uniform4fv(u.uWake,W4);
 gl.uniform1i(u.uWakeN,wn);
 if(u.uDryN){gl.uniform1i(u.uDryN,DRY.n);if(DRY.n)gl.uniform4fv(u.uDry,DRY.f);}
 let grid;
 if(POV.on){const e=POV.eye;grid=eyeGrid();gl.uniform3f(u.uGrid,e.x,e.y,1);}
 else{const v=I.view,cx=(v.x0+v.x1)/2,cy=(v.y0+v.y1)/2,s=Math.hypot(v.x1-v.x0,v.y1-v.y0)*1.05;grid=mapGrid();gl.uniform3f(u.uGrid,cx,cy,s);}
 gl.bindVertexArray(grid.vao);gl.drawElements(gl.TRIANGLES,grid.count,gl.UNSIGNED_INT,0);
}
GL.scene.add('water',()=>{
 if(!sim||!sim.waterBodies||!sim.waterBodies.length)return;
 const k=key();
 if(M.sim!==sim||M.key!==k){M.sim=sim;M.key=k;rebuild();}
 if(!M.list.length)return;
 const POV=I.POV;
 /* Who is in the water: the nearest to the middle of the view, up to what the shader holds; each where he is drawn
    between the steps, so that a wake starts at a craft's drawn stern and not a step ahead of it (Engine 6.0). */
 const wake=[];
 const cx=POV.on&&POV.eye?POV.eye.x:(I.view.x0+I.view.x1)/2,cy=POV.on&&POV.eye?POV.eye.y:(I.view.y0+I.view.y1)/2;
 for(const u of sim.units){
  if(u.editorRemoved||u.mounted||!(u.alive||u.incapacitated))continue;
  const d=sim.waterDepth?sim.waterDepth(u.x,u.y):0;
  if(d<.1)continue;
  const moving=u._speed!==undefined?Math.min(1,u._speed/1.5):(u.path&&u.path.length?.6:.1);
  const D=drawnAt(u);wake.push([Math.hypot(D.x-cx,D.y-cy),D.x,D.y,u.incapacitated&&!u.alive?.75:.42,moving]);
 }
 for(const t of (sim.transports||[]).concat(sim.boats||[])){
  if(!t.landingCraft&&!t.boat||t.departed||t.state==='GONE')continue;
  const d=sim.waterDepth?sim.waterDepth(t.x,t.y):0;if(d<.2)continue;
  const moving=t.boat?Math.min(1,(t.speed||0)/4+.15):t.path&&t.path.length||t.state==='RUN_IN'||t.state==='BACKING'||t.state==='INBOUND'?1:.2;
  if(t.boat){
   /* A boat: the wash along its hull, and when it is running the wake spreading behind it. */
   const D=drawnAt(t),a=drawnAngle(t)||0,c=Math.cos(a),sn=Math.sin(a);
   wake.push([Math.hypot(D.x-cx,D.y-cy),D.x,D.y,1.7,moving]);
   if((t.speed||0)>1.5)for(let k=1;k<=3;k++)wake.push([Math.hypot(D.x-cx,D.y-cy)+k,D.x-c*(t.w/2+k*3),D.y-sn*(t.w/2+k*3),1+k*.9,moving*(1-k*.2)]);
   continue;
  }
  /* (Already fought) as a ship's below: the foam at her bow, the wash along her sides and the wake she leaves (it was one ring round all of her) */
  const D=drawnAt(t),a=drawnAngle(t)||0,c=Math.cos(a)*(t.state==='BACKING'?-1:1),s=Math.sin(a)*(t.state==='BACKING'?-1:1),L=t.w||4,B=t.d||2,d0=Math.hypot(D.x-cx,D.y-cy);
  wake.push([d0,D.x+c*L*.48,D.y+s*L*.48,-B*.5,.3+.6*moving],[d0+1,D.x,D.y,-B*.72,.4*moving]);
  if(moving>.5)for(let k=0;k<2;k++)wake.push([d0+2+k,D.x-c*(L*.5+(k+.4)*B*1.5),D.y-s*(L*.5+(k+.4)*B*1.5),-B*(.6+k*.35),moving*(.85-k*.3)]);
 }
 /* (Open water) a ship under way: the foam of her bow wave at her stem, the wash along her sides, the wake she leaves */
 for(const v of sim.vehicles||[]){
  if(!v.ship||v.editorRemoved||!v.hull)continue;
  const b=v._ch,H=v.hull.H,D=drawnAt(v),a=drawnAngle(v)||0,c=Math.cos(a),s=Math.sin(a),L=H.L,B=H.B;
  const u=b?Math.hypot(b.vx,b.vy):0,mv=Math.min(1,u/6),d0=Math.hypot(D.x-cx,D.y-cy);
  wake.push([d0,D.x+c*L*.49,D.y+s*L*.49,-B*.32,.35+.65*mv]);
  for(const f of [.25,-.1,-.4])wake.push([d0+1,D.x+c*L*f,D.y+s*L*f,-B*.56,.3*mv]);
  for(let k=0;k<3;k++)wake.push([d0+2+k,D.x-c*(L*.5+k*B*1.7),D.y-s*(L*.5+k*B*1.7),-B*(.45+k*.3),mv*(.9-k*.25)]);
 }
 wake.sort((a,b)=>a[0]-b[0]);
 const W4=new Float32Array(96);let wn=0;dryBoats(cx,cy);
 for(const w of wake){if(wn>=24)break;W4[wn*4]=w[1];W4[wn*4+1]=w[2];W4[wn*4+2]=w[3];W4[wn*4+3]=w[4];wn++;}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.depthMask(true);
 /* the seas with waves first, each on its own grid */
 const waved=(m     )=>!!(seaProg&&m.body.kind==='sea'&&m.body.waves&&m.body.waves.n);
 for(const m of M.list)if(waved(m))drawSea(m.body,W4,wn);
 if(!M.list.some((m     )=>!waved(m))){gl.disable(gl.BLEND);return;}
 gl.useProgram(prog.p);I.setCommon(prog,true);
 const u=prog.u;
 gl.uniform1f(u.uClock,clock());
 gl.uniform1f(u.uPersp,POV.on?1:0);
 gl.uniform3fv(u.uSunDir,GL.look&&GL.look.on?GL.look.sun:SUN);
 gl.uniform1f(u.uSwellK,SURF.depthSpacing);gl.uniform1f(u.uSwellF,1/SURF.period);gl.uniform1f(u.uBreak,SURF.breakAt);
 if(u.uWake)gl.uniform4fv(u.uWake,W4);
 gl.uniform1i(u.uWakeN,wn);
 for(const m of M.list){
  if(waved(m))continue;
  /* A body can carry its own colours (Shores 5.9: the turquoise over a coral reef, the brown off a flooded marsh). */
  const b=m.body,c=b.colours||COLOURS[b.kind]||COLOURS.river;
  gl.uniform2f(u.uFlow,b.flow?b.flow.x:0,b.flow?b.flow.y:0);
  gl.uniform1f(u.uSurf,b.surf?1:0);
  gl.uniform1f(u.uKind,b.kind==='sea'?0:1);
  gl.uniform3fv(u.uDeep,c.deep);gl.uniform3fv(u.uShallow,c.shallow);
  if(m.inside){gl.bindVertexArray(m.inside.vao);gl.drawElements(gl.TRIANGLES,m.inside.count,gl.UNSIGNED_INT,0);}
  if(POV.on&&m.beyond){gl.bindVertexArray(m.beyond.vao);gl.drawElements(gl.TRIANGLES,m.beyond.count,gl.UNSIGNED_INT,0);}
 }
 gl.disable(gl.BLEND);
},'water');

/* ---- the banks, in the ground's own texture ----------------------------------------------------------------
   Under the water a river's bed is dark silt; along the water's edge a strip of wet mud and stones; up the bank
   the ground goes back to whatever it is. Painted into the district texture like the beach (landing-fx.js). */
function installBanks(){
 if(typeof rebuildDistrict!=='function'||rebuildDistrict.banks)return;
 const previous=rebuildDistrict;
 rebuildDistrict=function(){
  previous();
  if(!sim.channels||!sim.channels.length||typeof districtTexture==='undefined')return;
  const c=districtTexture.getContext('2d'),sx=districtTexture.width/sim.map.w,sy=districtTexture.height/sim.map.h;
  c.save();c.lineCap='round';c.lineJoin='round';
  for(const ch of sim.channels){
   const path=()=>{c.beginPath();ch.points.forEach((p     ,i     )=>i?c.lineTo(p[0]*sx,p[1]*sy):c.moveTo(p[0]*sx,p[1]*sy));};
   const k=(sx+sy)/2;
   for(const [w,col] of [[ch.width+9,'#6f6b5566'],[ch.width+5,'#5e5a4799'],[ch.width+1.5,'#4b4a3dcc'],[ch.width*.8,'#3c4038'],[ch.width*.4,'#323831']]){path();c.strokeStyle=col;c.lineWidth=w*k;c.stroke();}
  }
  c.restore();
 };
 rebuildDistrict.banks=true;
}

/* ---- bridges ----------------------------------------------------------------------------------------------
   A deck at the level of the banks on piers standing in the water, abutments at each end; a blown one is the
   two ends of it, each with its broken span hanging down into the river, and the rubble in the gap. The
   parapets are the simulation's (cover), drawn with the rest of the structures. */
function quat(yaw     ,pitch     ){
 /* Yaw about z, then a tilt about the bridge's own across-axis. */
 const cy=Math.cos(yaw/2),sy=Math.sin(yaw/2),cp=Math.cos(pitch/2),sp=Math.sin(pitch/2);
 /* q = qz(yaw) * qy(pitch) */
 return[-sy*sp,cy*sp,sy*cp,cy*cp];
}
const BCOL={deck:null,side:null,pier:null,steel:null,rubble:null};
function bridgeBoxes(){
 if(!sim.bridgesOnField)return;
 const A=GL.api;if(!A)return;
 if(!BCOL.deck){BCOL.deck=A.col('#8f8d86');BCOL.side=A.col('#7d7b74');BCOL.pier=A.col('#77756e');BCOL.steel=A.col('#4d5357');BCOL.rubble=A.col('#6f6c64');}
 for(const b of sim.bridgesOnField()){
  const c=Math.cos(b.angle),s=Math.sin(b.angle),at=(u     ,v     )=>({x:b.x+c*u-s*v,y:b.y+s*u+c*v});
  const qy=A.quatYaw(b.angle),thick=.7,top=b.deck,half=b.length/2;
  const slab=(u0     ,u1     ,col     )=>{const m=at((u0+u1)/2,0);A.boxI(m.x,m.y,top-thick,u1-u0,b.width,thick,qy,col);};
  if(b.up)slab(-half,half,BCOL.deck);
  else{
   const g=b.length*b.gap/2;
   slab(-half,-g,BCOL.deck);slab(g,half,BCOL.deck);
   /* The broken spans: hinged at the stub, hanging down into the water. */
   for(const sgn of [-1,1]){
    const len=Math.min(9,b.length*.18),pitch=sgn*.62,m=at(sgn*(g-Math.cos(.62)*len/2),0);
    A.boxI(m.x,m.y,top-thick-Math.sin(.62)*len/2-.2,len,b.width*.9,thick,quat(b.angle,pitch),BCOL.deck);
   }
   for(let k=0;k<7;k++){const u=((k*37)%13/13-.5)*g*1.6,v=((k*53)%11/11-.5)*b.width,p=at(u,v),z=sim.terrainHeightAt?sim.terrainHeightAt(p.x,p.y):A.hAt(p.x,p.y);
    A.boxI(p.x,p.y,z,1.2+(k%3)*.5,.9+(k%2)*.6,.8+(k%4)*.3,A.quatYaw(b.angle+k),BCOL.rubble);}
  }
  /* Piers in the water, every fifteen metres or so; abutments at the banks. */
  const span=b.river?b.river.width:b.length-14,n=Math.max(1,Math.round(span/15));
  for(let k=1;k<n;k++){
   const u=-span/2+span*k/n;
   if(!b.up&&Math.abs(u)<b.length*b.gap/2-1)continue;
   const p=at(u,0),bed=sim.terrainHeightAt?sim.terrainHeightAt(p.x,p.y):A.hAt(p.x,p.y);
   if(top-thick-bed>.3)A.boxI(p.x,p.y,bed,1.3,b.width+.8,top-thick-bed,qy,BCOL.pier);
  }
  for(const sgn of [-1,1]){
   const p=at(sgn*(half-1.5),0),bed=sim.terrainHeightAt?sim.terrainHeightAt(p.x,p.y):A.hAt(p.x,p.y);
   A.boxI(p.x,p.y,Math.min(bed,top-thick)-.5,3,b.width+1.2,top-Math.min(bed,top-thick)+.5,qy,BCOL.side);
  }
  /* A railway bridge: steel girders along each side. */
  if(b.rail)for(const v of [-1,1]){
   const L2=b.up?b.length:b.length*(1-b.gap)/2;
   for(const part of b.up?[0]:[-1,1]){
    const u=b.up?0:part*(b.length/2-L2/2),p=at(u,v*(b.width/2+.15));
    A.boxI(p.x,p.y,top,L2,.3,1.6,qy,BCOL.steel);
   }
  }
 }
}
/* The overlay chain (tactical-ui.js) is declared after this file, so the bridges join it once the page has
   loaded. */
function installBridges(){
 if(typeof appendTacticalEntries!=='function'||appendTacticalEntries.bridges)return;
 const previousEntries=appendTacticalEntries;
 appendTacticalEntries=function(entries     ){
  previousEntries(entries);
  if(!window.CinderGL||!CinderGL.active||!sim.channels||!sim.channels.length)return;
  entries.push({depth:-1e9,draw:bridgeBoxes});
 };
 appendTacticalEntries.bridges=true;
}
addEventListener('DOMContentLoaded',()=>{installBridges();installBanks();});
if(document.readyState!=='loading')setTimeout(()=>{installBridges();installBanks();},0);

/* The swell, for the ear: when the next wave breaks on this beach, and where. */
window.CinderWater={
 active:()=>!!(window.CinderGL&&CinderGL.active&&sim&&sim.waterBodies&&sim.waterBodies.length),
 clock,surf:SURF,
 /* Seconds until the next crest reaches breaking depth (the phase the shader draws, at the breaking line). */
 nextBreak(){const t=clock(),f=1/SURF.period,ph=((SURF.breakAt/SURF.depthSpacing-t*f)%1+1)%1;return ph/f;}
};
})();
