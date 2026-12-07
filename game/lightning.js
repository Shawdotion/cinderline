/* GENERATED from src/lightning.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Lightning strikes — storm lightning on the battle's own discharge (stroke.ts, current.ts, rhythm.ts): the flash's current, where
   it strikes, and what that current does to the men and the things there.

   WHAT IT WAS. storm.ts put a strike at a point drawn on the storm's dice, one strike in seven "on the map" whatever the
   map's size; it frightened the men within 70 m and set fire to the tallest thing near it by a die for its material. It
   struck nothing, and its current went nowhere.

   THE FLASH (negative cloud-to-ground lightning as measured: Berger 1975, Anderson and Eriksson 1980, Rakov and Uman
   2003). Its numbers are the weather's own draw, on the storm's stream, as where its leader comes down is (nothing in the
   battle models a cloud's charge):
   - the first stroke's peak current, P(I > i) = 1 / (1 + (i / 31 kA)^2.6) (IEEE Std 1410's fit): half above 31 kA, one in
     twenty above 98;
   - more strokes down the same channel: another three times in four (four a flash on average, a quarter of flashes a
     single stroke), some 60 ms apart, each about two fifths of the first;
   - a stroke's charge: its peak for 150 us for the first (Berger's median 4.5 C at 30 kA), 80 us for a later one;
   - continuing current, lightning's "hot" part: four flashes in ten hold some 150 A for a tenth of a second or more after
     a stroke, ten to twenty coulombs, what sets wood alight and burns flesh.

   WHERE IT STRIKES (the electrogeometric model: Armstrong and Whitehead 1968; the rolling sphere of IEEE Std 998 and IEC
   62305). The stepped leader comes down; the first earthed thing its tip comes within the striking distance of sends up
   the streamer that meets it, and takes the stroke. r = 10 I^0.65 m (I in kA): 45 m at 10 kA, 91 m at 30 kA. On flat
   ground a thing of height h takes every leader that comes down within sqrt(2 r h - h^2) of it: at 30 kA a standing man
   those within 18 m, a 10 m tree 41 m, a line on its poles 36 m either side, a 60 m mast 85 m. So the tall things are
   struck, and a man is struck where he is the tallest thing about.

   WHERE ITS CURRENT GOES (the paths of lightning injury: Cooper; in the order they hurt people, the ground's current, side
   flashes, contact, upward streamers and, least, the direct strike):
   - DIRECT. A man struck carries the whole current, but inside him only for a microsecond: the voltage it raises across
     him flashes his wet skin over, and from then on an arc outside him carries it. Inside goes what that arc's own
     voltage along him drives (1.5 kV a metre, EST): a few amperes, for as long as current flows.
   - SIDE FLASH. A struck tree or wall stands at the stroke's voltage: its footing's resistance times the current, and up
     its trunk as much again as its wet sapwood takes (until its bark flashes over). A man near it is at the voltage of
     the ground where he stands (rho I / 2 pi r); where the difference at his height breaks the air between them (0.5 MV
     a metre) the stroke jumps to him and divides between the tree and him.
   - CONTACT. A man touching a struck conductor has its voltage at his hand and the ground's at his feet.
   - GROUND CURRENT (stroke.ts groundCurrent): the step voltage, out to where it could still stop a heart.
   - UPWARD STREAMERS. Everything earthed near the leader sends a streamer up to meet it; the one that connects is
     struck, and the rest collapse back through what sent them: a man's, by how near the leader came to him (EST: 50 uC
     a metre of streamer, up to a twentieth of the striking distance long, from a man the leader came within 15 per cent
     beyond the striking distance of).
   What each does is current.ts's (the battle's own man, his own thresholds, his own heartbeat); a heart held still by the
   current (asystole) and breathing stopped at the brainstem are rhythm.ts's: lightning's own pattern, the dead-looking man
   who lives if somebody breathes for him.

   THINGS. A struck trunk takes the strokes' action integral (the sum of I^2 dt) in its wet wood: enough of it splits the
   tree (its sap boils), less strips it. The continuing current is what sets wood alight (fire.ts's own chance, with the
   coulombs as its strength). A power line is struck as a line, and what a stroke near it induces on it is Rusck's
   (power.ts). A hull takes it round its crew to the ground; a man inside anything is not struck.

   ONE WORLD. Every stroke is a record on sim.strokes (stroke.ts): the light the battle's eyes read (strokeLux), the
   sferics the radios hear, the marks it leaves (gore-fx.ts), what the page draws. storm.ts still says when and where
   the leader comes down, and the thunder and the startle. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const LT     ={
 on:true,
 peak:{median:31,k:2.6,min:2,max:300},          // kA: P(I > i) = 1 / (1 + (i/median)^k)
 more:.75,                                      // the chance another stroke follows each one
 gap:{median:.06,spread:.6,most:12},            // s between strokes (log-normal); at most this many strokes
 later:{share:.4,spread:.45},                   // a later stroke's peak, a share of the first's (log-normal)
 tau:{first:150e-6,later:80e-6},                // s: a stroke's charge over its peak current
 cc:{share:.4,I:150,median:.12,spread:.7},      // continuing current: the flashes that have it, A, s (log-normal)
 r:{k:10,e:.65},                                // striking distance r = k I^e (m, I in kA)
 cloud:{base:1500,V:5e7,len:5000},              // m to the channel's top as drawn (EST); V the cloud's potential, so a
                                                // stroke's energy is its charge times it; m of channel it heats (EST)
 rise:{first:5e-6,later:1e-6},                  // s: the stroke's rise, which sets where its sferic's spectrum turns down
 skin:{arc:1500,flash:3e4,burn:.02},            // V/m along an arc over wet skin (EST); V across a soaked man at which his
                                                // skin flashes over (EST, five times that dry); the share of that arc's
                                                // energy his skin takes (EST)
 air:{bd:5e5},                                  // V/m an impulse gap of a metre or two breaks (EST: rod to plane 0.5-0.6)
 wood:{ohmPerM:20,bark:4e5,footing:1},          // a living trunk: ohm a metre (wet sapwood, EST); V/m along it at which
                                                // its bark flashes over (EST); m: its roots' reach, the footing's radius
 wall:{ohmPerM:60,footing:1.5},                 // brick and concrete as a path down (EST)
 metal:{footing:.6},                            // a mast's or a pole's earth rod, a hull's arcs at its tyres (EST)
 streamer:{q:25e-6,reach:1.15,len:.05,t:50e-6}, // C a metre of upward streamer (EST); how far beyond r a man still sends one
                                                // (a share of r); its longest, a share of r; s it takes to collapse
 ear:{L10:165,rupture:185,deaf:150},            // dB peak 10 m from the channel (EST); an eardrum bursts; deafened a while
 split:{W:4e5},                                 // A^2 s that splits a trunk 0.3 m thick (EST: scales as its section)
 side:12,                                       // m from a struck thing within which a man is looked at for a side flash
 cell:5200                                      // m: the storm's cell over the battle, the leader as likely under any part
};
S.lightningModel=LT;
if(Array.isArray(S.battleShape))S.battleShape.push('_flashes','_flashStats','_flashSerial');
P.flashStats=function(){return this._flashStats||(this._flashStats={flashes:0,strokes:0,struck:{},hurt:{},men:0});};

/* ---- the flash's own numbers, on the storm's stream ------------------------------------------------------------- */
const logn=(sim     ,median        ,spread        )=>{const a=Math.max(1e-9,sim.stormRandom()),b=sim.stormRandom();return median*DM.exp(spread*Math.sqrt(-2*DM.ln(a))*DM.cos(2*Math.PI*b));};
/* opts (a test bed's): I (kA), strokes (how many), cc (true/false), ccDur (s) */
P.flashOf=function(opts      ){
 const f=opts||{};
 const u=Math.max(1e-6,Math.min(1-1e-6,f.I!=null?.5:this.stormRandom()));
 const I=f.I!=null?f.I:clamp(LT.peak.median*DM.pow(1/u-1,1/LT.peak.k),LT.peak.min,LT.peak.max);
 const strokes       =[{dt:0,I,tau:LT.tau.first,rise:LT.rise.first}];
 if(f.strokes!=null)for(let k=1;k<f.strokes;k++)strokes.push({dt:k*LT.gap.median,I:I*LT.later.share,tau:LT.tau.later,rise:LT.rise.later});
 else{let t=0;while(strokes.length<LT.gap.most&&this.stormRandom()<LT.more){t+=logn(this,LT.gap.median,LT.gap.spread);
  strokes.push({dt:t,I:clamp(logn(this,I*LT.later.share,LT.later.spread),LT.peak.min,I*1.5),tau:LT.tau.later,rise:LT.rise.later});}}
 let cc     =null;
 if(f.cc!=null?!!f.cc:this.stormRandom()<LT.cc.share){
  const dur=f.ccDur!=null?f.ccDur:clamp(logn(this,LT.cc.median,LT.cc.spread),.04,.8);
  cc={after:strokes.length-1,I:LT.cc.I,dur};
 }
 return{I,strokes,cc,r:LT.r.k*DM.pow(I,LT.r.e)};
};

