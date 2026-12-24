/* GENERATED from src/air-pass.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* air-pass.ts (Gunsmoke 7.405): thin smoke, hot air and flame, drawn as what they are: something the light goes through.

   Everything is one shape: a line of gas between two points, soft all round (a Gaussian of half-width s about the line), so
   a thread of smoke is a chain of them that joins without a seam. For each pixel its ray is taken through the shape
   exactly, however it is turned, end on too:

       tau = (E / l) x 1 / (sqrt(2 pi) s) x e^(-v^2 / 2 s^2) x [ P((l - w) / s) - P(-w / s) ]

     E  the smoke in it, as the light it stops (m2)        l  its length as the ray sees it, square to the ray (m)
     v  how far the ray passes from the line (m)           w  how far along it the ray passes (m)
     P  the normal curve's running sum, 0 to 1 (here 1 / (1 + e^(-1.702 z)), within a hundredth of it)

   Nothing is drawn to the picture directly. All the shapes are added up into a buffer: how much smoke each pixel's ray meets
   (tau), how far off it is, what it is made of, and how much the hot air on the way slows the light. Added up, the order
   does not matter, so nothing is sorted. Then once, for the pixels that have any:

     THE SMOKE      lets T = e^(-tau) of what is behind it through, a little more red than blue (fine particles stop short
                    waves best: lambda^-1.6 for a hot barrel's oil smoke, ^-0.9 for powder's), and scatters the light that is on
                    it towards the eye: the sun's by how nearly the eye looks into it (Henyey and Greenstein's law), the
                    sky's, the lamps' and the flash's, at the place the smoke is.
     THE HOT AIR    bends the ray by the slope of what it slows it: a ray that has L metres of air with index dn less on one
                    side of it than the other turns by d(L dn)/dx. The buffer holds that in pixels already (the focal length twice,
                    over how far off the air is), so its slope is how far aside to look in the picture behind.
     THE FLAME      is light added, in linear light, seen through the smoke in front.

   The shapes stop softly at what is solid: the picture's own depth is copied first (the world's, and the weapon's in the
   hands, which has a depth of its own). Anything can be drawn with it: `make` gives a pass, `draw` takes nodes, twenty
   numbers each (gun-gas.ts pack): place and half-width; place in the grain and grain a half-width; smoke, bent light, what
   it is, how torn; how far it has been carried since either of two moments ago (nought will do), the first with whether
   it is a cloud, that a map of the air may move, the second with how much of its grain a line drawn out still shows. A road's hot air or an engine deck's is the same call.

   What the threads are too coarse to show is the GRAIN: a cube of smoke that eddies have already stirred (gun-gas.ts
   grainStep). Its shades are ranked, each as common as the next, so tearing it harder (e^(k u)) never makes or loses smoke:
   the mean is known, (e^k - 1) / k. A thin line has its own, that goes with it. In wide smoke, where many lie in front of
   each other, it is the air's, on flat cuts across the view a hand or two apart, those nearest the smoke's mean depth: read AT that
   depth, which goes up and down with every thread, the cube was sliced as a hill is by its contours, and the smoke was
   marbled with rings and combed hair. */
