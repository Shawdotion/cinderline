/* GENERATED from src/air-models.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Air & Home Front 4.1 — the aircraft, the carrier, the airfield and the people on them, as meshes.

   Built from the shapes they are made of: a fuselage lofted through its cross-sections from the nose cone
   to the jet pipe, wings cut to their planform with a real thickness, a fin, stabilators, ailerons and
   rudders as separate parts on their hinge lines so that they can be seen moving when the pilot checks
   them, the gear that folds away, the canopy that opens, the rotors that turn. A carrier's hull, its deck
   with its catapults and wires and the lines painted on it, its island; an airfield's runway, taxiways,
   shelters, tower; and the men and women on them in their coloured jerseys.

   World units are metres, y up. A model's parts are meshes in their own frames with a pivot and an axis,
   which the viewer (air-view.js) turns. Presentation only. */
(function(root){
'use strict';

/* ---- a mesh builder ------------------------------------------------------------------------------- */
function hex(c     ){if(Array.isArray(c))return c;const h=c.replace('#','');return[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255,h.length>=8?parseInt(h.slice(6,8),16)/255:1];}
const sub=(a     ,b     )=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a     ,b     )=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a     ,k     )=>[a[0]*k,a[1]*k,a[2]*k];
const cross=(a     ,b     )=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=(a     )=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];};
class Mesh{                                                                                
 constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.i=[];}
 vert(p     ,n     ,c     ,u      ){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(c[0],c[1],c[2],c[3]==null?1:c[3]);this.u.push(u?u[0]:0,u?u[1]:0);return this.p.length/3-1;}
 tri(a     ,b     ,c     ,col     ,flat      ){
  const n=norm(cross(sub(b,a),sub(c,a)));
  const i=this.vert(a,n,col),j=this.vert(b,n,col),k=this.vert(c,n,col);this.i.push(i,j,k);
 }
 quad(a     ,b     ,c     ,d     ,col     ){this.tri(a,b,c,col);this.tri(a,c,d,col);}
 /* An oriented box: centre, half-sizes along its own x/y/z, and the three axes. */
 box(c     ,h     ,col     ,ax      ,ay      ,az      ){
  ax=ax||[1,0,0];ay=ay||[0,1,0];az=az||[0,0,1];
  const P=(sx     ,sy     ,sz     )=>add(add(add(c,mul(ax,sx*h[0])),mul(ay,sy*h[1])),mul(az,sz*h[2]));
  const v=[P(-1,-1,-1),P(1,-1,-1),P(1,1,-1),P(-1,1,-1),P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1)];
  const f=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,4,7,3]];
  for(const q of f)this.quad(v[q[0]],v[q[1]],v[q[2]],v[q[3]],col);
  return this;
 }
 /* A cylinder (or cone) from a to b, radii r0 and r1, `seg` sides, smooth-shaded. */
 cyl(a     ,b     ,r0     ,r1     ,col     ,seg     ,caps      ){
  seg=seg||12;const ax=norm(sub(b,a));let up=Math.abs(ax[1])<.9?[0,1,0]:[1,0,0];const u=norm(cross(ax,up)),v=cross(u,ax);
  const ring=(c     ,r     )=>{const out=[];for(let k=0;k<=seg;k++){const t=k/seg*Math.PI*2,dir=add(mul(u,Math.cos(t)),mul(v,Math.sin(t)));out.push({p:add(c,mul(dir,r)),n:dir});}return out;};
  const A=ring(a,r0),B=ring(b,r1);const base=this.p.length/3;
  for(let k=0;k<=seg;k++){this.vert(A[k].p,A[k].n,col);this.vert(B[k].p,B[k].n,col);}
  for(let k=0;k<seg;k++){const i=base+k*2;this.i.push(i,i+2,i+1,i+1,i+2,i+3);}
  if(caps){for(const [ring2,c,s] of [[A,a,-1],[B,b,1]]){const ci=this.vert(c,mul(ax,s),col);const st=this.p.length/3;for(let k=0;k<=seg;k++)this.vert(ring2[k].p,mul(ax,s),col);for(let k=0;k<seg;k++)s>0?this.i.push(ci,st+k,st+k+1):this.i.push(ci,st+k+1,st+k);}}
  return this;
 }
 /* A body lofted through cross-sections along x: each section {x, y (centre height), w (half-width),
    h (half-height), sq (squareness 0 round .. 1 boxy)}. */
 loft(sections     ,col     ,seg     ,colFn      ,half      ){
  seg=seg||18;const span=half?Math.PI:Math.PI*2;
  const ringOf=(s     )=>{const out=[];for(let k=0;k<=seg;k++){const t=k/seg*span,c=Math.cos(t),sn=Math.sin(t);
   const e=2/(2+(s.sq||0)*6),cy=Math.sign(c)*Math.pow(Math.abs(c),e),sy=Math.sign(sn)*Math.pow(Math.abs(sn),e);
   out.push([s.x,(s.y||0)+sy*s.h,cy*s.w]);}return out;};
  const rings=sections.map(ringOf);
  const base=this.p.length/3;
  for(let r=0;r<rings.length;r++){
   for(let k=0;k<=seg;k++){
    const p=rings[r][k];
    const prev=rings[Math.max(0,r-1)][k],next=rings[Math.min(rings.length-1,r+1)][k];
    const along=norm(sub(next,prev)),around=half?norm(sub(rings[r][Math.min(seg,k+1)],rings[r][Math.max(0,k-1)])):norm(sub(rings[r][(k+1)%seg],rings[r][(k+seg-1)%seg]));
    let n=norm(cross(around,along));
    /* Point outward. */
    const s=sections[r],out=[0,p[1]-(s.y||0),p[2]];if(n[1]*out[1]+n[2]*out[2]<0)n=mul(n,-1);
    this.vert(p,n,colFn?colFn(s,k/seg,p):col);
   }
  }
  for(let r=0;r<rings.length-1;r++)for(let k=0;k<seg;k++){const a=base+r*(seg+1)+k,b=a+seg+1;this.i.push(a,b,a+1,a+1,b,b+1);}
  return this;
 }
 /* A flat part (wing, fin, stabilator): a planform polygon in its own (u,v) plane, given thickness,
    placed by an origin and two axes; the thickness along their cross product. */
 slab(pts     ,thick     ,col     ,o     ,au     ,av     ){
  o=o||[0,0,0];au=au||[1,0,0];av=av||[0,0,1];const an=norm(cross(au,av));
  const P=(p     ,s     )=>add(add(add(o,mul(au,p[0])),mul(av,p[1])),mul(an,s*(p[2]!=null?p[2]:thick)/2));
  const top=pts.map((p     )=>P(p,1)),bot=pts.map((p     )=>P(p,-1));
  for(let k=1;k<pts.length-1;k++){this.tri(top[0],top[k],top[k+1],col);this.tri(bot[0],bot[k+1],bot[k],col);}
  for(let k=0;k<pts.length;k++){const j=(k+1)%pts.length;this.quad(top[k],bot[k],bot[j],top[j],col);}
  return this;
 }
 sphere(c     ,r     ,col     ,seg     ,squash      ){
  seg=seg||10;const base=this.p.length/3,sq=squash||[1,1,1];
  for(let a=0;a<=seg;a++)for(let b=0;b<=seg*2;b++){const th=a/seg*Math.PI,ph=b/(seg*2)*Math.PI*2;const n=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];
   this.vert([c[0]+n[0]*r*sq[0],c[1]+n[1]*r*sq[1],c[2]+n[2]*r*sq[2]],norm([n[0]/sq[0],n[1]/sq[1],n[2]/sq[2]]),col);}
  for(let a=0;a<seg;a++)for(let b=0;b<seg*2;b++){const i=base+a*(seg*2+1)+b,j=i+seg*2+1;this.i.push(i,j,i+1,i+1,j,j+1);}
  return this;
 }
 /* A flat quad on the ground (y up) with texture coordinates, for painted marks and runways. */
 decal(x0     ,z0     ,x1     ,z1     ,y     ,col     ,uv     ){const n=[0,1,0];const a=this.vert([x0,y,z0],n,col,uv?[uv[0],uv[1]]:[0,0]),b=this.vert([x1,y,z0],n,col,uv?[uv[2],uv[1]]:[1,0]),c=this.vert([x1,y,z1],n,col,uv?[uv[2],uv[3]]:[1,1]),d=this.vert([x0,y,z1],n,col,uv?[uv[0],uv[3]]:[0,1]);this.i.push(a,c,b,a,d,c);return this;}
 merge(m     ){const base=this.p.length/3;this.p.push(...m.p);this.n.push(...m.n);this.c.push(...m.c);this.u.push(...m.u);for(const i of m.i)this.i.push(i+base);return this;}
}

/* ---- aircraft -------------------------------------------------------------------------------------- */
/* Each aircraft: a body mesh and its moving parts. Parts: {name, mesh, pivot:[x,y,z], axis:[x,y,z]} in the
   aircraft's frame: x forward, y up, z right. */
const PAL     ={
 blue:{skin:'#7e8a93',dark:'#5f6a72',belly:'#a3adb3',canopy:'#24323c',glass:'#2d3f4c'},
 red:{skin:'#8a8a7b',dark:'#6a6a5d',belly:'#b0ae9d',canopy:'#2a3330',glass:'#334036'},
 navy:{skin:'#8c949a',dark:'#6c757c',belly:'#b4bbc0',canopy:'#24323c',glass:'#2d3f4c'},
 hog:{skin:'#6d7569',dark:'#52594f',belly:'#8b9287',canopy:'#24323c',glass:'#2d3f4c'},
 helo:{skin:'#4e5642',dark:'#3d4434',belly:'#5c6450',canopy:'#1f2a2a',glass:'#2b3a3a'},
 helored:{skin:'#5f6248',dark:'#4a4c38',belly:'#70745a',canopy:'#1f2a2a',glass:'#2b3a3a'}
};
/* A man in a seat, as much of him as shows above the sill: the helmet, its visor, the shoulders and the
   harness. `at` is where his head is. */
