/* GENERATED from src/ejection-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The ejection, as it is seen (The face 7.365).

   ejection.ts flies it: the canopy thrown off as a body, the seat up its rails, out into the air and turned by it, its
   rocket, its drogue or its booms, the man let go and his parachute filling, the empty seat falling on. Until now the
   page showed almost none of that: the seat rose in the panel's window and was gone, the man stood in the air as a
   soldier stands on the ground, and nothing burnt. This file draws what the battle has, where it has it:

     THE SEAT IN THE AIR   the same seat the cockpit shows (face-cam.ts seatMesh), at the flight's place and turned as
                           the air has turned it (m.F, m.U), in the aircraft's own pass (battle-air.ts extra).
     THE MAN ON IT         the battle's man (gl-world.ts soldier asks GL.ejectMan while he is on his seat): sat as he
                           sat in the cockpit, his hands on the handles, his heels back; an arm or his legs the
                           windblast tore loose (m.blast) thrown back along the air; bare-headed if it took his helmet.
                           Off the seat he is the battle's man under a filling canopy (canopy-fx.ts), as any jumper.
     THE ROCKET            its flame at the nozzle while it burns, and the smoke it left where it burnt (m.burn: the
                           flight's own record), which hangs in the air, spreads, thins and goes with the wind.
     THE DROGUE            the ACES II's and the Martin-Baker's on its bridle, down the air from the seat's back; the
                           K-36's two booms out behind its headbox, a small drogue at each tip.
     THE CANOPY, THE SEAT  the bodies the battle keeps (sim.ejecta): her canopy turning over as it falls, the empty
                           seat tumbling, each where it is and lying where it landed.

   Presentation only. Nothing here changes the battle. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!CinderGL.internal||!window.CinderEject||!window.CinderBattleAir)return;
const GL=CinderGL,I=GL.internal,C=I.core,EJ=window.CinderEject,BA=window.CinderBattleAir,DEG=Math.PI/180;
const FCk=()=>window.CinderFaceCam,TWk=()=>window.CinderTween;
const FX     ={on:true,
 /* the smoke: how long a puff is seen (s), its radius when made and its growth (m, m per root second), how far the gas
    carries it from the nozzle before the air stops it (m, in `stop` s), how fast it rises (m/s), how strongly it shows
    and the time that halves in (s) */
 smoke:{life:9,r0:.26,grow:1.1,carry:1.8,stop:.12,rise:.35,alpha:.5,fade:3.2},
 /* the drogue: its bridle's two legs meet this far down the air (m), its skirt is this far, its radius (m: a 1.5 m
    ribbon drogue, EST) */
 drogue:{meet:2.2,at:5.6,r:.7},
 /* the K-36's booms: their length (m), how far they splay, their drogues' radius */
 boom:{len:1.5,splay:.18,r:.17},
 /* what the last frame drew (men: counted as they are drawn, read off when the effects pass closes the frame) */
 stats:{men:0,menNow:0,seats:0,bodies:0,puffs:0}};
const add=(a     ,b     )=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sc=(a     ,k        )=>[a[0]*k,a[1]*k,a[2]*k],sub=(a     ,b     )=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a     ,b     )=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a     ,b     )=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=(a     )=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];};
const clamp=(v        ,a        ,b        )=>v<a?a:v>b?b:v;
const tNow=()=>{const T=TWk();return T&&T.valid?T.time:sim.time;};
const isRotor=(c     )=>!!(sim.rotors&&sim.rotors.includes(c));
const crafts=()=>(sim.rotors||[]).concat(sim.aircraft||[],sim.airWrecks||[]);
const inFlight=(m     )=>(m.state==='free'||m.state==='opening')&&!!m.p&&!!m.F;
const Wd=(Fr     ,v     )=>[Fr.F[0]*v[0]+Fr.R[0]*v[1]+Fr.U[0]*v[2],Fr.F[1]*v[0]+Fr.R[1]*v[1]+Fr.U[1]*v[2],Fr.F[2]*v[0]+Fr.R[2]*v[1]+Fr.U[2]*v[2]];
const hAt=(x        ,y        )=>sim.heightAt?sim.heightAt(clamp(x,0,sim.map.w),clamp(y,0,sim.map.h)):0;