/* ---- where it strikes ------------------------------------------------------------------------------------------- */
const NEAR       =[];
const metalOf=(o     )=>{const M     =(globalThis       ).CinderMaterials,r     =M&&M.of?M.of(o):null;return!!(r&&r.elec&&r.elec[2]>=1e6);};
/* the plan distance from a point to a box (the battle's: centre x,y, w by d, turned by yaw) and the box's nearest point */
function planNear(x        ,y        ,b     ){
 const c=b.yc==null?1:b.yc,s=b.ys||0,dx=x-b.x,dy=y-b.y,lx=dx*c+dy*s,ly=-dx*s+dy*c;
 const qx=clamp(lx,-b.w/2,b.w/2),qy=clamp(ly,-b.d/2,b.d/2);
 return{d:Math.hypot(lx-qx,ly-qy),x:b.x+qx*c-qy*s,y:b.y+qx*s+qy*c};
}
function segNear(x        ,y        ,ax        ,ay        ,bx        ,by        ){
 const vx=bx-ax,vy=by-ay,l2=vx*vx+vy*vy||1,t=clamp(((x-ax)*vx+(y-ay)*vy)/l2,0,1),px=ax+vx*t,py=ay+vy*t;
 return{d:Math.hypot(x-px,y-py),x:px,y:py};
}
/* The leader's tip comes straight down over (x0, y0); each candidate is reached when the tip is r from its nearest top
   point, at the height z + sqrt(r^2 - d^2) (d its distance in plan). The highest such wins: it is reached first. */