function seated(helmet      ,at      ){
 const m=new Mesh(),a=at||[0,0,0];
 m.sphere(a,.17,hex(helmet||'#c9c9c0'),8);
 m.sphere([a[0]+.07,a[1]-.01,a[2]],.135,hex('#14181b'),7,[.6,.75,1.1]);
 m.box([a[0]-.05,a[1]-.32,a[2]],[.13,.14,.24],hex('#5d6a4c'));
 m.box([a[0]+.02,a[1]-.3,a[2]+.12],[.1,.12,.025],hex('#2c2c28'));m.box([a[0]+.02,a[1]-.3,a[2]-.12],[.1,.12,.025],hex('#2c2c28'));
 return m;
}
function wheel(m     ,c     ,r     ,w     ,col      ){m.cyl([c[0],c[1],c[2]-w/2],[c[0],c[1],c[2]+w/2],r,r,col||hex('#1d1f20'),14,true);m.cyl([c[0],c[1],c[2]-w/2-.005],[c[0],c[1],c[2]+w/2+.005],r*.55,r*.55,hex('#8a8f92'),10,true);}
/* A delta-ish fighter: the Viper (and, with two fins, the red side's and the carrier's). */
function fighter(opts     ){
 const P=PAL[opts.pal||'blue'],skin=hex(P.skin),dark=hex(P.dark),belly=hex(P.belly);
 const body=new Mesh(),L=opts.len||15;
 const twin=!!opts.twin;
 const S=[ // x, y, w, h, sq
  {x:L*.5,y:0,w:.02,h:.02},{x:L*.47,y:.05,w:.28,h:.28},{x:L*.4,y:.12,w:.48,h:.5},{x:L*.3,y:.22,w:.6,h:.62},
  {x:L*.18,y:.2,w:.72,h:.68,sq:.3},{x:L*.05,y:.1,w:.9,h:.62,sq:.5},{x:-L*.1,y:.05,w:twin?1.15:.92,h:.6,sq:.55},
  {x:-L*.28,y:.08,w:twin?1.1:.82,h:.55,sq:.5},{x:-L*.42,y:.08,w:.62,h:.5,sq:.2},{x:-L*.48,y:.08,w:.55,h:.48}];
 body.loft(S,skin,20,(s     ,t     ,p     )=>p[1]<(s.y||0)-s.h*.35?belly:skin);
 /* The intake under the fuselage. */
 body.loft([{x:L*.12,y:-.55,w:.42,h:.3,sq:.6},{x:L*.02,y:-.5,w:.45,h:.32,sq:.6},{x:-L*.15,y:-.35,w:.45,h:.3,sq:.6}],dark,12);
 body.cyl([L*.125,-.55,0],[L*.12,-.55,0],.36,.36,hex('#111'),12,true);
 /* The jet pipe and its nozzle petals. */
 body.cyl([-L*.47,.08,0],[-L*.53,.08,0],.5,.44,hex('#3a3a38'),14,false);
 body.cyl([-L*.5,.08,0],[-L*.51,.08,0],.42,.38,hex('#1a1612'),14,true);
 /* The wings: a cropped delta with a strake running forward along the fuselage. */
 const wingCol=skin;
 for(const sd of [1,-1]){
  const pts=[[L*.12,.45*sd],[ -L*.05,.9*sd],[-L*.22,(opts.span||4.8)*sd],[-L*.31,(opts.span||4.8)*sd],[-L*.32,.8*sd],[-L*.1,.5*sd]];
  body.slab(pts.map(p=>[p[0],p[1]]),.12,wingCol,[0,.0,0],[1,0,0],[0,0,1]);
  /* Strake. */
  body.slab([[L*.32,.35*sd],[L*.12,.7*sd],[-L*.02,.75*sd],[L*.05,.4*sd]],.08,wingCol,[0,.08,0],[1,0,0],[0,0,1]);
  /* A missile on each tip and a bomb under each wing. */
  body.cyl([-L*.15,.05,(opts.span||4.8)*sd+.12*sd],[-L*.35,.05,(opts.span||4.8)*sd+.12*sd],.065,.065,hex('#d7d7d0'),8,true);
  body.cyl([-L*.03,-.35,2.4*sd],[-L*.18,-.35,2.4*sd],.18,.18,hex('#5a5f52'),10,true);
  body.box([-L*.1,-.18,2.4*sd],[.6,.12,.03],dark);
 }
 const parts=[];
 const span=opts.span||4.8;
 /* Ailerons/flaperons on the trailing edge. */
 for(const sd of [1,-1]){
  const m=new Mesh();m.slab([[0,0],[0,(span-1)*sd],[-.9,(span-1)*sd],[-.9,0]],.08,dark,[0,0,0],[1,0,0],[0,0,1]);
  parts.push({name:sd>0?'aileronR':'aileronL',mesh:m,pivot:[-L*.3,0,.95*sd],axis:[0,0,1]});
 }
 /* Stabilators: all-moving. */
 for(const sd of [1,-1]){
  const m=new Mesh();m.slab([[.6,0],[-.3,(opts.stab||2.6)*sd],[-1.1,(opts.stab||2.6)*sd],[-1.3,0]],.08,skin,[0,0,0],[1,0,0],[0,0,1]);
  parts.push({name:sd>0?'stabR':'stabL',mesh:m,pivot:[-L*.43,.05,.75*sd],axis:[0,0,1]});
 }
 /* Fin(s) and rudder(s). */
 const fins=twin?[[.75,.32],[-.75,-.32]]:[[0,0]];
 for(const [z,cant] of fins){
  const ay=norm([0,1,cant]);
  const fin=new Mesh();fin.slab([[-L*.15,0],[-L*.3,3.1],[-L*.37,3.1],[-L*.41,0]],.12,skin,[0,.5,z],[1,0,0],ay);
  body.merge(fin);
  const rud=new Mesh();rud.slab([[0,.2],[0,2.6],[-.8,2.7],[-.9,.2]],.08,dark,[0,0,0],[1,0,0],ay);
  parts.push({name:'rudder'+(z>0?'R':z<0?'L':''),mesh:rud,pivot:[-L*.41,.5,z],axis:ay});
 }
 /* The canopy: a bubble on a hinge at its back. */
 const can=new Mesh();
 can.loft([{x:1.6,y:.0,w:.05,h:.05},{x:1.2,y:0,w:.38,h:.42},{x:.3,y:0,w:.45,h:.62},{x:-.6,y:0,w:.42,h:.55},{x:-1.4,y:0,w:.25,h:.22}],[...hex(P.glass).slice(0,3),.45],16,null,true);
 parts.push({name:'canopy',mesh:can,pivot:[L*.28-1.4,.72,0],axis:[0,0,1],offset:[1.4,0,0],glass:true});
 /* The seat, and the pilot in it: a part, because he is not in it for the walk-round. */
 body.box([L*.28-.2,.75,0],[.25,.35,.25],hex('#2a2a2a'));
 parts.push({name:'pilot',mesh:seated(opts.helmet),pivot:[L*.28,1.05,0],axis:[0,1,0],pilot:true});
 /* Gear: nose and mains, each a strut and its wheels, folding forward or inward. */
 const ng=new Mesh();ng.cyl([0,0,0],[0,-1.35,0],.06,.06,hex('#b7bcc0'),8,true);wheel(ng,[0,-1.4,0],.24,.16);
 parts.push({name:'gearN',mesh:ng,pivot:[L*.33,-.45,0],axis:[0,0,1],gear:true});
 for(const sd of [1,-1]){const mg=new Mesh();mg.cyl([0,0,0],[0,-1.25,.15*sd],.08,.08,hex('#b7bcc0'),8,true);wheel(mg,[0,-1.32,.15*sd],.36,.24);
  parts.push({name:sd>0?'gearR':'gearL',mesh:mg,pivot:[-L*.08,-.5,1.05*sd],axis:[1,0,0],gear:true,fold:sd});}
 if(opts.hook){const hk=new Mesh();hk.cyl([0,0,0],[-2.2,0,0],.05,.05,hex('#d9c045'),6,true);parts.push({name:'hook',mesh:hk,pivot:[-L*.42,-.2,0],axis:[0,0,1],hook:true});}
 return{body,parts,len:L,gearH:2.15,nozzle:[-L*.52,.08,0],engines:[[-L*.52,.08,0]],cockpit:[L*.28,1.05,0],wingtips:[[-L*.26,0,span+.15],[-L*.26,0,-span-.15]],kind:'jet'};
}
/* The attack jet: straight wings, two engines on the back of the fuselage, two fins, a big gun. */
function hog(opts     ){
 const P=PAL[opts.pal||'hog'],skin=hex(P.skin),dark=hex(P.dark),belly=hex(P.belly);
 const body=new Mesh(),L=16.3;
 body.loft([{x:8.1,y:.2,w:.05,h:.05},{x:7.6,y:.25,w:.5,h:.55},{x:6.2,y:.4,w:.75,h:.85,sq:.3},{x:4,y:.4,w:.85,h:.9,sq:.45},{x:0,y:.3,w:.85,h:.85,sq:.5},
  {x:-4,y:.35,w:.62,h:.7,sq:.4},{x:-7,y:.5,w:.35,h:.4},{x:-8,y:.55,w:.2,h:.2}],skin,18,(s     ,t     ,p     )=>p[1]<(s.y||0)-s.h*.3?belly:skin);
 body.cyl([8.1,.15,0],[9,.15,0],.08,.06,hex('#222'),8,true);
 for(const sd of [1,-1]){
  body.slab([[1.2,.8*sd],[1.2,8.8*sd],[-.6,8.8*sd],[-1.3,.8*sd]],.28,skin,[0,-.2,0],[1,0,0],[0,0,1]);
  /* The engine pods high on the rear fuselage. */
  body.cyl([-2.6,1.45,.95*sd],[-5.6,1.45,.95*sd],.62,.55,dark,14,true);
  body.cyl([-2.6,1.45,.95*sd],[-2.55,1.45,.95*sd],.5,.5,hex('#111'),12,true);
  body.box([-4.1,1.0,.6*sd],[1.2,.25,.12],dark);
  /* Bombs and rockets under the wings. */
  for(const z of [2.6,3.6,4.8]){body.cyl([1,-.7,z*sd],[-1.4,-.7,z*sd],.17,.17,hex('#56604a'),8,true);body.box([0,-.42,z*sd],[.5,.12,.03],dark);}
 }
 const parts=[];
 for(const sd of [1,-1]){const m=new Mesh();m.slab([[0,0],[0,4.2*sd],[-.8,4.2*sd],[-.8,0]],.12,dark,[0,0,0],[1,0,0],[0,0,1]);parts.push({name:sd>0?'aileronR':'aileronL',mesh:m,pivot:[-1.25,-.2,4.4*sd],axis:[0,0,1]});}
 for(const sd of [1,-1]){const m=new Mesh();m.slab([[0,0],[0,2.4*sd],[-.6,2.4*sd],[-.6,0]],.1,skin,[0,0,0],[1,0,0],[0,0,1]);parts.push({name:sd>0?'stabR':'stabL',mesh:m,pivot:[-6.8,.6,.2*sd],axis:[0,0,1]});}
 for(const sd of [1,-1]){body.slab([[.6,0],[-.2,2.8],[-1.2,2.8],[-1.4,0]],.12,skin,[-6.6,.4,2.6*sd],[1,0,0],[0,1,0]);
  const r=new Mesh();r.slab([[0,.2],[0,2.6],[-.5,2.6],[-.5,.2]],.08,dark,[0,0,0],[1,0,0],[0,1,0]);parts.push({name:'rudder'+(sd>0?'R':'L'),mesh:r,pivot:[-8,.4,2.6*sd],axis:[0,1,0]});}
 body.slab([[-6,0],[-6,2.6],[-6.8,2.6],[-6.8,0]],.12,skin,[0,.6,0],[1,0,0],[0,0,1]);
 const can=new Mesh();can.loft([{x:2.6,y:-.1,w:.05,h:.05},{x:2.2,y:-.05,w:.45,h:.5},{x:1,y:0,w:.5,h:.65},{x:0,y:0,w:.45,h:.45}],[...hex(P.glass).slice(0,3),.45],14,null,true);
 parts.push({name:'canopy',mesh:can,pivot:[4,1.05,0],axis:[0,0,1],glass:true});
 parts.push({name:'pilot',mesh:seated(),pivot:[5.4,1.4,0],axis:[0,1,0],pilot:true});
 const ng=new Mesh();ng.cyl([0,0,0],[0,-1.2,0],.07,.07,hex('#b7bcc0'),8,true);wheel(ng,[0,-1.25,0],.3,.2);parts.push({name:'gearN',mesh:ng,pivot:[6.8,-.5,.3],axis:[0,0,1],gear:true});
 for(const sd of [1,-1]){const mg=new Mesh();mg.cyl([0,0,0],[0,-1.0,0],.09,.09,hex('#b7bcc0'),8,true);wheel(mg,[0,-1.1,0],.4,.26);parts.push({name:sd>0?'gearR':'gearL',mesh:mg,pivot:[.6,-.5,3.2*sd],axis:[0,0,1],gear:true});}
 return{body,parts,len:L,gearH:2.02,engines:[[-5.65,1.45,.95],[-5.65,1.45,-.95]],nozzle:[-5.65,1.45,0],cockpit:[5.4,1.4,0],wingtips:[[0,-.2,8.9],[0,-.2,-8.9]],kind:'jet'};
}
/* Helicopters: a fuselage, the rotor head, the blades (a part that turns), the tail rotor. (Which side 7.238) Each its own way
   round, as battle-air.js now draws them (built, x forward, y up, z to starboard): `tail` the side its tail rotor is on (+1
   starboard: the UH-60's; -1 port: the AH-64's, the Mi-24's from the D, the Mi-8MT's and Mi-17's, as rotors.ts has the
   Mi-8), `cw` a main rotor turning clockwise seen from above (the Soviet and Russian designs'; the American ones turn
   anticlockwise). Every one had been drawn with its tail rotor to port and its rotor turning clockwise, a mirror image. */