/* ---- the seat's shape, and where the flight's point is on it -------------------------------------------------------------- */
/* The cockpit draws a seat about its man's neck (face-cam.ts seatOf: where he sits in her, the seat's back, its kind).
   The flight's point (m.p) is the place ejection.ts took for him in the airframe (its seatPoint) carried up the rails;
   the drawn man's hips are a little off that (d0). So that nothing jumps as the seat leaves the rails, it is drawn
   there with that difference, which is let go over the first 0.15 s: from then his hips are the flight's point, as they
   are when the battle's own drawing takes him over under his canopy. */
const SHAPE=new WeakMap();
function shapeOf(c     ,m     ){
 let s=SHAPE.get(m);if(s)return s;
 const FC=FCk(),rot=isRotor(c),P={craft:c,seat:m.seat,role:'pilot',side:0,team:c.team,kind:rot?'rotor':'jet'};
 let S0     =null,d0=[0,0,0];
 try{S0=FC.seatOf(P);const sp=EJ.seatPoint(sim,c,m.seat);d0=sub(sp,add(S0.neck,FC.hipOf(S0)));}catch(e){S0=null;}
 const model=rot?c.kind:c.model;
 const S=S0?Object.assign({},S0,{neck:[0,0,0]}):{neck:[0,0,0],back:(EJ.BACK[model]??15)*DEG,seat:c.eject.key,stick:'centre',kind:rot?'rotor':'jet',model};
 s={S,d0,P};SHAPE.set(m,s);return s;
}
/* the seat's frame as the page has it now: its axes (x forward, y to its right, z up its own up), its origin at the
   man's neck; `lead` the page's time from the battle's last step (s, never ahead of it) */
function flying(c     ,m     ,lead        ){
 const FC=FCk(),H=shapeOf(c,m),F=m.F,U=m.U,R=cross(U,F),Fr     ={o:[0,0,0],F,R,U};
 const p=add(m.p,sc(m.v,lead)),k=clamp(1-(tNow()-m.leftAt)/.15,0,1);
 const hip=add(p,Wd(Fr,sc(H.d0,-k)));
 Fr.o=sub(hip,Wd(Fr,FC.hipOf(H.S)));
 return{S:H.S,P:H.P,Fr,p,hip};
}
/* which man of which aircraft a soldier in the air is */
const REC=new WeakMap();
function recOf(u     ){
 const r=REC.get(u);if(r)return r;
 for(const c of crafts()){const E=c.eject;if(!E)continue;for(const m of E.men)if(m.unit===u.id){const q={c,m};REC.set(u,q);return q;}}
 return null;
}
/* the way the air goes past him, in the seat's own lines */
function windIn(m     ,Fr     ){
 const w=sim.windAt?sim.windAt(clamp(m.p[0],0,sim.map.w),clamp(m.p[1],0,sim.map.h),Math.max(.5,m.p[2]-hAt(m.p[0],m.p[1])),sim.time):{x:0,y:0,z:0};
 const d=unit([-(m.v[0]-w.x),-(m.v[1]-w.y),-(m.v[2]-(w.z||0))]);
 return{w:[dot(d,Fr.F),dot(d,Fr.R),dot(d,Fr.U)],d};
}

/* ---- the man on his seat ---------------------------------------------------------------------------------------------- */
GL.ejectMan=function(u     ){
 const FC=FCk(),A=GL.api;
 if(!FX.on||!FC||!A||!A.skeleton||!window.CinderCabin||!window.CinderFlight||!window.CinderPilotLook)return false;
 const R=recOf(u);if(!R||!inFlight(R.m)||(u.jump&&u.jump.rig))return false;
 const c=R.c,m=R.m,G=flying(c,m,tNow()-sim.time),O=FC.headOpts(G.P,G.Fr,true),B=m.blast;
 const fl=B&&(B.armL||B.armR||B.legs)?{armL:B.armL,armR:B.armR,legs:B.legs,w:windIn(m,G.Fr).w}:null;
 const p=FC.manPose(G.S,G.Fr,true,[0,0,0],fl);if(!p)return false;
 let dress=FC.dressFor(A,O.v);
 /* his helmet gone in the windblast, his mask with it */
 if(B&&B.helmet){dress=Object.assign({},dress,{head:'bare',helmet:null});O.helmet=null;}
 A.skeleton(p,u.team,false,Object.assign({dress,facing:Math.atan2(G.Fr.F[1],G.Fr.F[0])},O));
 FC.harnessOn(A,p,O.v,{seat:G.S});
 FX.stats.menNow++;
 return true;
};