function egm(sim     ,x0        ,y0        ,r        ){
 const H=(x        ,y        )=>sim.heightAt?sim.heightAt(x,y)||0:0;
 const reach=(z        ,d        )=>d<r?z+Math.sqrt(r*r-d*d):-Infinity;
 const g0=H(x0,y0);
 let best     ={kind:'ground',x:x0,y:y0,z:g0,tip:g0+r};
 const take=(c     )=>{if(c.tip>best.tip)best=c;};
 /* the ground itself: a rise within reach is met before the flat under the leader */
 for(const f of [.3,.6,.9])for(let i=0;i<8;i++){const a=i*Math.PI/4+f,d=r*f,x=x0+DM.cos(a)*d,y=y0+DM.sin(a)*d,g=H(x,y);take({kind:'ground',x,y,z:g,tip:reach(g,d)});}
 /* the battle's things (trees, walls, masts, hulls), from its grid a row at a time */
 const seen=new Set();
 if(sim.collisionCandidates){
  const step=Math.max(2,(sim.GRID_CELL||4)*.9);
  for(let y=y0-r;y<=y0+r+1e-6;y+=step)for(const o of sim.collisionCandidates({x:x0-r,y},{x:x0+r,y})){
   if(!o||seen.has(o)||o.hp<=0||o.editorRemoved||o.craftOf||o.felled)continue;seen.add(o);
   const b=sim.worldBox?sim.worldBox(o):o,n=planNear(x0,y0,b),top=(b.z!=null?b.z:H(o.x,o.y))+(b.h||0);
   const kind=o.vehicle||o.transport?'vehicle':o.fixture==='tree'?'tree':metalOf(o)?'metal':'wall';
   take({kind,x:n.x,y:n.y,z:top,o,tip:reach(top,n.d)});
  }
 }
 /* masts (towers.ts) */
 for(const tw of sim.towers||[]){if(tw.fallen||tw.down)continue;const d=Math.max(0,Math.hypot(tw.x-x0,tw.y-y0)-1),top=(tw.z0||0)+(tw.h||0);take({kind:'tower',x:tw.x,y:tw.y,z:top,tower:tw,tip:reach(top,d)});}
 /* the power line: its poles and the conductors between them (power.ts) */
 const Pw=sim.power;
 if(Pw&&Pw.nodes){
  const N=Pw.nodes;
  for(const n of N){if(n.kind!=='pole'||n.dead)continue;const d=Math.hypot(n.x-x0,n.y-y0);if(d>=r)continue;const top=H(n.x,n.y)+(n.z||7.5)+.9;take({kind:'pole',x:n.x,y:n.y,z:top,pole:n,tip:reach(top,d)});}
  for(const s of Pw.spans||[]){const a=N[s.a],b=N[s.b];if(!a||!b||s.underground||a.dead||b.dead||a.kind==='feed'&&b.kind==='feed')continue;
   const q=segNear(x0,y0,a.x,a.y,b.x,b.y);if(q.d>=r)continue;const top=H(q.x,q.y)+Math.min(a.z||7.5,b.z||7.5);
   take({kind:'line',x:q.x,y:q.y,z:top,span:s,pole:Math.hypot(q.x-a.x,q.y-a.y)<Math.hypot(q.x-b.x,q.y-b.y)?a:b,tip:reach(top,q.d)});}
 }
 /* men, by the top of their own body (wounds.ts bodyVolumes); a man inside anything is under its top, not struck */
 const near=sim.menAlong?sim.menAlong(x0,y0,x0,y0,r,NEAR):null,us=sim.units,list=near||us.map((_     ,i        )=>i);
 for(let q=0;q<list.length;q++){
  const m=us[list[q]];if(!m||m.vehicle||m.mounted||m.editorRemoved||m.inside||m.carriedBy!=null)continue;
  if(sim.indoors&&sim.indoors(m))continue;
  let top=-Infinity;for(const bx of sim.bodyVolumes(m))top=Math.max(top,bx.z+bx.h);
  if(!isFinite(top))continue;
  const d=Math.max(0,Math.hypot(m.x-x0,m.y-y0)-.2);
  take({kind:'man',x:m.x,y:m.y,z:top,u:m,tip:reach(top,d)});
 }
 best.r=r;
 return best;
}
P.flashWhere=function(x0        ,y0        ,r        ){return egm(this,x0,y0,r);};

