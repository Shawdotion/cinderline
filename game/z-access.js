/* GENERATED from src/z-access.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Neighbourhood 6.3 (Stage 2) — the accessors for the infected: the entry gate (STAGE2-PLAN.md §4.6, §5.1 item 3).

   Stage 2 takes the infected out of this.units (D-S2-1): each becomes a row of a packed store (z-store.js, Z's), and
   the simulation reaches a row only through these functions, through P.unitById (sim.js) or through P.entity
   (operations.js), each of which sends an id at or above S.Z_BASE (2^24) to P.zEntity. The gate moved every loop that
   selects the infected out of this.units onto them (harness/gate-infected.cjs) and every read of a man by id onto
   P.unitById (harness/gate-entity.cjs; not P.entity, which also finds vehicles and their mounts by their string ids:
   UPDATE-LIVING-2.md §4.1), so that when the store lands nothing else has to change shape.

   WITH NO STORE (this.Z undefined: the First Night release, and every battle with S.zStoreModel off) each of them is
   today's loop over this.units, in the order of the roll, and the battle is the same to the bit (the proofs of plan
   §9.2, against snapFN). Those that answer for the rows BESIDE the men (infectedAlong, infectedInBlast) add nothing,
   because the loop they sit beside already holds the infected.

   WITH A STORE, this.Z provides the rows' half (Z's to write, z-store.js), called after the units' half so that what
   is still a unit (a man not yet turned, the House's own) comes first, in the order of the roll:
     Z.zEntity(id) -> handle | undefined        Z.forRows(fn)                 every row on the map, in row order
     Z.near(x, y, r, fn)                        Z.along(ax, ay, bx, by, r, out)   Z.inBlast(x, y, r, fn)
     Z.candidates(u, out)                       Z.count()                     rows on their feet
   A handle is the row's permanent side record (§4.1): reading one creates nothing a battle reads (the pure-view rule).

   Owner: the integrator until M0, Z after (plan §6). */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;

/* The base accessors (zEntity, unitById, infectedAll, forInfected, infectedCount, infectedAlong, infectedInBlast,
   perceptionCandidates) are in sim.js, where every file can reach them as it loads (the tests that load sim.js and a
   few files with it included); each asks this.Z for the rows' half, so the store needs nothing more of sim.js. */

/* ---- moved here from infected-mind.js (Living 1 B), unchanged ------------------------------------------------------ */
/* Every infected on its feet this step, in the order of the roll. */
P.infectedList=function(){
 if(this._zlistT===this.tick&&this._zlist)return this._zlist;
 const l=this._zlist||(this._zlist=[]);l.length=0;
 for(const u of this.units)if(u.zombie&&u.alive&&!u.editorRemoved)l.push(u);
 const Z=this.Z;if(Z)Z.forRows((h     )=>{if(h.alive)l.push(h);});
 this._zlistT=this.tick;return l;
};
/* fn(z) for the infected that may be within r of (x, y): the horde's 4 m buckets near it when r is small, else all. */
P.forInfectedNear=function(x     ,y     ,r     ,fn     ){
 const Z=this.Z;
 if(Z){Z.near(x,y,r,fn);return;}
 const H=this._horde;
 if(r<=64&&H&&H.crowd&&H.crowdSize){
  const sz=H.crowdSize,w=H.crowdW,k=Math.ceil((r+2)/sz),cx=Math.floor(x/sz),cy=Math.floor(y/sz);
  for(let dy=-k;dy<=k;dy++)for(let dx=-k;dx<=k;dx++){const list=H.crowd.get((cy+dy)*w+(cx+dx));if(list)for(let i=0;i<list.length;i++)fn(list[i]);}
  return;
 }
 const l=this.infectedList();for(let i=0;i<l.length;i++)fn(l[i]);
};

/* ---- the rows' half: the store's backend (Z's, from M0; z-store.js puts these on every store) -----------------------
   Each answers for the rows of the packed store, in ROW ORDER (adds append and compaction is stable, so row order is the
   order the rows came in, as the roll's is for units), through the 16 m squares zc_index16 made at the step's start
   (z-core.js), widened by `pad` for whatever has moved a row since (a burst throwing it, a grapple: those say
   Z.indexStale(), and the squares are made again before the next question), plus the rows added since. A question's
   answer is a superset in a box, as the men index's is: every caller keeps its own test of distance and of alive, as
   it kept it over this.units. A handle is made for each row handed to a caller (the pure-view rule: making one has no
   effect, STAGE2-PLAN §4.1); questions that only count need none (nearRows). */
