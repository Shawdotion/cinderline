/* GENERATED from src/z-draw.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* z-draw.js — V's (STAGE2-PLAN.md §4.6, §5.3a; D-S2-18): the infected drawn as rows of the store. Browser only.

   Stage 2 takes the infected out of sim.units (D-S2-1): each is a row of a packed store (z-store.js, Z's), a column a
   field (HYBRID.md Appendix A, zrow/1). The renderers found the infected by walking the units, so with the store on
   they would draw nobody. Here they are drawn straight from the columns, every one that is on the screen, at a cost
   that lets a street full of them draw at thirty pictures a second.

   WHAT IS DRAWN, by how many device pixels a metre come to where the row stands (62-draw.md §3's tiers, with ±15 %
   hysteresis so that nothing flickers between two at a boundary):
     near   14 px a metre and over: the whole figure, as an infected unit's (gl-world.js glZombie: ragdoll.js's
            zombiePose, and for a row that has a handle its stagger, fall, crawl and rising from the handle's side state,
            read only). At most A_MAX a picture, the nearest the middle of the screen (or the eye): the others are
            drawn as tier C, never left out. EST: a whole figure costs about as much as a man's, 10-15 us a picture
            (62-draw.md §3, "today"), so a horde filling the screen at street zoom would otherwise cost 30-45 ms.
     C      under 14: six parts from the columns with no pose solved — the trunk, two legs, two arms and the head — and
            its shadow, with the same proportions, lean, gait and arms as the whole figure (zombiePose's), so that the
            change of tier is a change of detail, not of what it is doing.
     D      under 1.1 (a figure under two pixels tall): one stroke.
     dead   a row killed (Z.kill: flagged DEAD and taken off ON, until the store compacts it, at most a second later) and
            then each entry of Z.dead: near, the ragdoll body (gl-world.js glBody), the same body before and after
            compaction; farther, falling and then lying where it fell. A row removed (Z.remove: the same flags, its zid
            in Z.gone) has walked off the map to the county and leaves no body.
   GOING DOWN (zfix): the same body is on the screen in every picture from its feet to the ground, at every tier. Until
   6.3.2 a killed row was skipped as off the map (its ON taken away) until compaction, and then drawn only if one of ours
   still had it in his eyes or knew of the corpse: the infected blinked out as they fell and some never came back.
   Now a row our side saw on its feet when it was last drawn stays seen as it falls and lies (the drawing's own memory,
   by zid, through compaction), and at tier C and D the fall is drawn: its parts go from where they stood (or from where
   a fall or a getting-up had them, zbody.js's balance on the handle) to where they lie, by the fall's own clock
   (bodies.js's collapse record: born, duration; else the store's time of death), gravity's p², the clothes darkening
   as it goes. A row going over or getting up alive is drawn the same way between its feet and the ground.
   Where: between the battle's last two steps, as the men are (Engine 6.0, draw-tween.js): px + alpha·(x − px), the
   store keeping each row's place at the start of the step (px, py, written by zc_begin alone). A row that moved more
   than a man can in a step (3 m, draw-tween.js LIMIT.man: thrown, or put there) is drawn where it is.
   Gait: the walk phase advances with the row's speed (|v| from vx, vy), so that its feet do not slide: a foot swings
   through 2A in half a cycle, so the cadence is pi·v / 2A, with the stride A shortening at a crawl and at full length
   for the kind's usual speed (the speed at which zombiePose's old fixed cadence, ZRATE, would have been right); never
   above four times that cadence (a row thrown by a blast is not walking).
   Look: the colours of its clothes and skin from its kind and its id (S.Z_BASE + zid), by gl-world.js's own tone, so a
   row is the same figure in every tier and as a unit.

   NOTHING HERE MAKES A HANDLE (plan §4.1, the pure-view rule). The rows are read through Z.c, and only a near row asks
   Z.drawRow(i, out) for out.h, its handle if it already has one (never made by asking). Nothing here writes to the
   store or the battle. The per-row state of the drawing itself (its gait) lives here, by row, and follows the rows
   through compaction by their zid.

   For the page's other files: CinderZDraw.eachRow(sim, fn) walks the rows on the map as one scratch record (no handle
   made), and CinderZDraw.drawnAt(sim, i, out) gives where row i is drawn; see the end of the file.
   Called from gl-world.js (glRender, after the units; GL.zkit) and game.js (the 2D map and the minimap, after
   render()), each behind `sim.Z`: with no store, nothing here runs and the frame is the one it was. */