/* ---- the flash, stroke by stroke ------------------------------------------------------------------------------- */
/* The leader has come down over (x0, y0) with the flash F (flashOf): where it strikes is settled now; its strokes go at
   their own moments (the system below), the first at once. Returns what it struck. */
P.flashStrike=function(x0        ,y0        ,F     ){
 const hit=egm(this,x0,y0,F.r),H=this.heightAt?this.heightAt(x0,y0)||0:0;
 const fl     ={id:(this._flashSerial=(this._flashSerial||0)+1),at:this.time,x0,y0,F,hit,k:0,ccDone:!F.cc,W:0,Q:0,
  top:{x:x0,y:y0,z:Math.max(H,hit.z)+LT.cloud.base},hurt:new Set()};
 (this._flashes||(this._flashes=[])).push(fl);
 const St=this.flashStats();St.flashes++;St.struck[hit.kind]=(St.struck[hit.kind]||0)+1;
 flashRun(this,fl);
 return hit;
};
function flashRun(sim     ,fl     ){
 const F=fl.F;
 while(fl.k<F.strokes.length&&fl.at+F.strokes[fl.k].dt<=sim.time+1e-9){
  stroke(sim,fl,F.strokes[fl.k],fl.k);
  if(F.cc&&F.cc.after===fl.k)continuing(sim,fl,F.cc,fl.at+F.strokes[fl.k].dt+F.strokes[fl.k].tau*3);
  fl.k++;
 }
 if(fl.k>=F.strokes.length&&!fl.done){fl.done=true;after(sim,fl);}
}
const wetOf=(sim     )=>sim.weather==='STORM'||sim.weather==='RAIN'?.9:sim.weather==='SNOWFALL'||sim.weather==='FOG'?.4:0;
/* where the current goes into the ground: the struck thing's foot, a man's feet, the strike's root */
const rootOf=(h     )=>h.kind==='man'?{x:h.u.x,y:h.u.y}:h.o?{x:h.o.x,y:h.o.y}:h.pole?{x:h.pole.x,y:h.pole.y}:h.tower?{x:h.tower.x,y:h.tower.y}:{x:h.x,y:h.y};
/* how far out a stroke's step voltage still reaches a heart: where a man lying 1.7 m along it would take 300 V */
const reachOf=(sim     ,I        ,at     )=>{const E=sim.earthAt?sim.earthAt(at.x,at.y):{rho:100};return clamp(Math.sqrt((E.rho||100)*I/(2*Math.PI)*1.7/300),3,80);};
function record(sim     ,fl     ,I        ,q        ,tau        ,t        ,k        ,extra      ){
 const h=fl.hit,L=Math.hypot(h.x-fl.top.x,h.y-fl.top.y,h.z-fl.top.z),E=q*LT.cloud.V,El=E/LT.cloud.len;
 const rec     ={kind:'lightning',t,owner:-1,team:-1,ax:fl.top.x,ay:fl.top.y,az:fl.top.z,bx:h.x,by:h.y,bz:h.z,L,q,I,tau,E,Ech:El*L,Eload:0,El,
  V:LT.cloud.V,direct:true,gap:0,burst:fl.at,k,flash:fl.id,struck:h.kind,on:h.kind==='man'?'man':h.kind==='metal'||h.kind==='tower'||h.kind==='vehicle'?'steel':h.kind};
 if(h.o&&h.o.id!=null)rec.oid=h.o.id;
 if(h.u){rec.u=h.u.id;rec.region='brain';}
 if(extra)Object.assign(rec,extra);
 return rec;
}
function stroke(sim     ,fl     ,s     ,k        ){
 const t=fl.at+s.dt,I=s.I*1e3,q=I*s.tau,h=fl.hit;
 const rec=record(sim,fl,I,q,s.tau,t,k,{rise:s.rise});
 fl.W+=I*I*s.tau/2;fl.Q+=q;
 (sim.strokes||(sim.strokes=[])).push(rec);
 sim.flashStats().strokes++;
 sim.effects.push({type:'lightning',x:h.x,y:h.y,z:h.z,ax:fl.top.x,ay:fl.top.y,az:fl.top.z,life:.2,max:.2,I,seed:fl.id,k,flash:fl.id});
 const EN     =(globalThis       ).CinderEngine;if(EN&&EN.emit)EN.emit(sim,'lightning',rec);
 /* through what it struck, round it, and into the ground */
 if(h.kind==='man')through(sim,fl,h.u,I,s.tau,0,t,'a direct strike: in at his head, out at his feet',rec,'direct','head');
 else if(h.kind!=='ground')beside(sim,fl,rec,I,s.tau,0);
 const root=rootOf(h);
 rec.wet=wetOf(sim);rec.reach=reachOf(sim,I,root);
 if(sim.strokeGround){const g=sim.strokeGround(rec,root,h.kind==='man'?h.u:null);for(const x of g)note(sim,fl,x.u,'ground');}
 if(k===0){streamers(sim,fl,rec);ears(sim,fl,t);}
}
/* the continuing current after a stroke: a low current, long, through the same things */
function continuing(sim     ,fl     ,cc     ,t        ){
 const h=fl.hit,q=cc.I*cc.dur;
 const rec=record(sim,fl,cc.I,q,cc.dur,t,-1,{cc:true,dur:cc.dur,rise:1e-3});
 fl.W+=cc.I*cc.I*cc.dur;fl.Q+=q;fl.Qcc=q;
 (sim.strokes||(sim.strokes=[])).push(rec);
 if(h.kind==='man')through(sim,fl,h.u,cc.I,0,cc.dur,t,'the continuing current: in at his head, out at his feet',rec,'direct','head');
 else if(h.kind!=='ground')beside(sim,fl,rec,cc.I,0,cc.dur);
 const root=rootOf(h);
 rec.wet=wetOf(sim);rec.reach=reachOf(sim,cc.I*Math.min(20,cc.dur/1e-3),root);
 if(sim.strokeGround){const g=sim.strokeGround(rec,root,h.kind==='man'?h.u:null);for(const x of g)note(sim,fl,x.u,'ground');}
}
function note(sim     ,fl     ,id     ,how        ){
 if(fl.hurt.has(id))return;fl.hurt.add(id);
 const St=sim.flashStats();St.hurt[how]=(St.hurt[how]||0)+1;St.men++;
}