/* ---- the seat, the empty seat, her canopy: in the aircraft's own pass ------------------------------------------------------ */
const BODY=new WeakMap();
function seatShapeOf(b     ){
 let s=BODY.get(b);if(s)return s;
 const FC=FCk(),J=FC.JET&&FC.JET[b.model];
 s={S:{neck:[0,0,0],back:(J?J.back:EJ.BACK[b.model]??15)*DEG,seat:b.key,stick:'centre',kind:'jet',model:b.model}};
 BODY.set(b,s);return s;
}
/* her canopy: the model's own part (air-models.ts, in the model's lines: x forward, y up, z to port), set on the body so
   that at the moment it goes it is where the aircraft's drawing had it (d: the part's own origin from the body's point,
   in the body's lines), and lying on its sill once it is down */
function canopyOf(b     ){
 let s=BODY.get(b);if(s)return s;
 const c=crafts().find((q     )=>q.id===b.from),name=c?BA.modelOf(c):b.model,md=BA.model(name),part=md&&md.parts.find((q     )=>q.name==='canopy');
 let d=[-.1,0,-.3];
 if(part&&c){try{const sp=EJ.seatPoint(sim,c,0),pv=part.pivot,of=part.offset||[0,0,0];d=sub([pv[0]+of[0],-(pv[2]+of[2]),pv[1]+of[1]],[sp[0]+.3,0,sp[2]+.95]);}catch(e){/* as above */}}
 s={part,d};BODY.set(b,s);return s;
}
BA.extra.push(function(list     ,K     ){
 const FC=FCk();if(!FX.on||!FC||!FC.seatMesh)return;
 const t=tNow(),lead=Math.min(0,t-sim.time);
 FX.stats.seats=0;FX.stats.bodies=0;
 for(const c of crafts()){
  const E=c.eject;if(!E)continue;const Kd=EJ.SEATS[E.key];if(!Kd||!Kd.carried)continue;
  for(const m of E.men){
   if(!inFlight(m)||m.seatBody)continue;
   const G=flying(c,m,lead);FX.stats.seats++;
   list.push({x:G.p[0],y:G.p[1],z:G.p[2],span:2,draw:(s     ,k     )=>K.draw(K.upload(FC.seatMesh(G.S)),FC.M4(G.Fr.o,G.Fr.F,G.Fr.R,G.Fr.U),k)});
  }
 }
 for(const b of sim.ejecta||[]){
  const p=b.landed?b.p:add(b.p,sc(b.v,lead)),F=b.F,U=b.U,R=cross(U,F);FX.stats.bodies++;
  if(b.kind==='seat'){
   const S=seatShapeOf(b).S,o=sub(p,Wd({F,R,U},FC.hipOf(S)));
   list.push({x:p[0],y:p[1],z:p[2],span:2,draw:(s     ,k     )=>K.draw(K.upload(FC.seatMesh(S)),FC.M4(o,F,R,U),k)});
  }else if(b.kind==='canopy'){
   const Q=canopyOf(b);if(!Q.part)continue;
   const d=b.landed?[-.1,0,0]:Q.d,o=add(p,Wd({F,R,U},d)),M=new Float32Array(16);
   /* (the model's lines into the battle's: its x is the body's forward, its y the body's up, its z the body's port) */
   M[0]=F[0];M[1]=F[1];M[2]=F[2];M[4]=U[0];M[5]=U[1];M[6]=U[2];M[8]=-R[0];M[9]=-R[1];M[10]=-R[2];M[12]=o[0];M[13]=o[1];M[14]=o[2];M[15]=1;
   /* ((In his hands 7.370) its glass and the frame it is held in: the sills, the arch across its back and, on an aircraft
      with a windscreen of its own, the arch it closed on that with (air-models.ts canopy); the windscreen stays on her) */
   list.push({x:p[0],y:p[1],z:p[2],span:3,draw:(s     ,k     )=>{K.draw(K.upload(Q.part.mesh),M,.6*k);if(Q.part.frame)K.draw(K.upload(Q.part.frame),M,k);}});
  }
 }
});

/* ---- the flame, the smoke, the drogue: in the world's own batches ---------------------------------------------------------- */
const pc=(h        ,a        )=>C.packColour(h,a);
/* a rocket's flame: soft glowing blobs from the nozzle down the way its gas goes, white at the nozzle, yellow, then
   orange and thinning, flickering a little (a glowing line has hard ends; flame tapers) */