(function (root     ) {
  'use strict';

  /* A bell curve has no edge, and a drawn shape must: it stops this many half-widths out, and is brought to nothing there. Smoke
     may stop at 3, a hundredth of its middle, and what is wide and soft at 2.6; a flame is so bright that a hundredth of it would still show as an edge. */
  const reachOf = (r        ) => `#version 300 es
#define REACH ${r.toFixed(1)}
#define EDGE ${Math.exp(-.5 * r * r).toExponential(4)}
`;
  const SHAPE_VS = `precision highp float;
layout(location=0)in vec2 aC;
layout(location=1)in vec4 a0;layout(location=2)in vec4 a1;layout(location=3)in vec4 a2;layout(location=4)in vec4 a3;layout(location=5)in vec4 a4;    // this node
layout(location=6)in vec4 b0;layout(location=7)in vec4 b1;layout(location=8)in vec4 b2;layout(location=9)in vec4 b3;layout(location=10)in vec4 b4;   // the next
uniform vec3 uEye,uEye2,uR,uU,uF;
uniform vec4 uLens;                 // the half-angles' tangents across and up, one over the focal length (buffer pixels), the glass's own half-width (m)
uniform vec4 uBand;uniform float uSoft;   // between what half-widths (tangents) a line comes into this buffer from the finer one, and leaves it for the coarser; whether this is one of the coarse
uniform vec2 uOff;                  // the buffer's width and height over the picture's (its last row may hang over the edge)
out vec2 vT;
flat out vec4 vA,vB,vGa,vGb,vM,vHa;flat out vec3 vHb,vIa,vIb;flat out float vK;
void main(){
 gl_Position=vec4(2.,2.,2.,1.);vT=vec2(0.);vA=vB=vGa=vGb=vM=vHa=vec4(0.);vHb=vIa=vIb=vec3(0.);vK=1.;
 if(a2.x<=0.&&a2.y==0.)return;
 /* what is by the hands is seen from the hands' own eye, which moves a few millimetres against the weapon in a sight */
 vec3 P=a0.xyz-mix(uEye2,uEye,smoothstep(1.,3.,distance(a0.xyz,uEye))),Q=b0.xyz-mix(uEye2,uEye,smoothstep(1.,3.,distance(b0.xyz,uEye)));
 vec3 p=vec3(dot(P,uR),dot(P,uU),dot(P,uF)),q=vec3(dot(Q,uR),dot(Q,uU),dot(Q,uF));
 const float zn=.04;
 if(p.z<zn&&q.z<zn)return;
 /* never finer than half a pixel: thinner than that it is as wide as that and as much fainter; and a telescope's front glass
    is as wide as it is, so what is just before it is spread over it */
 float s0=sqrt(max(a0.w*a0.w,pow(.55*max(p.z,zn)*uLens.z,2.))+uLens.w*uLens.w),s1=sqrt(max(b0.w*b0.w,pow(.55*max(q.z,zn)*uLens.z,2.))+uLens.w*uLens.w);
 /* what is wide and soft is added up in a coarse buffer, what is fine in the fine one */
 float wd=min(s0/max(p.z,zn),s1/max(q.z,zn)),share=smoothstep(uBand.x,uBand.y,wd)*(1.-smoothstep(uBand.z,uBand.w,wd));if(share<=0.)return;
 /* how much of that width is its own: what is out of focus shows no grain, and is as bright and as hot as it was, only spread */
 vK=clamp(.5*(a0.w*a0.w/(s0*s0)+b0.w*b0.w/(s1*s1)),.02,1.);
 vA=vec4(p,s0);vB=vec4(q,s1);vGa=a1;vGb=b1;vHa=a3;vHb=b3.xyz;vIa=a4.xyz;vIb=b4.xyz;vM=vec4(a2.xy*share,mix(a2.z,b2.z,.5),a2.w*vK*(uSoft>.5?1.:a4.w));
 vec3 c=p,d=q;
 if(c.z<zn)c=mix(p,q,(zn-p.z)/(q.z-p.z));
 if(d.z<zn)d=mix(q,p,(zn-q.z)/(p.z-q.z));
 vec2 m=c.xy/c.z,n=d.xy/d.z,e=n-m;float l=length(e);e=l>1e-6?e/l:vec2(1.,0.);
 float r0=REACH*s0/c.z*sqrt(1.+dot(m,m)),r1=REACH*s1/d.z*sqrt(1.+dot(n,n)),r=min(max(r0,r1),4.);
 vec2 o=aC.x<0.?m-e*min(r0,4.):n+e*min(r1,4.);o+=vec2(-e.y,e.x)*aC.y*r;
 vT=o;gl_Position=vec4((o/uLens.xy+1.)/uOff-1.,0.,1.);
}`;

  /* the ray through the shape, its grain, and what is solid in front of it */
  const SHAPE_GLSL = `precision highp float;precision highp int;precision highp sampler3D;
in vec2 vT;
flat in vec4 vA,vB,vGa,vGb,vM,vHa;flat in vec3 vHb,vIa,vIb;flat in float vK;
uniform vec3 uR,uU,uF;
uniform highp sampler2D uD1,uD2;
uniform vec4 uDk;                   // what turns each depth into metres ahead
uniform vec4 uDon;                  // which there are; the buffer's pixels to a picture's; one over the focal length (buffer pixels)
uniform sampler3D uGrain;uniform float uGrainOn;
uniform vec2 uNear;                  // how near the eye (m) its grain is gone, and all there
float P(float z){return 1./(1.+exp(-1.702*clamp(z,-30.,30.)));}
float norm(float k){return k<.01?1.:(exp(k)-1.)/k;}
float ahead(float z,float a,float b){z=z*2.-1.;return z>=.9999995?1e9:b/(z-a);}
/* how far along this pixel's ray the first solid thing is (m) */
float solid(float k){
 ivec2 q=ivec2(gl_FragCoord.xy*uDon.z);float t=1e9;
 if(uDon.x>.5)t=ahead(texelFetch(uD1,q,0).r,uDk.x,uDk.y);
 if(uDon.y>.5)t=min(t,ahead(texelFetch(uD2,q,0).r,uDk.z,uDk.w));
 return min(t*k,1e8);
}
float gT,gS,gA,gH;                  // how far along the ray the gas is (m), and what is solid behind it; how far along the line; its half-depth along the ray (m)
/* the shape's column at this pixel, for a unit of what is in it (1/m2), the solid world's cut taken */
float column(){
 vec3 r=vec3(vT,1.);float k=length(r);r/=k;
 float ta=dot(vA.xyz,r),tb=dot(vB.xyz,r);
 vec3 a=vA.xyz-r*ta,e=vB.xyz-r*tb-a;
 float l=length(e);vec3 d=l>1e-6?e/l:vec3(0.);
 float w=-dot(a,d);vec3 c=a+d*w;
 float s=clamp(w/max(l,1e-6),0.,1.),sg=mix(vA.w,vB.w,s),t=mix(ta,tb,s);
 /* THE GRAIN: where this is in it, how much of it a metre is, how many of its points a pixel covers (each shade then nearer the
    mean, and the smoke's sum with it) */
 /* LOOKED ALONG, all of its length is seen at once, and not the place on it that the look goes closest to: that place runs in circles
    about its middle, and what changed along it was drawn as rings, one in another, like a bubble's skins */
 float on=smoothstep(.55,.95,abs(dot(d,r)));gA=mix(s,.5,on);
 vec3 m=vec3(0.);float q=0.,lod=0.;bool torn=uGrainOn>.5&&vM.w>.01;
 if(torn){
  m=mix(vGa.xyz,vGb.xyz,gA);q=mix(vGa.w,vGb.w,s)/sg;lod=log2(max(q*64.*t*uDon.w,1e-3));
  /* the eddies too small to be carried one by one still push a line about: aside by up to three quarters of its half-width, less
     where its grain is packed so close along it that it would only shake from side to side */
  float aside=sg*1.5*min(1.,.03*l/max(length(vGb.xyz-vGa.xyz)*sg,1e-5));
  vec3 h=normalize(abs(r.z)<.9?cross(r,vec3(0.,0.,1.)):cross(r,vec3(1.,0.,0.))),v=cross(r,h);
  /* (and one side of it not as the other, or a jet that comes straight at the eye would be a ball, as round as a coin: a lobe or two across
     it. No two places are pushed over one another: NO PUSH MAY CHANGE BY MORE THAN THE WAY IT CHANGES OVER, or the smoke is folded
     there, and a fold has a bright rim, as light has on the floor of a pool. It was as steep as that at one place in ten, and thick
     young smoke was full of bubbles) */
  vec3 n=m*2.+(uR*c.x+uU*c.y+uF*c.z)*min(q,.14/sg);
  c+=aside*(h*(textureLod(uGrain,n+.13,max(lod+1.,3.)).r-.5)+v*(textureLod(uGrain,n+.57,max(lod+1.,3.)).r-.5));sg*=.9;
 }
 float v2=dot(c,c)/(sg*sg);if(v2>REACH*REACH)discard;
 l=max(l,.06*sg);
 float g=.39894/(sg*l)*(exp(-.5*v2)-EDGE)/(1.-2.4*EDGE)*(P((l-w)/sg)-P(-w/sg))*smoothstep(REACH,REACH*.8,max(-w,w-l)/sg);
 /* where it is along the ray, and how thick that way: end on, a line is as deep as it is long */
 float dt=(tb-ta)*min(1.,sg/l),st=sqrt(sg*sg+dt*dt*.2);
 gT=t;gH=st;gS=solid(k);
 g*=P((gS-t)/st)*P((t-.03)/st)*smoothstep(.04,.35,t);          // (what is at the eye itself is out of focus: a veil at most)
 if(g*max(vM.x,1e-4)<2e-5&&abs(vM.y)*g<1e-9)discard;
 if(torn){
  vec3 o=(uR*c.x+uU*c.y+uF*c.z)*q,y=(uR*r.x+uU*r.y+uF*r.z)*(.7*st*q);
  /* what passes close by the eye is out of focus, and looked along, its grain is laid over itself many times and evens out */
  float tear=vM.w*smoothstep(uNear.x,uNear.y,t)*mix(sg/st,1.,smoothstep(uNear.y,2.*uNear.y,t)),k1=tear*clamp(1.-.3*lod,0.,1.),k2=.75*tear*clamp(.58-.3*lod,0.,1.);
  g*=.5*(exp(k1*textureLod(uGrain,m+o-y,lod).r+k2*textureLod(uGrain,(m+o-y)*3.+.31,lod+1.58).r)
        +exp(k1*textureLod(uGrain,m+o+y,lod).r+k2*textureLod(uGrain,(m+o+y)*3.+.31,lod+1.58).r))/(norm(k1)*norm(k2));
 }
 return g;
}`;
  const AIR_FS = `${SHAPE_GLSL}
uniform float uBend;                // the focal length twice over (the picture's pixels, squared)
out vec4 outColor;
void main(){
 float g=column(),tau=vM.x*g;
 outColor=vec4(tau,tau*gT,tau*vM.z,vM.y*g*uBend/max(gT,.05)*(1.-min(1.,gT/gS)));
}`;
  /* what is wide goes to a picture a quarter as fine, soft, with no grain of its own: instead that picture is told how torn its
     smoke is and how far it has been carried, since either of two moments ago (gun-gas.ts renew), and the air's grain is laid on it
     at the end, once, as finely as the screen is (layFs). Three hundred threads each with its own were an even fog, at a quarter
     of the sharpness; and dearer */
  const wideFs = (from        ) => `${SHAPE_GLSL}
uniform float uBend,uTiles;         // (as above); tiles of the grain to a metre of air
uniform vec3 uAt;                   // the eye
${from}
layout(location=0)out vec4 outColor;
layout(location=1)out vec4 outGrain;
layout(location=2)out vec4 outGrain2;
void main(){
 float g=column(),tau=vM.x*g;
 outColor=vec4(tau,tau*gT,tau*vM.z,vM.y*g*uBend/max(gT,.05)*(1.-min(1.,gT/gS)));
 vec3 d=mix(vHa.xyz,vHb,gA),e=mix(vIa,vIb,gA);
 /* a cloud of haze goes as one, and has nothing in it to be pushed about: where a man goes through it, its sheets have come from where
    the map of the air says they have (air-wake.ts) */
 if(vHa.w>.5){vec3 p=uAt+normalize(uR*vT.x+uU*vT.y+uF)*gT;p=(p-cameFrom(p))*uTiles;d+=p;e+=p;}
 /* its grain counts by how far off it is: a veil at the eye shows none, and must not draw what is seen through it nearer. (Counted
    alike, a puff behind such a veil had rings about it, like a bubble's, where the one gave way to the other.) The last is how far off,
    squared, for how it is spread along the look. (That was once counted from the middle of all the smoke there is. With some still hanging
    forty metres off, the eleven bits these pictures keep had none left for one puff and the next at the muzzle, and it came out in blotches,
    like a camouflage: a small difference of two large numbers. No number here is large beside what is wanted of it) */
 float u=tau*gT;outGrain=u*vec4(d,vM.w*smoothstep(uNear.x,uNear.y,gT));outGrain2=vec4(u*e,u*gT+tau*gH*gH);
}`;
  /* flame: light given out along the ray, whiter where there is more of it */
  const FIRE_FS = `${SHAPE_GLSL}
out vec4 outColor;
void main(){
 float I=vM.x*column();
 /* (hot steel, its heat in vM.z: at 900 K all but pure red, a fiftieth as much green, at 1,200 a twelfth; as much light to the
    eye as it is given) */
 vec3 c=vM.z<0.?vec3(4.5,4.5*clamp(.02+.2*(-vM.z-.9),.01,.25),0.):mix(vec3(1.,.27,.05),vec3(1.,.72,.34),smoothstep(.05,.9,I/vK*(.6+vM.z)));
 outColor=vec4(c*I,vM.z<0.?0.:I);
}`;

  const LAY_VS = `#version 300 es
layout(location=0)in vec2 aC;
void main(){gl_Position=vec4(aC,0.,1.);}`;
  const COARSE_GLSL = `uniform highp sampler2D uD1n,uD2n;
uniform vec4 uDkn;uniform float uWorldD,uHandsD;   // what turns each depth into metres ahead; whether there is a copy of the world's, and of the hands'
uniform sampler2D uAirC,uAirG,uAirH;
uniform vec4 uSzC;                  // the coarse buffer's texel (its texture's), the pixels of the picture to one of its; whether there is one
uniform vec2 uLast;                 // the last of its points that was drawn, across and up
/* how far ahead the first solid thing at a pixel is */
float near(ivec2 p){float d=1e4,z;
 if(uWorldD>.5){z=texelFetch(uD1n,p,0).r*2.-1.;if(z<.9999995)d=min(d,uDkn.y/(z-uDkn.x));}
 if(uHandsD>.5){z=texelFetch(uD2n,p,0).r*2.-1.;if(z<.9999995)d=min(d,uDkn.w/(z-uDkn.z));}
 return d;}
/* the coarse buffer at a pixel: from those of its four points that see as far as this one does, so soft smoke neither spills over
   a gun's edge nor stops short of it */
float gW;                            // how much of what coarse() last read sees as far as the pixel does
vec4 coarse(vec2 px,vec2 at,out vec4 X,out vec4 Y){
 vec2 g=at/uSzC.z-.5,i=floor(g),f=g-i,c[4];vec4 A=vec4(0.),a[4];X=Y=A;float W=0.,far=.5;
 for(int k=0;k<4;k++){c[k]=clamp(i+vec2(float(k&1),float(k>>1)),vec2(0.),uLast);a[k]=texelFetch(uAirC,ivec2(c[k]),0);far=max(far,a[k].g/max(a[k].r,1e-5));}
 /* (what lies more than twice as far off as the smoke is all one to it. Near the skyline the ground is many metres further off in each row
    of points than in the last, and the smoke before it was ruled with lines) */
 far*=2.;float d=min(near(ivec2(px)),far);
 for(int k=0;k<4;k++){float w=((k&1)>0?f.x:1.-f.x)*((k>>1)>0?f.y:1.-f.y),e=min(near(ivec2((c[k]+.5)*uSzC.z)),far)/d;
  w*=1./(1.+400.*max(0.,abs(log2(e))-.12));w+=1e-5;ivec2 q=ivec2(c[k]);A+=a[k]*w;X+=texelFetch(uAirG,q,0)*w;Y+=texelFetch(uAirH,q,0)*w;W+=w;}
 gW=W;A/=W;
 /* none of the four sees as near as this: something thinner than they lie apart (an aerial, a sling), and what they have is the smoke
    before what is behind it. Only as much of that as lies nearer than the thing is in front of it */
 float s=mix(1.-smoothstep(.8,1.1,A.g/max(A.r*d,1e-6)),1.,smoothstep(.002,.05,W))/W;X*=s;Y*=s;return A*(s*W);
}`;
  const layFs = (lit        , k          ) => `#version 300 es
precision highp float;precision highp int;precision highp sampler3D;
uniform sampler2D uAir,uBack,uFireT;
uniform float uMixL;                // how much of it is seen by the second trace
uniform vec3 uPlace,uCut;           // where the eye is in the grain (tiles); how far along the look it is past where each trace's cuts are laid from, and from cut to cut (m)
uniform sampler3D uGrainL;uniform vec2 uGr;   // tiles of the grain to a metre (0: none), and one over the focal length
uniform vec4 uTone;                 // how torn it shows, how much of that is lost where it is drawn out, how much more in one large fold than in the next, and how far aside its edge is read (m)
uniform vec3 uDeep;                 // how thick a sheet of the grain is (tiles); how many sheets the three cuts are as good as; how much its large folds have
uniform vec4 uSz;                   // the buffer's texel (its texture's), the pixels of the picture to one of its, whether the air bends light
uniform vec4 uBk;                   // the copy's texel; whether there is a flame, and how bright one is in the picture's light
uniform vec3 uAirE,uAirX,uAirY,uAirZ;uniform vec4 uAirT;   // the half-angles' tangents, one over the picture's size
uniform vec3 uDust;
${COARSE_GLSL}
${lit}
out vec4 outColor;
float least(float a,float b){return a*b<=0.?0.:abs(a)<abs(b)?a:b;}
/* the slope of what the air slows the light by, a picture's pixel, taken on the flatter side: where something solid cuts the hot
   air off, the step at its edge is no slope */
vec2 slope(sampler2D t,vec2 q,vec2 px,float c,float sc){
 return vec2(least(texture(t,(q+vec2(1.,0.))*px).a-c,c-texture(t,(q-vec2(1.,0.))*px).a),least(texture(t,(q+vec2(0.,1.))*px).a-c,c-texture(t,(q-vec2(0.,1.))*px).a))/sc;
}
float norm(float k){return k<.01?1.:(exp(k)-1.)/k;}
float norm2(float k){return k<.01?1.:sinh(.5*k)/(.5*k);}
/* how far ahead the sheets seen in it are (t, given its middle), counted by how far off each is, as the rest of its grain is; and how it is
   spread about its middle (m2; never told finer than a fiftieth of how far off it is). There may be none there: an edge read aside, from behind a barrel, once
   divided nought by nought, and there was a clean oval hole in the smoke along the gun */
float far(vec4 C,vec4 Y,inout float t){float v=max(Y.a/max(C.r,1e-6)-t*t,0.);t+=v/max(t,.05);return v+4e-4*t*t;}
/* two patterns laid over each other are evener than either: how much harder the mix is to be torn to look no evener at the half than at the ends */
float even(float m){return inversesqrt(2.*(m*m+(1.-m)*(1.-m)));}
const mat3 ASKEW=mat3(${[0, 3, 6, 1, 4, 7, 2, 5, 8].map(i => (k ? k[i] : +!(i % 4)).toFixed(6)).join(',')});   // how the grain lies to the world (gun-gas.ts)
/* what the sheets on the three cuts about a depth have of the smoke, the nearest most, each coming and going without a step (a spline's
   weights). r: the ray, in tiles of the grain to a metre along the look; D: how far the smoke has been carried; z: how far along the look it is */
float sheets(vec3 r,float z,vec3 D,float e,vec2 k,float lod){
 float s=(z+e)/uCut.z,b=floor(s+.5),f=s-b,g=0.;vec3 w=vec3(.5*(.5-f)*(.5-f),.75-f*f,.5*(.5+f)*(.5+f));
 for(int i=0;i<3;i++){vec3 q=uPlace+r*((b+float(i)-1.)*uCut.z-e)-D;float a=k.x*textureLod(uGrainL,q,lod).r;if(k.y>.01)a+=k.y*textureLod(uGrainL,q*3.+.31,lod+1.58).r;g+=w[i]*exp(a);}
 return g;
}
/* and the folds twice as large that those lie in, two of them, on the two cuts it lies between */
vec2 aside(vec3 r,float z,vec3 D,float e,float lod){
 float s=(z+e)/uCut.z,b=floor(s),f=s-b;vec2 g=vec2(0.);
 for(int i=0;i<2;i++){vec3 q=(uPlace+r*((b+float(i))*uCut.z-e)-D)*.5;g+=(i<1?1.-f:f)*vec2(textureLod(uGrainL,q+.13,lod).r,textureLod(uGrainL,q+vec3(.57,.21,.83),lod).r);}
 return g-.5;
}
/* THE WIDE SMOKE, with the air's grain in it. The soft shape itself is read a little aside, by the large folds, so its edge is ragged;
   and it is torn hard in one of them and hardly in the next, as stirred air is: never as even as cloth */
vec4 wide(vec2 px,vec3 rd){
 vec4 X,Y,C=coarse(px,px,X,Y);if(uGr.x<=0.||C.r<2e-4)return C;
 float w=1./C.g,t=C.g/C.r,v=far(C,Y,t),c=max(dot(rd,uAirZ),.1);
 /* HOW MANY SHEETS DEEP. A hand's depth of smoke is one sheet or two, and each shows; a metre of it is fifteen, and they even each other
    out, as the root of how many there are, the fine ones soonest. What is left to see in deep smoke is its large folds. (Drawn as one
    or two however deep it was, a cloud was veined like marble) */
 float deep=3.54*sqrt(v)*uGr.x/uDeep.x;vec3 thin=min(vec3(1.),sqrt(uDeep.y/(1.+deep*vec3(.5,1.,3.))));
 float lod=clamp(log2(max(64.*uGr.x*t*uGr.y,1e-3))+.9,0.,7.),k=uTone.x*X.a*w*even(uMixL),K=k*uDeep.z;
 vec3 r=ASKEW*rd*(uGr.x/c),m=ASKEW*X.xyz*w,n=ASKEW*Y.xyz*w;vec2 o=vec2(0.);bool one=uMixL<.98,two=uMixL>.02;
 if(one)o+=(1.-uMixL)*aside(r,t*c,m,uCut.x,max(lod,3.));if(two)o+=uMixL*aside(r,t*c,n,uCut.y,max(lod,3.));       // (no steeper than it may be: column())
 vec4 X2,Y2,C2=coarse(px,px+o*min(60.,uTone.w/(t*uGr.y)),X2,Y2);o*=thin.x;k*=clamp(1.+uTone.z*o.x,.2,2.);
 {float s=smoothstep(.15,.6,gW)*smoothstep(1e-4,4e-4,C2.r),w2=1./max(C2.g,1e-5),t2=C2.g/max(C2.r,1e-5);far(C2,Y2,t2);t=mix(t,t2,s);C.rgb=mix(C.rgb,C2.rgb,s);m=mix(m,ASKEW*X2.xyz*w2,s);n=mix(n,ASKEW*Y2.xyz*w2,s);}      // (as far as what is there is behind the same edge as this)
 /* where the air next to it has gone another way, as behind a man, its sheets have been drawn out side by side: thinner than can be told
    apart, so the smoke is evener there, and what is left of them broader. (By how much more the way it was carried differs from one
    pixel to the next than the pixels lie apart) */
 vec2 fold=uTone.y*vec2(length(fwidth(m)),length(fwidth(n)))/max(uGr.x*t*uGr.y,1e-6);
 float f=0.;
 for(int i=0;i<2;i++){
  if(i<1?!one:!two)continue;float l=lod+log2(1.+fold[i]),j=k/(1.+.6*fold[i]),k1=j*thin.y*clamp(1.-.3*lod,0.,1.),k2=.75*j*thin.z*clamp(.58-.3*lod,0.,1.);
  f+=(i<1?1.-uMixL:uMixL)*sheets(r,t*c,i<1?m:n,i<1?uCut.x:uCut.y,vec2(k1,k2),l)/(norm(k1)*norm(k2));
 }
 C.rgb*=f*exp(K*o.x)/(((one?1.-uMixL:0.)+(two?uMixL:0.))*norm2(K*thin.x));return C;
}
void main(){
 vec2 px=gl_FragCoord.xy,q=px/uSz.z;
 vec3 rd=normalize(uAirZ+uAirX*((px.x*uAirT.z*2.-1.)*uAirT.x)+uAirY*((px.y*uAirT.w*2.-1.)*uAirT.y));
 vec4 A=texture(uAir,q*uSz.xy),C=uSzC.w>.5?wide(px,rd):vec4(0.);
 vec2 g=vec2(0.);
 if(uSz.w>.5){
  g=slope(uAir,q,uSz.xy,A.a,uSz.z);if(uSzC.w>.5)g+=slope(uAirC,px/uSzC.z,uSzC.xy,texture(uAirC,px/uSzC.z*uSzC.xy).a,uSzC.z);
  g*=min(1.,16./max(length(g),1e-4));
  /* what is nearer than the hot air is not seen through it */
  if(uHandsD>.5&&texelFetch(uD2n,ivec2(px+g),0).r<1.)g=vec2(0.);
 }
 A+=C;
 vec4 fire=uBk.z>.5?texture(uFireT,q*uSz.xy):vec4(0.);vec3 F=fire.rgb;
 bool some=A.r>.0006,lit=F.r*uBk.w>.002;
 if(!some&&!lit&&dot(g,g)<.0016)discard;
 vec3 back=texture(uBack,(px+g)*uBk.xy).rgb;
 vec3 T=vec3(1.),S=vec3(0.);
 if(some){
  float sp=clamp(A.b/A.r,0.,1.),an=sp<.5?mix(1.6,.9,sp*2.):mix(.9,.2,sp*2.-1.);
  /* the light stopped at 610, 550 and 465 nm, against 550's */
  T=exp(-min(A.r,30.)*vec3(pow(1.109,-an),1.,pow(.8455,-an)));
  /* the smoke between this and the sun: what the picture has of it 4 and 12 cm that way */
  float d=A.g/A.r;vec3 sd=airSun();vec2 sx=vec2(dot(sd,uAirX)/(uAirT.x*uAirT.z),dot(sd,uAirY)/(uAirT.y*uAirT.w))*.5/(d*uSz.z);
  float sh=.4*A.r+.7*texture(uAir,(q+sx*.04)*uSz.xy).r+.5*texture(uAir,(q+sx*.12)*uSz.xy).r;
  if(uSzC.w>.5)sh+=.7*texture(uAirC,(px/uSz.z+sx*.04)*uSz.z/uSzC.z*uSzC.xy).r+.5*texture(uAirC,(px/uSz.z+sx*.12)*uSz.z/uSzC.z*uSzC.xy).r;
  S=airLight(uAirE+rd*d,rd,A.r,mix(vec3(.97,.97,.965),uDust,smoothstep(.55,1.,sp)),exp(-.55*sh));
 }
 /* (an alpha of nought: seen by the cones, in its own colour (gl-world.ts FINAL_FS). Red steel is, for the rods see no red) */
 outColor=vec4(airOver(back,T,S,F*uBk.w*mix(vec3(1.),T,.5)),lit&&fire.a<.3*F.r?0.:1.);
}`;

  /* THE WIDEST of it is added up in a picture half as fine again, and raised into the coarse one by the same rule as that is laid on the
     screen. After a magazine fired in still air two thousand soft pieces hang about the eye, and lie over the whole view four hundred
     deep: nearly all are so wide that points twice as far apart show them as well, and there are a quarter as many of those to add up */
  const RAISE_FS = `#version 300 es
precision highp float;precision highp int;
${COARSE_GLSL}
uniform float uStep;                // the pixels of the picture to one of the buffer's being drawn in
layout(location=0)out vec4 outColor;
layout(location=1)out vec4 outGrain;
layout(location=2)out vec4 outGrain2;
void main(){vec2 px=gl_FragCoord.xy*uStep;vec4 X,Y;outColor=coarse(px,px,X,Y);outGrain=X;outGrain2=Y;}`;

  const STRIDE = 20, tone = [.9, .5, 2, .13], deep = [.19, 1.8, 2.4];
  function make(gl     , host     ) {
    const V      = { pr: null, failed: false, air: null, coarse: null, widest: null, fire: null, back: null, d: [null, null], vao: null, buf: null, fbuf: null, fvao: null, quad: null, tri: null, grain: null, n: 0, gpu: {} };
    const half = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    if (!half) V.failed = true;

    function programs()      {
      if (V.pr || V.failed) return V.pr;
      try { V.pr = { air: host.program(gl, reachOf(3) + SHAPE_VS, reachOf(3) + AIR_FS, 'air'), wide: host.program(gl, reachOf(2.6) + SHAPE_VS, reachOf(2.6) + wideFs(host.from || 'uniform vec4 uWakeW;vec3 cameFrom(vec3 p){return p;}'), 'airwide'), fire: host.program(gl, reachOf(4.2) + SHAPE_VS, reachOf(4.2) + FIRE_FS, 'airfire'), lay: host.program(gl, LAY_VS, layFs(host.lit, host.askew), 'airlay'), raise: host.program(gl, LAY_VS, RAISE_FS, 'airraise') }; }
      catch (e) { console.warn('Cinderline GL: the air pass is unavailable.', e); V.failed = true; return null; }
      V.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, V.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      V.tri = gl.createVertexArray(); gl.bindVertexArray(V.tri); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
      const nodes = () => {
        const b = gl.createBuffer(), v = gl.createVertexArray(); gl.bindVertexArray(v);
        gl.bindBuffer(gl.ARRAY_BUFFER, V.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        for (let k = 0; k < 10; k++) { gl.enableVertexAttribArray(1 + k); gl.vertexAttribPointer(1 + k, 4, gl.FLOAT, false, STRIDE * 4, k * 16); gl.vertexAttribDivisor(1 + k, 1); }
        return { b, v, size: 0 };
      };
      V.air_ = nodes(); V.fire_ = nodes();
      gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null);
      return V.pr;
    }
    function tex(w        , h        , inner        , fmt        , type        , filter        )      {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, type, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    /* a picture to draw into or copy to, kept while it is big enough */
    function target(T     , w        , h        , kind        , fmt         , type         )      {
      if (T && T.w >= w && T.h >= h && T.fmt === fmt) return T;
      if (T) { gl.deleteTexture(T.tex); if (T.tex2) { gl.deleteTexture(T.tex2); gl.deleteTexture(T.tex3); } gl.deleteFramebuffer(T.fb); }
      const W = Math.max(w, T ? T.w : 0), H = Math.max(h, T ? T.h : 0), depth = kind === 'depth';
      const t = depth ? tex(W, H, gl.DEPTH24_STENCIL8, gl.DEPTH_STENCIL, gl.UNSIGNED_INT_24_8, gl.NEAREST) : tex(W, H, fmt , gl.RGBA, type , gl.LINEAR);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, depth ? gl.DEPTH_STENCIL_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      const more        = []; if (kind === 'coarse') { for (const k of [1, 2]) { const o = tex(W, H, fmt , gl.RGBA, type , gl.LINEAR); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + k, gl.TEXTURE_2D, o, 0); more.push(o); } gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]); }
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      if (!ok) { console.warn('Cinderline GL: the air pass has no ' + kind + ' picture.'); V.failed = true; }
      return { tex: t, tex2: more[0], tex3: more[1], fb, w: W, h: H, fmt, ok };
    }
    function grain()       {
      const G = host.grain; if (V.grain || !G || !G.ready) return;
      V.grain = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, V.grain);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, host.GN, host.GN, host.GN, 0, gl.RED, gl.UNSIGNED_BYTE, G.data); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.generateMipmap(gl.TEXTURE_3D);
      gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, w, gl.REPEAT);
      gl.bindTexture(gl.TEXTURE_3D, null);
    }
    function send(B     , data              , n        )       {
      gl.bindBuffer(gl.ARRAY_BUFFER, B.b); const need = (n + 1) * STRIDE * 4;
      if (B.size < need) { B.size = Math.ceil(need * 1.5 / 4096) * 4096; }
      gl.bufferData(gl.ARRAY_BUFFER, B.size, gl.DYNAMIC_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * STRIDE);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    }

    /* the depth of the picture so far (slot 0 the world's, 1 the hands'), copied out of the target being drawn */
    function depth(slot        , src     , w        , h        )          {
      if (V.failed || !src) return false;
      const T = V.d[slot] = target(V.d[slot], w, h, 'depth'); if (!T.ok) return false;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, src); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.fb);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, src); T.have = true; return true;
    }

    /* the part of the picture the nodes reach, in its own pixels, the widest of them, and whether any of it bends light */
    function reach(v     , nodes              , n        , R     )       {
      const e = v.eye, f = v.focal, w2 = v.w / 2, h2 = v.h / 2;
      for (let i = 0; i < n; i++) {
        const o = i * STRIDE, x = nodes[o] - e[0], y = nodes[o + 1] - e[1], z = nodes[o + 2] - e[2], s = nodes[o + 3] + (v.glass || 0);
        const d = x * v.F[0] + y * v.F[1] + z * v.F[2]; if (d < -3 * s) continue;
        if (nodes[o + 9] !== 0) R.bend = true;
        if (d < .25 + 2 * s) { R.most = Infinity; R.x0 = R.y0 = 0; R.x1 = v.w; R.y1 = v.h; continue; }
        if (s * f / d > R.most) R.most = s * f / d;
        const px = w2 + f * (x * v.R[0] + y * v.R[1] + z * v.R[2]) / d, py = h2 + f * (x * v.U[0] + y * v.U[1] + z * v.U[2]) / d, r = 3.4 * s * f / d + 3;
        if (px - r < R.x0) R.x0 = px - r; if (px + r > R.x1) R.x1 = px + r; if (py - r < R.y0) R.y0 = py - r; if (py + r > R.y1) R.y1 = py + r;
      }
    }

    /* ONE PICTURE'S AIR. `v`: the target (fb), its size (w, h), the eye and its axes (eye, R, U, F; eye2 the hands'), its
       half-angles' tangents (tanX, tanY), its focal length (px), its depths (z: [[a, b] or null, the same for the hands]), the
       format of its colour (fmt, type), how many tiles of the grain a metre of air is (tiles) and how the eye stands to it (mix, place, cuts: gun-gas.ts seen), a telescope's front glass (glass, m, over 4), a flame's light in the picture's
       (fire), how near the eye the grain goes (near: [m, m]), where bodies have carried the air (wake: air-wake.ts); `nodes`, n of them; `flames`, m. */
    function draw(v     , nodes              , n        , flames               , m         )          {
      if (n < 2 && !(m  > 1) || !programs()) return false;
      const R      = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity, most: 0, bend: false };
      reach(v, nodes, n, R); if (m) reach(v, flames , m, R);
      R.x0 = Math.max(0, Math.floor(R.x0)); R.y0 = Math.max(0, Math.floor(R.y0)); R.x1 = Math.min(v.w, Math.ceil(R.x1)); R.y1 = Math.min(v.h, Math.ceil(R.y1));
      if (!(R.x1 > R.x0 && R.y1 > R.y0)) return false;
      const sc = v.scale || (v.w * v.h > 1.6e6 ? 2 : 1), cs = v.coarse || 4 * sc, ws = 2 * cs, most = R.most;
      const size = (k        ) => [Math.ceil(v.w / k), Math.ceil(v.h / k)], A = V.air = target(V.air, size(sc)[0], size(sc)[1], 'air', gl.RGBA16F, gl.HALF_FLOAT), C = V.coarse = target(V.coarse, size(cs)[0], size(cs)[1], 'coarse', gl.RGBA16F, gl.HALF_FLOAT), W = most > 2 * ws ? V.widest = target(V.widest, size(ws)[0], size(ws)[1], 'coarse', gl.RGBA16F, gl.HALF_FLOAT) : null, B = V.back = target(V.back, v.w, v.h, 'copy', v.fmt, v.type), Fi = m ? V.fire = target(V.fire, size(sc)[0], size(sc)[1], 'fire', gl.RGBA16F, gl.HALF_FLOAT) : null;
      if (V.failed) { gl.bindFramebuffer(gl.FRAMEBUFFER, v.fb); return false; }
      grain();
      /* the picture as it stands, for the smoke to be seen through and the hot air to bend */
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, v.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, B.fb);
      const x0 = Math.max(0, R.x0 - 20), y0 = Math.max(0, R.y0 - 20), x1 = Math.min(v.w, R.x1 + 20), y1 = Math.min(v.h, R.y1 + 20);
      gl.blitFramebuffer(x0, y0, x1, y1, x0, y0, x1, y1, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      const U = host.units || [21, 22, 23, 24, 25, 26, 27, 28, 29], unit = (k        , t     , kind = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(kind, t); };
      const z1 = v.z[0], z2 = v.z[1], NONE = 1e8, shapes = (P     , buf     , count        , T     , k        , from        , to        ) => {      // (from, to: the buffers it stands between: how many of the picture's pixels to one of theirs)
        gl.bindFramebuffer(gl.FRAMEBUFFER, T.fb); gl.viewport(0, 0, size(k)[0], size(k)[1]);
        gl.scissor(Math.max(0, Math.floor(R.x0 / k) - 2), Math.max(0, Math.floor(R.y0 / k) - 2), Math.ceil((R.x1 - R.x0) / k) + 5, Math.ceil((R.y1 - R.y0) / k) + 5);
        gl.clear(gl.COLOR_BUFFER_BIT); if (count < 2) return;
        const u = P.u; gl.useProgram(P.p);
        gl.uniform3fv(u.uEye, v.eye); gl.uniform3fv(u.uEye2, v.eye2 || v.eye); gl.uniform3fv(u.uR, v.R); gl.uniform3fv(u.uU, v.U); gl.uniform3fv(u.uF, v.F);
        gl.uniform4f(u.uLens, v.tanX, v.tanY, k / v.focal, v.glass || 0); gl.uniform4f(u.uBand, from ? 2 * from / v.focal : -2, from ? 3.2 * from / v.focal : -1, 2 * to / v.focal, 3.2 * to / v.focal); gl.uniform1f(u.uSoft, from ? 1 : 0);
        gl.uniform2f(u.uOff, size(k)[0] * k / v.w, size(k)[1] * k / v.h);
        unit(1, z1 ? V.d[0].tex : null); unit(2, z2 ? V.d[1].tex : null); unit(3, V.grain, gl.TEXTURE_3D);
        gl.uniform1i(u.uD1, 1); gl.uniform1i(u.uD2, 2); gl.uniform1i(u.uGrain, 3); gl.uniform1f(u.uGrainOn, V.grain && !from ? 1 : 0); if (u.uTiles) { gl.uniform1f(u.uTiles, v.tiles || 0); gl.uniform3fv(u.uAt, v.eye); const w = v.wake; unit(4, w ? w.tex : B.tex); gl.uniform1i(u.uWake, 4); gl.uniform4f(u.uWakeW, w ? w.x : 0, w ? w.y : 0, w ? w.k : 0, w ? 1 : 0); }
        gl.uniform4f(u.uDk, z1 ? z1[0] : 0, z1 ? z1[1] : 0, z2 ? z2[0] : 0, z2 ? z2[1] : 0); gl.uniform4f(u.uDon, z1 ? 1 : 0, z2 ? 1 : 0, k, k / v.focal);
        gl.uniform2f(u.uNear, v.near ? v.near[0] : .5, v.near ? v.near[1] : 1.5);
        if (u.uBend) gl.uniform1f(u.uBend, v.focal * v.focal);
        gl.bindVertexArray(buf.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count - 1);
      };
      if (n > 1) send(V.air_, nodes, n); if (Fi) send(V.fire_, flames , m );
      const deeps = (u     , at          ) => { gl.uniform1i(u.uD1n, at[0]); gl.uniform1i(u.uD2n, at[1]); gl.uniform1f(u.uWorldD, z1 ? 1 : 0); gl.uniform1f(u.uHandsD, z2 ? 1 : 0); gl.uniform4f(u.uDkn, z1 ? z1[0] : 0, z1 ? z1[1] : 0, z2 ? z2[0] : 0, z2 ? z2[1] : 0); };
      if (v.only !== 2) shapes(V.pr.air, V.air_, n, A, sc, 0, cs);
      if (v.only !== 1) {
        if (W) shapes(V.pr.wide, V.air_, n, W, ws, ws, NONE);
        shapes(V.pr.wide, V.air_, n, C, cs, cs, W ? ws : NONE);
        if (W && n > 1) {
          const u = V.pr.raise.u; gl.useProgram(V.pr.raise.p); deeps(u, [1, 2]); unit(U[4], W.tex); unit(U[6], W.tex2); unit(U[8], W.tex3); gl.uniform1i(u.uAirC, U[4]); gl.uniform1i(u.uAirG, U[6]); gl.uniform1i(u.uAirH, U[8]);      // (no slot but its own: the light's are left as they are)
          gl.uniform4f(u.uSzC, 1 / W.w, 1 / W.h, ws, 1); gl.uniform2f(u.uLast, size(ws)[0] - 1, size(ws)[1] - 1); gl.uniform1f(u.uStep, cs); gl.bindVertexArray(V.tri); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); for (const k of [U[4], U[6], U[8]]) unit(k, null);
        }
      }
      if (Fi) shapes(V.pr.fire, V.fire_, m , Fi, sc, 0, NONE);
      /* and laid over the picture, once */
      gl.bindFramebuffer(gl.FRAMEBUFFER, v.fb); gl.viewport(0, 0, v.w, v.h); gl.scissor(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); gl.disable(gl.BLEND);
      const P = V.pr.lay, u = P.u; gl.useProgram(P.p); host.setLit(P, v);
      unit(U[0], A.tex); unit(U[1], B.tex); unit(U[2], Fi ? Fi.tex : null); unit(U[3], z2 ? V.d[1].tex : null); unit(U[4], C.tex); unit(U[5], z1 ? V.d[0].tex : null); unit(U[6], C.tex2); unit(U[7], V.grain, gl.TEXTURE_3D); unit(U[8], C.tex3);
      gl.uniform1i(u.uAirG, U[6]); gl.uniform1i(u.uAirH, U[8]); gl.uniform1f(u.uMixL, v.mix || 0); gl.uniform3fv(u.uPlace, v.place || [0, 0, 0]); gl.uniform3fv(u.uCut, v.cuts || [0, 0, .28]); gl.uniform1i(u.uGrainL, U[7]); gl.uniform2f(u.uGr, V.grain ? v.tiles || 0 : 0, 1 / v.focal); gl.uniform4fv(u.uTone, tone); gl.uniform3fv(u.uDeep, deep);
      gl.uniform1i(u.uAir, U[0]); gl.uniform1i(u.uBack, U[1]); gl.uniform1i(u.uFireT, U[2]); deeps(u, [U[5], U[3]]); gl.uniform1i(u.uAirC, U[4]); gl.uniform4f(u.uSzC, 1 / C.w, 1 / C.h, cs, 1); gl.uniform2f(u.uLast, size(cs)[0] - 1, size(cs)[1] - 1);
      gl.uniform4f(u.uSz, 1 / A.w, 1 / A.h, sc, R.bend ? 1 : 0); gl.uniform4f(u.uBk, 1 / B.w, 1 / B.h, Fi ? 1 : 0, v.fire || 1);
      gl.uniform3fv(u.uAirE, v.eye); gl.uniform3fv(u.uAirX, v.R); gl.uniform3fv(u.uAirY, v.U); gl.uniform3fv(u.uAirZ, v.F); gl.uniform4f(u.uAirT, v.tanX, v.tanY, 1 / v.w, 1 / v.h);
      gl.uniform3fv(u.uDust, v.dust || [.5, .42, .32]);
      gl.bindVertexArray(V.tri); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(null); gl.disable(gl.SCISSOR_TEST);
      for (const k of [1, 2, 4].concat(U)) unit(k, null); unit(3, null, gl.TEXTURE_3D); unit(U[7], null, gl.TEXTURE_3D); gl.activeTexture(gl.TEXTURE0);
      gl.enable(gl.DEPTH_TEST);
      V.n = n; V.rect = [R.x0, R.y0, R.x1, R.y1]; V.bend = R.bend; V.scale = sc;
      return true;
    }
    return { draw, depth, state: V, ready: () => !!programs() };
  }
  root.CinderAirPass = { make, STRIDE, tone, deep };
  if (typeof module !== 'undefined') module.exports = root.CinderAirPass;
})(typeof globalThis !== 'undefined' ? globalThis : this);