/* ---- through a man ----------------------------------------------------------------------------------------------- */
/* A current I from outside, in at `entry` (his head, or a hand on the struck thing) and out at his feet. While I times
   his body's resistance is under what flashes his skin over, all of it goes through him; over it, his skin's arc carries
   it and only the arc's own voltage along him drives current inside. tau: a stroke's; dur: a long current's (the window
   of his beat it spans is rhythm.ts's). */
function through(sim     ,fl     ,u     ,I        ,tau        ,dur        ,t        ,path        ,rec     ,how        ,entry        ){
 if(!u||u.dead||!sim.strokeDose||!sim.currentThresholds)return;
 const CU=S.currentModel,G=CU.seg,k=sim.currentThresholds(u),K=k.R,c=sim.groundContacts?sim.groundContacts(u):{lying:false};
 const hand=entry==='hand';
 const Rb=((hand?G.arm+G.trunk:G.head+G.neck+G.trunk)+(c.lying?G.leg*.25:G.leg*.5))*K;
 const b=sim.bodyOf?sim.bodyOf(u):null,len=hand?1.5:((b&&b.stature)||1.75);
 const wet=Math.max(wetOf(sim),clamp(u.sweat||0,0,1)),Vfo=LT.skin.flash/(.2+.8*wet);
 let Iin=I,fo=false;
 if(I*Rb>Vfo){Iin=LT.skin.arc*len/Rb;fo=true;}
 const T=dur>0?dur:tau,q=Iin*T;
 const L={head:hand?0:1,heart:1,muscle:1,F:hand?CU.F.arms:1,path:path+(fo?' (his skin flashed over)':'')};
 const rb     ={t,q,I:Iin,tau:T,dur:dur||0,V:Iin*Rb,owner:-1,Eload:0,lightning:how};
 sim.strokeDose(u,L,rb);
 /* the arc over his skin: the sweat and the rain on it flash to steam, his skin burnt along a line where it ran (a strip
    some 2 cm wide down him: the hall's arc root puts its heat in a spot, so a joule of this burns a tenth as deep) */
 if(fo&&sim.addBurn){const J=LT.skin.arc*len*I*T*LT.skin.burn,sev=Math.min(.6,J*.03/900);if(sev>.002)sim.addBurn(u,hand?'arms':'chest',sev,null);}
 (rec.hurt||(rec.hurt=[])).push({u:u.id,how,I:+Iin.toFixed(2),q:+q.toExponential(2),what:rb.what||''});
 note(sim,fl,u.id,how);
}