function flame(A     ,p     ,d     ,k        ,t        ,len        ){
 const N=14;
 for(let i=0;i<N;i++){
  const s=i/(N-1),at=.05+(s*.45+s*s*.55)*len,fl=1+.16*Math.sin(t*113+i*2.3)*(.3+s);
  const r=(.1+.2*Math.sin(Math.min(1,s*1.6)*Math.PI/2)*(1-.35*s))*fl*Math.sqrt(k),a=(s<.15?.95:s<.5?.8:.6*(1-(s-.5)/.5))*k;
  A.glowParticle(p[0]+d[0]*at,p[1]+d[1]*at,p[2]+d[2]*at,r,pc(s<.15?'#fffbea':s<.5?'#ffdc8a':'#ff9d3c',a),1);
 }
}
/* the smoke a burn left (m.burn: where, when, how strong, the way the gas went): each place a puff that the gas carried
   a little way, then stood in the air; it widens as the root of its age, thins, rises slowly and goes with the wind */
function smoke(A     ,m     ,t        ){
 const B=m.burn,K=FX.smoke,n=B.length;if(!n||t-B[n-5]>K.life)return;
 const w=sim.windAt?sim.windAt(clamp(B[0],0,sim.map.w),clamp(B[1],0,sim.map.h),Math.max(.5,B[2]-hAt(B[0],B[1])),sim.time):{x:0,y:0,z:0};
 for(let i=0;i<n;i+=8){
  const age=t-B[i+3];if(age<0||age>K.life)continue;
  const go=K.carry*(1-Math.exp(-age/K.stop)),a=B[i+4]*K.alpha*Math.exp(-age/K.fade)*Math.min(1,age/.03)*(1-age/K.life);
  if(a<.012)continue;
  A.particle(B[i]+B[i+5]*go+w.x*age,B[i+1]+B[i+6]*go+w.y*age,B[i+2]+B[i+7]*go+(w.z||0)*age+K.rise*age,K.r0+K.grow*Math.sqrt(age),pc(age<.25?'#e9e2d2':'#d6d3cb',a),0,1,0,i);
  FX.stats.puffs++;
 }
}
/* two lines square to an axis */
function square(ax     ){const e=unit(cross(ax,Math.abs(ax[2])<.9?[0,0,1]:[1,0,0]));return[e,cross(ax,e)];}
/* a small round canopy of cloth: its mouth's middle at `base`, its crown `depth` further along `ax`, `r` its mouth's
   radius, its gores shaded by turns so its roundness reads, its crown left open (the vent); its lines from `meet` to
   its skirt */