const ON=1,DEAD=1024;
/* the control block's places, from z-schema.js (which loads after this file; asked for on the first question) */
let CI     =null;const ix     =()=>CI||(CI=globalThis.CinderZSchema.ci);
const countOf=(x     )=>x>0?Math.floor(x):0;
const B     ={};
/* Row numbers within the box [x0, x1] x [y0, y1] of the squares (widened by pad), in row order, into out. */
B.boxRows=function(           x0     ,y0     ,x1     ,y1     ,out     ){
 out.length=0;
 const c=this.c,n=countOf(c.ctrl[ix().n]);
 /* the whole field (or no box at all): every row on the map, already in row order */
 if(!(x0>-1e9&&x1<1e9&&y0>-1e9&&y1<1e9)||x0-this.pad<=0&&y0-this.pad<=0&&x1+this.pad>=c.ctrl[ix().w]&&y1+this.pad>=c.ctrl[ix().h]){
  for(let i=0;i<n;i++)if(c.flag[i]&ON)out.push(i);return out;}
 if(this.stale)this.reindex();
 const v=this.c,pad=this.pad,q=16,gw=countOf(v.ctrl[ix().gw16]),gh=countOf(v.ctrl[ix().gh16]),n16=countOf(v.ctrl[ix().n16]);
 const cl=(a     ,m     )=>a<0?0:a>m-1?m-1:a;
 const sx0=cl(Math.floor((x0-pad)/q),gw),sx1=cl(Math.floor((x1+pad)/q),gw),sy0=cl(Math.floor((y0-pad)/q),gh),sy1=cl(Math.floor((y1+pad)/q),gh);
 const sqs=v.sqs,sqo=v.sqo;
 for(let sy=sy0;sy<=sy1;sy++){const a=sqs[sy*gw+sx0],b=sqs[sy*gw+sx1+1];for(let p=a;p<b;p++)out.push(sqo[p]);}
 for(let i=n16;i<n;i++)if(v.flag[i]&ON)out.push(i);
 const m=out.length;
 if(m<48){for(let p=1;p<m;p++){const e=out[p];let t=p-1;while(t>=0&&out[t]>e){out[t+1]=out[t];t--;}out[t+1]=e;}}
 else out.sort((a     ,b     )=>a-b);
 return out;
};
/* Row numbers that may be within r of (x, y). */
B.nearRows=function(           x     ,y     ,r     ,out     ){
 if(!(r>=0&&r<1e9))return this.boxRows(-Infinity,-Infinity,Infinity,Infinity,out);
 return this.boxRows(x-r,y-r,x+r,y+r,out);
};
/* A buffer for a question (questions may nest: a hearer that wakes a row asks again from inside its answer). */
B.buf=function(         ){const d=this._depth=(this._depth||0)+1;const P=this._bufs||(this._bufs=[]);return P[d-1]||(P[d-1]=[]);};
B.zEntity=function(           id     ){
 /* a row with a handle already (most asked for: a man's seen list, a round's owner) is found by its zid at once */
 const zid=id-16777216,h=this.hz.get(zid);
 if(h)return h;
 const r=this.rowOf(zid);
 if(r>=0)return this.handle(r);
 const d=this.deadById.get(zid);
 return d?this.retired(d):undefined;
};
/* Every infected the store holds: its rows (the dead not yet compacted among them), then the dead it has put by, as
   this.units held every infected unit, the dead included, for as long as the battle lasted (a kill counted after the
   compaction is counted still). The removed (gone off the map to the county) are nobody's. */
B.forRows=function(           fn     ){
 const n=countOf(this.c.ctrl[ix().n]);
 for(let i=0;i<n;i++)fn(this.handle(i));
 const D=this.dead;
 for(let k=0;k<D.length;k++)fn(D[k].h||this.retired(D[k]));
};
B.near=function(           x     ,y     ,r     ,fn     ){
 const out=this.nearRows(x,y,r,this.buf());
 try{for(let k=0;k<out.length;k++)fn(this.handle(out[k]));}finally{this._depth--;}
};
B.along=function(           ax     ,ay     ,bx     ,by     ,r     ,out     ){
 const rows=this.boxRows(Math.min(ax,bx)-r,Math.min(ay,by)-r,Math.max(ax,bx)+r,Math.max(ay,by)+r,this.buf());
 try{for(let k=0;k<rows.length;k++)out.push(this.handle(rows[k]));}finally{this._depth--;}
 return out;
};
B.inBlast=function(           x     ,y     ,r     ,fn     ){this.near(x,y,r,fn);};
/* Whom a man might see among the rows: those within his bound (S.zStoreModel.perceiveR, beyond any sight in the game:
   weapons.js's 800 m marksman by 2.2 for a night sight), on the map. V's crowd percepts wrap this (z-percept.js). */
B.candidates=function(           u     ,out     ){
 const R=this.perceiveR;
 const rows=R>=1e9?this.boxRows(-Infinity,-Infinity,Infinity,Infinity,this.buf()):this.boxRows(u.x-R,u.y-R,u.x+R,u.y+R,this.buf());
 try{for(let k=0;k<rows.length;k++)out.push(this.handle(rows[k]));}finally{this._depth--;}
 return out;
};
/* Rows on their feet on the map (on it, and not dead). */
B.count=function(         ){
 const c=this.c,n=countOf(c.ctrl[ix().n]);let k=0;
 for(let i=0;i<n;i++){const f=c.flag[i];if((f&ON)!==0&&(f&DEAD)===0)k++;}
 return k;
};
S.zAccessBackend=B;

})();