function helicopter(opts     ){
 const P=PAL[opts.pal||'helo'],skin=hex(P.skin),dark=hex(P.dark);
 const body=new Mesh(),attack=!!opts.attack;
 if(attack){
  body.loft([{x:6.3,y:.3,w:.05,h:.05},{x:5.8,y:.35,w:.45,h:.6},{x:4.5,y:.55,w:.55,h:.95,sq:.4},{x:2,y:.6,w:.75,h:1.05,sq:.6},{x:-.5,y:.55,w:.8,h:1,sq:.6},{x:-2.5,y:.75,w:.35,h:.5},{x:-7.5,y:1.05,w:.2,h:.25},{x:-8.2,y:1.1,w:.15,h:.18}],skin,16);
  for(const sd of [1,-1]){body.slab([[1,.7*sd],[1,2.2*sd],[-.2,2.2*sd],[-.4,.7*sd]],.12,dark,[0,.3,0],[1,0,0],[0,0,1]);
   for(const z of [1.4,2.1]){body.cyl([1.1,.0,z*sd],[-.6,.0,z*sd],.17,.17,hex('#4a5040'),10,true);}}
  body.cyl([6.2,-.3,0],[6.9,-.3,0],.05,.05,hex('#222'),6,true);
  const c1     =new Mesh();c1.loft([{x:5.6,y:0,w:.05,h:.05},{x:5.2,y:.2,w:.4,h:.35},{x:3.9,y:.25,w:.45,h:.45},{x:2.8,y:.1,w:.4,h:.3}],[...hex(P.glass).slice(0,3),.6],14);body.merge(c1.p.length?c1:new Mesh());
 }else{
  body.loft([{x:5.2,y:.1,w:.05,h:.05},{x:4.8,y:.2,w:.7,h:.8},{x:3.4,y:.4,w:1.05,h:1.15,sq:.6},{x:0,y:.45,w:1.2,h:1.2,sq:.75},{x:-2.2,y:.6,w:.9,h:1,sq:.6},{x:-3.2,y:.9,w:.35,h:.45},{x:-8.6,y:1.2,w:.2,h:.25},{x:-9.3,y:1.3,w:.15,h:.18}],skin,16);
  body.box([0,-.2,1.21],[1.1,.65,.02],dark);body.box([0,-.2,-1.21],[1.1,.65,.02],dark);
  const c1=new Mesh();c1.loft([{x:4.9,y:.2,w:.05,h:.05},{x:4.6,y:.4,w:.65,h:.55},{x:3.6,y:.5,w:.9,h:.55}],[...hex(P.glass).slice(0,3),.6],12);body.merge(c1);
 }
 /* Rotor mast, the engines' cowling, the tail fin and the gear (skids or wheels). */
 body.cyl([0,1.4,0],[0,2.05,0],.14,.12,hex('#333'),8,true);
 body.loft([{x:1.4,y:1.4,w:.2,h:.1},{x:.8,y:1.5,w:.55,h:.3,sq:.5},{x:-1.4,y:1.45,w:.5,h:.3,sq:.5},{x:-2.2,y:1.35,w:.2,h:.15}],dark,12);
 const tl=attack?-8.1:-9.2;
 body.slab([[.6,0],[0,2.1],[-.6,2.1],[-.4,0]],.12,skin,[tl,1.0,0],[1,0,0],[0,1,0]);
 body.slab([[.3,0],[.3,1.4],[-.4,1.4],[-.4,0]],.08,skin,[tl+.8,1.2,0],[1,0,0],[0,0,1]);
 body.slab([[.3,0],[.3,-1.4],[-.4,-1.4],[-.4,0]],.08,skin,[tl+.8,1.2,0],[1,0,0],[0,0,1]);
 if(attack){wheel(body,[1.8,-.95,1.1],.3,.18);wheel(body,[1.8,-.95,-1.1],.3,.18);body.cyl([1.8,-.3,1.1],[1.8,-.95,1.1],.05,.05,hex('#888'),6);body.cyl([1.8,-.3,-1.1],[1.8,-.95,-1.1],.05,.05,hex('#888'),6);wheel(body,[-7.4,.55,0],.18,.12);}
 /* (the tankers) The transports stand on wheels, as the types they are drawn for do: skids belong to light helicopters.
    The H-60 class has two main wheels on struts under the cabin's front and a tail wheel under the tail cone, so it
    sits a few degrees tail-low; the Mi-8 class a nose pair and two mains on struts out from the cabin's sides. */
 else if(opts.gear==='tail'){
  for(const sd of [1,-1]){wheel(body,[2.6,-.79,1.35*sd],.32,.17);body.cyl([2.6,-.25,.9*sd],[2.6,-.79,1.27*sd],.06,.06,hex('#555'),6);body.cyl([2.0,-.15,.85*sd],[2.6,-.79,1.27*sd],.04,.04,hex('#555'),6);}
  wheel(body,[-6.6,-.45,0],.2,.11);body.cyl([-6.6,.92,0],[-6.6,-.45,0],.05,.05,hex('#555'),6);}
 else if(opts.gear==='tricycle'){
  wheel(body,[4.0,-.86,.2],.25,.12);wheel(body,[4.0,-.86,-.2],.25,.12);body.cyl([4.0,-.2,0],[4.0,-.86,0],.05,.05,hex('#555'),6);
  for(const sd of [1,-1]){wheel(body,[-.6,-.76,1.55*sd],.35,.19);body.cyl([-.6,-.2,1.0*sd],[-.6,-.76,1.45*sd],.06,.06,hex('#555'),6);body.cyl([.3,-.1,.95*sd],[-.6,-.76,1.45*sd],.04,.04,hex('#555'),6);}}
 else{for(const sd of [1,-1]){body.cyl([2.4,-1.05,1.15*sd],[-2.2,-1.05,1.15*sd],.06,.06,hex('#333'),6,true);body.cyl([1.6,-.5,.9*sd],[1.6,-1.05,1.15*sd],.05,.05,hex('#333'),6);body.cyl([-1.4,-.5,.9*sd],[-1.4,-1.05,1.15*sd],.05,.05,hex('#333'),6);}}
 const parts=[];
 /* The crew: in tandem in the gunship (the gunner in front and below), side by side in the transport. */
 {const crew=new Mesh();
  const seats=attack?[[4.6,.55,0],[3.3,.95,0]]:[[3.9,.55,.45],[3.9,.55,-.45]];
  for(const s of seats)crew.merge(seated(null,s));
  parts.push({name:'pilot',mesh:crew,pivot:[0,0,0],axis:[0,1,0],pilot:true});}
 const R=attack?7.3:8.2,blades=4;
 const rot=new Mesh();for(let k=0;k<blades;k++){const a=k/blades*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);rot.slab([[.25,0],[.25,R],[-.3,R],[-.3,0]].map(p=>[p[0],p[1]]),.05,hex('#1f2220'),[0,0,0],[ca,0,sa],[-sa,0,ca]);}
 /* (Through the blades 7.193) the hub on the mast, not on the blades: a rotor too fast to see is drawn as its blades'
    smear (rotor-look.ts), and the hub stays where it is */
 body.cyl([0,2.03,0],[0,2.26,0],.32,.2,hex('#2b2d2c'),10,true);
 /* (Through the blades 7.193) each turning part's own facts, for rotor-look.ts: its blades, their chord and where they
    begin (share of R), blade 0's direction in the model's frame, and its speed at full (rpm: the H-60's 258 and 1,190,
    the AH-64's 289 and 1,403) */
 parts.push({name:'rotor',mesh:rot,pivot:[0,2.08,0],axis:[0,opts.cw?-1:1,0],rotor:true,radius:R,look:{blades,R,chord:.55,root:.04,e:[0,0,1],rpm:attack?289:258}});
 const tr=new Mesh();for(let k=0;k<4;k++){const a=k/4*Math.PI*2;tr.slab([[.08,0],[.08,1.2],[-.08,1.2],[-.08,0]],.03,hex('#1f2220'),[0,0,0],[Math.cos(a),Math.sin(a),0],[-Math.sin(a),Math.cos(a),0]);}
 parts.push({name:'tailrotor',mesh:tr,pivot:[tl,1.9,.32*(opts.tail||1)],axis:[0,0,1],rotor:true,radius:1.2,look:{blades:4,R:1.2,chord:.16,root:.05,e:[0,1,0],rpm:attack?1403:1190}});
 return{body,parts,len:attack?14.6:15.4,gearH:attack?1.25:1.1,engines:[[-1.5,1.5,.4],[-1.5,1.5,-.4]],cockpit:attack?[4.4,.95,0]:[4,.9,.45],wingtips:[[0,1,R],[0,1,-R]],kind:'helo',rotorR:R};
}
/* ---- (Eyes out) the jets and the transports, built to their own shapes and sizes ------------------------------------
   Until now three fighters were one parametric delta stretched to three lengths, the Su-25 was an A-10 painted red, and
   the paradrop transports were small fighters drawn twice the size. Each is now built from what it is: its fuselage lofted
   through its own sections, its wing cut to its planform (sweep, taper, dihedral) at its span, its tail as it is arranged,
   its engines where they are, its canopy over its pilot, at its published length, span and height (the makers' and the
   standard references' figures; the sections between them are drawn to the photographs, EST). Frame: x forward, y up, z to
   the right (starboard); metres; the origin near the middle of the aircraft, gearH above the ground on its wheels. (On the
   scope, S3: the battle's ground is handed the other way, and battle-air.js turns its copy of each jet over side for
   side once, overSide, so that what is built to starboard here is drawn to starboard there: the A-10's gun to port.) */
const RAD=Math.PI/180;
/* a wing, a tailplane or a fin, both sides or one: its root and its tip (the leading edge's station along x, and the
   chord), its span from root to tip, laid out from the point o (y, and z of the root) at a dihedral (a fin: its cant from
   the upright, `fin`), thick in metres; `sides` [1,-1] for a pair */
function surface(m     ,{root,tip,span,y,z0,dih=0,thick=.15,col,sides=[1,-1],fin=false,cant=0}     ){
 for(const s of sides){
  let av,o;
  if(fin){av=[0,Math.cos(cant*RAD),s*Math.sin(cant*RAD)];o=[0,y,s*z0];}
  else{av=[0,Math.sin(dih*RAD),s*Math.cos(dih*RAD)];o=[0,y,s*z0];}
  const pts=[[root.le,0],[tip.le,span],[tip.le-tip.c,span],[root.le-root.c,0]];
  m.slab(pts.map(p=>[p[0],p[1]]),thick,col,o,[1,0,0],av);
 }
 return m;
}
/* a moving surface as a part: a slab of its own on its hinge line (the trailing edge it hangs from), one side */
function hinged(name     ,{span,chord,y,z0,dih=0,col,side,thick=.06,x}     ){
 const m=new Mesh(),av=[0,Math.sin(dih*RAD),side*Math.cos(dih*RAD)];
 m.slab([[0,0],[0,span],[-chord,span],[-chord,0]],thick,col,[0,0,0],[1,0,0],av);
 return{name,mesh:m,pivot:[x,y,side*z0],axis:[0,0,1]};
}
/* (In his hands 7.370) a member of a frame: a band through `pts`, `out` the way out of the glass at each, `acr` the way
   across the band, `wide` across it and `thick` through the glass (half each side of it): its outside face in co, its
   inside face and its edges in ci */
