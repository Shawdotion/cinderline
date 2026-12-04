/* GENERATED from src/rotor-look.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Through the blades 7.193 — how a turning rotor looks, in one place. Read-only: nothing here changes the battle.

   Every rotor the game draws is drawn from this file: the battle's helicopters near (river-fx.ts) and far (battle-air.ts),
   the air viewer's helicopters and propellers (air-view.ts, hose-scene.ts, wings-range.ts), the 172's propeller from
   outside and from its seat, the Stork's, the landing's lift and the drones'. Until 7.193 each drew its own: a flat grey
   disc of one darkness over the whole circle, written into the depth like a solid plate (so the cloud behind it was cut
   away and the sky showed through a hole the shape of the rotor), with the blades on top of it as planks, sharp at
   whatever angle the frame caught them, and the same disc on a parked aircraft whose rotor was not turning at all.

   WHAT THE EYE GETS OF A BLADE. A picture is the light that reached the eye in the time it stands for, tau (s): the
   battle's time between this picture and the last (gl-world.ts, the picture's exposure), and when the battle stands
   still, the last picture's. In that time a blade turning at omega (rad/s) sweeps

       dth = omega tau                                                               (rad)

   A point at radius r (m) that the blade passes over is under it while the blade's chord c (m) goes by, c / (r omega)
   seconds of the tau, so that point is dark for the share

       h(r) = c / (r dth)          (at most 1: where the sweep is narrower than the blade, it is dark the whole time)

   of the picture, and the band the blade swept is dark by h with a ramp at each end as the blade came into it and left
   it (its width the blade's own, c / r, or the sweep's, whichever is the less). Spread so, a blade keeps its own area
   at every speed, which is the point of it: nothing is added or taken away, only smeared. Stopped, it is the blade,
   sharp. Turning slowly (starting, running down), a sharp blade with a short smear behind it. At speed, a fan as wide
   as it turned and as faint as it is wide. And once the fans of N blades meet (dth >= 2 pi / N), a ring as dark as the
   blades' own share of it,

       s(r) = N c / (2 pi r)                                                          (the blades' share of the ring)

   which over the whole disc is the rotor's solidity, N c / (pi R): 8 % for an H-60, a quarter of the ring by its hub,
   a twenty-fifth at its tips. (The 172's propeller disc, c172-model.ts, was already this ring; it is drawn from here
   now, with the speed it turns at.)

   A blade whose tip turns less than its own chord in the picture (dth R <= c) is seen whole: it is drawn as a solid
   thing, with depth and a shadow, by whoever draws it (solid()). Any more and it is see-through, drawn after everything
   behind it (the cloud included) and writing no depth: in the battle, gl-world.ts's veil.

   THE ROTORS OF A TYPE. rotorsOf(T) lists every rotor a rotors.ts type has, each on its own: its hub, its axis, its hand
   (hand: +1 clockwise seen from above, -1 the other way: rotors.ts handOf, which its blade strikes read too), its
   speed and its blades. One rotor and a tail rotor (the Mi-8, the H-60), two coaxial turning against each other (the
   Ka-52), and whatever a type lists later: nothing here knows how many there are.

   The mesh: in the rotor's own frame, its disc in x-y and its axis along +z, blade 0 along +x, turning from +x toward +y
   for a positive sweep (the smear behind it, toward -y), the other way for a negative one; colours 0 to 1 with each
   vertex's darkness as its alpha; made once for each sweep a twelfth of a degree apart and kept. */
