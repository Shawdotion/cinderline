/* GENERATED from src/men-index.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Weight 6.1 (frame) — the men index: which men are near a place or a line, without asking every man.

   A round in flight asked every man on the field, every step, whether it had struck him (ballistics.js, his body
   boxes) and whether it had cracked past him (the same loop again for the crack); a man about to fire asked every
   man whether a comrade stood in his line (sim.js `friendlyInLine`); and every sixth step every pair of men was
   measured to ease apart the ones standing in each other (operations.js `crowdPass`). At 1,500 men that is the
   better part of the step, nearly all of it spent on men hundreds of metres away (62-sim §1, §3.2).

   Here the men are sorted into 16 m squares of the field (a counting sort, one pass over the roll), and a
   question about a place or a line looks only at the squares near it. Every one of those loops then runs exactly
   as before over the men it is given: the men near enough to matter, IN THE ORDER OF THE ROLL, each asked the same
   question. Because a man the old loop would have touched is always among them, and they come in the same order,
   every hit, crack, push and die falls as it did — the battle is the same to the last bit.

   What could make a man missing: having moved since the squares were made. So the squares are made again whenever
   a question is asked after anything that moves men wholesale:
   - the start of every step (step-frame.js, and the step's count as a backstop when it is not loaded);
   - the start of the rounds' flight (ballistics.js), after the men have moved;
   - every burst (a blast throws men);
   - menMoved, said where a man is put somewhere else at once (into or out of a vehicle, a boat or a helicopter, a
     casualty to the door, a jumper into his aircraft, a man set on his firing point);
   and every question is widened by `pad`, the most a man may otherwise move between the squares being made and a
   question (walking, running, being carried, eased out of a crowd: a few centimetres a step; 2 m covers a carrier
   at 60 m/s within a step). MEN.check measures it: at every question every man's distance from his square is
   compared with `pad`, and the furthest is kept (test-frame-61.cjs); MEN.shadow checks every answer against every
   man.

   Men who are not anywhere (a position that is not a number) are in every answer; so are men added to the roll
   since the squares were made (the tail). The squares cover the map; a man off it is in the square at its edge,
   and a question off it looks there. */