function frameBand(m     ,pts     ,out     ,acr     ,wide        ,thick        ,co     ,ci     ){
 const C=(i        ,a        ,b        )=>add(add(pts[i],mul(acr[i],a*wide/2)),mul(out[i],b*thick/2));
 for(let i=0;i<pts.length-1;i++){
  const j=i+1;
  m.quad(C(i,-1,1),C(i,1,1),C(j,1,1),C(j,-1,1),co);
  m.quad(C(i,1,-1),C(i,-1,-1),C(j,-1,-1),C(j,1,-1),ci);
  m.quad(C(i,1,1),C(i,1,-1),C(j,1,-1),C(j,1,1),ci);
  m.quad(C(i,-1,-1),C(i,-1,1),C(j,-1,1),C(j,-1,-1),ci);
 }
 for(const [i,s] of [[0,-1],[pts.length-1,1]]){const a=C(i,-1,1),b=C(i,1,1),c=C(i,1,-1),d=C(i,-1,-1);if(s<0)m.quad(a,d,c,b,ci);else m.quad(a,b,c,d,ci);}
}
/* the canopy: a glazed bubble lofted over the cockpit, hinged at its back (the part's pivot, the bubble set forward of it
   by `offset`), as the battle opens it; and the pilot's head at `head` */
function canopy(m     ,parts     ,P     ,{from,to,base,top,w,head,ws}     ){
 /* (the bubble's height and width along it, back to front: low at the bow, full over his head, down to the windscreen's
    front) */
 const L=from-to,H=top-base,prof=[[0,.35,.6],[.2,.85,.92],[.5,1,1],[.78,.72,.82],[1,.1,.25]];
 /* (In his hands 7.370) THE GLASS IN ITS FRAMES. The canopy had been one bubble of glass from the bow behind his seat to
    the nose, with nothing round it, and when the battle threw it off (ejection.ts) a bare bubble flew, windscreen and all.
    A fighter's canopy is glass held in a frame: rails along both its sills, which carry its locks and its hinge, an arch
    across its back, and, where the aircraft has a windscreen of its own (the A-10, the Su-25, the F/A-18, the Su-27: `ws`,
    the share of the bubble's length from its back where the two meet, EST from the makers' drawings), an arch across its
    front where it closes on the windscreen's. The windscreen stays on the aircraft in its own frame. The F-16's canopy is
    one piece from the bow to the nose, framed only along its sills and across its back. Each member is a band on the
    glass's own line, its outside in the aircraft's paint and its inside black, as such frames are. */
 const at=(k        )=>{for(let i=1;i<prof.length;i++)if(k<=prof[i][0]){const a=prof[i-1],b=prof[i],s=(k-a[0])/(b[0]-a[0]);return[k,a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s];}return prof[prof.length-1];};
 const glass=[...hex(P.glass).slice(0,3),.45],sec=(q     )=>({x:L*q[0],y:base,w:w*q[2],h:H*q[1]});
 const cut=ws||1,aft=ws?prof.filter(q=>q[0]<ws).concat([at(ws)]):prof;
 const can=new Mesh();can.loft(aft.map(sec),glass,16,null,true);
 const skin=hex(P.skin),black=hex('#1a1d1f');
 /* a section's point at angle t round it (0 its right sill, pi/2 its crown, pi its left), its outward normal there */
 const rim=(k        ,t        ,lift         )=>{const q=at(k),hh=H*q[1],wq=w*q[2];return[L*k,base+(lift||0)+Math.sin(t)*hh,Math.cos(t)*wq];};
 const rimN=(k        ,t        )=>{const q=at(k),hh=H*q[1],wq=w*q[2];return norm([0,Math.sin(t)/Math.max(hh,.05),Math.cos(t)/Math.max(wq,.05)]);};
 /* an arch across the bubble at k: the band's width along its length, w wide, t thick */
 const arch=(fm     ,k        ,wide        ,thick        )=>{const pts=[],out=[],acr=[];for(let i=0;i<=14;i++){const t=i/14*Math.PI;pts.push(rim(k,t));out.push(rimN(k,t));acr.push([1,0,0]);}frameBand(fm,pts,out,acr,wide,thick,skin,black);};
 /* a rail along a sill from k0 to k1 (s 1 its right side, -1 its left): its height up the glass, its thickness */
 const sill=(fm     ,k0        ,k1        ,s        ,tall        ,thick        )=>{const pts=[],out=[],acr=[];for(let i=0;i<=8;i++){const k=k0+(k1-k0)*i/8,t=s>0?0:Math.PI,p=rim(k,t,tall/2);pts.push(p);out.push(rimN(k,t));acr.push([0,1,0]);}frameBand(fm,pts,out,acr,tall,thick,skin,black);};
 const fr=new Mesh();
 arch(fr,.012,.07,.032);
 for(const s of [1,-1])sill(fr,0,cut-(ws?.012:.03),s,.06,.034);
 if(ws)arch(fr,ws-.012,.05,.03);
 parts.push({name:'canopy',mesh:can,frame:fr,pivot:[to,0,0],axis:[0,0,1],glass:true});
 if(ws){
  const scr=new Mesh(),wf=new Mesh();scr.loft([at(ws)].concat(prof.filter(q=>q[0]>ws)).map(sec),glass,16,null,true);
  arch(wf,ws+.012,.06,.034);for(const s of [1,-1])sill(wf,ws+.024,.97,s,.05,.03);
  parts.push({name:'windscreen',mesh:scr,frame:wf,pivot:[to,0,0],axis:[0,0,1],glass:true});
 }
 /* its frame along the sill and the bow behind the seat */
 m.box([(from+to)/2,base,w*.98],[(from-to)/2,.025,.025],hex('#25292c'));m.box([(from+to)/2,base,-w*.98],[(from-to)/2,.025,.025],hex('#25292c'));
 parts.push({name:'pilot',mesh:seated(P.helmet),pivot:head,axis:[0,1,0],pilot:true});
}
/* a gear leg and its wheel(s), folding: nose or main; gH the model's height on its wheels, so the wheel stands on the
   ground (the leg as long as it must be from its pivot) */
function leg(name     ,pivot     ,gH     ,r     ,w     ,axis     ,fold     ,twin      ){
 const len=Math.max(.2,gH+pivot[1]-r-.02),g=new Mesh();g.cyl([0,0,0],[0,-len,0],.07,.06,hex('#b7bcc0'),8,true);
 if(twin){wheel(g,[0,-len-.02,.13],r,w);wheel(g,[0,-len-.02,-.13],r,w);}else wheel(g,[0,-len-.02,0],r,w);
 return{name,mesh:g,pivot,axis,gear:true,fold};
}
/* a store under a pylon: a Mk 82 (or an OFAB-250), a rocket pod, a fuel tank, a missile on a rail */
function store(m     ,kind     ,x     ,y     ,z     ,bare      ){
 const dark=hex('#2b2e2a'),olive=hex('#56604a'),grey=hex('#9aa1a4'),white=hex('#d8d8d2');
 if(!bare)m.box([x,y+.16,z],[.45,.07,.03],dark);                                              // the pylon
 if(kind==='bomb'){m.cyl([x+1.1,y,z],[x-1.0,y,z],.05,.14,olive,10,true);m.cyl([x+.6,y,z],[x-.7,y,z],.14,.14,olive,10);for(const a of [0,1,2,3]){const c=Math.cos(a*Math.PI/2),s=Math.sin(a*Math.PI/2);m.box([x-.95,y+c*.17,z+s*.17],[.18,.006+.05*Math.abs(c)*0,.006],dark,[1,0,0],[0,c,s],[0,-s,c]);}}
 else if(kind==='pod'){m.cyl([x+.9,y,z],[x-1.1,y,z],.2,.2,olive,12,true);m.cyl([x+.92,y,z],[x+.9,y,z],.17,.17,dark,12,true);}
 else if(kind==='tank'){m.cyl([x+2.0,y,z],[x-2.0,y,z],.05,.05,grey,10,true);m.cyl([x+1.6,y,z],[x-1.6,y,z],.32,.32,grey,14,true);m.sphere([x+1.6,y,z],.32,grey,8,[2.2,1,1]);m.sphere([x-1.6,y,z],.32,grey,8,[1.6,1,1]);}
 else if(kind==='aim9'){m.cyl([x+1.5,y,z],[x-1.4,y,z],.064,.064,white,8,true);for(const a of [0,1]){const c=a?0:1;m.box([x-1.2,y,z],[.12,.005+.12*c,.12*(1-c)+.005],white);m.box([x+1.0,y,z],[.06,.005+.07*c,.07*(1-c)+.005],white);}}
}
/* (On her rails 7.269) a Sidewinder on each of her rails, where the battle has her rails (CinderFlight.GEAR[key].rails:
   forward, left and up from her datum; built here with z to starboard, so left is -z): the rail's pylon on her body, the
   round a part of its own (`rail`, its index there), which the battle draws only while one is on that rail (battle-air.ts,
   from her base's record: airbase.ts). Until now each was built into her body, there whatever the armourers did. */
function railRounds(m     ,parts     ,key     ){
 const G=root.CinderFlight&&root.CinderFlight.GEAR,R=G&&G[key]&&G[key].rails;
 if(!R)return;
 R.forEach((r     ,i        )=>{
  const x=r[0],y=r[2],z=-r[1],g     =new Mesh();
  m.box([x,y+.16,z],[.45,.07,.03],hex('#2b2e2a'));
  store(g,'aim9',x,y,z,true);
  parts.push({name:'rail'+i,mesh:g,pivot:[0,0,0],axis:[0,1,0],rail:i});
 });
}
const PALJ     ={
 hog:{skin:'#6d7569',dark:'#52594f',belly:'#8b9287',glass:'#2d3f4c',helmet:'#c9c9c0'},
 rook:{skin:'#7f7a57',dark:'#5d5a3e',belly:'#a9b8bf',glass:'#334036',helmet:'#e3e1d8',camo:'#5f6a45'},
 viper:{skin:'#8c949a',dark:'#6d757b',belly:'#a9b0b5',glass:'#3b3420',helmet:'#c9c9c0'},
 hornet:{skin:'#8f979c',dark:'#6c757c',belly:'#b2b9bd',glass:'#2d3f4c',helmet:'#c9c9c0'},
 flanker:{skin:'#9fb0bd',dark:'#6f8291',belly:'#c3ced5',glass:'#334036',helmet:'#e3e1d8',camo:'#7a8fa0'},
 shadow:{skin:'#5b6457',dark:'#454c42',belly:'#6c7468',glass:'#2b3a3a',helmet:'#c9c9c0'},
 owl:{skin:'#8d9095',dark:'#6b6e72',belly:'#a6a9ad',glass:'#2b3a3a',helmet:'#e3e1d8'},
};

/* A-10C: 16.26 m long, 17.53 m span, 4.47 m high; a straight wing with dihedral on its outer panels, the main gear in
   pods under its leading edge (the wheels left half out), two TF34s high on the rear fuselage, twin fins on the ends of
   the tailplane, the GAU-8's seven barrels out of the nose a little to the left. */