function cup(A     ,base     ,ax     ,r        ,depth        ,meet     ,col     ,line     ){
 const [e1,e2]=square(ax),N=12,M=4,dim=C.shadePacked(col,.86),mid=add(base,sc(ax,depth*.3));
 const pt=(j        ,k        )=>{const ph=k/M*Math.PI/2*.9,a=j/N*Math.PI*2,rr=r*Math.cos(ph),z=depth*Math.sin(ph);
  return[base[0]+(e1[0]*Math.cos(a)+e2[0]*Math.sin(a))*rr+ax[0]*z,base[1]+(e1[1]*Math.cos(a)+e2[1]*Math.sin(a))*rr+ax[1]*z,base[2]+(e1[2]*Math.cos(a)+e2[2]*Math.sin(a))*rr+ax[2]*z];};
 for(let k=0;k<M;k++)for(let j=0;j<N;j++){
  const a=pt(j,k),b=pt(j+1,k),c=pt(j+1,k+1),d=pt(j,k+1),na=unit(sub(a,mid)),nb=unit(sub(b,mid)),nc=unit(sub(c,mid)),nd=unit(sub(d,mid)),cl=j&1?dim:col;
  A.tri(a,b,c,cl,A.MAT_CLOTH,na,nb,nc,null);A.tri(a,c,d,cl,A.MAT_CLOTH,na,nc,nd,null);
 }
 if(meet)for(let j=0;j<N;j+=2){const s=pt(j,0);A.seg(meet[0],meet[1],meet[2],s[0],s[1],s[2],.005,1,line,0);}
}
function drogue(A     ,c     ,m     ,lead        ){
 const Kd=EJ.SEATS[c.eject.key],G=flying(c,m,lead),F=G.Fr.F,U=G.Fr.U,R=G.Fr.R,h=G.hip,d=windIn(m,G.Fr).d,k=clamp(m.drogue,0,1);
 const web=A.col('#c9c4b3'),cloth=A.col('#d8d5c8'),metal=A.col('#7b8084');
 const at=(f        ,r        ,u        )=>[h[0]+F[0]*f+R[0]*r+U[0]*u,h[1]+F[1]*f+R[1]*r+U[1]*u,h[2]+F[2]*f+R[2]*r+U[2]*u];
 if(Kd.stab==='booms'){
  /* the K-36's booms, telescoped out as far as they have come, a small drogue trailing from each tip */
  const B=FX.boom;
  for(const s of [1,-1]){
   const a=at(-.3,s*.235,.78),dir=unit(add(add(sc(F,-.75),sc(U,.6)),sc(R,s*B.splay))),tip=add(a,sc(dir,B.len*k));
   A.seg(a[0],a[1],a[2],tip[0],tip[1],tip[2],.03,1,metal,(A.SEG_ROUND|0)|(A.SEG_SHADED|0));
   if(k>.6)cup(A,add(tip,sc(d,.25)),d,B.r,B.r*.9,tip,cloth,web);
  }
  return;
 }
 /* a drogue on its bridle: two legs from the top and the foot of the seat's back to where they meet, a riser on down
    the air, the drogue's lines and its cloth */
 const D=FX.drogue,meet=add(h,sc(d,D.meet*k)),sk=add(h,sc(d,D.at*k)),mid=add(h,sc(d,(D.at-1.5)*k));
 for(const a of [at(-.32,0,.8),at(-.36,0,-.12)])A.seg(a[0],a[1],a[2],meet[0],meet[1],meet[2],.012,1,web,0);
 A.seg(meet[0],meet[1],meet[2],mid[0],mid[1],mid[2],.012,1,web,0);
 cup(A,sk,d,D.r*Math.max(.25,k),D.r*.85*Math.max(.25,k),mid,cloth,web);
}
function fx(){
 if(!FX.on||!GL.active||!window.sim||!GL.api)return;
 const A=GL.api,FC=FCk(),t=tNow(),lead=Math.min(0,t-sim.time);
 FX.stats.men=FX.stats.menNow;FX.stats.menNow=0;FX.stats.puffs=0;
 for(const c of crafts()){
  const E=c.eject;if(!E)continue;const Kd=EJ.SEATS[E.key];if(!Kd)continue;
  for(const m of E.men){
   /* his look kept against his soldier, for the battle's own drawing of him from here on */
   if(m.unit!=null&&FC&&FC.lookKeep&&sim.unitById){const u=sim.unitById(m.unit);if(u)FC.lookKeep(u,c,m.seat);}
   if(m.burn&&m.burn.length)smoke(A,m,t);
   if(m.state==='firing'&&m.fire!=null&&t>=m.fire&&m.burn&&m.burn.length){
    /* the catapult's flash under the seat as it goes up the rails */
    const B=m.burn,i=B.length-8;flame(A,[B[i],B[i+1],B[i+2]],[B[i+5],B[i+6],B[i+7]],.5,t,.5);
   }
   if(!inFlight(m)||!FC)continue;
   if(t-m.leftAt<Kd.rocketFor){
    /* its rocket: along the seat's own rails' line (the K-37's on its lanyard over the man, pulling him) */
    const G=flying(c,m,lead),push=Kd.carried&&!m.seatBody?add(sc(m.F,m.thr[0]),sc(m.U,m.thr[1])):m.rail;
    const noz=m.noz?add(m.noz,sc(m.v,lead)):add(G.hip,sc(push,Kd.carried?-.45:2.4));
    flame(A,noz,sc(push,-1),1,t,2.4);
    if(!Kd.carried){
     const top=add(noz,sc(push,.55)),sh=add(G.hip,sc(m.hang||push,.5));
     A.seg(noz[0],noz[1],noz[2],top[0],top[1],top[2],.09,1,A.col('#5d6266'),(A.SEG_ROUND|0)|(A.SEG_SHADED|0));
     A.seg(sh[0],sh[1],sh[2],noz[0],noz[1],noz[2],.015,1,A.col('#c9c4b3'),0);
    }
   }
   if(m.drogue>0&&Kd.carried&&!m.seatBody)drogue(A,c,m,lead);
  }
 }
}
/* (the world's effects pass is where its batches are still open: the frame's, and a camera's picture's) */
{const base=typeof effects==='function'?effects:null;if(base)effects=function(){base();try{fx();}catch(e){console.warn('Cinderline: the ejection',e);}};}
window.CinderEjectFX=FX;
})();