/* ---- round a struck thing: side flashes and contact -------------------------------------------------------------- */
function beside(sim     ,fl     ,rec     ,I        ,tau        ,dur        ){
 const h=fl.hit,root=rootOf(h),E=sim.earthAt?sim.earthAt(root.x,root.y):{rho:100,R:40};
 const kind=h.kind,wood=kind==='tree'||kind==='pole'||kind==='line',metal=kind==='metal'||kind==='tower'||kind==='vehicle';
 const foot=metal?LT.metal.footing:wood?LT.wood.footing:LT.wall.footing;
 const Re=(E.rho||100)/(2*Math.PI*foot);
 /* V a metre up it: its wood's or its wall's resistance, until its surface flashes over; nothing up steel */
 const per=metal?0:Math.min((wood?LT.wood.ohmPerM:LT.wall.ohmPerM)*I,LT.wood.bark);
 const a=(E.rho||100)/(2*Math.PI*Math.max(.05,E.R||Re));
 const phi=(x        ,y        )=>(E.rho||100)*I/(2*Math.PI*Math.max(a,Math.hypot(x-root.x,y-root.y)));
 const box=h.o?(sim.worldBox?sim.worldBox(h.o):h.o):{x:root.x,y:root.y,w:.3,d:.3,h:Math.max(1,h.z-(sim.heightAt?sim.heightAt(root.x,root.y)||0:0)),yc:1,ys:0};
 const near=sim.menAlong?sim.menAlong(root.x,root.y,root.x,root.y,LT.side,NEAR):null,us=sim.units,list=near||us.map((_     ,i        )=>i);
 for(let q=0;q<list.length;q++){
  const m=us[list[q]];
  if(!m||m.dead||m.vehicle||m.mounted||m.editorRemoved||m.perchZ>0||(h.u&&m===h.u))continue;
  if(sim.indoors&&sim.indoors(m))continue;
  const n=planNear(m.x,m.y,box),gap=Math.max(.02,n.d-.18);
  if(n.d>LT.side)continue;
  const zh=m.posture==='prone'?.3:m.posture==='crouch'?1.05:1.6;
  const Vt=I*Re+per*Math.min(zh,box.h||zh),dV=Vt-phi(m.x,m.y);
  if(!(dV>0))continue;
  const touch=gap<=.04;
  if(touch){
   /* his hand on it: its voltage at his hand, the ground's at his feet */
   const Rman=(S.currentModel.seg.arm+S.currentModel.seg.trunk+S.currentModel.seg.leg*.5)*sim.currentThresholds(m).R+(E.rho||100)/(8*.1);
   through(sim,fl,m,dV/Rman,tau,dur,rec.t,'contact: his hand on the struck '+label(kind)+', out at his feet',rec,'contact','hand');
  }else if(dV>=LT.air.bd*gap){
   /* the stroke jumps the gap: it divides between the thing below his height and his path to earth (his feet's footing) */
   const Rdown=Re+per*zh/Math.max(1,I),Rman=(E.rho||100)/(8*.1);
   through(sim,fl,m,I*Rdown/(Rdown+Rman),tau,dur,rec.t,'a side flash from the struck '+label(kind)+' at '+gap.toFixed(1)+' m',rec,'side','head');
  }
 }
}
const label=(k        )=>k==='tree'?'tree':k==='pole'?'pole':k==='line'?'line':k==='tower'?'mast':k==='vehicle'?'hull':k==='metal'?'steel':'wall';

/* ---- upward streamers: the ones that did not connect, back through the men who sent them ------------------------ */
function streamers(sim     ,fl     ,rec     ){
 const h=fl.hit,r=fl.F.r,tip={x:fl.x0,y:fl.y0,z:h.tip},R=r*LT.streamer.reach;
 const near=sim.menAlong?sim.menAlong(h.x,h.y,h.x,h.y,R,NEAR):null,us=sim.units,list=near||us.map((_     ,i        )=>i);
 for(let q=0;q<list.length;q++){
  const m=us[list[q]];
  if(!m||m.dead||m.vehicle||m.mounted||m.editorRemoved||(h.u&&m===h.u)||m.posture==='prone')continue;
  if(sim.indoors&&sim.indoors(m))continue;
  const g=sim.heightAt?sim.heightAt(m.x,m.y)||0:0,hz=g+(m.posture==='crouch'?1.05:1.75)+(m.perchZ||0);
  const D=Math.hypot(m.x-tip.x,m.y-tip.y,hz-tip.z);
  if(D>=R)continue;
  const len=clamp(r*LT.streamer.len*(1-(D-r)/(R-r)),0,r*LT.streamer.len);
  if(len<.3)continue;
  const qs=LT.streamer.q*len;
  through(sim,fl,m,qs/LT.streamer.t,LT.streamer.t,0,rec.t,'an upward streamer from his head ('+len.toFixed(1)+' m) that did not connect',rec,'streamer','head');
 }
}