function a10(pk     ){
 const P=PALJ[pk||'hog'],skin=hex(P.skin),dark=hex(P.dark),belly=hex(P.belly),black=hex('#16181a');
 const m=new Mesh(),parts=[];
 const col=(s     ,t     ,p     )=>p[1]<(s.y||0)-s.h*.25?belly:skin;
 m.loft([{x:8.0,y:.12,w:.08,h:.08},{x:7.55,y:.18,w:.42,h:.48,sq:.3},{x:6.7,y:.3,w:.68,h:.72,sq:.45},{x:5.5,y:.36,w:.76,h:.84,sq:.55},
  {x:3.6,y:.32,w:.8,h:.86,sq:.6},{x:.6,y:.26,w:.8,h:.8,sq:.62},{x:-2.4,y:.3,w:.68,h:.7,sq:.55},{x:-5,y:.45,w:.44,h:.5,sq:.4},{x:-7.4,y:.58,w:.24,h:.3},{x:-8.1,y:.6,w:.1,h:.12}],skin,20,col);
 /* the gun: seven barrels in a ring, out of the nose a little left of the middle */
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2;m.cyl([8.0,-.05+Math.sin(a)*.1,-.12+Math.cos(a)*.1],[8.75,-.05+Math.sin(a)*.1,-.12+Math.cos(a)*.1],.025,.025,black,6,true);}
 /* the wing: a centre section to the gear pods, the outer panels at 7 degrees of dihedral */
 surface(m,{root:{le:1.75,c:3.1},tip:{le:1.6,c:2.75},span:2.9,y:-.25,z0:0,thick:.42,col:skin});
 surface(m,{root:{le:1.6,c:2.75},tip:{le:1.15,c:1.9},span:5.95,y:-.25,z0:2.9,dih:7,thick:.3,col:skin});
 /* (the loft is about the centre line: the pods are lofted again, set out to either side) */
 const pod     =new Mesh();pod.loft([{x:2.7,y:-.5,w:.08,h:.08},{x:2.3,y:-.52,w:.3,h:.34,sq:.5},{x:.4,y:-.5,w:.32,h:.34,sq:.6},{x:-1.1,y:-.42,w:.18,h:.16}],dark,12);
 for(const s of [1,-1]){const q     =new Mesh();for(let i=0;i<pod.p.length;i+=3)q.vert([pod.p[i],pod.p[i+1],pod.p[i+2]+s*2.35],[pod.n[i],pod.n[i+1],pod.n[i+2]],[pod.c[i/3*4],pod.c[i/3*4+1],pod.c[i/3*4+2],1]);q.i=pod.i.slice();m.merge(q);}
 /* the engines: TF34 nacelles on stub pylons over the rear fuselage */
 const nac     =new Mesh();nac.loft([{x:-1.15,y:0,w:.58,h:.58},{x:-1.6,y:0,w:.66,h:.66},{x:-3.6,y:0,w:.62,h:.62},{x:-4.95,y:0,w:.4,h:.4}],dark,16);
 nac.cyl([-1.16,0,0],[-1.2,0,0],.5,.5,black,14,true);nac.cyl([-4.95,0,0],[-5.3,0,0],.3,.12,hex('#3a3a38'),12,true);
 for(const s of [1,-1]){const q     =new Mesh();for(let i=0;i<nac.p.length;i+=3)q.vert([nac.p[i],nac.p[i+1]+1.42,nac.p[i+2]+s*1.08],[nac.n[i],nac.n[i+1],nac.n[i+2]],[nac.c[i/3*4],nac.c[i/3*4+1],nac.c[i/3*4+2],1]);q.i=nac.i.slice();m.merge(q);
  m.box([-3.0,.95,s*.62],[1.0,.35,.06],skin,[1,0,0],[0,.8,-s*.6],[0,s*.6,.8]);}
 /* the tail: the tailplane, and a fin at each end of it */
 surface(m,{root:{le:-6.05,c:1.55},tip:{le:-6.2,c:1.35},span:2.85,y:.55,z0:0,thick:.14,col:skin});
 for(const s of [1,-1]){
  surface(m,{root:{le:-5.85,c:1.75},tip:{le:-6.4,c:1.2},span:2.45,y:-.15,z0:2.85,thick:.14,col:skin,fin:true,sides:[s]});
  parts.push(hinged(s>0?'rudderR':'rudderL',{span:1.9,chord:.42,y:.05,z0:2.85,col:dark,side:s,x:-7.2,dih:90}));
  parts.push(hinged(s>0?'stabR':'stabL',{span:2.3,chord:.45,y:.55,z0:.5,col:dark,side:s,x:-7.15}));
  parts.push(hinged(s>0?'aileronR':'aileronL',{span:2.6,chord:.6,y:-.25+Math.sin(7*RAD)*5,z0:5.9,col:dark,side:s,x:-.55,dih:7}));
 }
 /* the stores: Mk 82s inboard, rocket pods, a jamming pod, and Sidewinders outboard */
 for(const s of [1,-1]){store(m,'bomb',.4,-.75,s*3.6);store(m,'bomb',.4,-.75,s*4.6);store(m,'pod',.6,-.7,s*5.6);}railRounds(m,parts,pk||'hog');
 canopy(m,parts,P,{from:6.55,to:4.15,base:1.08,top:1.82,w:.5,head:[5.35,1.38,0],ws:.78});
 parts.push(leg('gearN',[6.3,-.45,.32],2.02,.31,.2,[0,0,1],1));
 for(const s of [1,-1])parts.push(leg(s>0?'gearR':'gearL',[.9,-.75,s*2.35],2.02,.45,.28,[0,0,1],1));
 return{body:m,parts,len:16.26,gearH:2.02,engines:[[-5.3,1.42,1.08],[-5.3,1.42,-1.08]],nozzle:[-5.3,1.42,0],cockpit:[5.35,1.38,0],wingtips:[[0,.5,8.8],[0,.5,-8.8]],kind:'jet'};
}
/* Su-25: 15.33 m long with its probe, 14.36 m span, 4.8 m high; a shoulder wing swept 20 degrees with a little anhedral and
   a pod at each tip that splits into airbrakes, two R-195s in nacelles along the fuselage under the wing roots, a long
   pointed nose with the laser's window, a single fin, a tailplane with dihedral. */
function su25(pk     ){
 const P=PALJ[pk||'rook'],skin=hex(P.skin),dark=hex(P.dark),belly=hex(P.belly),camo=hex(P.camo),black=hex('#16181a');
 const m=new Mesh(),parts=[];
 const col=(s     ,t     ,p     )=>p[1]<(s.y||0)-s.h*.2?belly:(p[2]>0)===(p[0]>1.5)?camo:skin;
 m.loft([{x:7.35,y:.08,w:.05,h:.06},{x:6.7,y:.1,w:.3,h:.38,sq:.5},{x:5.6,y:.16,w:.5,h:.62,sq:.55},{x:4.4,y:.2,w:.58,h:.72,sq:.6},
  {x:2.8,y:.2,w:.62,h:.74,sq:.65},{x:0,y:.2,w:.6,h:.72,sq:.65},{x:-3,y:.26,w:.5,h:.62,sq:.6},{x:-5.6,y:.36,w:.3,h:.44,sq:.4},{x:-7.5,y:.46,w:.12,h:.2}],skin,20,col);
 m.cyl([7.35,.08,0],[7.95,.08,0],.02,.012,hex('#c8c8c0'),6,true);                              // the probe
 m.box([7.0,.08,0],[.25,.08,.2],black);                                                         // the laser's window
 const nac     =new Mesh();nac.loft([{x:2.5,y:0,w:.36,h:.42,sq:.8},{x:1.8,y:0,w:.46,h:.55,sq:.8},{x:-3,y:0,w:.46,h:.55,sq:.75},{x:-5.6,y:.05,w:.36,h:.4,sq:.5}],skin,14);
 nac.cyl([2.51,0,0],[2.45,0,0],.3,.3,black,12,true);nac.cyl([-5.6,.05,0],[-6.0,.05,0],.32,.28,hex('#3a3a38'),12,true);
 for(const s of [1,-1]){const q     =new Mesh();for(let i=0;i<nac.p.length;i+=3)q.vert([nac.p[i],nac.p[i+1]-.05,nac.p[i+2]+s*.95],[nac.n[i],nac.n[i+1],nac.n[i+2]],[nac.c[i/3*4],nac.c[i/3*4+1],nac.c[i/3*4+2],1]);q.i=nac.i.slice();m.merge(q);}
 const sw=Math.tan(20*RAD);
 surface(m,{root:{le:1.7,c:3.4},tip:{le:1.7-sw*6.0,c:1.25},span:6.0,y:.55,z0:1.0,dih:-2.5,thick:.24,col:skin});
 for(const s of [1,-1]){
  const tz=s*(1.0+6.0*Math.cos(2.5*RAD)),ty=.55-6.0*Math.sin(2.5*RAD),tx=1.7-sw*6.0;
  m.cyl([tx+.4,ty,tz],[tx-2.2,ty,tz],.17,.17,skin,10,true);
  parts.push(hinged(s>0?'aileronR':'aileronL',{span:2.4,chord:.45,y:.55-3.7*Math.sin(2.5*RAD),z0:3.7,col:dark,side:s,x:1.7-sw*3.7-2.15,dih:-2.5}));
  for(const x of [.6,-.4,-1.4])store(m,s*x>0?'pod':'bomb',x,.28-.3,s*(2.0+(x+1.4)*1.2));
 }
 surface(m,{root:{le:-3.5,c:3.7},tip:{le:-5.6,c:1.4},span:2.3,y:.75,z0:0,thick:.14,col:skin,fin:true,sides:[1]});
 parts.push(hinged('rudder',{span:2.2,chord:.5,y:.95,z0:0,col:dark,side:1,x:-7.05,dih:90}));
 surface(m,{root:{le:-5.3,c:1.6},tip:{le:-6.2,c:.8},span:2.3,y:.65,z0:.25,dih:5,thick:.1,col:skin});
 for(const s of [1,-1])parts.push(hinged(s>0?'stabR':'stabL',{span:2.0,chord:.35,y:.65,z0:.4,col:dark,side:s,x:-6.85,dih:5}));
 canopy(m,parts,P,{from:5.15,to:3.7,base:.86,top:1.3,w:.42,head:[4.35,1.05,0],ws:.74});
 parts.push(leg('gearN',[5.0,-.5,-.2],1.7,.33,.2,[0,0,1],1));
 for(const s of [1,-1])parts.push(leg(s>0?'gearR':'gearL',[-.4,-.55,s*1.3],1.7,.44,.26,[1,0,0],s));
 return{body:m,parts,len:15.33,gearH:1.7,engines:[[-6.0,0,.95],[-6.0,0,-.95]],nozzle:[-6.0,0,0],cockpit:[4.35,1.05,0],wingtips:[[-.6,.28,7.2],[-.6,.28,-7.2]],kind:'jet'};
}
/* F-16C: 15.06 m long, 9.45 m span (9.96 with its tip missiles), 4.88 m high; a cropped delta swept 40 degrees, blended
   into the fuselage by its strakes, the chin intake, the frameless bubble over a seat leant back 30 degrees, a single
   fin, all-moving tailplanes with anhedral, two ventral fins. */