(function(root     ){
'use strict';
const TAU=Math.PI*2;
/* the blades' colour where a type gives none: the dark grey of a rotor blade's paint, as river-fx.ts drew them */
const BLADE=[29/255,33/255,32/255];
/* where a blade's own airfoil begins, as a share of the radius: inside it the hub, the grips and the cuffs, which each
   drawing has as its own solid part (EST: 0.10 to 0.15 R on the types drawn) */
const ROOT=.12;
/* the tail rotor's chord where a type gives none (EST: a quarter of a metre, the H-60's 0.25 m) */
const TAIL_CHORD=.25;
/* the time a picture stands for while the battle stands still before any has moved: one picture of a screen at 60 a
   second */
const STILL=1/60;
/* the steps a fan's middle is cut into (rad), the rings along a blade (share of R), and the sweeps kept */
const STEP=5*Math.PI/180,RING=.08,QN=48;

/* A look: a rotor's own facts, made whole. spec: {blades, R (m), root (share of R), chord (m, or a function of the share
   of R), bands ([[to share of R, [r,g,b]], ...] from the root out: a painted tip)} */
const LOOKS=new WeakMap();
let NEXT=1;
function lookOf(spec     ){
 let L=LOOKS.get(spec);if(L)return L;
 const ch=spec.chord,fn=typeof ch==='function'?ch:()=>(ch||.3);
 L={id:NEXT++,blades:Math.max(1,spec.blades|0),R:spec.R,root:spec.root!=null?spec.root:ROOT,chord:fn,bands:spec.bands||[[1,BLADE]],
  thick:spec.thick!=null?spec.thick:.12,cache:new Map()};
 LOOKS.set(spec,L);return L;
}
/* The angle a blade turns in one picture: signed by the way it turns. */
function sweep(omega        ,tau        ){return omega*tau;}
/* The smear's darkness at radius r for a blade of chord c that swept dth: the share of the picture a point there is under
   the blade. */
function cover(c        ,r        ,dth        ){const a=Math.abs(dth);return a*r<=c?1:c/(r*a);}
/* The blades seen whole: the tip turns no more than its own chord in the picture. */
function solid(spec     ,dth        ){const L=lookOf(spec);return Math.abs(dth)*L.R<=L.chord(1);}
/* The rotor's solidity: the share of its disc its blades cover. */
function solidity(spec     ){const L=lookOf(spec);let a=0;const n=64;for(let k=0;k<n;k++){const x=L.root+(1-L.root)*(k+.5)/n;a+=L.blades*L.chord(x)*(1-L.root)*L.R/n;}return a/(Math.PI*L.R*L.R);}

/* The mesh for a sweep, in the rotor's own frame. */
function build(L     ,dth        ){
 const N=L.blades,R=L.R,ad=Math.abs(dth),s=dth<0?-1:1,ring=ad>=TAU/N;
 const m     ={p:[],n:[],c:[],u:[],i:[],ring,dth};
 const vert=(x        ,y        ,col          ,a        )=>{m.p.push(x,y,0);m.n.push(0,0,1);m.c.push(col[0],col[1],col[2],a);m.u.push(0,0);return m.p.length/3-1;};
 let x0=L.root;
 for(const [x1,col] of L.bands){
  if(!(x1>x0))continue;
  const nr=Math.max(1,Math.ceil((x1-x0)/RING)),xs          =[];
  for(let j=0;j<=nr;j++)xs.push(x0+(x1-x0)*j/nr);
  if(ring){
   /* the fans have met: a ring as dark as the blades' share of it */
   const NS=48;let prev               =null;
   for(const x of xs){
    const r=x*R,a=Math.min(1,N*L.chord(x)/(TAU*r)),row          =[];
    for(let k=0;k<NS;k++){const t=k/NS*TAU;row.push(vert(Math.cos(t)*r,Math.sin(t)*r,col,a));}
    if(prev)for(let k=0;k<NS;k++){const k1=(k+1)%NS;m.i.push(prev[k],prev[k1],row[k1],prev[k],row[k1],row[k]);}
    prev=row;
   }
  }else{
   /* each blade's fan: u is the angle behind the blade's leading edge as it is now; the band it swept runs from u = 0 to
      w + dth, dark by h between its ramps (columns at 0, u1, the middle cut in K, u2 and u3) */
   let K=1;for(const x of xs){const w=L.chord(x)/(x*R);K=Math.max(K,Math.ceil(Math.abs(w-ad)/STEP));}
   for(let b=0;b<N;b++){
    const ab=b/N*TAU;let prev               =null;
    for(const x of xs){
     const r=x*R,w=L.chord(x)/r,h=ad>0?Math.min(1,w/ad):1,u1=Math.min(w,ad),u2=Math.max(w,ad),u3=w+ad;
     const row          =[];
     const put=(u        ,a        )=>{const t=ab+s*(w/2-u);row.push(vert(Math.cos(t)*r,Math.sin(t)*r,col,a));};
     put(0,0);put(u1,h);for(let k=1;k<K;k++)put(u1+(u2-u1)*k/K,h);put(u2,h);put(u3,0);
     if(prev)for(let k=0;k<row.length-1;k++)m.i.push(prev[k],prev[k+1],row[k+1],prev[k],row[k+1],row[k]);
     prev=row;
    }
   }
  }
  x0=x1;
 }
 return m;
}
/* The mesh for a sweep, kept: sweeps a 48th of the blades' spacing apart share one (a twelfth of a degree's difference
   in the smear of a five-bladed rotor is nothing the eye can tell). */
function mesh(spec     ,dth        ){
 const L=lookOf(spec),gap=TAU/L.blades,s=dth<0?-1:1;
 let q=Math.round(Math.abs(dth)/gap*QN);if(q>QN)q=QN;
 const key=s*(q+1);
 let m=L.cache.get(key);
 if(!m){m=build(L,s*Math.min(q,QN)/QN*gap*(q>=QN?1.0001:1));L.cache.set(key,m);}
 return m;
}
/* The mesh turned to the rotor's phase (rad, the way the rotor turns: blade 0's angle from +x), into plain arrays for a
   writer that places each vertex itself (river-fx.ts, landing-fx.ts): x and y in the disc, the colour and darkness, and
   the triangles. */
const POSED={x:new Float32Array(0),y:new Float32Array(0),m:null       };
function posed(spec     ,dth        ,phase        ){
 const m=mesh(spec,dth),n=m.p.length/3;
 if(POSED.x.length<n){POSED.x=new Float32Array(n*2);POSED.y=new Float32Array(n*2);}
 const c=Math.cos(phase),s=Math.sin(phase),X=POSED.x,Y=POSED.y,p=m.p;
 for(let k=0;k<n;k++){const x=p[k*3],y=p[k*3+1];X[k]=x*c-y*s;Y[k]=x*s+y*c;}
 POSED.m=m;return POSED;
}
/* A matrix (column-major, 16) that carries the mesh's frame into a part's own: blade 0 along e, the axis along a, so a
   turn about a by the part's angle (right-handed, as battle-air.ts partMatrix and air-view.ts m3.axis turn) carries the
   mesh with the blades. */
function basis(e          ,a          ){
 const y=[a[1]*e[2]-a[2]*e[1],a[2]*e[0]-a[0]*e[2],a[0]*e[1]-a[1]*e[0]];
 return new Float32Array([e[0],e[1],e[2],0, y[0],y[1],y[2],0, a[0],a[1],a[2],0, 0,0,0,1]);
}

/* Into the battle's frame (gl-world.ts API), for a writer that places each vertex itself: the mesh turned to phase, each
   vertex put where put(u, v) says (the disc's own coordinates, its plane's, to the world's [x, y, z]). Too fast to be
   seen whole, into the veil (API.veilN: after the cloud, no depth), each vertex as dark as its smear, n the disc's
   normal; seen whole, solid triangles in col (API.tri: depth, a shadow), and true. */
const PACKED=new WeakMap();
function toBattle(A     ,spec     ,dth        ,phase        ,put                                 ,n          ,col        ){
 if(solid(spec,dth)){
  const Q=posed(spec,0,phase),m=Q.m,nv=m.p.length/3,W            =[];
  for(let k=0;k<nv;k++)W.push(put(Q.x[k],Q.y[k]));
  for(let t=0;t<m.i.length;t+=3)A.tri(W[m.i[t]],W[m.i[t+1]],W[m.i[t+2]],col,0);
  return true;
 }
 const Q=posed(spec,dth,phase),m=Q.m,nv=m.p.length/3,GC=root.CinderGLCore;
 let pc=PACKED.get(m);
 if(!pc){pc=new Uint32Array(nv);for(let k=0;k<nv;k++)pc[k]=GC.rgba(m.c[k*4]*255,m.c[k*4+1]*255,m.c[k*4+2]*255,m.c[k*4+3]);PACKED.set(m,pc);}
 const W=new Float32Array(nv*3);
 for(let k=0;k<nv;k++){const w=put(Q.x[k],Q.y[k]);W[k*3]=w[0];W[k*3+1]=w[1];W[k*3+2]=w[2];}
 const I=m.i;
 for(let t=0;t<I.length;t++){const k=I[t];A.veilN(W[k*3],W[k*3+1],W[k*3+2],n[0],n[1],n[2],pc[k]);}
 return false;
}

/* ---- the rotors of a rotors.ts type -------------------------------------------------------------------------------------- */
const TYPED=new WeakMap();
/* Each rotor of the type T: {look, hub [x, y, z] in its frame (x forward, y to starboard, z up), hand (+1 clockwise seen
   from above, -1 the other way; a tail rotor +1), rpm, tail (true for the tail rotor: its disc stands in x-z), k (its
   index among the main rotors)}. */
function rotorsOf(T     ){
 let out=TYPED.get(T);if(out)return out;
 out=[];
 const RS=root.CinderRotors,handOf=RS&&RS.handOf?RS.handOf:(Tt     ,k        )=>(Tt.hand&&Tt.hand[k]?Tt.hand[k]:(k?-1:1));
 /* (One fleet 7.194) each hub where its type puts it (rotors.ts hubOf, which the blade strikes read too): a tilt-rotor's
    two at its wing tips; until now every hub was drawn over the middle */
 const hubOf=RS&&RS.hubOf?RS.hubOf:(Tt     ,k        )=>[Tt.hubs&&Tt.hubs[k]?Tt.hubs[k][0]:0,Tt.hubs&&Tt.hubs[k]?Tt.hubs[k][1]:0,Tt.rotorZ[k]];
 const main={blades:T.blades,R:T.rotorR,chord:T.chord,root:T.bladeRoot!=null?T.bladeRoot:ROOT};
 (T.rotorZ||[]).forEach((rz        ,k        )=>out.push({look:main,hub:hubOf(T,k),hand:handOf(T,k),rpm:T.rpm,tail:false,k}));
 if(T.tail)out.push({look:{blades:T.tail.blades,R:T.tail.r,chord:T.tail.chord||TAIL_CHORD,root:.2},hub:[T.tail.x,T.tail.y,T.tail.z],hand:1,rpm:T.tail.rpm,tail:true,k:-1});
 TYPED.set(T,out);return out;
}

/* (for the whiteboard and the tests) the numbers for one rotor at a speed: its sweep, whether it is seen whole, the
   darkness of its smear at a few radii and the ring it would make */
function numbers(spec     ,rpm        ,tau        ){
 const L=lookOf(spec),om=rpm/60*TAU,d=sweep(om,tau),at=(x        )=>({x,r:x*L.R,c:L.chord(x),h:cover(L.chord(x),x*L.R,d),ring:Math.min(1,L.blades*L.chord(x)/(TAU*x*L.R))});
 return{omega:om,dth:d,deg:d*180/Math.PI,meet:TAU/L.blades,ring:Math.abs(d)>=TAU/L.blades,solid:solid(spec,d),solidity:solidity(spec),at:[at(Math.max(L.root,.15)),at(.5),at(.75),at(1)]};
}

root.CinderRotorLook={BLADE,ROOT,STILL,TAIL_CHORD,lookOf,sweep,cover,solid,solidity,mesh,posed,basis,toBattle,rotorsOf,numbers};
})(typeof globalThis!=='undefined'?globalThis:this);