/* ---- the ears: the channel's shock wave ------------------------------------------------------------------------- */
function ears(sim     ,fl     ,t        ){
 const h=fl.hit,R=10*Math.pow(10,(LT.ear.L10-LT.ear.deaf)/20);
 for(const m of sim.units){
  if(m.dead||m.editorRemoved)continue;
  const g=sim.heightAt?sim.heightAt(m.x,m.y)||0:0,d=Math.max(.5,Math.hypot(m.x-h.x,m.y-h.y,g+1.6-h.z));if(d>R)continue;
  const L=LT.ear.L10-20*Math.log10(d/10)-(m.vehicle||m.mounted?25:0);
  if(L>=LT.ear.rupture){m.deafUntil=Math.max(m.deafUntil||0,t+600);m.earDrum=true;}
  else if(L>=LT.ear.deaf)m.deafUntil=Math.max(m.deafUntil||0,t+2+(L-LT.ear.deaf)*.8);
 }
}
if(S.soldierShape)S.soldierShape.fields.push('earDrum');

/* ---- after the last stroke: what the flash did to the thing it struck -------------------------------------------- */
function after(sim     ,fl     ){
 const h=fl.hit;
 if(h.kind==='tree'&&h.o&&sim.treeOf){
  const tr=sim.treeOf(h.o);
  if(tr&&!tr.felled){
   /* the strokes' action integral in its wet wood: enough splits it (its sap boils), less strips its bark */
   const need=LT.split.W*Math.pow(Math.max(.05,tr.d||.3)/.3,2);
   if(fl.W>=need&&sim.fellTree){sim.fellTree(tr,DM.atan2(h.o.y-fl.y0,h.o.x-fl.x0),'split by lightning');fl.split=true;}
   else{h.o.hp=Math.max(1,h.o.hp*(1-.5*fl.W/need));tr.struckAt=sim.time;}
  }
 }
 /* fire: the coulombs are the heat; fire.ts's own chance on its own scale, thrown on the storm's stream */
 const FM=S.fireModel,o=h.o;
 if(FM&&o&&!o.burning&&sim.startFire&&sim.stormRandom){
  const m=o.fixture==='tree'||o.fixture==='log'||o.fixture==='stump'?FM.material.tree:FM.material[o.material]||FM.material.default;
  const strength=(fl.Qcc||0)/5+fl.Q/200;
  const damp=(sim.weather==='STORM'?FM.fire.stormDamp:sim.weather==='RAIN'?FM.fire.rainDamp:sim.weather==='SNOWFALL'?FM.fire.snowDamp:1);
  const chance=clamp((m&&m.ignite||0)*strength*damp,0,.95);
  fl.fireChance=chance;
  if(chance>0&&sim.stormRandom()<chance){sim.startFire(o.x,o.y,o,'struck by lightning');fl.fire=true;}
 }
}

/* ---- every step: the strokes that are due ----------------------------------------------------------------------- */
if(globalThis.CinderEngine)globalThis.CinderEngine.system({
 name:'storm.flash',
 reads:['units.position'],writes:['strokes','units.injury'],
 phase:'end',
 when:(sim     )=>LT.on===true&&!!(sim._flashes&&sim._flashes.length),
 run(sim     ){
  const L=sim._flashes;
  for(const fl of L)if(!fl.done)flashRun(sim,fl);
  while(L.length&&L[0].done&&sim.time-L[0].at>2)L.shift();
 }
});

/* ---- an arc flash: a power arc where a transformer fails ------------------------------------------------------------ */
/* (Arc flash) A distribution transformer that fails (shot, burst, struck, its oil afire) arcs at its bushings until the
   cutout fuse over it clears: some 8 kA of the feeder's fault current (EST) through an arc of 0.3 m at about 500 V for
   80 ms (a 40K fuse at that current, EST), some 320 kJ. A copper arc is a far better light than a lightning channel: it
   radiates a quarter of what it takes, much of it in copper's green and blue lines (510-578 nm, the blue-green flash a
   street sees over it), so a twentieth as visible light at 60 lm/W (EST, against lightning's half a per cent): the
   battle's eyes see the street by it for a moment (stroke.ts strokeLux, by the record's own share), and an eye adapted
   to the night is dazzled for seconds by a light eighty times what it was adapted to. Its heat spreads as IEEE 1584's
   does, the radiated share over 4 pi d^2: a second-degree burn needs some 5 J/cm2, which is a man up the pole beside it,
   never one in the street. Its bang is 150 dB at a metre (EST): heard, startling, deafening close by. A record on
   sim.strokes like every discharge: its sferics on the radios. */