function f16(pk     ){
 const P=PALJ[pk||'viper'],skin=hex(P.skin),dark=hex(P.dark),belly=hex(P.belly),black=hex('#16181a');
 const m=new Mesh(),parts=[];
 const col=(s     ,t     ,p     )=>p[1]<(s.y||0)-s.h*.25?belly:skin;
 m.loft([{x:7.5,y:.05,w:.03,h:.03},{x:6.8,y:.06,w:.3,h:.3},{x:5.8,y:.12,w:.47,h:.48,sq:.2},{x:4.6,y:.15,w:.55,h:.6,sq:.3},
  {x:3.0,y:.1,w:.62,h:.64,sq:.4},{x:1.0,y:.06,w:.72,h:.58,sq:.55},{x:-2,y:.1,w:.72,h:.56,sq:.55},{x:-4.6,y:.14,w:.6,h:.54,sq:.45},{x:-6.4,y:.15,w:.5,h:.5,sq:.2},{x:-7.1,y:.15,w:.46,h:.46}],skin,20,col);
 m.loft([{x:2.35,y:-.62,w:.5,h:.32,sq:.75},{x:1.6,y:-.6,w:.5,h:.34,sq:.75},{x:-1.5,y:-.42,w:.4,h:.22,sq:.6}],belly,14);
 m.box([2.37,-.62,0],[.02,.28,.46],black);                                                       // the intake's mouth
 m.cyl([-7.1,.15,0],[-7.7,.15,0],.46,.4,hex('#3c3a36'),16,true);
 for(const s of [1,-1])m.slab([[4.0,.5],[.6,1.05],[.6,.7],[3.6,.48]].map(p=>[p[0],p[1]*s]),.06,skin,[0,.15,0],[1,0,0],[0,0,1]);
 surface(m,{root:{le:1.2,c:4.8},tip:{le:1.2-Math.tan(40*RAD)*3.93,c:1.15},span:3.93,y:-.02,z0:.8,thick:.16,col:skin});
 for(const s of [1,-1]){
  m.cyl([-1.0,-.02,s*4.83],[-3.6,-.02,s*4.83],.05,.05,hex('#a7acae'),6,true);
  parts.push(hinged(s>0?'aileronR':'aileronL',{span:2.7,chord:.6,y:-.02,z0:1.0,col:dark,side:s,x:-3.0}));
  store(m,'tank',-.8,-.75,s*2.05);store(m,'bomb',-1.0,-.62,s*3.1);
  parts.push(hinged(s>0?'stabR':'stabL',{span:2.75,chord:1.5,y:.05,z0:.5,col:skin,side:s,x:-5.2,dih:-10}));
  m.slab([[-4.7,0],[-6.2,0],[-6.4,.55],[-5.3,.55]].map(p=>[p[0],p[1]]),.05,skin,[0,-.35,s*.5],[1,0,0],[0,-Math.cos(15*RAD),s*Math.sin(15*RAD)]);
 }
 surface(m,{root:{le:-3.1,c:3.9},tip:{le:-5.5,c:1.25},span:2.55,y:.6,z0:0,thick:.12,col:skin,fin:true,sides:[1]});
 parts.push(hinged('rudder',{span:2.2,chord:.55,y:.8,z0:0,col:dark,side:1,x:-6.4,dih:90}));
 canopy(m,parts,P,{from:5.9,to:2.95,base:.58,top:1.36,w:.5,head:[4.15,1.0,0]});
 parts.push(leg('gearN',[1.9,-.75,0],1.75,.24,.16,[0,0,1],1));
 for(const s of [1,-1])parts.push(leg(s>0?'gearR':'gearL',[-1.1,-.55,s*1.2],1.75,.36,.24,[1,0,0],s));
 railRounds(m,parts,pk||'viper');
 return{body:m,parts,len:15.06,gearH:1.75,engines:[[-7.7,.15,0]],nozzle:[-7.7,.15,0],cockpit:[4.15,1.0,0],wingtips:[[-2.2,0,4.9],[-2.2,0,-4.9]],kind:'jet'};
}
/* F/A-18C: 17.07 m long, 11.43 m span (12.31 with tip missiles), 4.66 m high; a trapezoid wing, the big leading-edge
   extensions running forward to the cockpit, the intakes under them, twin fins canted out 20 degrees ahead of the
   tailplanes, two nozzles side by side, the hook. */
function f18(pk     ){
 const P=PALJ[pk||'hornet'],skin=hex(P.skin),dark=hex(P.dark),belly=hex(P.belly),black=hex('#16181a');
 const m=new Mesh(),parts=[];
 const col=(s     ,t     ,p     )=>p[1]<(s.y||0)-s.h*.25?belly:skin;
 m.loft([{x:8.4,y:.1,w:.04,h:.04},{x:7.5,y:.12,w:.38,h:.4},{x:6.3,y:.18,w:.55,h:.58,sq:.2},{x:5.0,y:.2,w:.62,h:.66,sq:.3},
  {x:3.0,y:.15,w:.78,h:.62,sq:.45},{x:0,y:.1,w:1.0,h:.56,sq:.6},{x:-3,y:.12,w:.95,h:.55,sq:.65},{x:-6,y:.14,w:.86,h:.5,sq:.6},{x:-8.1,y:.14,w:.7,h:.45,sq:.4}],skin,20,col);
 for(const s of [1,-1]){
  m.slab([[5.3,.55],[.2,1.55],[.2,.9],[4.8,.55]].map(p=>[p[0],p[1]*s]),.07,skin,[0,.28,0],[1,0,0],[0,0,1]);
  m.cyl([-8.0,.12,s*.55],[-8.7,.12,s*.55],.45,.4,hex('#3c3a36'),14,true);
 }
 const ink     =new Mesh();ink.loft([{x:2.3,y:-.35,w:.34,h:.42,sq:.8},{x:1.5,y:-.35,w:.38,h:.45,sq:.8},{x:-2,y:-.3,w:.32,h:.4,sq:.7}],skin,12);ink.box([2.32,-.35,0],[.02,.38,.3],black);
 for(const s of [1,-1]){const q     =new Mesh();for(let i=0;i<ink.p.length;i+=3)q.vert([ink.p[i],ink.p[i+1],ink.p[i+2]+s*1.0],[ink.n[i],ink.n[i+1],ink.n[i+2]],[ink.c[i/3*4],ink.c[i/3*4+1],ink.c[i/3*4+2],1]);q.i=ink.i.slice();m.merge(q);}
 const sw=Math.tan(26.7*RAD);
 surface(m,{root:{le:.4,c:4.1},tip:{le:.4-sw*4.5,c:1.7},span:4.5,y:.05,z0:1.2,thick:.18,col:skin});
 for(const s of [1,-1]){
  m.cyl([.4-sw*4.5,.05,s*5.75],[.4-sw*4.5-2.0,.05,s*5.75],.05,.05,hex('#a7acae'),6,true);
  parts.push(hinged(s>0?'aileronR':'aileronL',{span:2.1,chord:.6,y:.05,z0:3.5,col:dark,side:s,x:-3.0}));
  surface(m,{root:{le:-3.0,c:3.1},tip:{le:-4.5,c:1.35},span:2.6,y:.55,z0:1.1,thick:.12,col:skin,fin:true,cant:20,sides:[s]});
  parts.push(hinged(s>0?'rudderR':'rudderL',{span:2.0,chord:.5,y:.75,z0:1.18,col:dark,side:s,x:-5.6,dih:70}));
  parts.push(hinged(s>0?'stabR':'stabL',{span:2.6,chord:1.7,y:.05,z0:1.0,col:skin,side:s,x:-6.2}));
  store(m,'tank',-1.3,-.6,s*2.4);store(m,'bomb',-1.3,-.55,s*3.4);
 }
 canopy(m,parts,P,{from:6.05,to:3.35,base:.66,top:1.38,w:.52,head:[4.6,1.05,0],ws:.7});
 parts.push(leg('gearN',[5.1,-.5,0],1.75,.27,.17,[0,0,1],1,true));
 for(const s of [1,-1])parts.push(leg(s>0?'gearR':'gearL',[-1.0,-.5,s*1.55],1.75,.38,.26,[1,0,0],s));
 const hk=new Mesh();hk.cyl([0,0,0],[-2.2,0,0],.05,.05,hex('#d9c045'),6,true);parts.push({name:'hook',mesh:hk,pivot:[-7.2,-.25,0],axis:[0,0,1],hook:true});
 railRounds(m,parts,pk||'hornet');
 return{body:m,parts,len:17.07,gearH:1.75,engines:[[-8.7,.12,.55],[-8.7,.12,-.55]],nozzle:[-8.7,.12,0],cockpit:[4.6,1.05,0],wingtips:[[-2.6,.05,5.8],[-2.6,.05,-5.8]],kind:'jet'};
}
/* Su-27: 21.94 m long, 14.7 m span, 5.93 m high; the long nose and the raised cockpit, ogival leading-edge extensions into
   a wing swept 42 degrees, two AL-31Fs in nacelles set wide under the body with their intakes under the extensions, the
   fins on booms outboard of them, the sting between the nozzles. */
function su27(pk     ){
 const P=PALJ[pk||'flanker'],skin=hex(P.skin),dark=hex(P.dark),belly=hex(P.belly),camo=hex(P.camo),black=hex('#16181a');
 const m=new Mesh(),parts=[];
 const col=(s     ,t     ,p     )=>p[1]<(s.y||0)-s.h*.2?belly:Math.sin(p[0]*.9+p[2]*1.3)>.35?camo:skin;
 m.loft([{x:11,y:.1,w:.04,h:.04},{x:9.8,y:.12,w:.45,h:.45},{x:8.3,y:.2,w:.64,h:.62,sq:.1},{x:7.0,y:.26,w:.72,h:.72,sq:.2},
  {x:5.0,y:.22,w:.8,h:.64,sq:.3},{x:2,y:.2,w:1.1,h:.52,sq:.5},{x:-2,y:.16,w:1.0,h:.48,sq:.55},{x:-6,y:.2,w:.7,h:.42,sq:.5},{x:-9.5,y:.26,w:.34,h:.3,sq:.3},{x:-10.9,y:.26,w:.14,h:.14}],skin,20,col);
 const nac     =new Mesh();nac.loft([{x:2.7,y:0,w:.55,h:.56,sq:.85},{x:1.6,y:0,w:.62,h:.6,sq:.8},{x:-4,y:.05,w:.66,h:.62,sq:.7},{x:-8.2,y:.1,w:.6,h:.58,sq:.4}],belly,14);
 nac.box([2.72,0,0],[.02,.5,.48],black);nac.cyl([-8.2,.1,0],[-8.9,.1,0],.58,.52,hex('#3c3a36'),14,true);
 for(const s of [1,-1]){const q     =new Mesh();for(let i=0;i<nac.p.length;i+=3)q.vert([nac.p[i],nac.p[i+1]-.62,nac.p[i+2]+s*1.3],[nac.n[i],nac.n[i+1],nac.n[i+2]],[nac.c[i/3*4],nac.c[i/3*4+1],nac.c[i/3*4+2],1]);q.i=nac.i.slice();m.merge(q);}
 for(const s of [1,-1])m.slab([[7.0,.6],[3.0,1.3],[1.0,2.2],[1.0,1.0],[6.4,.6]].map(p=>[p[0],p[1]*s]),.08,skin,[0,.28,0],[1,0,0],[0,0,1]);
 const sw=Math.tan(42*RAD);
 surface(m,{root:{le:1.0,c:5.4},tip:{le:1.0-sw*5.0,c:1.3},span:5.0,y:.2,z0:2.1,thick:.2,col:skin});
 for(const s of [1,-1]){
  const tx=1.0-sw*5.0;m.cyl([tx,.2,s*7.15],[tx-2.6,.2,s*7.15],.05,.05,hex('#a7acae'),6,true);
  parts.push(hinged(s>0?'aileronR':'aileronL',{span:2.1,chord:.6,y:.2,z0:4.8,col:dark,side:s,x:-4.0}));
  surface(m,{root:{le:-4.0,c:3.9},tip:{le:-6.6,c:1.4},span:3.4,y:.42,z0:2.15,thick:.12,col:skin,fin:true,sides:[s]});
  parts.push(hinged(s>0?'rudderR':'rudderL',{span:2.5,chord:.6,y:.7,z0:2.15,col:dark,side:s,x:-7.4,dih:90}));
  parts.push(hinged(s>0?'stabR':'stabL',{span:2.4,chord:2.4,y:.02,z0:2.05,col:skin,side:s,x:-7.1}));
  m.box([-7.2,.1,s*2.15],[1.9,.18,.15],skin);                                                   // the boom
  store(m,'bomb',-1.4,-1.2,s*2.9);store(m,'bomb',-1.6,-.85,s*3.9);
 }
 canopy(m,parts,P,{from:8.0,to:5.55,base:.92,top:1.62,w:.52,head:[6.6,1.25,0],ws:.72});
 parts.push(leg('gearN',[7.4,-.6,0],2.05,.33,.2,[0,0,1],1));
 for(const s of [1,-1])parts.push(leg(s>0?'gearR':'gearL',[-1.6,-.65,s*2.2],2.05,.5,.3,[1,0,0],s));
 railRounds(m,parts,pk||'flanker');
 return{body:m,parts,len:21.94,gearH:2.05,engines:[[-8.9,-.52,1.3],[-8.9,-.52,-1.3]],nozzle:[-8.9,-.52,0],cockpit:[6.6,1.25,0],wingtips:[[-3.8,.2,7.4],[-3.8,.2,-7.4]],kind:'jet'};
}
/* A paradrop transport: a C-130H (29.8 m long, 40.4 m span, 11.6 m high) or an An-12 (33.1 m, 38 m, 10.5 m, the glazed
   nose and the tail gunner's turret): a high wing over a round fuselage, four turboprops, the tail upswept over the ramp. */