(function(root){
'use strict';
const PI=Math.PI;
const FLAG={ON:1,AWAKE:2,DESIRE:4,LOW:8,INDOORS:16,HELD:32,DOWN:64,DUE:128,HOLDING:256,LOOK:512,DEAD:1024};
const ON=FLAG.ON,LOW=FLAG.LOW,DOWN=FLAG.DOWN,DEAD=FLAG.DEAD,GRIP=FLAG.HELD|FLAG.HOLDING;
const KIND=(root.CinderZSchema&&root.CinderZSchema.KIND)||['walker','runner','brute','crawler','screamer','bloater'];
const MODE=(root.CinderZSchema&&root.CinderZSchema.MODE)||['idle','alert','hunt','dormant'];
const zBase=()=>{const S=root.CinderSim&&root.CinderSim.Simulation;return S&&S.Z_BASE||16777216;};

/* The tiers, in device pixels a metre (62-draw.md §3). A_MAX is the most rows drawn whole in one picture: MEASURED in
   Chrome on this machine (design-work/stage2/v), a whole figure costs about 1.9 us of the picture and a tier-C one
   0.7 us, so 600 whole cost about 0.7 ms more than 600 in C. */
const TIER={A:14,D:1.1,HYST:.15,A_MAX:600};
/* Further than this in one step is a jump, not movement (draw-tween.js LIMIT.man), metres. */
const JUMP=3;

/* ---- the figure's proportions, by kind (ragdoll.js zombiePose, standing; gl-world.js zombieTone's bulk and trunk) ----
   big: the kind's size; bulk: its limbs' thickness; lean: the trunk bent forward from the hips (radians); stride: half
   a step at full length (m, before big); wide: the feet apart; lift: a foot lifted at the top of its swing; shw: the
   shoulders apart; rate: zombiePose's old fixed cadence (radians a second of phase), kept as the cadence at full
   stride, which sets the kind's full-stride speed vFull. */
const ZRATE     ={walker:4.4,runner:9.5,brute:3.8,crawler:3.2,screamer:4.8,bloater:3.6};
const FIG=KIND.map((name     )=>{
 const big=name==='brute'?1.2:name==='bloater'?1.06:1,bulk=name==='brute'?1.35:name==='bloater'?1.18:1;
 const lean=name==='runner'?.42:name==='brute'?.24:name==='bloater'?.1:.3;
 const stride=name==='runner'?.56:name==='brute'?.3:name==='bloater'?.24:.26;
 const hb=.21*big,A1=stride*big,rate=ZRATE[name]||4.4;
 return{name,big,bulk,torso:name==='bloater'?.5:name==='brute'?.38:.27,lean,stride,
  cf:.46*big*Math.sin(lean),cz:.46*big*Math.cos(lean),
  hf:.46*big*Math.sin(lean)+hb*Math.sin(lean+.35)+.02,hz:.46*big*Math.cos(lean)+hb*Math.cos(lean+.35)-.02,
  wide:name==='bloater'?.17:.12,lift:name==='runner'?.24:.09,shw:(name==='brute'?.25:name==='bloater'?.22:.18)*big,
  rate,A1,vFull:rate*2*A1/PI,crawl:name==='crawler',runner:name==='runner',reachKind:name==='walker'||name==='screamer'};
});
const K_CRAWLER=KIND.indexOf('crawler');
/* A crawler's (or a row on the ground's) usual speed, for its cadence (EST: a pull of the arms every 1.5 m, at ZRATE). */
const CRAWL_V=.3;

/* zombiePose's variety: ragdoll.js rng(seed), its first four numbers, the same seed glZombie gives it. */
const RV4=new Float64Array(4);
function variety(id     ){
 let s=(Math.imul((id|0)+7,2246822519)>>>0)||1;
 for(let k=0;k<4;k++){s=(Math.imul(s,1664525)+1013904223)>>>0;RV4[k]=s/4294967296;}
 return RV4;
}

/* ---- the drawing's own memory of each row: its gait, and its tier through the eye --------------------------------
   By row, tagged with the row's zid. The store compacts its dead rows away (stably, in order) and grows by re-layout,
   so a row's index can change between pictures: when a tag no longer matches, the memory is carried over by walking
   the old tags and the new zids together (both increase down the rows: the store appends and compacts in order). */
const M     ={sim:null,cap:0,n:0,tag:null,ph:null,ss:null,tier:null,seen:null,t:null,mapTier:2,frames:0};
function memGrow(n     ){
 let c=M.cap||1024;while(c<n)c*=2;
 if(c===M.cap)return;
 const tag=new Float64Array(c).fill(-1),ph=new Float32Array(c),ss=new Float32Array(c),tier=new Uint8Array(c),seen=new Uint8Array(c);
 if(M.tag){tag.set(M.tag.subarray(0,M.n));ph.set(M.ph .subarray(0,M.n));ss.set(M.ss .subarray(0,M.n));tier.set(M.tier .subarray(0,M.n));seen.set(M.seen .subarray(0,M.n));}
 M.tag=tag;M.ph=ph;M.ss=ss;M.tier=tier;M.seen=seen;M.cap=c;
}
function fresh(i     ,zid     ){M.tag [i]=zid;M.ph [i]=(zid*1.3)%(2*PI);M.ss [i]=0;M.tier [i]=0;M.seen [i]=0;}
/* A row that has left the rows (compacted to Z.dead, or gone to the county) and that our side saw when it was last
   drawn: its stride then, for the rest of its fall, by zid (zfix). Read by drawDeadList and map2d. */
const LEFT=new Map();
function memory(sim     ,c     ,n     ){
 if(M.sim!==sim){M.sim=sim;M.n=0;M.t=null;M.mapTier=2;if(M.tag)M.tag.fill(-1);LEFT.clear();}
 if(n>M.cap)memGrow(n);
 const zid=c.zid,tag     =M.tag;let same=n===M.n;
 if(same)for(let i=0;i<n;i++)if(tag[i]!==zid[i]){same=false;break;}
 if(!same){
  /* Old tags and new zids both increase: walk them together. A zid not found is a new row; an old tag passed over has
     left the rows. */
  const on=M.n,otag=Float64Array.from(tag.subarray(0,on)),oph=Float32Array.from(M.ph .subarray(0,on)),oss=Float32Array.from(M.ss .subarray(0,on)),otier=Uint8Array.from(M.tier .subarray(0,on)),oseen=Uint8Array.from(M.seen .subarray(0,on));
  const gone=(j     )=>{if(oseen[j])LEFT.set(otag[j],{ph:oph[j],ss:oss[j]});};
  let j=0;
  for(let i=0;i<n;i++){
   const z=zid[i];
   while(j<on&&otag[j]<z){gone(j);j++;}
   if(j<on&&otag[j]===z){tag[i]=z;M.ph [i]=oph[j];M.ss [i]=oss[j];M.tier [i]=otier[j];M.seen [i]=oseen[j];j++;}
   else fresh(i,z);
  }
  for(;j<on;j++)gone(j);
  for(let i=n;i<on;i++)tag[i]=-1;
  M.n=n;
 }
}
/* Killed, not removed: a row with DEAD whose zid the store has not put in Z.gone (Z.remove's, for one gone off the map
   to the county). Z.kill takes ON away as Z.remove does, so ON alone cannot tell a body from nobody. */
function killed(Z     ,c     ,i     ,f     ){return(f&DEAD)!==0&&!(Z.gone&&Z.gone.has(c.zid[i]));}
/* Where row i is drawn: between its place at the step's start and now, unless it jumped. Fills out.x, out.y. */
function between(c     ,i     ,a     ,out     ){
 const x=c.x[i],y=c.y[i];
 if(a<1){const px=c.px[i],py=c.py[i],dx=x-px,dy=y-py;if(dx*dx+dy*dy<=JUMP*JUMP){out.x=px+dx*a;out.y=py+dy*a;return out;}}
 out.x=x;out.y=y;return out;
}
function alphaNow(){const TW=root.CinderTween;return TW&&TW.valid?TW.alpha:1;}
/* The heading (the body phase's alone, hx, hy, unit), or along +x for a row that has never had one. */
function headingOf(c     ,i     ,out     ){const hx=c.hx[i],hy=c.hy[i],q=hx*hx+hy*hy;if(q>.25){out.fx=hx;out.fy=hy;}else{out.fx=1;out.fy=0;}return out;}

/* Advance row i's gait by dt seconds of the drawn clock: the stride eases toward its length at this speed, and the
   phase turns at the cadence that keeps the planted foot where it is. */
function gait(i     ,ki     ,v     ,low     ,dt     ){
 const F=FIG[ki]||FIG[0];
 let want,omega;
 if(low||F.crawl){want=v>.05?1:0;omega=v>.05?F.rate*Math.min(2,v/CRAWL_V):0;}
 else{want=Math.min(1,v/F.vFull);omega=v>.02?Math.min(4*F.rate,PI*v/(2*F.A1*Math.max(.2,M.ss [i]))):0;}
 const s=M.ss [i],k=2.6*dt;
 M.ss [i]=s<want?Math.min(want,s+k):Math.max(want,s-k);
 if(dt>0&&omega>0){let p=M.ph [i]+omega*dt;if(p>1e4)p-=2*PI*Math.floor(p/(2*PI));M.ph [i]=p;}
}

/* ---- tier C: six parts from the columns --------------------------------------------------------------------------- */
/* (Dressed) A LEG'S AND AN ARM'S THICKNESS, m across before the kind's bulk: each the mean of the widths at the two ends of
   its two parts as the whole figure draws them (gl-world.js drawSkeleton: the standard man in rags, kit.ts S.limbsOf; the
   forearm bare, as the infected's are drawn there), so that the change of tier stays a change of detail, not of the
   figure. They had been 0.12 and 0.09, the means of the figure's old even widths (the thigh 0.13 and the shin 0.11, the
   upper arm 0.10 and the forearm 0.085), and are those still with S.dressedModel off or no S.limbsOf. Found once for each
   setting of the switch (looked at once a picture, by world). */
const LW={on:-1,leg:.12,arm:.09};
function limbWidths(){
 const S=root.CinderSim&&root.CinderSim.Simulation,DM=S&&S.dressedModel,on=DM&&DM.on?1:0;
 if(LW.on===on)return LW;
 LW.on=on;LW.leg=.12;LW.arm=.09;
 const std=S&&S.bodySizeModel&&S.bodySizeModel.standard;
 if(on&&S.limbsOf&&std){
  const L=S.limbsOf(std,'rags',{thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0});
  LW.leg=(L.thigh[0]+L.thigh[1]+L.shin[0]+L.shin[1])/4;LW.arm=(L.upper[0]+L.upper[1]+L.foreBare[0]+L.foreBare[1])/4;
 }
 return LW;
}
const T_={cloth:0,skin:0,hair:0,dead:false};
function toneOf(K     ,id     ,ki     ,dead     ){
 /* gl-world.js zombieTone's arithmetic (zombieToneOf there), so the figure is the same one at every tier. dead: true
    (or 1) the dead's shaded clothes; a fraction, part of the way there (a fall, zfix). */
 const Z=K.ZTONE,h=Math.imul((id|0)+1,2654435761)>>>0,name=KIND[ki];
 let cloth=Z.type[name]||Z.cloth[h%Z.cloth.length],skin=Z.skin[(h>>>8)%Z.skin.length];
 if(dead){const k=dead===true||dead>=1?1:+dead;cloth=K.shade(cloth,k>=1?.82:1-.18*k);skin=K.shade(skin,k>=1?.85:1-.15*k);}
 T_.cloth=cloth;T_.skin=skin;T_.hair=(h>>>12)%4?Z.hair[(h>>>14)%Z.hair.length]:0;T_.dead=!!dead;
 return T_;
}
/* (Dressed) A row's trunk and limbs (RS) and its head are flagged as the whole figure flags them (gl-world.js drawSkeleton:
   a man's cloth and skin, 8, and his ball, 1), so that in the battle's own light the map's sun lights a row in tier C, and
   one going over, falling or lying, from the side it lights the same one drawn whole (gl-core.js bodyShade), where the rim
   fixed to the screen had lit it from the screen's right: the change of tier stays a change of detail. A kit without the
   bits (a test's stand-in) gives nought, as before. The one stroke of tier D is not shaded at all, so it has no side to lose
   and keeps its flags. */
function standing(K     ,x     ,y     ,g     ,fx     ,fy     ,ki     ,ph     ,ss     ,id     ,T     ,reach     ,tone     ){
 const F=FIG[ki]||FIG[0],big=F.big,bk=F.bulk,Lx=-fy,Ly=fx,RS=K.SEG_ROUND|K.SEG_SHADED|(K.SEG_CLOTH|0);
 const v=variety(id),va=v[0],vb=v[1],vd=v[3];
 const sw=Math.sin(ph),cw=Math.cos(ph),moving=ss>.02;
 const pz=g+(.92-(moving?Math.abs(sw)*.03:0))*big;
 const cx=x+fx*F.cf,cy=y+fy*F.cf,cz=pz+F.cz;
 const cloth=tone.cloth,skin=tone.skin;
 K.seg(x,y,pz,cx,cy,cz,F.torso,2,cloth,RS);
 /* The legs: the stride and the dragged foot of zombiePose. */
 const stride=F.stride*big*(moving?ss:0),drag=vb<.5?0:1;
 for(let k=0;k<2;k++){
  const side=k?-1:1,s2=k?-sw:sw,c2=k?-cw:cw,dragged=!F.runner&&k===drag;
  const foot=s2*stride*(dragged?.55:1);
  const lift=moving?Math.max(0,c2)*F.lift*(dragged?.12:1)*ss:0;
  const hipL=side*.1*big,fl=side*(F.wide+(dragged?.04:.01)),ff=foot-(dragged?.06:0);
  K.seg(x+Lx*hipL,y+Ly*hipL,pz-.04,x+fx*ff+Lx*fl,y+fy*ff+Ly*fl,g+.05+lift*.45,LW.leg*bk,1,cloth,RS);
 }
 /* The arms, by kind: reaching (some walkers and screamers always do, as zombiePose's), swinging (a runner), held
    out (a bloater), or hanging and swaying. */
 const shf=F.cf-.01,shz=cz-.05*big,swing=moving?sw*ss:Math.sin(T*1.1+vd*5)*.25;
 const reaching=reach||F.reachKind&&va<.55;
 for(let k=0;k<2;k++){
  const side=k?-1:1,sl=side*F.shw,sx=x+fx*shf+Lx*sl,sy=y+fy*shf+Ly*sl;
  let hf,hl,hz;
  if(reaching){hf=.48;hl=-side*.06;hz=shz-.04;}
  else if(F.runner){hf=swing*side*.36;hl=side*.06;hz=shz-.34+Math.max(0,swing*side)*.2;}
  else if(KIND[ki]==='bloater'){hf=.12;hl=side*.34;hz=shz-.36;}
  else{hf=swing*side*.14+.04;hl=side*.04;hz=shz-.54*big;}
  K.seg(sx,sy,shz,sx+fx*hf+Lx*hl,sy+fy*hf+Ly*hl,hz,LW.arm*bk,1,cloth,RS);
 }
 K.disc(x+fx*F.hf,y+fy*F.hf,pz+F.hz,.115*bk,2,skin,.95,K.DISC_SHADED|(K.DISC_CLOTH|0));
 K.decalCS(x,y,.34,.3,fx,fy,K.SHADOW,1,0,1,0,0,g);
}
/* On the ground: crawling on its belly (a crawler, or LOW), or down and not dead (DOWN): zombiePose's crawler. */
function onGround(K     ,x     ,y     ,g     ,fx     ,fy     ,ki     ,ph     ,ss     ,id     ,T     ,pulling     ,tone     ){
 const F=FIG[ki]||FIG[0],bk=F.bulk,Lx=-fy,Ly=fx,RS=K.SEG_ROUND|K.SEG_SHADED|(K.SEG_CLOTH|0);
 const v=variety(id),va=v[0],vb=v[1];
 const pull=pulling?(ss>.02?Math.sin(ph*.7):Math.sin(T*1.3+va*6)*.2):0;
 const P=(fw     ,lf     )=>{OUT.x=x+fx*fw+Lx*lf;OUT.y=y+fy*fw+Ly*lf;return OUT;};
 const cloth=tone.cloth,skin=tone.skin;
 let p=P(-.14,0);const ax=p.x,ay=p.y;p=P(.3,0);
 K.seg(ax,ay,g+.15,p.x,p.y,g+.22,F.torso,2,cloth,RS);
 for(let k=0;k<2;k++){
  const side=k?-1:1;
  p=P(-.16,side*.1);const hx=p.x,hy=p.y;p=P(-1,side*(k?.2:.25));
  K.seg(hx,hy,g+.14,p.x,p.y,g+.06,LW.leg*bk,1,cloth,RS);
  p=P(.28,side*.19);const sx=p.x,sy=p.y;p=P(.62+side*pull*.2,side*.24);
  K.seg(sx,sy,g+.21,p.x,p.y,g+.05,LW.arm*bk,1,cloth,RS);
 }
 p=P(.56,(vb-.5)*.1);K.disc(p.x,p.y,g+.32,.115*bk,2,skin,.95,K.DISC_SHADED|(K.DISC_CLOTH|0));
 K.decalCS(x+fx*.1,y+fy*.1,.6,.3,fx,fy,K.SHADOW,1,0,.9,0,0,g);
}
const OUT={x:0,y:0};
/* The dead, lying as they fell: face down or on the back, the limbs thrown out, by its id. */
function lying(K     ,x     ,y     ,g     ,fx     ,fy     ,ki     ,id     ,tone     ){
 const F=FIG[ki]||FIG[0],bk=F.bulk,Lx=-fy,Ly=fx,RS=K.SEG_ROUND|K.SEG_SHADED|(K.SEG_CLOTH|0);
 const v=variety(id),va=v[0],vb=v[1],vc=v[2];
 const P=(fw     ,lf     )=>{OUT.x=x+fx*fw+Lx*lf;OUT.y=y+fy*fw+Ly*lf;return OUT;};
 const cloth=tone.cloth,skin=tone.skin;
 let p=P(-.2,0);const ax=p.x,ay=p.y;p=P(.32,(va-.5)*.1);const cx=p.x,cy=p.y;
 K.seg(ax,ay,g+.12,cx,cy,g+.13,F.torso,2,cloth,RS);
 for(let k=0;k<2;k++){
  const side=k?-1:1,out=side*(.18+(k?vb:vc)*.22);
  p=P(-.22,side*.1);const hx=p.x,hy=p.y;p=P(-1.02,out);
  K.seg(hx,hy,g+.11,p.x,p.y,g+.07,LW.leg*bk,1,cloth,RS);
  p=P(.3,side*.19);const sx=p.x,sy=p.y;p=P(.3+(k?va:vb)*.35-.1,side*(.32+(k?vc:va)*.25));
  K.seg(sx,sy,g+.12,p.x,p.y,g+.06,LW.arm*bk,1,cloth,RS);
 }
 p=P(.58,(vc-.5)*.14);K.disc(p.x,p.y,g+.12,.115*bk,2,skin,.95,K.DISC_SHADED|(K.DISC_CLOTH|0));
 K.decalCS(x+fx*.15,y+fy*.15,.62,.32,fx,fy,K.SHADOW,1,0,.9,0,0,g);
}
/* Tier D: one stroke, standing or lying. */
function stroke(K     ,x     ,y     ,g     ,fx     ,fy     ,ki     ,flat     ,tone     ){
 const F=FIG[ki]||FIG[0];
 if(flat)K.seg(x-fx*.8,y-fy*.8,g+.15,x+fx*.6,y+fy*.6,g+.15,.4*F.bulk,1.2,tone.cloth,K.SEG_ROUND);
 else K.seg(x,y,g+.1,x+fx*F.cf,y+fy*F.cf,g+1.5*F.big,.45*F.bulk,1.2,tone.cloth,K.SEG_ROUND);
}

/* ---- going down, at tier C and D (zfix) ------------------------------------------------------------------------------
   A pose is recorded instead of drawn (the same functions, given a recording kit), part by part in one order — the
   trunk, the legs, the arms, the head, the shadow (standing() draws a leg, a leg, an arm, an arm; onGround() and
   lying() a leg and an arm a side, put back in that order) — and two poses are mixed part for part: the ends of every
   part, its thickness, the head and the shadow's place, size and axis. So a fall is the figure itself going from its
   feet to the ground, at no more cost than three figures for each one falling. */
const REC_N=7,REC_W=13,ORD_UP=[0,1,2,3,4,5,6],ORD_FLAT=[0,1,3,2,4,5,6];
const recNew=()=>({t:new Int8Array(REC_N),a:new Float64Array(REC_N*REC_W)});
const RA=recNew(),RG=recNew(),RL=recNew(),RM=recNew(),RO=recNew();
/* (Dressed) the recording kit carries the cloth bits too (SEG_CLOTH, DISC_CLOTH, from GL.zkit), so a pose recorded and mixed
   is emitted with the flags the same pose drawn straight has: a row going over or falling dead is lit as it was standing */
const RK={SEG_ROUND:0,SEG_SHADED:0,DISC_SHADED:0,SEG_CLOTH:0,DISC_CLOTH:0,SHADOW:0,rec:null,ord:null,k:0,
 put(           type     ,args     ,m     ){const s=this.ord [this.k++];if(s==null)return;const o=s*REC_W,a=this.rec .a;this.rec .t[s]=type;for(let j=0;j<m;j++)a[o+j]=+args[j];},
 seg(){this.put(0,arguments,10);},disc(){this.put(1,arguments,8);},decalCS(){this.put(2,arguments,13);}};
function recInto(K     ,rec     ,ord     ){
 RK.SEG_ROUND=K.SEG_ROUND;RK.SEG_SHADED=K.SEG_SHADED;RK.DISC_SHADED=K.DISC_SHADED;RK.SEG_CLOTH=K.SEG_CLOTH|0;RK.DISC_CLOTH=K.DISC_CLOTH|0;RK.SHADOW=K.SHADOW;
 RK.rec=rec;RK.ord=ord;RK.k=0;rec.t.fill(-1);return RK;
}
/* out = A and B mixed by k (0 A, 1 B), part for part; a part only one of them has is A's. */
function mix(out     ,A     ,B     ,k     ){
 for(let s=0;s<REC_N;s++){
  const t=A.t[s];out.t[s]=t;if(t<0)continue;
  const o=s*REC_W,a=A.a,b=B.a,m=out.a;
  for(let j=0;j<REC_W;j++)m[o+j]=a[o+j];
  if(B.t[s]!==t)continue;
  const L=t===0?7:t===1?4:6;
  for(let j=0;j<L;j++)m[o+j]=a[o+j]+(b[o+j]-a[o+j])*k;
  if(t===2){const fx=m[o+4],fy=m[o+5],q=Math.sqrt(fx*fx+fy*fy);if(q>1e-6){m[o+4]=fx/q;m[o+5]=fy/q;}else{m[o+4]=a[o+4];m[o+5]=a[o+5];}m[o+9]=a[o+9]+(b[o+9]-a[o+9])*k;}
 }
 return out;
}
function emit(K     ,R     ){
 const a=R.a;
 for(let s=0;s<REC_N;s++){
  const t=R.t[s],o=s*REC_W;
  if(t===0)K.seg(a[o],a[o+1],a[o+2],a[o+3],a[o+4],a[o+5],a[o+6],a[o+7],a[o+8],a[o+9]);
  else if(t===1)K.disc(a[o],a[o+1],a[o+2],a[o+3],a[o+4],a[o+5],a[o+6],a[o+7]);
  else if(t===2)K.decalCS(a[o],a[o+1],a[o+2],a[o+3],a[o+4],a[o+5],a[o+6],a[o+7],a[o+8],a[o+9],a[o+10],a[o+11],a[o+12]);
 }
}
/* zbody.js's balance on a handle: how far over a fall has gone (0 on its feet, 1 on the ground: under gravity, p²), and
   how far up a getting-up has come (0 on the ground, 1 on its feet: smoothly), at the drawn moment T. */
function fallK(T     ,b     ){const d=b.until>b.t0?b.until-b.t0:.85,p=(T-b.t0)/d;return p<=0?0:p>=1?1:p*p;}
function riseK(T     ,b     ){const p=(T-b.t0)/(b.riseFor>0?b.riseFor:3);return p<=0?0:p>=1?1:p*p*(3-2*p);}
/* Up between the ground (0) and its feet (1), for a row alive whose balance is going over or getting up; else -1. */
function upAlive(h     ,T     ){
 const b=h&&h.zb&&h.bal;if(!b)return -1;
 if(b.mode==='falling')return 1-fallK(T,b);
 if(b.mode==='rising')return riseK(T,b);
 return -1;
}
/* Where death found it: on its feet (1), on the ground (0), or partway (a fall under way goes on; a getting-up stops
   where it was). The balance first, then the collapse record's posture, then the posture the store kept at the kill. */
function upAtDeath(h     ,b     ,ki     ,born     ,T     ){
 const bal=h&&h.zb&&h.bal;
 if(bal){
  if(bal.mode==='falling')return 1-fallK(T,bal);
  if(bal.mode==='rising')return riseK(born,bal);
  if(bal.mode!=='up'&&bal.mode!=='stagger')return 0;
 }
 if(b&&b.startPosture)return b.startPosture==='prone'?0:1;
 if(h&&h.wasPosture)return h.wasPosture==='prone'?0:1;
 return ki===K_CRAWLER?0:1;
}
/* A fall with no record of its own (s): the middle of bodies.js's BODY.duration for one that drops. */
const DEATH_FALL=.75;
/* How far a dead one's own fall has gone at T (1 when it lies still, or when nothing says when it fell). */
function deathK(h     ,tD     ,T     ){
 const b=h&&h.body,born=b&&b.born!=null?b.born:tD;
 if(born==null||!(born===born)||!(T===T))return 1;
 const p=(T-born)/(b&&b.duration>0?b.duration:DEATH_FALL);
 return p>=1?1:p<=0?0:p*p;
}
/* A row on its way between its feet and the ground (up 1 standing, 0 on the ground), alive, at tier C or D. */
function goingDown(K     ,x     ,y     ,g     ,fx     ,fy     ,ki     ,ph     ,ss     ,id     ,T     ,tone     ,up     ,tier     ,reach     ){
 if(tier===1){
  stroke(recInto(K,RA,ORD_UP),x,y,g,fx,fy,ki,false,tone);stroke(recInto(K,RG,ORD_UP),x,y,g,fx,fy,ki,true,tone);
 }else{
  standing(recInto(K,RA,ORD_UP),x,y,g,fx,fy,ki,ph,ss,id,T,reach,tone);onGround(recInto(K,RG,ORD_FLAT),x,y,g,fx,fy,ki,ph,0,id,T,false,tone);
 }
 emit(K,mix(RO,RA,RG,1-up));
}
/* A dead one at tier C or D: lying as it fell; while its fall lasts, on the way down from where death found it. h its
   handle (live or retired) if it has one, tD the store's time of death, ph and ss its stride when it was last drawn. */
function fallen(K     ,x     ,y     ,g     ,fx     ,fy     ,ki     ,id     ,tier     ,h     ,tD     ,T     ,ph     ,ss     ){
 const kd=deathK(h,tD,T),tone=toneOf(K,id,ki,kd>=1?true:kd);
 LAST=(kd>=1?'l':'f')+(tier===1?'D':'C');
 if(kd>=1){if(tier===1)stroke(K,x,y,g,fx,fy,ki,true,tone);else lying(K,x,y,g,fx,fy,ki,id,tone);return;}
 const b=h&&h.body,up=upAtDeath(h,b,ki,b&&b.born!=null?b.born:tD,T);
 if(tier===1){
  stroke(recInto(K,RA,ORD_UP),x,y,g,fx,fy,ki,false,tone);stroke(recInto(K,RG,ORD_UP),x,y,g,fx,fy,ki,true,tone);
  emit(K,mix(RO,mix(RM,RA,RG,1-up),RG,kd));return;
 }
 standing(recInto(K,RA,ORD_UP),x,y,g,fx,fy,ki,ph,ss,id,T,false,tone);
 onGround(recInto(K,RG,ORD_FLAT),x,y,g,fx,fy,ki,ph,0,id,T,false,tone);
 lying(recInto(K,RL,ORD_FLAT),x,y,g,fx,fy,ki,id,tone);
 emit(K,mix(RO,mix(RM,RA,RG,1-up),RL,kd));
}

/* ---- a row whose body is solid in the battle, at every tier (Flesh and bone; the far tiers decided 2026-12-15) ------
   One of the infected in a fight has its body in the battle (flesh-men.ts: its handle's cqc, solid, with W and W0, its
   sixteen joints in the world at this step's end and at the step's before). Near, it is drawn from those joints and
   nothing else (melee-pose.ts, through GL.zkit.glZombie). Farther, the six parts and the one stroke had been drawn from
   the row's own columns (standing, onGround, goingDown, fallen): a body held up and bent over a man, thrown, or fallen
   was drawn upright at its place or falling by a clock of its own, half a metre to two metres from where the battle had
   it, and the picture changed what it was doing at 14 px a metre. Now they are drawn from the same joints, between the
   two steps by alpha as the near figure has them, and through the same points the near figure is drawn from
   (melee-figure.ts seventeen: the trunk to the foot of its neck, a hand on its forearm's line beyond the wrist, a foot on
   its shin's beyond the ankle): its trunk; each leg through its knee and each arm through its elbow, so that a body on its
   hands and knees or curled on the ground reads as one (four parts more than a row on its feet, for the few that fight);
   its head where its head is; its shadow under its trunk as the near figure lays it; and the one stroke from between its
   feet to its head. Dead the same: one killed in a fight lies where its body lies, at every tier, near too (melee-pose.ts
   rowSolid), where the map had made a body of its own for it that fell again from a pose of its own.
   CinderMeleeFigure.M.solid.on false, or no solid record: the row's own figure, as before. */
const SJ=new Float32Array(48),SM=new Float32Array(45),NOFIG={};
/* the map's points drawn here, in this order, and the battle's own joint (S.cqcJoints) for each where there is no near
   figure to ask (a page without melee-figure.ts: the joints themselves, the hands at the wrists and the feet at the ankles) */
const MJ=['pelvis','chest','head','lSh','lEl','lHa','rSh','rEl','rHa','lHi','lKn','lFo','rHi','rKn','rFo'];
const BJ=[0,2,3,4,5,6,7,8,9,10,11,12,13,14,15];
let SOLID_LAST=false;
function solidRec(h     ){
 const c=h&&h.cqc;
 if(!c||c.solid!==true||!c.W||c.W.length<48)return null;
 const FG=root.CinderMeleeFigure;
 return FG&&FG.M&&FG.M.solid&&FG.M.solid.on===false?null:c;
}
/* row i's handle, if it has one (never made here): the store's own list, read in place of a copy of the row */
function handleAt(Z     ,i     ){const H=Z.H;return H?H[i]||null:handleIf(Z,i);}
function solidPoints(h     ,c     ){
 const W=c.W,W0=c.W0&&c.W0.length>=48?c.W0:W,a=Math.max(0,Math.min(1,alphaNow()));
 for(let k=0;k<48;k++)SJ[k]=W0[k]+(W[k]-W0[k])*a;
 const FG=root.CinderMeleeFigure,GA=root.CinderGL&&root.CinderGL.api,Jm=GA&&GA.J;
 if(FG&&typeof FG.seventeen==='function'&&Jm&&Jm.lHa!=null&&Jm.lFo!=null){
  const MP=root.CinderMeleePose,fig=MP&&typeof MP.figureOf==='function'&&MP.figureOf(h)||NOFIG;
  const p=FG.seventeen(fig,SJ,Jm);
  for(let k=0;k<15;k++){const o=Jm[MJ[k]]*3;SM[k*3]=p[o];SM[k*3+1]=p[o+1];SM[k*3+2]=p[o+2];}
 }else for(let k=0;k<15;k++){const o=BJ[k]*3;SM[k*3]=SJ[o];SM[k*3+1]=SJ[o+1];SM[k*3+2]=SJ[o+2];}
 return SM;
}
function solidSix(K     ,P     ,ki     ,tone     ,fx     ,fy     ){
 const F=FIG[ki]||FIG[0],bk=F.bulk,RS=K.SEG_ROUND|K.SEG_SHADED|(K.SEG_CLOTH|0),cloth=tone.cloth,skin=tone.skin,lw=LW.leg*bk,aw=LW.arm*bk;
 const S3=(a        ,b        ,w        ,min        ,col     )=>K.seg(P[a*3],P[a*3+1],P[a*3+2],P[b*3],P[b*3+1],P[b*3+2],w,min,col,RS);
 S3(0,1,F.torso,2,cloth);
 S3(9,10,lw,1,cloth);S3(10,11,lw,1,cloth);S3(12,13,lw,1,cloth);S3(13,14,lw,1,cloth);
 /* the forearms bare, as the near figure has the infected's */
 S3(3,4,aw,1,cloth);S3(4,5,aw,1,skin);S3(6,7,aw,1,cloth);S3(7,8,aw,1,skin);
 K.disc(P[6],P[7],P[8],.115*bk,2,skin,.95,K.DISC_SHADED|(K.DISC_CLOTH|0));
 /* under the middle of its trunk: round under one standing, drawn out along one lying (melee-figure.ts drawSolid's) */
 const ux=P[3]-P[0],uy=P[4]-P[1],uz=P[5]-P[2],hl=Math.sqrt(ux*ux+uy*uy),flat=Math.min(1,hl/(Math.sqrt(hl*hl+uz*uz)||1e-9));
 const mx=(P[0]+P[3])/2,my=(P[1]+P[4])/2,along=flat>.3&&hl>1e-6;
 K.decalCS(mx,my,.34+.21*flat,.3,along?ux/hl:fx,along?uy/hl:fy,K.SHADOW,1,0,1-.1*flat,0,0,K.hAt(mx,my));
}
/* the one stroke: from between its feet to its head */
function solidStroke(K     ,P     ,ki     ,tone     ){
 const F=FIG[ki]||FIG[0];
 K.seg((P[33]+P[42])/2,(P[34]+P[43])/2,(P[35]+P[44])/2,P[6],P[7],P[8],.45*F.bulk,1.2,tone.cloth,K.SEG_ROUND);
}
/* At tier C or D (tier 1 D), from its record c, alive or dead; H_ its heading. The dead are drawn in the dead's shaded
   clothes at once, as the near figure draws them, and counted as the dead (by the caller). */
function solidFar(K     ,h     ,c     ,ki     ,id     ,tier     ,dead     ){
 const P=solidPoints(h,c),tone=toneOf(K,id,ki,!!dead);
 if(tier===1)solidStroke(K,P,ki,tone);else solidSix(K,P,ki,tone,H_.fx,H_.fy);
 if(!dead){if(tier===1)stats.D++;else stats.C++;stats.drawn++;}
 SOLID_LAST=true;
 LAST=(dead?(c.free&&!c.rest?'f':'l'):'s')+(tier===1?'D':'C');
}
/* Near, one dead: by the near figure (melee-pose.ts rowSolid), which the seam for the living does not take. */
function nearSolid(h     ,x     ,y     ,f     ){
 const MP=root.CinderMeleePose;
 if(!(MP&&typeof MP.rowSolid==='function'&&MP.rowSolid(h,x,y,f)))return false;
 SOLID_LAST=true;LAST='B';return true;
}

/* ---- the GPU pass (gl-world.js glRender; K is gl-world.js's GL.zkit) ---------------------------------------------- */
/* Where a point on the ground falls on the screen in the map's view: gl-core.js cameraMatrix's arithmetic, so that a
   row is drawn only if some of it is on the screen (inView is the view's bounding box, which at street zoom holds
   several times what is on the screen). Set once a picture from gl-world.js's view. */
const CUL={on:false,ax:0,ay:0,x0:0,bx:0,by:0,y0:0,bz:0,W:0,H:0,low:0};
function cullFrom(V     ){
 if(!V||!(V.W>0)||!(V.k>0)){CUL.on=false;return;}
 const c=Math.cos(V.rot||0),s=Math.sin(V.rot||0),k=V.k,cx=V.mw/2,cy=V.mh/2;
 CUL.ax=k*(c-s);CUL.ay=-k*(s+c);CUL.x0=V.W/2+V.panX-CUL.ax*cx-CUL.ay*cy;
 CUL.bx=.51*k*(c+s);CUL.by=.51*k*(c-s);CUL.y0=V.H*.49+V.panY-CUL.bx*cx-CUL.by*cy;CUL.bz=1.25*k;
 /* the feet may be below the bottom edge while the head is still on the screen: 2.4 m of height, and a margin */
 CUL.W=V.W;CUL.H=V.H;CUL.low=V.H+40+2.4*1.25*k;CUL.on=true;
}
function onScreen(x     ,y     ,g     ){
 if(!CUL.on)return true;
 const sx=CUL.x0+CUL.ax*x+CUL.ay*y;if(sx<-40||sx>CUL.W+40)return false;
 const sy=CUL.y0+CUL.bx*x+CUL.by*y-CUL.bz*g;return sy>-40&&sy<CUL.low;
}
const AT     ={x:0,y:0,f:0,moving:false,phase:0,ss:0};
const DR={h:null};
const P_={x:0,y:0},H_={fx:1,fy:0};
let CAND=new Int32Array(1024),KEY=new Float64Array(1024);
const GHOST=new Map(),DEADV=new Map();
/* For the tests (test-zfix.cjs): how each row was drawn in a picture, by zid, when a recorder is given (API.trace):
   A whole, C six parts, D one stroke, gC/gD going over or getting up, B a body (glBody), fC/fD falling dead, lC/lD lying.
   A row whose body is solid in the battle: sC/sD alive at six parts and one stroke; dead, B near and fC/fD while its body
   falls, lC/lD once it lies still; and the recorder's third argument true (drawn from that body, A included). */
let TRACE     =null,LAST='';
const stats={frame:0,rows:0,drawn:0,A:0,C:0,D:0,dead:0,ms:0,ms2d:0,ghosts:0};
function handleIf(Z     ,i     ){if(typeof Z.drawRow!=='function')return null;DR.h=null;Z.drawRow(i,DR);return DR.h||null;}
/* A near row with no handle is drawn by the whole-figure code through a stand-in of its own, kept while it is near,
   so the figure's easing has something to hang on; it holds nothing of the battle's. */
function ghostOf(zid     ,id     ,ki     ){
 let g=GHOST.get(zid);
 if(!g){g={id,zombie:KIND[ki],team:1,alive:true,row:true,seen:0};GHOST.set(zid,g);}
 g.zombie=KIND[ki];return g;
}
function mapPpm(K     ){return K.view.k*(K.dpr||1);}
/* With hysteresis: the tier a figure at ppm device px a metre is in, given the tier it was in (3 near, 2 C, 1 D). */
function tierOf(ppm     ,was     ){
 const h=TIER.HYST;
 if(ppm>=TIER.A*(was===3?1-h:1+h))return 3;
 if(ppm<TIER.D*(was===1?1+h:1-h))return 1;
 return 2;
}
/* The crowds a man sees, on his card (V2, z-percept.js S.crowdCardLines: "a crowd of about 200, north, 120 m, coming at
   us"): a layer of the draw-layer registry with a card and nothing to draw, registered with the first picture of a store
   (a page with no store has nothing to say there, and its frame stays the one it was: test-living-2-view.cjs). */
let cardOn=false;
function cardLayer(){
 const L=root.CinderDrawLayers;if(cardOn||!L)return;cardOn=true;
 L.register('crowds',{order:50,card(sim     ,id     ){return sim&&sim.crowdCardLines?sim.crowdCardLines(id):null;}});
}
function world(sim     ,K     ){
 const Z=sim&&sim.Z;if(!Z)return;
 cardLayer();limbWidths();
 const t0=typeof performance!=='undefined'?performance.now():0;
 /* A new battle: the stand-ins of the last one go with it (gl-world.js drops their bodies at the same moment). */
 if(M.sim!==sim){GHOST.clear();DEADV.clear();DEADH.clear();}
 stats.frame++;stats.drawn=stats.A=stats.C=stats.D=stats.dead=0;
 const T=K.dT(),dt=M.sim===sim&&M.t!=null?Math.max(0,Math.min(.25,T-M.t)):0;
 const c=Z.c,n=c?Z.n|0:0;
 if(c)memory(sim,c,n);else if(M.sim!==sim){M.sim=sim;M.n=0;}
 M.t=T;
 stats.rows=n;
 const a=alphaNow(),base=zBase(),POV=K.POV,pov=!!(POV&&POV.on);
 const ppm0=pov?0:mapPpm(K);
 if(!pov)M.mapTier=tierOf(ppm0,M.mapTier);
 if(pov)CUL.on=false;else cullFrom(K.view);
 /* The focus a near figure is chosen by: the eye, or the ground in the middle of the screen. */
 let ex=0,ey=0;
 if(pov){ex=POV.eye.x;ey=POV.eye.y;}else if(K.focus){const f=K.focus();ex=f.x;ey=f.y;}
 let nc=0;
 for(let i=0;i<n;i++){
  const f=c.flag[i];if(!(f&ON)&&!killed(Z,c,i,f))continue;
  between(c,i,a,P_);const x=P_.x,y=P_.y;
  let tier,g;
  if(pov){
   const dx=x-ex,dy=y-ey,d2=dx*dx+dy*dy;
   if(d2>420*420)continue;
   if(d2>=25&&dx*POV.F[0]+dy*POV.F[1]<=-Math.sqrt(d2)*.4)continue;
   tier=M.tier [i]=tierOf(POV.focalPx/Math.max(.5,Math.sqrt(d2)),M.tier [i]);
   g=K.hAt(x,y);
  }else{
   if(!K.inView(x,y,2))continue;
   g=K.hAt(x,y);
   if(!onScreen(x,y,g))continue;
   tier=M.mapTier;
  }
  const zid=c.zid[i],id=base+zid;
  if(f&DEAD){
   /* Our side saw it on its feet when it was last drawn, sees it now, or knows of the corpse (zfix: the eyes let go of a
      body at their next look, and a corpse is known only when one of ours stood near enough as it fell). */
   if(!M.seen [i]&&!K.sees(id)&&!knownDead(handleIf(Z,i)))continue;
   M.seen [i]=1;
   drawDeadRow(K,sim,Z,c,i,x,y,g,zid,id,tier,T);if(TRACE)TRACE.set(zid,LAST,SOLID_LAST);continue;
  }
  if(!K.sees(id)){M.seen [i]=0;continue;}
  M.seen [i]=1;
  const vx=c.vx[i],vy=c.vy[i],v=Math.sqrt(vx*vx+vy*vy),low=!!(f&LOW),ki=c.kind[i];
  gait(i,ki,v,low,dt);
  if(tier===3){
   if(nc>=CAND.length){const a2=new Int32Array(nc*2);a2.set(CAND);CAND=a2;const k2=new Float64Array(nc*2);k2.set(KEY);KEY=k2;}
   const dx=x-ex,dy=y-ey;
   CAND[nc]=i;KEY[nc]=Math.floor((dx*dx+dy*dy)*100)*4194304+i;nc++;
   continue;
  }
  drawC(K,Z,c,i,x,y,g,ki,f,id,T,tier);
  if(TRACE)TRACE.set(zid,LAST,SOLID_LAST);
 }
 /* The near: the A_MAX nearest the focus drawn whole, the rest as C. */
 let cut=Infinity;
 if(nc>TIER.A_MAX){const k=KEY.subarray(0,nc).slice().sort();cut=TIER.A_MAX>0?k[TIER.A_MAX-1]:-Infinity;}
 for(let q=0;q<nc;q++){
  const i=CAND[q];
  between(c,i,a,P_);
  const f=c.flag[i],ki=c.kind[i],id=base+c.zid[i];
  if(KEY[q]>cut){drawC(K,Z,c,i,P_.x,P_.y,K.hAt(P_.x,P_.y),ki,f,id,T,2);if(TRACE)TRACE.set(c.zid[i],LAST,SOLID_LAST);continue;}
  drawA(K,Z,c,i,P_.x,P_.y,ki,f,id);if(TRACE)TRACE.set(c.zid[i],'A',SOLID_LAST);
 }
 drawDeadList(K,sim,Z,pov,ex,ey,base);
 /* Stand-ins for near rows no longer near go. */
 if(GHOST.size)for(const [z,g] of GHOST)if(g.seen!==stats.frame)GHOST.delete(z);
 stats.ghosts=GHOST.size;
 if(typeof performance!=='undefined')stats.ms=performance.now()-t0;
}
function drawC(K     ,Z     ,c     ,i     ,x     ,y     ,g     ,ki     ,f     ,id     ,T     ,tier     ){
 headingOf(c,i,H_);
 SOLID_LAST=false;
 /* its body solid in the battle: drawn from it, going over and getting up included (the body is the fall) */
 {const h=handleAt(Z,i),sc=solidRec(h);if(sc){solidFar(K,h,sc,ki,id,tier,false);return;}}
 const tone=toneOf(K,id,ki,false);
 /* Going over or getting up (zbody.js's balance, on the handle the blow gave it; its posture prone, LOW, from the
    moment it starts to go): between its feet and the ground by the body's own clock, not dropped flat in a picture. */
 if(f&(LOW|DOWN)){
  const up=upAlive(handleIf(Z,i),T);
  if(up>=0){goingDown(K,x,y,g,H_.fx,H_.fy,ki,M.ph [i],M.ss [i],id,T,tone,up,tier,false);if(tier===1)stats.D++;else stats.C++;stats.drawn++;LAST=tier===1?'gD':'gC';return;}
 }
 LAST=tier===1?'D':'C';
 if(tier===1){stroke(K,x,y,g,H_.fx,H_.fy,ki,!!(f&(LOW|DOWN))||ki===K_CRAWLER,tone);stats.D++;stats.drawn++;return;}
 if(f&DOWN)onGround(K,x,y,g,H_.fx,H_.fy,ki,M.ph [i],0,id,T,false,tone);
 else if(f&LOW||ki===K_CRAWLER)onGround(K,x,y,g,H_.fx,H_.fy,ki,M.ph [i],M.ss [i],id,T,true,tone);
 else standing(K,x,y,g,H_.fx,H_.fy,ki,M.ph [i],M.ss [i],id,T,!!(f&GRIP),tone);
 stats.C++;stats.drawn++;
}
function drawA(K     ,Z     ,c     ,i     ,x     ,y     ,ki     ,f     ,id     ){
 headingOf(c,i,H_);
 const h=handleIf(Z,i);
 SOLID_LAST=!!solidRec(h);         // drawn from its body by the seam's own (melee-pose.ts installRows)
 let u     =h;
 if(!u){u=ghostOf(c.zid[i],id,ki);u.seen=stats.frame;}
 AT.x=x;AT.y=y;AT.f=Math.atan2(H_.fy,H_.fx);AT.moving=M.ss [i]>.02;AT.phase=M.ph [i];AT.ss=M.ss [i];
 AT.low=!!(f&LOW);AT.down=!!(f&DOWN);AT.grip=!!(f&GRIP);
 K.glZombie(u,AT);
 stats.A++;stats.drawn++;
}
/* ---- the dead ------------------------------------------------------------------------------------------------------ */
function knownDead(o     ){const k=o&&o.corpseKnownTeams;return !!(k&&k.includes&&k.includes(0));}
/* A frozen stand-in for a dead row, by zid, that the ragdoll body is kept against (gl-world.js bodies): the same body
   before compaction (from the handle, if it fell as one) and after it. One first drawn after compaction takes the
   retired handle's record of its fall (bodies.js's collapse record, the last blow), read only, so that it lies as it
   fell even though nobody watched it fall. */
function deadView(zid     ,id     ,ki     ,x     ,y     ,angle     ,src      ){
 let d=DEADV.get(zid);
 if(!d){
  d={id,zombie:KIND[ki],team:1,alive:false,dead:true,row:true,x,y,angle};
  if(src){d.body=src.body;d.lastImpulse=src.lastImpulse;d.lastHit=src.lastHit;d.groundSpeed=src.groundSpeed;}
  DEADV.set(zid,d);
 }
 d.x=x;d.y=y;d.angle=angle;return d;
}
function drawDeadRow(K     ,sim     ,Z     ,c     ,i     ,x     ,y     ,g     ,zid     ,id     ,tier     ,T     ){
 const ki=c.kind[i];headingOf(c,i,H_);
 stats.dead++;stats.drawn++;
 const h=handleIf(Z,i);
 SOLID_LAST=false;
 /* its body solid in the battle: lying (or still falling) where that body is, at every tier */
 const sc=solidRec(h);
 if(sc){
  if(tier!==3){solidFar(K,h,sc,ki,id,tier,true);return;}
  if(nearSolid(h,x,y,Math.atan2(H_.fy,H_.fx)))return;
 }
 if(tier===3){
  /* Near: the fall, from the handle bodies.js gave its collapse record to, else a body of its own. */
  LAST='B';
  if(h){DEADH.set(zid,h);K.glBody(h);return;}
  K.glBody(deadView(zid,id,ki,x,y,Math.atan2(H_.fy,H_.fx)));return;
 }
 /* Farther: falling from where death found it, by the fall's clock (the store's time of death, Z.deathT, until the
    collapse record says otherwise), its stride frozen as it was in the last picture of it alive. */
 const tD=Z.deathT&&typeof Z.deathT.get==='function'?Z.deathT.get(zid):undefined;
 fallen(K,x,y,g,H_.fx,H_.fy,ki,id,tier,h,tD,T,M.ph [i],M.ss [i]);
}
const DEADH=new Map();
/* Where one of the store's dead is: its retired handle's, which a fall still under way at compaction goes on moving
   (bodies.js stepFall, onto the handle's snapshot), else the record's. */
function deadAt(e     ,out     ){
 out.x=e.x;out.y=e.y;
 const h=e.h;if(h){const x=h.x,y=h.y;if(typeof x==='number'&&typeof y==='number'&&x===x&&y===y){out.x=x;out.y=y;}}
 return out;
}
const DP={x:0,y:0};
function drawDeadList(K     ,sim     ,Z     ,pov     ,ex     ,ey     ,base     ){
 const L=Z.dead;if(!L||!L.length)return;
 const POV=K.POV,T=K.dT();
 for(let k=0;k<L.length;k++){
  const e=L[k];if(!e)continue;
  deadAt(e,DP);const x=DP.x,y=DP.y;
  let tier;
  if(pov){
   const dx=x-ex,dy=y-ey,d2=dx*dx+dy*dy;
   if(d2>420*420||d2>=25&&dx*POV.F[0]+dy*POV.F[1]<=-Math.sqrt(d2)*.4)continue;
   tier=tierOf(POV.focalPx/Math.max(.5,Math.sqrt(d2)),2);
  }else{if(!K.inView(x,y,2)||!onScreen(x,y,K.hAt(x,y)))continue;tier=M.mapTier;}
  const zid=e.zid,id=zid!=null?base+zid:base,was=zid!=null?LEFT.get(zid):undefined;
  if(!(was||K.sees(id)||knownDead(e)||knownDead(e.h)))continue;
  const ki=typeof e.kind==='number'?e.kind:Math.max(0,KIND.indexOf(e.kind)),angle=e.angle||0;
  stats.dead++;stats.drawn++;
  /* its body still solid in the battle (its retired handle's record): where that body lies, at every tier */
  SOLID_LAST=false;
  const sc=e.h?solidRec(e.h):null;
  if(sc){
   H_.fx=Math.cos(angle);H_.fy=Math.sin(angle);
   if(tier!==3){solidFar(K,e.h,sc,ki,id,tier,true);if(TRACE&&zid!=null)TRACE.set(zid,LAST,true);continue;}
   if(nearSolid(e.h,x,y,angle)){if(TRACE&&zid!=null)TRACE.set(zid,LAST,true);continue;}
  }
  if(tier===3&&zid!=null){
   /* The same body as before compaction: the one kept against its handle, carried over to a frozen stand-in. */
   const h=e.h||DEADH.get(zid),d=deadView(zid,id,ki,x,y,angle,h);
   if(h&&h!==d&&K.bodies&&K.bodies.has(h)&&!K.bodies.has(d)){K.bodies.set(d,K.bodies.get(h));K.bodies.delete(h);}
   DEADH.delete(zid);
   K.glBody(d);if(TRACE)TRACE.set(zid,'B');continue;
  }
  const fx=Math.cos(angle),fy=Math.sin(angle),g=K.hAt(x,y);
  fallen(K,x,y,g,fx,fy,ki,id,tier,e.h||null,e.t,T,was?was.ph:0,was?was.ss:0);
  if(TRACE&&zid!=null)TRACE.set(zid,LAST);
 }
}

/* ---- the 2D map (the Canvas 2D renderer, when there is no WebGL2) and the minimap (game.js, after render()) ------- */
const KCOL=KIND.map(()=>'#69795c');
function kindColour(ki     ){
 const S=root.CinderSim&&root.CinderSim.Simulation,t=S&&S.zombieTypes&&S.zombieTypes[KIND[ki]];
 return t&&t.color||KCOL[ki]||'#69795c';
}
let B2     =null;
function buf2d(n     ){if(!B2||B2.cap<n){const cap=Math.max(1024,n*2);B2={cap,x:new Float32Array(cap),y:new Float32Array(cap),f:new Float32Array(cap*2),k:new Uint8Array(cap),s:new Uint8Array(cap),ph:new Float32Array(cap),fl:new Float32Array(cap)};}return B2;}
/* How flat a dead one lies at T on the 2D map (0 on its feet, 1 flat): where death found it, and its fall since. */
function flatDead(h     ,tD     ,T     ,ki     ){
 const kd=deathK(h,tD,T);if(kd>=1)return 1;
 const b=h&&h.body;return 1-upAtDeath(h,b,ki,b&&b.born!=null?b.born:tD,T)*(1-kd);
}
/* v: {project(x, y, z), W, H, k (CSS px a metre), sees(id)}; gl: the GPU renderer is drawing the map. */
function overlay(ctx     ,mc     ,sim     ,v     ,mini     ,gl     ){
 const Z=sim&&sim.Z;if(!Z)return;
 cardLayer();
 const t0=typeof performance!=='undefined'?performance.now():0;
 if(ctx&&!gl&&v)map2d(ctx,sim,Z,v);
 if(mc&&mini)minimap(mc,sim,Z,mini,v&&v.sees);
 if(typeof performance!=='undefined')stats.ms2d=performance.now()-t0;
}
function map2d(ctx     ,sim     ,Z     ,v     ){
 const c=Z.c,n=c?Z.n|0:0,a=alphaNow(),base=zBase(),k=v.k||1,sees=v.sees||(()=>true);
 /* the drawing's memory of the rows (who our side saw on their feet), kept here too when the GPU draws nothing */
 if(M.sim!==sim){GHOST.clear();DEADV.clear();DEADH.clear();}
 if(c)memory(sim,c,n);
 const TW=root.CinderTween,T=TW&&TW.valid?TW.time:NaN;
 const L=Z.dead||[],B=buf2d(n+L.length);let m=0;
 const off=(p     )=>p.x<-40||p.y<-40||p.x>v.W+40||p.y>v.H+40;
 for(let i=0;i<n;i++){
  const f=c.flag[i];if(!(f&ON)&&!killed(Z,c,i,f))continue;
  between(c,i,a,P_);
  const p=v.project(P_.x,P_.y,0);
  if(off(p))continue;
  const zid=c.zid[i],id=base+zid;
  /* fl: how flat (0 on its feet, 1 flat) one going down or dead is drawn; -1 for the rest, by their flags */
  let fl=-1;
  if(f&DEAD){
   const h=handleIf(Z,i);
   if(!M.seen [i]&&!sees(id)&&!knownDead(h))continue;
   M.seen [i]=1;fl=flatDead(h,Z.deathT&&typeof Z.deathT.get==='function'?Z.deathT.get(zid):undefined,T,c.kind[i]);
  }else{
   if(!sees(id)){M.seen [i]=0;continue;}
   M.seen [i]=1;
   if(f&(LOW|DOWN)&&T===T){const up=upAlive(handleIf(Z,i),T);if(up>=0)fl=1-up;}
  }
  headingOf(c,i,H_);
  B.x[m]=P_.x;B.y[m]=P_.y;B.f[m*2]=H_.fx;B.f[m*2+1]=H_.fy;B.k[m]=c.kind[i];
  B.s[m]=fl>=0?(fl<1?3:2):f&(LOW|DOWN)?2:1;B.fl[m]=fl;B.ph[m]=M.ph [i];m++;
 }
 /* the store's dead, as the GPU's pass draws them (drawDeadList) */
 for(let q=0;q<L.length;q++){
  const e=L[q];if(!e)continue;
  deadAt(e,DP);if(off(v.project(DP.x,DP.y,0)))continue;
  const zid=e.zid,id=zid!=null?base+zid:base,was=zid!=null?LEFT.get(zid):undefined;
  if(!(was||sees(id)||knownDead(e)||knownDead(e.h)))continue;
  const ang=e.angle||0,ki=typeof e.kind==='number'?e.kind:Math.max(0,KIND.indexOf(e.kind)),fl=flatDead(e.h||null,e.t,T,ki);
  B.x[m]=DP.x;B.y[m]=DP.y;B.f[m*2]=Math.cos(ang);B.f[m*2+1]=Math.sin(ang);B.k[m]=ki;B.s[m]=fl<1?3:2;B.fl[m]=fl;B.ph[m]=0;m++;
 }
 /* One path a kind: bodies as strokes; then the heads. */
 for(let kk=0;kk<KIND.length;kk++){
  let any=false;
  ctx.beginPath();
  for(let q=0;q<m;q++){
   if(B.k[q]!==kk)continue;any=true;
   const x=B.x[q],y=B.y[q],fx=B.f[q*2],fy=B.f[q*2+1];
   /* going down: the one stroke from upright (feet to head) to flat on the ground */
   if(B.s[q]===3&&k>=4){const t=B.fl[q],a2=v.project(x-fx*.5*t,y-fy*.5*t,.1*t),b2=v.project(x+fx*.5*t,y+fy*.5*t,1.45-1.35*t);ctx.moveTo(a2.x,a2.y);ctx.lineTo(b2.x,b2.y);continue;}
   if(B.s[q]!==1||k<4){const a2=v.project(x-fx*.5,y-fy*.5,.1),b2=v.project(x+fx*.5,y+fy*.5,.1);ctx.moveTo(a2.x,a2.y);ctx.lineTo(b2.x,b2.y);continue;}
   const sw=Math.sin(B.ph[q])*.25,hip=v.project(x,y,.9),head=v.project(x,y,1.45);
   const l=v.project(x+fx*sw-fy*.1,y+fy*sw+fx*.1,0),r=v.project(x-fx*sw+fy*.1,y-fy*sw-fx*.1,0);
   ctx.moveTo(l.x,l.y);ctx.lineTo(hip.x,hip.y);ctx.lineTo(r.x,r.y);ctx.moveTo(hip.x,hip.y);ctx.lineTo(head.x,head.y);
  }
  if(!any)continue;
  ctx.strokeStyle=kindColour(kk);ctx.lineWidth=Math.max(1,Math.min(3,k*.16));ctx.lineCap='round';ctx.stroke();
 }
 if(k>=4&&m){
  ctx.beginPath();
  const hr=Math.max(1.5,k*.13);
  for(let q=0;q<m;q++){if(B.s[q]!==1)continue;const p=v.project(B.x[q],B.y[q],1.55);ctx.moveTo(p.x+hr,p.y);ctx.arc(p.x,p.y,hr,0,7);}
  ctx.fillStyle='#6f7a62';ctx.fill();
 }
}
let MINI     =null;
/* The minimap: a dot for every row on its feet the player's side can see, as district.js's for a unit of the other side. */
function minimap(mc     ,sim     ,Z     ,mini     ,sees     ){
 const c=Z.c,n=c?Z.n|0:0,base=zBase(),sx=mini.sx,sy=mini.sy,W=mini.w||230,H=mini.h||164;sees=sees||(()=>true);
 const doc=root.document;
 if(doc&&typeof doc.createElement==='function'){
  if(!MINI||MINI.w!==W||MINI.h!==H){const cv=doc.createElement('canvas');cv.width=W;cv.height=H;const cx     =cv.getContext('2d');const img=cx.createImageData(W,H);MINI={w:W,h:H,cv,cx,img,u:new Uint32Array(img.data.buffer)};}
  const U=MINI.u;U.fill(0);
  const colour=0xff5c74bc;   // #bc745c, little-endian RGBA
  let any=false;
  for(let i=0;i<n;i++){
   const f=c.flag[i];if(!(f&ON)||f&DEAD)continue;
   if(!sees(base+c.zid[i]))continue;
   const px=Math.floor(c.x[i]*sx-1),py=Math.floor(c.y[i]*sy-1);
   for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const X=px+dx,Y=py+dy;if(X>=0&&Y>=0&&X<W&&Y<H){U[Y*W+X]=colour;any=true;}}
  }
  if(!any)return;
  MINI.cx.putImageData(MINI.img,0,0);mc.drawImage(MINI.cv,0,0);
  return;
 }
 mc.fillStyle='#bc745c';
 for(let i=0;i<n;i++){const f=c.flag[i];if(!(f&ON)||f&DEAD||!sees(base+c.zid[i]))continue;mc.fillRect(c.x[i]*sx-1,c.y[i]*sy-1,2,2);}
}

/* ---- for the page's other files ----------------------------------------------------------------------------------
   eachRow(sim, fn): fn(r) for every row on the map (and every one killed and not yet compacted: r.dead), r one scratch record (do not keep it): {i, id, zid, x, y (where it
   is drawn), v (its speed, m/s), fx, fy (its heading), kind, mode, flag, alive, dead, low (crawling or down), h (its
   handle if it has one, else null: never made here)}. Returning false stops the walk. Returns how many were given.
   drawnAt(sim, i, out): where row i is drawn this picture. */
const RREC={i:0,id:0,zid:0,x:0,y:0,v:0,fx:1,fy:0,kind:'',mode:'',flag:0,alive:false,dead:false,low:false,h:null};
function eachRow(sim     ,fn     ){
 const Z=sim&&sim.Z;if(!Z||!Z.c)return 0;
 const c=Z.c,n=Z.n|0,a=alphaNow(),base=zBase();let k=0;
 for(let i=0;i<n;i++){
  const f=c.flag[i];if(!(f&ON)&&!killed(Z,c,i,f))continue;
  between(c,i,a,P_);
  RREC.i=i;RREC.zid=c.zid[i];RREC.id=base+RREC.zid;RREC.x=P_.x;RREC.y=P_.y;RREC.kind=KIND[c.kind[i]];RREC.mode=MODE[c.mode[i]];
  RREC.v=Math.sqrt(c.vx[i]*c.vx[i]+c.vy[i]*c.vy[i]);headingOf(c,i,H_);RREC.fx=H_.fx;RREC.fy=H_.fy;
  RREC.flag=f;RREC.dead=!!(f&DEAD);RREC.alive=!RREC.dead;RREC.low=!!(f&(LOW|DOWN));RREC.h=handleIf(Z,i);
  k++;if(fn(RREC)===false)break;
 }
 return k;
}
/* tally(sim): the infected the store holds, counted as the page's panels count units (trauma-ui.js, ui-shell.js):
   alive (on their feet: Z.count(), z-access.js, the rows' half of sim.infectedCount), down (out and not dead: a handle
   incapacitated), killed (the rest of those killed, before compaction and in Z.dead); all, their sum. The removed (gone
   off the map to the county) are nobody's, as sim.infectedAll has them. From the columns, Z.dead and the handles already
   made: nothing made, nothing written. With no store, noughts, so a panel's count is the units' alone, as before. One
   scratch record (do not keep it). */
const TALLY={alive:0,down:0,killed:0,all:0};
function tallyOut(h     ){if(h&&h.incapacitated&&!h.dead)TALLY.down++;else TALLY.killed++;}
function tally(sim     ){
 TALLY.alive=TALLY.down=TALLY.killed=TALLY.all=0;
 const Z=sim&&sim.Z;if(!Z||!Z.c)return TALLY;
 const c=Z.c,n=Z.n|0;
 if(typeof Z.count==='function')TALLY.alive=Z.count();
 else for(let i=0;i<n;i++){const f=c.flag[i];if((f&ON)!==0&&(f&DEAD)===0)TALLY.alive++;}
 for(let i=0;i<n;i++){const f=c.flag[i];if(killed(Z,c,i,f))tallyOut(handleIf(Z,i));}
 const L=Z.dead;if(L)for(let k=0;k<L.length;k++)if(L[k])tallyOut(L[k].h);
 TALLY.all=TALLY.alive+TALLY.down+TALLY.killed;
 return TALLY;
}
function drawnAt(sim     ,i     ,out     ){const Z=sim&&sim.Z;out=out||{x:0,y:0};if(!Z||!Z.c||i<0||i>=(Z.n|0))return null;return between(Z.c,i,alphaNow(),out);}

const API={world,overlay,eachRow,drawnAt,tally,stats,TIER,FIG,FLAG,KIND,
 /* (Dressed) a leg's and an arm's width at tier C, m before the kind's bulk ({leg, arm}: read at once), for the tests */
 limbs:limbWidths,
 /* For the tests: the drawing's memory of row i (its phase and stride), and a reset between battles. */
 trace(rec     ){TRACE=rec||null;},
 memoryOf(i     ){return i<M.n?{zid:M.tag [i],phase:M.ph [i],ss:M.ss [i],tier:M.tier [i],seen:M.seen [i]}:null;},
 reset(){M.sim=null;M.n=0;M.t=null;M.mapTier=2;GHOST.clear();DEADV.clear();DEADH.clear();LEFT.clear();}};
root.CinderZDraw=API;
if(typeof module==='object'&&module&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