(function(){
'use strict';
const {Simulation:S,dist}=CinderSim,P=S.prototype;
const MEN     ={
 use:true,          // false: every question asks every man, as before (the shadow and the A/B tests)
 cell:16,           // m, the side of a square
 pad:2,             // m, Δ: the most a man may move between the squares being made and a question (see above)
 bodyReach:3,       // m, the furthest any of a man's body boxes reaches from where he stands: prone legs 0.91 m
                    // (wounds.js), a lean 0.45 m (corners.js), and the hand he holds up over cover when firing
                    // blind, which may be up to 2.4 m in front of him with a box 0.22 m wide (corners.js
                    // blindHold: cover within BLIND.reach, 2.5 m): 2.56 m at the corner of that box
 crowdCell:6,       // m, the squares of the crowding pass (its own, made as it starts)
 crowdSlack:2.5,    // m, how far the pushes of one crowding pass may move men before its squares are made again;
                    // .7 + 2 x slack must stay under crowdCell, so that a pair that touches is always in reach
 check:false,       // measure Δ at every question (tests); 'throw' to stop on the first man beyond pad
 shadow:false,      // check every answer against every man (tests); 'throw' to stop on the first one missing
 moved:0,           // count of men put somewhere else at once (menMoved); an index made before the last is made again
 shifted:0,         // (Speed 7.3) count of men pushed aside by code that does not say menMoved (holdout.js menShifted):
                    // the trigger's own squares are made again after one, the shared ones are not, as in 7.2
 fireBuilt:0,
 built:0,queries:0,crowdBuilt:0,maxMoved:0,maxMovedAt:null,violations:[]
};
S.menIndexModel=MEN;

/* ---- the squares ------------------------------------------------------------------------------------------- */
function room(I     ,n     ){
 if(I.cap>=n)return;
 const c=Math.max(64,n,I.cap*2);
 I.order=new Int32Array(c);I.cellOf=new Int32Array(c);I.ix=new Float64Array(c);I.iy=new Float64Array(c);I.cap=c;
}
/* Sort `list` (an array of men) into squares of side C over a W x H field: start[c]..start[c+1] are the places in
   `order` of the men in square c, in list order. */
function sortInto(I     ,list     ,C     ,W     ,H     ){
 const n=list.length,gw=Math.max(1,Math.floor(W/C)+1),gh=Math.max(1,Math.floor(H/C)+1),G=gw*gh;
 if(!I.start||I.start.length<G+1){I.start=new Int32Array(G+1);I.pos=new Int32Array(G+1);}
 room(I,n);
 const start=I.start,pos=I.pos,cellOf=I.cellOf,ix=I.ix,iy=I.iy,order=I.order,odd=I.odd;
 start.fill(0,0,G+1);odd.length=0;
 for(let i=0;i<n;i++){
  const u=list[i],x=u.x,y=u.y;ix[i]=x;iy[i]=y;
  if(!(x>-1e9&&x<1e9&&y>-1e9&&y<1e9)){cellOf[i]=-1;odd.push(i);continue;}
  let cx=Math.floor(x/C),cy=Math.floor(y/C);
  if(cx<0)cx=0;else if(cx>=gw)cx=gw-1;
  if(cy<0)cy=0;else if(cy>=gh)cy=gh-1;
  const c=cy*gw+cx;cellOf[i]=c;start[c+1]++;
 }
 for(let c=0;c<G;c++)start[c+1]+=start[c];
 pos.set(start.subarray(0,G));
 for(let i=0;i<n;i++){const c=cellOf[i];if(c>=0)order[pos[c]++]=i;}
 I.n=n;I.C=C;I.gw=gw;I.gh=gh;I.W=W;I.H=H;
}
function fresh(){return{cap:0,order:null,cellOf:null,ix:null,iy:null,start:null,pos:null,odd:[],n:0,C:0,gw:1,gh:1,W:0,H:0,units:null,tick:-1,moved:-1,stale:true};}
/* The index as it is now, made again if anything has moved men since it was made. */
function current(sim     ){
 let I=sim._menIndex;
 const us=sim.units,W=sim.map?+sim.map.w||0:0,H=sim.map?+sim.map.h||0:0;
 if(!I)I=sim._menIndex=fresh();
 if(I.stale||I.moved!==MEN.moved||I.units!==us||I.n>us.length||I.tick!==sim.tick||I.C!==MEN.cell||I.W!==W||I.H!==H){
  sortInto(I,us,MEN.cell,W,H);I.units=us;I.tick=sim.tick;I.moved=MEN.moved;I.stale=false;MEN.built++;
 }
 return I;
}
/* (Speed 7.3) The squares the checks at the trigger ask (menNearBox, menInBand), made by the same rules as the shared
   ones but kept apart, so that asking them never changes the moment the shared squares are made. That moment is part of
   the battle: beliefs.js takes every man of ours in the squares it is handed as a watcher of a hit, with no distance
   test, so squares made earlier in a step can hand it other men. These are also made again after a man is pushed aside
   by code that does not say menMoved (a holdout's barricade, holdout.js), which the checks' narrow answers could not
   cover with `pad` alone. */
function ownSquares(sim     ){
 let I=sim._fireIndex;
 const us=sim.units,W=sim.map?+sim.map.w||0:0,H=sim.map?+sim.map.h||0:0;
 if(!I){I=sim._fireIndex=fresh();I.shifted=-1;}
 if(I.stale||I.moved!==MEN.moved||I.shifted!==MEN.shifted||I.units!==us||I.n>us.length||I.tick!==sim.tick||I.C!==MEN.cell||I.W!==W||I.H!==H){
  sortInto(I,us,MEN.cell,W,H);I.units=us;I.tick=sim.tick;I.moved=MEN.moved;I.shifted=MEN.shifted;I.stale=false;MEN.fireBuilt++;
 }
 return I;
}
/* The men of squares cx0..cx1 in row cy, added to out. */
function row(I     ,cy     ,cx0     ,cx1     ,out     ){
 const o=I.order,a=I.start[cy*I.gw+cx0],b=I.start[cy*I.gw+cx1+1];
 for(let k=a;k<b;k++)out.push(o[k]);
}
/* Put the men not in any square, and the men added since, into out, and the whole into the order of the roll. */
function finish(sim     ,I     ,out     ){
 for(let i=0;i<I.odd.length;i++)out.push(I.odd[i]);
 for(let i=I.n,n=sim.units.length;i<n;i++)out.push(i);
 const n=out.length;
 if(n<48){for(let i=1;i<n;i++){const v=out[i];let j=i-1;while(j>=0&&out[j]>v){out[j+1]=out[j];j--;}out[j+1]=v;}}
 else out.sort((a     ,b     )=>a-b);
 return out;
}
function everyone(sim     ,out     ){out.length=0;for(let i=0,n=sim.units.length;i<n;i++)out.push(i);return out;}
const finite=(v     )=>v>-1e9&&v<1e9;

/* ---- the questions ------------------------------------------------------------------------------------------ */
/* The men who could be within r of (x,y), as numbers in the roll (this.units), in its order. `out`, an array, is
   filled and returned (a new one if not given). */
P.menNear=function(x     ,y     ,r     ,out     ){
 out=out||[];
 if(!MEN.use||!finite(x)||!finite(y)||!(r>=0&&r<1e9))return everyone(this,out);
 const I=current(this);MEN.queries++;out.length=0;
 const R=r+MEN.pad,C=I.C;
 const cx0=clampTo(Math.floor((x-R)/C),I.gw),cx1=clampTo(Math.floor((x+R)/C),I.gw);
 const cy0=clampTo(Math.floor((y-R)/C),I.gh),cy1=clampTo(Math.floor((y+R)/C),I.gh);
 for(let cy=cy0;cy<=cy1;cy++)row(I,cy,cx0,cx1,out);
 finish(this,I,out);
 if(MEN.check)measure(this,I,'menNear');
 if(MEN.shadow)shadow(this,out,x,y,x,y,r,'menNear');
 return out;
};
/* The men who could be within r of the segment a→b. */
P.menAlong=function(ax     ,ay     ,bx     ,by     ,r     ,out     ){
 out=out||[];
 if(!MEN.use||!finite(ax)||!finite(ay)||!finite(bx)||!finite(by)||!(r>=0&&r<1e9))return everyone(this,out);
 const I=current(this);MEN.queries++;out.length=0;
 const R=r+MEN.pad+1e-6,C=I.C,gh=I.gh,gw=I.gw,dy=by-ay,dx=bx-ax;
 const cy0=clampTo(Math.floor((Math.min(ay,by)-R)/C),gh),cy1=clampTo(Math.floor((Math.max(ay,by)+R)/C),gh);
 for(let cy=cy0;cy<=cy1;cy++){
  /* The part of the segment that can come within R of this row of squares (the edge rows reach to the end of
     the world, as their squares hold every man beyond them), and the columns within R of that part. */
  const y0=cy===0?-Infinity:cy*C,y1=cy===gh-1?Infinity:(cy+1)*C;
  let t0=0,t1=1;
  if(dy!==0){const ta=(y0-R-ay)/dy,tb=(y1+R-ay)/dy;t0=Math.max(0,Math.min(ta,tb));t1=Math.min(1,Math.max(ta,tb));if(!(t0<=t1))continue;}
  const xa=ax+dx*t0,xb=ax+dx*t1;
  const cx0=clampTo(Math.floor((Math.min(xa,xb)-R)/C),gw),cx1=clampTo(Math.floor((Math.max(xa,xb)+R)/C),gw);
  row(I,cy,cx0,cx1,out);
 }
 finish(this,I,out);
 if(MEN.check)measure(this,I,'menAlong');
 if(MEN.shadow)shadow(this,out,ax,ay,bx,by,r,'menAlong');
 return out;
};
/* The men who could be in the 2 m squares round (x,y) — the 3 x 3 of them, the place in the middle — for close
   contact between bodies (Move 6.1). */
P.menInCell2=function(x     ,y     ,out     ){
 const x0=Math.floor(x/2)*2-2,y0=Math.floor(y/2)*2-2;
 return this.menNear(x0+3,y0+3,Math.SQRT2*3,out);
};
/* Speed 7.3 (fire) — two questions for the checks made at the trigger (line-of-fire.js, fire-modes.js), asked fifty
   times a step and more. menNear and menAlong hand back every man in the squares the place or line touches, and that
   is a band 20-50 m wide for a cone a metre or two across; these also read where each man was put when the squares
   were made (ix, iy) and leave out the ones who could not be near enough even had they moved `pad` since, so a loop
   over the answer touches a few men rather than fifty. The answer is every man the wider questions would give who
   could be in reach, so a test asked of it takes exactly the men it took of every man. With the checks on (tests) they
   are the wider questions, where the answers are measured. */
/* The men who could be within r of (x,y) on each axis, IN NO ORDER: for counts, where the order is nothing. */
P.menNearBox=function(x     ,y     ,r     ,out     ){
 out=out||[];
 if(!MEN.use||MEN.check||MEN.shadow||!finite(x)||!finite(y)||!(r>=0&&r<1e9))return this.menNear(x,y,r,out);
 const I=ownSquares(this);MEN.queries++;out.length=0;
 const R=r+MEN.pad+1e-6,C=I.C,o=I.order,st=I.start,ix=I.ix,iy=I.iy,gw=I.gw;
 const cx0=clampTo(Math.floor((x-R)/C),gw),cx1=clampTo(Math.floor((x+R)/C),gw);
 const cy0=clampTo(Math.floor((y-R)/C),I.gh),cy1=clampTo(Math.floor((y+R)/C),I.gh);
 for(let cy=cy0;cy<=cy1;cy++){
  for(let j=st[cy*gw+cx0],b=st[cy*gw+cx1+1];j<b;j++){const i=o[j];if(Math.abs(ix[i]-x)<=R&&Math.abs(iy[i]-y)<=R)out.push(i);}
 }
 for(let i=0;i<I.odd.length;i++)out.push(I.odd[i]);
 for(let i=I.n,n=this.units.length;i<n;i++)out.push(i);
 return out;
};
/* The men who could be in a cone along the stretch from (ax,ay), len metres along the unit direction (ux,uy): within
   r0 + a*k of the line where they are a metres along it (k not below 0), in the order of the roll. */
P.menInBand=function(ax     ,ay     ,ux     ,uy     ,len     ,r0     ,k     ,out     ){
 out=out||[];
 const bx=ax+ux*len,by=ay+uy*len,r=r0+len*k;
 if(!MEN.use||MEN.check||MEN.shadow||!finite(ax)||!finite(ay)||!finite(bx)||!finite(by)||!(len>=0&&len<1e9)||!(r0>=0&&k>=0&&r<1e9))return this.menAlong(ax,ay,bx,by,r,out);
 const I=ownSquares(this);MEN.queries++;out.length=0;
 /* The squares exactly as menAlong walks them for the widest of the cone; then a man's place when they were made,
    along the stretch and off it, each widened by the most `pad` on both axes can change it. */
 const R=r+MEN.pad+1e-6,C=I.C,gh=I.gh,gw=I.gw,dy=by-ay,dx=bx-ax,o=I.order,st=I.start,ix=I.ix,iy=I.iy;
 const m=MEN.pad*(Math.abs(ux)+Math.abs(uy))+1e-6,lo=-m,hi=len+m,side0=r0+m;
 const cy0=clampTo(Math.floor((Math.min(ay,by)-R)/C),gh),cy1=clampTo(Math.floor((Math.max(ay,by)+R)/C),gh);
 for(let cy=cy0;cy<=cy1;cy++){
  const y0=cy===0?-Infinity:cy*C,y1=cy===gh-1?Infinity:(cy+1)*C;
  let t0=0,t1=1;
  if(dy!==0){const ta=(y0-R-ay)/dy,tb=(y1+R-ay)/dy;t0=Math.max(0,Math.min(ta,tb));t1=Math.min(1,Math.max(ta,tb));if(!(t0<=t1))continue;}
  const xa=ax+dx*t0,xb=ax+dx*t1;
  const cx0=clampTo(Math.floor((Math.min(xa,xb)-R)/C),gw),cx1=clampTo(Math.floor((Math.max(xa,xb)+R)/C),gw);
  for(let j=st[cy*gw+cx0],b=st[cy*gw+cx1+1];j<b;j++){
   const i=o[j],rx=ix[i]-ax,ry=iy[i]-ay,along=rx*ux+ry*uy;
   if(along<lo||along>hi)continue;
   const off=ry*ux-rx*uy,side=side0+k*(along+m<len?along+m:len);
   if(off>side||off<-side)continue;
   out.push(i);
  }
 }
 return finish(this,I,out);
};
/* Anything that puts a man somewhere else at once (not by walking or being carried) says so: this.menMoved(u), or
   CinderSim.menMoved() where the battle is not to hand (embark.js, boarding.js, extraction.js, field-medicine.js,
   paratroopers.js, hunters.js, drills.js). Every index made before it is made again before its next question. */
P.menMoved=function(u     ){MEN.moved++;const I=this._menIndex;if(I)I.stale=true;};
CinderSim.menMoved=function(){MEN.moved++;};
/* The squares are to be made again before the next question (the start of a step, the rounds' flight, a burst). */
P.menIndexStale=function(){const I=this._menIndex;if(I)I.stale=true;const F=this._fireIndex;if(F)F.stale=true;};
/* A man pushed aside by code that does not say menMoved (holdout.js): only the trigger's own squares are made again. */
P.menShifted=function(u     ){MEN.shifted++;};
function clampTo(c     ,n     ){return c<0?0:c>=n?n-1:c;}

/* ---- the checks (tests) ------------------------------------------------------------------------------------- */
/* Δ: how far every man has gone from where his square has him. */
function measure(sim     ,I     ,site     ){
 const us=sim.units;
 for(let i=0;i<I.n;i++){
  const u=us[i];if(I.cellOf[i]<0)continue;
  const m=Math.max(Math.abs(u.x-I.ix[i]),Math.abs(u.y-I.iy[i]));
  if(m>MEN.maxMoved||!(m===m)){MEN.maxMoved=m===m?m:Infinity;MEN.maxMovedAt={id:u.id,tick:sim.tick,site,moved:m,intent:u.intent,vehicle:!!u.vehicle,alive:!!u.alive};}
  if(!(m<=MEN.pad)){
   const v={kind:'moved',site,id:u.id,tick:sim.tick,moved:m,intent:u.intent};
   if(MEN.violations.length<200)MEN.violations.push(v);
   if(MEN.check==='throw')throw new Error('men index: man '+u.id+' moved '+m.toFixed(2)+' m since the squares were made ('+site+', '+u.intent+')');
  }
 }
}
/* Every man within r of the segment (his position now, the exact distance), against the answer. */
function shadow(sim     ,out     ,ax     ,ay     ,bx     ,by     ,r     ,site     ){
 const us=sim.units,set=MEN._set||(MEN._set=new Set());set.clear();for(const i of out)set.add(i);
 for(let i=0;i<out.length-1;i++)if(out[i]>=out[i+1])throw new Error('men index: answer not in the order of the roll');
 const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;
 for(let i=0;i<us.length;i++){
  if(set.has(i))continue;
  const u=us[i],t=l?Math.max(0,Math.min(1,((u.x-ax)*dx+(u.y-ay)*dy)/l)):0,d=Math.hypot(u.x-ax-dx*t,u.y-ay-dy*t);
  if(!(d>r)){
   const v={kind:'missing',site,id:u.id,tick:sim.tick,d,r};
   if(MEN.violations.length<200)MEN.violations.push(v);
   if(MEN.shadow==='throw')throw new Error('men index: man '+u.id+' at '+d.toFixed(2)+' m is missing from a '+site+' of '+r+' m');
  }
 }
}

/* ---- the loops it serves ------------------------------------------------------------------------------------
   ballistics.js asks it directly (the bodies a round may strike, the men it cracks past). These two are the base
   versions of the seams, asked of the men near enough. */

/* A comrade in the line he is laying (sim.js). The cone he must not fire through is a body's width (0.45 m) wide
   where the comrade stands plus 0.04 rad either side, out to the target: every point of it is within
   0.45 + 0.04 d of the line from him along the lay (a point at dv from him at an angle off it below
   atan(0.45/dv) + 0.04 is dv sin(off) <= 0.45 + dv sin 0.04 from the line), so those are the men asked. */
const friendlyInLine=P.friendlyInLine,FRIEND_NEAR       =[];
P.friendlyInLine=function(u     ,laid     ,d     ){
 if(u._lineClear===this.time)return false;   // line-of-fire.js asked it with heights for this shot
 if(!MEN.use||!(d>=0&&d<1e7)||!finite(u.x)||!finite(u.y)||!finite(laid))return friendlyInLine.call(this,u,laid,d);
 const near       =this.menAlong(u.x,u.y,u.x+CinderDMath.cos(laid)*d,u.y+CinderDMath.sin(laid)*d,.45+.04*d+.05,FRIEND_NEAR),us=this.units;
 for(let q=0;q<near.length;q++){
  const v=us[near[q]];
  /* the old test, word for word */
  if(!v.alive||v.team!==u.team||v===u)continue;const dv=dist(u,v);if(dv>=d)continue;const off=Math.abs(CinderDMath.atan2(CinderDMath.sin(CinderDMath.atan2(v.y-u.y,v.x-u.x)-laid),CinderDMath.cos(CinderDMath.atan2(v.y-u.y,v.x-u.x)-laid)));if(off<CinderDMath.atan2(.45,dv)+.04)return true;
 }
 return false;
};

/* The crowding pass (operations.js). Pairs are visited as they were — the first man in roll order, then each man
   after him — and a push moves them for the pairs that follow, so the pass keeps its own squares (crowdCell) made
   from where the men stand as it starts. A pair that touches (.7 m) is two men in neighbouring squares as long as
   neither has been pushed further than crowdSlack since the squares were made; the pushes are added up as they
   are made, and past crowdSlack the squares are made again from where the men stand then. */
const crowdPass=P.crowdPass,CROWD={},CAND       =[];
P.crowdPass=function(){
 if(!MEN.use||!crowdPass)return crowdPass&&crowdPass.call(this);
 if(this.tick%6===0){
  const us=this.units.filter((u     )=>u.alive),n=us.length;
  const W=this.map?+this.map.w||0:0,H=this.map?+this.map.h||0:0,C=MEN.crowdCell,I     =CROWD;
  if(!I.odd){Object.assign(I,fresh());}
  sortInto(I,us,C,W,H);MEN.crowdBuilt++;
  let moved=0;
  const shadowing=!!MEN.shadow;
  for(let i=0;i<n;i++){
   let last=i,cand       =gatherCrowd(I,us,i,CAND,W,H);
   let q=0;
   for(let j=i+1;j<n;j++){
    while(q<cand.length&&cand[q]<j)q++;
    const isCand=q<cand.length&&cand[q]===j;
    if(!isCand&&!shadowing){if(q>=cand.length)break;j=cand[q]-1;continue;}
    /* the old pair, word for word */
    const a=us[i],b=us[j],d=dist(a,b);if(d>.7||d===0)continue;
    if(this.crowdLeaves&&this.crowdLeaves(a,b))continue;                 // (Flesh and bone) a held pair, a man off his feet: operations.ts
    if(!isCand){const v={kind:'crowd',id:a.id,other:b.id,tick:this.tick,d};if(MEN.violations.length<200)MEN.violations.push(v);if(MEN.shadow==='throw')throw new Error('men index: crowding pair '+a.id+'-'+b.id+' at '+d.toFixed(3)+' m was not a candidate');}
    const k=(.7-d)*.4,dx=(a.x-b.x)/d*k,dy=(a.y-b.y)/d*k;if(!this.blocked(a.x+dx,a.y+dy,.23)){a.x+=dx;a.y+=dy;moved+=Math.abs(k);}if(!this.blocked(b.x-dx,b.y-dy,.23)){b.x-=dx;b.y-=dy;moved+=Math.abs(k);}
    if(!(moved<=MEN.crowdSlack)){
     /* Made again from where they stand now; his candidates after this pair worked out afresh. */
     sortInto(I,us,C,W,H);MEN.crowdBuilt++;moved=0;
     cand=gatherCrowd(I,us,i,CAND,W,H);q=0;
    }
   }
  }
 }
};
/* The men in the squares round man i's square (as he stands now), after him in the roll, in order. A man not
   anywhere, or one whose square is not known, has every man after him. */
function gatherCrowd(I     ,us     ,i     ,out     ,W     ,H     ){
 out.length=0;
 const a=us[i],x=a.x,y=a.y,n=us.length;
 if(!finite(x)||!finite(y)){for(let j=i+1;j<n;j++)out.push(j);return out;}
 const C=I.C;
 const cx=clampTo(Math.floor(x/C),I.gw),cy=clampTo(Math.floor(y/C),I.gh);
 const cx0=cx>0?cx-1:0,cx1=cx<I.gw-1?cx+1:cx,cy0=cy>0?cy-1:0,cy1=cy<I.gh-1?cy+1:cy;
 for(let r=cy0;r<=cy1;r++){const o=I.order,s=I.start[r*I.gw+cx0],e=I.start[r*I.gw+cx1+1];for(let k=s;k<e;k++){const j=o[k];if(j>i)out.push(j);}}
 for(let k=0;k<I.odd.length;k++){const j=I.odd[k];if(j>i)out.push(j);}
 const m=out.length;
 if(m<48){for(let p=1;p<m;p++){const v=out[p];let t=p-1;while(t>=0&&out[t]>v){out[t+1]=out[t];t--;}out[t+1]=v;}}
 else out.sort((a     ,b     )=>a-b);
 return out;
}

/* A burst throws men (blast-throw.js, explosions.js): the squares are made again before the next question. */
const blast=P.blast;
P.blast=function(p     ){const r=blast.call(this,p);this.menIndexStale();return r;};
/* And at the start of every step (step-frame.js runs it first of its prologue). */
if(S.onStepStart)S.onStepStart('menIndex',function(         ){this.menIndexStale();});
})();