function transport(pk     ){
 const P=PALJ[pk],skin=hex(P.skin),dark=hex(P.dark),belly=hex(P.belly),black=hex('#16181a'),an=pk==='owl';
 const L=an?33.1:29.8,S=an?19:20.2,m=new Mesh(),parts=[],nose=L/2;
 const col=(s     ,t     ,p     )=>p[1]<(s.y||0)-s.h*.3?belly:skin;
 m.loft([{x:nose,y:.6,w:.1,h:.1},{x:nose-1.2,y:.6,w:1.2,h:1.15,sq:.3},{x:nose-3.5,y:.4,w:2.05,h:2.1,sq:.4},{x:nose-6,y:.35,w:2.2,h:2.2,sq:.45},
  {x:-4,y:.35,w:2.2,h:2.2,sq:.45},{x:-9,y:.9,w:1.6,h:1.6,sq:.4},{x:-nose+2.5,y:2.0,w:.6,h:.7,sq:.3},{x:-nose,y:2.3,w:.2,h:.3}],skin,20,col);
 if(an)m.sphere([nose-.8,.1,0],1.0,[...hex(P.glass).slice(0,3),.7],10,[1.3,1,1]);
 else m.box([nose-2.0,1.75,0],[.7,.35,1.1],hex(P.glass));
 /* the wing over the top, the four engines and their propellers, a blur */
 surface(m,{root:{le:4.2,c:4.9},tip:{le:3.2,c:2.4},span:S-1.6,y:2.55,z0:1.6,dih:an?-1.5:2.5,thick:.6,col:skin});
 const eng     =new Mesh();eng.loft([{x:5.6,y:0,w:.55,h:.6},{x:4.6,y:0,w:.65,h:.75,sq:.5},{x:.8,y:.1,w:.5,h:.55,sq:.5}],dark,12);
 eng.cyl([5.6,0,0],[6.1,0,0],.3,.1,dark,10,true);
 /* the propeller: four blades across its disc (their chord round it, their thickness along the axis). (Through the blades
    7.193) The disc's blur is no longer a part of it (a flat 12 % over the whole disc): rotor-look.ts smears the blades
    as fast as they turn, from these facts: four blades of 0.26 m, from 0.25 m out, at 1,020 rpm (the governed speed the
    battle hears them at, aew-cabin.ts) */
 const prop=new Mesh();for(let k=0;k<4;k++){const a=k/4*Math.PI*2;prop.slab([[-.13,.25],[-.13,2.05],[.13,2.05],[.13,.25]],.05,black,[0,0,0],[0,-Math.sin(a),Math.cos(a)],[0,Math.cos(a),Math.sin(a)]);}
 const propLook={blades:4,R:2.05,chord:.26,root:.25/2.05,e:[0,1,0],rpm:1020,prop:true};
 for(const s of [1,-1])for(const z of [4.8,9.8]){
  const yy=2.25+Math.tan((an?-1.5:2.5)*RAD)*(z-1.6);
  const q     =new Mesh();for(let i=0;i<eng.p.length;i+=3)q.vert([eng.p[i],eng.p[i+1]+yy,eng.p[i+2]+s*z],[eng.n[i],eng.n[i+1],eng.n[i+2]],[eng.c[i/3*4],eng.c[i/3*4+1],eng.c[i/3*4+2],1]);q.i=eng.i.slice();m.merge(q);
  parts.push({name:'prop'+(s>0?'R':'L')+z,mesh:prop,pivot:[6.15,yy,s*z],axis:[1,0,0],rotor:true,radius:2.05,look:propLook});
 }
 /* the tail */
 surface(m,{root:{le:-nose+5.6,c:4.6},tip:{le:-nose+2.6,c:2.0},span:an?5.3:6.4,y:2.4,z0:0,thick:.3,col:skin,fin:true,sides:[1]});
 surface(m,{root:{le:-nose+4.6,c:3.6},tip:{le:-nose+2.9,c:1.7},span:an?5.5:7.4,y:2.2,z0:.4,thick:.22,col:skin});
 if(an)m.sphere([-nose-.2,2.2,0],.55,[...hex(P.glass).slice(0,3),.7],8);
 parts.push(hinged('rudder',{span:5.5,chord:1.0,y:2.8,z0:0,col:dark,side:1,x:-nose+2.0,dih:90}));
 for(const s of [1,-1])parts.push(hinged(s>0?'stabR':'stabL',{span:6.0,chord:.9,y:2.2,z0:1.0,col:dark,side:s,x:-nose+1.6}));
 /* the gear in its sponsons along the lower fuselage */
 const sp     =new Mesh();sp.loft([{x:2.5,y:-1.35,w:.4,h:.45,sq:.6},{x:1.5,y:-1.4,w:.5,h:.55,sq:.7},{x:-3.5,y:-1.4,w:.5,h:.55,sq:.7},{x:-4.5,y:-1.3,w:.3,h:.4}],skin,10);
 for(const s of [1,-1]){const q     =new Mesh();for(let i=0;i<sp.p.length;i+=3)q.vert([sp.p[i],sp.p[i+1],sp.p[i+2]+s*2.1],[sp.n[i],sp.n[i+1],sp.n[i+2]],[sp.c[i/3*4],sp.c[i/3*4+1],sp.c[i/3*4+2],1]);q.i=sp.i.slice();m.merge(q);}
 parts.push({name:'pilot',mesh:seated(P.helmet,[0,0,.55]).merge(seated(P.helmet,[0,0,-.55])),pivot:[nose-2.0,1.45,0],axis:[0,1,0],pilot:true});
 parts.push(leg('gearN',[nose-3.2,-1.6,0],2.75,.4,.25,[0,0,1],1,true));
 for(const s of [1,-1])parts.push(leg(s>0?'gearR':'gearL',[-.5,-1.75,s*2.1],2.75,.6,.35,[0,0,1],1));
 return{body:m,parts,len:L,gearH:2.75,engines:[[.6,2.4,4.8],[.6,2.4,-4.8]],nozzle:[.6,2.4,0],cockpit:[nose-2.0,1.45,.55],wingtips:[[2,3.0,S],[2,3.0,-S]],kind:'transport'};
}

/* (On station 7.96) The Stork AEW.3: the transport with its radar's dome over the fuselage on two struts (wings-lift.ts
   stork-aew3: a lens 7.0 m across and 1.2 m thick, its middle 4.1 m over the fuselage's top and somewhat aft). The dome
   is a part of its own that turns about the vertical, set by the battle to the radar's own beam (aircraft() opts.dome),
   so the drawing points where the radar points; a dark band across its top makes the turn plain to see. */
function aewTransport(){
 const T=transport('shadow'),P=PALJ.shadow,skin=hex(P.skin),dark=hex('#2a2d30'),pale=hex('#d9dcd6');
 T.body.cyl([-1.9,1.4,0],[-2.6,4.95,0],.24,.18,skin,8,true);
 T.body.cyl([-4.5,1.4,0],[-3.8,4.95,0],.24,.18,skin,8,true);
 const lens=new Mesh();lens.sphere([0,0,0],1,pale,18,[3.5,.6,3.5]);
 lens.box([0,.5,0],[6.6,.14,.9],dark);
 T.parts.push({name:'dome',mesh:lens,pivot:[-3.2,5.55,0],axis:[0,1,0],dome:true}       );
 T.kind='aew';
 return T;
}

const MODELS={
 aew:()=>aewTransport(),
 viper:()=>f16('viper'),
 flanker:()=>su27('flanker'),
 hornet:()=>f18('hornet'),
 hog:()=>a10('hog'),
 rook:()=>su25('rook'),
 apache:()=>helicopter({pal:'helo',attack:true,tail:-1}),
 hind:()=>helicopter({pal:'helored',attack:true,tail:-1,cw:true}),
 hawk:()=>helicopter({pal:'helo',gear:'tail',tail:1}),
 hip:()=>helicopter({pal:'helored',gear:'tricycle',tail:-1,cw:true}),
 shadow:()=>transport('shadow'),
 owl:()=>transport('owl')
};

/* ---- people ------------------------------------------------------------------------------------------ */
/* A figure as a set of parts the viewer poses: torso, head (with its cranial helmet), arms, legs. */
const JERSEY     ={yellow:'#e5c62f',green:'#3f8f4a',red:'#c0392b',purple:'#7d4fa8',white:'#e9e9e2',blue:'#2f6bb5',brown:'#7b5638',orange:'#d9822b',ground:'#5f6650',pilot:'#5d6a4c'};
function figure(jersey     ){
 const c=hex(JERSEY[jersey]||jersey),dark=hex('#2b2b2b'),skin=hex('#c9a183');
 const torso=new Mesh();torso.box([0,1.25,0],[.13,.28,.2],c);torso.box([0,.93,0],[.12,.07,.18],dark);
 const head=new Mesh();head.sphere([0,0,0],.11,skin,7);head.sphere([0,.04,0],.125,c,7,[1,.8,1]);head.box([.1,0,0],[.02,.03,.08],hex('#222'));
 const limb=(len     ,r     ,col     )=>{const m=new Mesh();m.cyl([0,0,0],[0,-len,0],r,r*.85,col,6,true);return m;};
 return{parts:{torso,head,armL:limb(.58,.05,c),armR:limb(.58,.05,c),legL:limb(.88,.07,dark),legR:limb(.88,.07,dark)},jersey,colour:c};
}