const ARC     ={I:8000,V:500,clear:.08,len:.3,vis:.05,heat:.25,burn:5e4,L1:150,dazzle:80,eye:.1};
S.arcFlashModel=ARC;
/* (Live wires 7.305) any power arc, by its own numbers (opt: I, V, dur, len; a transformer's when none are given): a line
   arcing where it lies on the ground, the cut cores of a bundle. Its energy E = V I t; the eye takes in the share of it
   that falls in its tenth of a second (Bloch's law), so an arc longer than that is no brighter for lasting; its bang is
   the transformer's 150 dB at a metre less 10 log10 of how much less energy it has (its sound power goes as its power). */
P.arcFlash=function(at     ,why         ,opt      ){
 const o=opt||{},I=o.I??ARC.I,V=o.V??ARC.V,dur=o.dur??ARC.clear,len=o.len??ARC.len;
 const t=this.time,E=V*I*dur,Eeye=E*Math.min(1,ARC.eye/Math.max(1e-3,dur)),ax=at.x,ay=at.y,az=at.z;
 const E0=ARC.V*ARC.I*ARC.clear,L1=ARC.L1+10*Math.log10(Math.max(1e-9,E/E0));
 const rec     ={kind:'arc',t,owner:-1,team:-1,ax,ay,az,bx:ax+len,by:ay,bz:az,L:len,q:I*dur,I,tau:dur,dur,
  E,Ech:Eeye,Eload:0,El:E/len,V,rise:1e-4,vis:ARC.vis,on:o.on||'copper',why:why||'',L1,volume:1.2*Math.pow(10,(L1-ARC.L1)/20)};
 (this.strokes||(this.strokes=[])).push(rec);
 const EN     =(globalThis       ).CinderEngine;if(EN&&EN.emit)EN.emit(this,'arcflash',rec);
 const Q=Eeye*ARC.vis*60,amb=Math.max(.05,this.ambientLux?this.ambientLux():this.timeOfDay==='night'?.05:2000);
 const St=this.flashStats();St.arcs=(St.arcs||0)+1;
 for(const m of this.units){
  if(m.dead||m.editorRemoved||m.vehicle)continue;
  const ez=(this.heightAt?this.heightAt(m.x,m.y)||0:0)+(m.posture==='prone'?.3:m.posture==='crouch'?1.1:1.65)+(m.perchZ||0);
  const d=Math.max(.5,Math.hypot(m.x-ax,m.y-ay,ez-az));
  if(d>600)continue;
  /* the light at his eye over its tenth of a second, against what his eye was adapted to */
  const H=Q/(4*Math.PI*d*d)/ARC.eye;
  if(H>ARC.dazzle*amb){
   const eye=this.eyeAt?this.eyeAt(m,{x:0,y:0,z:0}):{x:m.x,y:m.y,z:ez};
   const seen=this.ray?!this.ray({x:ax+(eye.x-ax)*.02,y:ay+(eye.y-ay)*.02,z:az+(eye.z-az)*.02},eye):true;
   if(seen){m.dazzleUntil=Math.max(m.dazzleUntil||0,t+clamp(.5+.6*Math.log10(H/(ARC.dazzle*amb)),.5,6));St.dazzled=(St.dazzled||0)+1;}
  }
  const J=E*ARC.heat/(4*Math.PI*d*d);
  if(J>=ARC.burn&&this.addBurn){this.addBurn(m,m.posture==='prone'?'chest':'arms',clamp((J/ARC.burn-1)*.08+.03,.03,.5),null);St.burnt=(St.burnt||0)+1;}
  const L=L1-20*Math.log10(d);
  if(L>=140)m.deafUntil=Math.max(m.deafUntil||0,t+1+(L-140)*.5);
 }
 return rec;
};
const baseArcLevel=P.soundSourceLevel;
if(baseArcLevel)P.soundSourceLevel=function(type     ,p     ){
 if(type==='arc'&&p)return{kind:'arc',L1:ARC.L1+20*Math.log10(Math.max(.1,(p.volume||1.2)/1.2)),indoor:false};
 return baseArcLevel.call(this,type,p);
};

/* A test bed's flash, where it is asked for: a leader over (x, y) with the numbers given (opts as flashOf's). Not used by
   any battle a player sees; the tests and the gallery's frames call it. */
P.lightningTest=function(x        ,y        ,opts      ){
 if(typeof this.lightningStrike==='function')return this.lightningStrike(Object.assign({x,y},opts||{}));
 return this.flashStrike(x,y,this.flashOf(opts));
};
})();