/* ---- the carrier ------------------------------------------------------------------------------------- */
function carrier(){
 const m     =new Mesh(),grey=hex('#6f767b'),deck=hex('#3b3f42'),hullDark=hex('#4f565b');
 const L=330;
 /* The hull: lofted from the bow to the stern, flared out to the flight deck. */
 m.loft([{x:L/2,y:6,w:.5,h:6},{x:L*.42,y:7,w:12,h:10,sq:.4},{x:L*.25,y:6,w:19,h:12,sq:.7},{x:0,y:5,w:20,h:13,sq:.85},{x:-L*.35,y:6,w:19,h:12,sq:.85},{x:-L/2,y:8,w:16,h:9,sq:.9}],
  grey,20,(s     ,t     ,p     )=>p[1]<1.5?hex('#7a3b2e'):p[1]<3?hullDark:grey);
 /* The flight deck: a slab, wider than the hull, with the angled deck to port. */
 const D=[[L*.5,-10],[L*.5,10],[L*.25,22],[-L*.48,22],[-L*.5,18],[-L*.5,-30],[-L*.05,-38],[L*.18,-20],[L*.32,-14]];
 m.slab(D.map(p=>[p[0],p[1]]),1.2,deck,[0,19.5,0],[1,0,0],[0,0,1]);
 m.slab([[L*.2,22],[-L*.3,22],[-L*.3,30],[L*.05,28]],1,deck,[0,19.4,0],[1,0,0],[0,0,1]);
 /* The island: starboard, aft of the middle, with its mast and radars. */
 m.box([-L*.08,27,27],[20,7,5],hex('#727a7f'));m.box([-L*.1,36,27],[11,3,4],hex('#757d82'));m.box([-L*.12,42,27],[5,3,3.2],hex('#787f84'));
 m.cyl([-L*.13,45,27],[-L*.13,58,27],.5,.35,hex('#5c6267'),6,true);
 /* Painted lines: the angled deck's edges and its centre line, the foul lines, the catapult tracks. */
 const y=20.12,white=hex('#d9d9d0'),yellow=hex('#d9c045'),red=hex('#b33a2a');
 const line=(x0     ,z0     ,x1     ,z1     ,w     ,col     )=>{const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w;const n=[0,1,0];
  const a=m.vert([x0+nx,y,z0+nz],n,col),b=m.vert([x1+nx,y,z1+nz],n,col),c=m.vert([x1-nx,y,z1-nz],n,col),d=m.vert([x0-nx,y,z0-nz],n,col);m.i.push(a,c,b,a,d,c);};
 const ang=-9*Math.PI/180,ax=Math.cos(ang),az=Math.sin(ang);
 const along=(t     ,off     )=>[-L*.48+ax*t-az*off,0+az*t+ax*off-6];
 for(const off of [-11,11]){const a=along(0,off),b=along(230,off);line(a[0],a[1],b[0],b[1],.25,white);}
 for(let t=10;t<230;t+=14){const a=along(t,0),b=along(t+7,0);line(a[0],a[1],b[0],b[1],.2,white);}
 /* Four arresting wires across the landing area, and the catapult tracks at the bow. */
 for(const t of [40,52,64,76]){const a=along(t,-11),b=along(t,11);line(a[0],a[1],b[0],b[1],.06,hex('#b5b5b0'));}
 for(const z of [-5,5]){line(L*.15,z,L*.49,z+(z>0?.5:-.5),.18,hex('#2a2c2e'));line(L*.15,z,L*.49,z,.04,yellow);}
 for(const z of [-20,-27]){line(-L*.1,z,L*.12,z+4,.18,hex('#2a2c2e'));}
 line(L*.48,-9,-L*.48,-9,.15,red);
 /* The jet blast deflectors behind the bow catapults: a part each, that rises. */
 const parts=[];
 for(const z of [-5,5]){const j=new Mesh();j.box([0,1.6,0],[.3,1.6,5],hex('#5f6468'));parts.push({name:'jbd'+(z>0?'R':'L'),mesh:j,pivot:[L*.15-4,20.2,z],axis:[0,0,1],jbd:true});}
 /* The LSO's platform on the port quarter. */
 m.box([-L*.42,19,-34],[3,.4,3],hex('#5f6468'));
 /* The Fresnel lens the pilot flies the ball on: a box on the port edge abeam the wires. */
 m.box([-100,21.6,-33],[.6,1.4,1.6],hex('#2b2e30'));
 return{body:m,parts,len:L,deckY:20.2,cats:[{x0:L*.15,x1:L*.49,z:-5},{x0:L*.15,x1:L*.49,z:5}],landing:{x:-L*.48,z:-6,ang,wires:[40,52,64,76]},island:[-L*.08,20,27],
  lens:[-99.3,22.4,-33],lso:[-L*.42,20,-34]};
}
/* A distant escort: a destroyer's hull and superstructure. */
function escort(){
 const m=new Mesh(),g=hex('#6b7277');
 m.loft([{x:78,y:3,w:.4,h:3},{x:60,y:3.5,w:6,h:5,sq:.5},{x:0,y:3,w:9,h:6,sq:.8},{x:-70,y:3.5,w:8,h:5,sq:.9},{x:-78,y:4,w:7,h:4,sq:.9}],g,14,(s     ,t     ,p     )=>p[1]<.8?hex('#6e3a30'):g);
 m.box([10,11,0],[18,3,6],hex('#757c81'));m.box([5,16,0],[6,3,4],hex('#7a8186'));m.cyl([5,19,0],[5,30,0],.4,.3,hex('#5c6267'),6,true);
 return{body:m,parts:[]};
}

/* ---- the airfield -------------------------------------------------------------------------------------- */
function airfield(opts     ){
 const m=new Mesh(),L=opts&&opts.len||1800,Wd=45;
 /* Runway along x, centred; its markings are drawn by the runway material from its texture coordinates. */
 const rw=new Mesh();rw.decal(-L/2,-Wd/2,L/2,Wd/2,.05,hex('#3f4244'),[0,0,L,Wd]);
 const tw=new Mesh();const tz=-160;
 tw.decal(-L/2+60,tz-11,L/2-60,tz+11,.04,hex('#4a4d4f'),[0,0,L-120,22]);
 for(const x of [-L/2+80,-L/4,0,L/4,L/2-80])tw.decal(x-11,tz+11,x+11,-Wd/2,.04,hex('#4a4d4f'),[0,0,22,140]);
 /* The apron and its shelters, a hangar, the tower. */
 tw.decal(-260,tz-170,290,tz-11,.035,hex('#55585a'),[0,0,550,159]);
 const conc=hex('#8d8f86'),shel=hex('#7d806f');
 const shelters=[];
 for(let k=0;k<5;k++){const x=-230+k*80,z=tz-150;
  /* A hardened shelter: a half-tube of concrete, open at the front (towards the taxiway). */
  m.cyl([x,0,z-8],[x,0,z+22],13,13,shel,12,false);m.box([x,0,z-8],[13,13,.6],conc);
  shelters.push({x,z:z+24,door:[x,0,z+22]});}
 m.box([230,10,tz-132],[42,10,20],hex('#8a8f92'));m.box([230,20.5,tz-132],[42,.6,20],hex('#6d7275'));m.box([230,7,tz-111.5],[30,7,.3],hex('#2b2f31'));
 const tower={x:200,z:tz-60};
 m.box([tower.x,9,tower.z],[4,9,4],hex('#b9b5a8'));m.box([tower.x,19.5,tower.z],[5.5,1.6,5.5],hex('#4c5a60'));m.box([tower.x,21.4,tower.z],[6,.3,6],hex('#9b978a'));
 /* The radar: its antenna a part that turns. */
 m.cyl([tower.x+40,0,tower.z-10],[tower.x+40,8,tower.z-10],.6,.5,hex('#9a9c93'),8,true);
 const radar=new Mesh();radar.box([0,0,0],[.2,1.2,4.5],hex('#c9c9c0'));
 /* Fuel bowser and a tug parked on the apron. */
 m.box([-120,1.6,tz-60],[4,1.4,1.3],hex('#c8a53d'));m.box([-116,1.2,tz-60],[1.2,1.2,1.3],hex('#2c3e50'));
 m.box([-60,.9,tz-50],[1.8,.6,1.1],hex('#e3c04a'));
 /* The windsock. */
 m.cyl([L/2-140,0,40],[L/2-140,6,40],.08,.08,hex('#ddd'),6,true);
 const sock=new Mesh();sock.cyl([0,0,0],[2.6,0,0],.45,.2,hex('#e8692c'),10,false);
 return{body:m,runway:rw,taxi:tw,parts:[{name:'radar',mesh:radar,pivot:[tower.x+40,8.4,tower.z-10],axis:[0,1,0],spin:1.2},{name:'sock',mesh:sock,pivot:[L/2-140,6,40],axis:[0,1,0],sock:true}],
  len:L,width:Wd,taxiZ:tz,shelters,tower,
  /* Lights: runway edges every 60 m, the threshold, the approach, the taxiway edges. */
  lights:(()=>{const out=[];for(let x=-L/2;x<=L/2;x+=60)for(const z of [-Wd/2-1,Wd/2+1])out.push({p:[x,.3,z],c:[1,.95,.8],k:'edge'});
   for(let z=-Wd/2;z<=Wd/2;z+=4){out.push({p:[-L/2-1,.3,z],c:[.2,1,.3],k:'thr'});out.push({p:[L/2+1,.3,z],c:[1,.2,.15],k:'end'});}
   for(let d=60;d<=600;d+=60)for(let z=-6;z<=6;z+=3)out.push({p:[-L/2-d,.5,z],c:[1,.95,.85],k:'app'});
   for(let x=-L/2+60;x<=L/2-60;x+=50)for(const z of [tz-12,tz+12])out.push({p:[x,.25,z],c:[.25,.45,1],k:'taxi'});
   return out;})()};
}

/* ---- the pilot, close to --------------------------------------------------------------------------------- */
/* What the camera on the coaming sees when a pilot calls: him, from the instrument panel, under his
   helmet with the visor down and the mask on — which is all of a pilot's face anybody ever sees — and the
   seat behind him, the canopy round him and the sky through it. Frame: his head at the origin, x towards the
   camera, y up, z to his right. Parts: the head (it turns and nods), the body, the hand on the stick. */
function pilotCloseup(team     ,rotary     ){
 const helmet=hex(team?'#8a8b7a':'#c9c9c0'),suit=hex(team?'#5f6248':'#56634a'),dark=hex('#202326'),rubber=hex('#4d5249');
 const head=new Mesh();
 head.sphere([0,.01,0],.16,helmet,16,[1.06,1,.96]);
 head.sphere([.05,.02,0],.152,[.07,.08,.1,1],14,[.86,.5,1.02]);          // the visor, down
 head.box([.03,.13,0],[.1,.03,.11],helmet);                               // the visor housing
 head.cyl([.11,-.07,0],[.175,-.085,0],.06,.045,rubber,12,true);           // the mask
 head.cyl([.16,-.1,0],[.13,-.2,.05],.022,.022,rubber,8);                  // its hose
 head.box([-.02,-.1,.15],[.05,.04,.012],dark);head.box([-.02,-.1,-.15],[.05,.04,.012],dark);
 const body=new Mesh();
 body.cyl([0,-.12,0],[-.01,-.22,0],.07,.08,suit,10,true);
 body.box([-.03,-.44,0],[.14,.22,.25],suit);
 body.box([.02,-.34,0],[.12,.1,.26],hex('#6b6e4c'));                      // the life preserver
 for(const z of [.13,-.13])body.box([.06,-.36,z],[.03,.16,.03],dark);      // the harness
 body.cyl([.13,-.2,.02],[.11,-.5,.08],.022,.022,rubber,8);                // the hose on down to the regulator
 /* The seat behind him: the headbox, its warning stripes, the rails. */
 body.box([-.24,.02,0],[.07,.24,.17],hex('#2e3134'));
 body.box([-.17,.2,0],[.005,.025,.12],hex('#d1b23a'));
 for(const z of [.19,-.19])body.box([-.24,-.35,z],[.05,.4,.02],hex('#3a3d40'));
 /* The arms: one on the throttle, one on the stick. */
 const armL=new Mesh();armL.cyl([0,0,0],[.22,-.24,-.04],.05,.045,suit,8,true);armL.cyl([.22,-.24,-.04],[.4,-.3,-.02],.045,.04,suit,8,true);armL.sphere([.42,-.3,-.02],.045,hex('#3b3a33'),6);
 const armR=new Mesh();armR.cyl([0,0,0],[.22,-.26,.04],.05,.045,suit,8,true);armR.cyl([.22,-.26,.04],[.38,-.36,.0],.045,.04,suit,8,true);armR.sphere([.4,-.37,0],.045,hex('#3b3a33'),6);
 /* Round him: the canopy arch behind, the sills, the bubble. A helicopter has a door post and a roof. */
 const frame=new Mesh(),fc=hex('#3f4549');
 if(!rotary){
  for(let k=0;k<=10;k++){const a=k/10*Math.PI,a2=(k+1)/10*Math.PI;if(k===10)break;
   const m=(a+a2)/2;frame.box([-.42,.05+Math.sin(m)*.42,Math.cos(m)*.46],[.035,.035,.075],fc,[1,0,0],[0,Math.sin(m),Math.cos(m)],[0,Math.cos(m),-Math.sin(m)]);}
  for(const z of [.47,-.47])frame.box([.2,-.32,z],[.7,.05,.04],fc);
 }else{
  frame.box([-.5,0,.6],[.05,.7,.05],fc);frame.box([-.5,0,-.6],[.05,.7,.05],fc);frame.box([-.1,.62,0],[.6,.03,.7],hex('#2b2f30'));
  frame.box([.2,-.38,.62],[.7,.04,.04],fc);
 }
 const glass=new Mesh();
 if(!rotary)glass.loft([{x:.9,y:-.3,w:.05,h:.05},{x:.6,y:-.12,w:.45,h:.4},{x:0,y:-.05,w:.5,h:.5},{x:-.6,y:-.1,w:.46,h:.44},{x:-1.1,y:-.3,w:.2,h:.15}],[.55,.65,.72,.18],18);
 return{head,body,armL,armR,frame,glass,headAt:[0,0,0],shoulderL:[-.02,-.26,-.22],shoulderR:[-.02,-.26,.22]};
}

root.CinderAirModels={Mesh,hex,MODELS,figure,carrier,escort,airfield,JERSEY,pilotCloseup,seated};
})(typeof globalThis!=='undefined'?globalThis:this);
