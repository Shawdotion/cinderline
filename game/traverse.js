/* GENERATED from src/traverse.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Traverse — over, through and under (S.traverseModel).

   Until now a man went round everything that stood in his way below 1.8 m. A sill at 0.95 m closed a window to him as
   surely as a wall closed it; a garden wall a metre high, a log, a parked car, a hedge, the sandbags of a position — he
   walked round each, however far round was, or stood against it until the battle gave him another route. Nobody ever
   left a house by a back window, went over a wall into the next garden, or vaulted a car.

   THE GROUND. The battle's structures are read as they stand (nothing is added and no building is changed): a piece
   low enough to get over, with room above it, is a CROSSING (o.trav), and so is a piece with a gap under it big enough
   to crawl through. What is above it says what kind: a window (a sill with a head over it: the opening between them is
   what he folds through), something open above it (a low wall, a fence, sandbags, a car's bonnet, crates, a ruined
   wall to mantle), a hedge to push through, a gap to crawl under. A window of a town at peace has its glass in.

   THE MAN. What a crossing costs him is his own body's (physique.js S.bodyOf): his leg length sets what he steps over
   (under 0.6 of it) and what he vaults (under 1.35 of it); his standing reach (1.33 of his stature: Drillis & Contini
   1966 shares, shoulder .818 and arm about .44) and a jump of his strength for the mass he lifts set the highest wall
   he can get his chest over; his load as a share of his body, his strength, his wind, how tired and how hurt he is, and
   whether he was ever taught, how long it takes. A pane has to come out first: raked out of the frame (about 2 s) or,
   hurried, smashed and gone through (well under one), when a cut is likely. The glass is loud.

   THE ROUTE. The route search (operations.js pathTo) searches grids of its own for a man who can cross, on which the
   crossings are open, and each step over one costs him its time at his walking pace, so a window is taken when it
   saves more than climbing through it costs, and a wall only by a man who can get over it. Under fire the price rises
   with his suppression (exposure, EST). The infected's walk raster never sees a crossing.

   THE CROSSING. At the obstacle he does it: on his own clock, along the line of his route, his body raised over the
   top (his eye, his muzzle and his hit boxes with it: P.bodyK, P.bodyVolumes), no shot fired, a target to both sides.
   One man at a time goes through a window (each metre of a wall is one place); a man whose side is in contact and who
   would cross while a man of his section is crossing waits for him, covering, up to a few seconds: a section goes over
   a wall in turns because a man on top of a wall is the most exposed man in the battle, not because anybody said so.

   THE INFECTED (FICTION): they do not climb. They pile at walls and fences; at a low window they beat on the glass
   until it goes, and lean in until they tumble through it and fall on the far side, getting up by their own legs.

   THE PLAYER: in first person, L goes over, through or under what is in front of him (pov-control.js).

   Times and limits are EST unless cited: the obstacle-course and fire-service figures we know are for fit men in
   known kit; the arithmetic below reproduces their order (a fit soldier in fighting order: a 1 m wall in about 2.5 s,
   a window in about 5, a 2.2 m wall in about 8; a townswoman of 45: a window in about 6, a 2.2 m wall not at all).

   S.traverseModel.on is the switch (S.livingSwitches). Off: no crossing anywhere, the route grids as before, nothing
   wrapped does anything: the battle before this file, to the bit. Deterministic: no Math.random; CinderDMath for every
   transcendental; variation from hashes of ids. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const D=CinderDMath;
/* (Over the top 7.393) a parked car's shape (car-shape.ts, loaded before this file) */
const CS=(globalThis       ).CinderCarShape||(typeof require==='function'?require('./car-shape.js'):null);
const carShaped=(o     )=>TV.shape.on&&CS&&o.fixture==='car';
/* (Over the top 7.393) recorded crossings (vault.ts, loaded before this file) */
const VT=(globalThis       ).CinderVault||(typeof require==='function'?require('./vault.js'):null);

const TV     ={
 on:true,
 maxTop:2.5,                 // m: nothing taller is a crossing for anybody alone (an unaided man's hands over the top, EST)
 furnitureTop:1.3,           // m: furniture over this (a wardrobe, a rack) is not climbed (EST)
 depthMax:{low:3.5,high:2.5},// m across: low things (to 1.35 m) are climbed onto and across further than high ones (EST)
 bonnet:1.0,                 // m: a car is crossed over its bonnet or boot (a saloon's 0.9-1.05 m, EST); with shape on, its own
 /* (Over the top 7.393) shape: a car is crossed where it is crossed, at the height of its top across it there, the
    drawing's car (car-shape.ts): its bonnet and boot at 0.87 m, its roof at 1.45 m, the screens between; its engine
    block, inside it, under its bonnet. Off: any car at `bonnet`, its engine block a crossing of its own at 1.05 m. */
 shape:{on:true},
 /* (Over the top 7.393) vault: a crossing over (a step, a vault, a window he can go through on his feet) is a recorded
    man's, chosen and fitted for it (vault.ts): he is moved along the fitted path, his body raised with its hips (P.bodyK,
    P.bodyVolumes), and drawn on it. What it is made from is kept on the crossing (tv.vault). Off: the profile below, and
    the hand-made poses. */
 vault:{on:true},
 open:{min:.5,pack:.12},     // m: the least opening a man folds through; more with a pack on (EST)
 under:{min:.45,pack:.12,crawl:.35,down:1.5,up:1.2},  // m gap; m more with a pack; m/s low crawl; s to get down, up (EST)
 stepLeg:.6,vaultLeg:1.35,   // of his leg (hip height): stepped over below the first, vaulted below the second (EST)
 reachK:1.33,                // standing overhead reach over stature (Drillis & Contini 1966 segment shares)
 jump:.45,                   // m: a fit young man's standing jump (countermovement jumps run .40-.55 m, EST)
 grip:.2,                    // m his hands must be over the top to pull his chest up to it (EST)
 pull:[.3,.55],              // strength for the mass he lifts (his strength × body / (body + load), less as he tires):
                             // below the first he cannot pull himself up a wall at all, from the second his reach is all
                             // his, and between the two his highest wall comes down towards his vault (EST)
 margin:.1,                  // m: a man plans only walls this much below the highest he could get over now (EST)
 /* The crossing's own time for an unloaded, trained, fresh standard man, s (EST; see the header for what it gives):
    step: a + b·depth; vault: a + b·top/leg + c·depth; window: the vault and a fold, plus more as the opening closes
    on him; mantle: a + b·(how near his limit the top is) + c·depth, and a hang and drop off a high one; push: a + b·depth. */
 t:{step:[.5,.6],vault:[.6,.9,.4],window:[.6,1.5,1.4],mantle:[2,3,.5,.8],push:[1,4]},
 load:.02,                   // of the time per kg he carries, per 80 kg of him (EST: Hunt et al. 2016 measured 0.8-1.1 % a
                             // kg on 6 m bounds; getting over things costs about twice that)
 fatigue:.6,untrained:1.25,hurt:1.6,
 glass:{clear:2.2,smash:.7,cut:.3,L1:105,blast:8},  // s to rake a pane out; s to smash it; a cut's chance going through
                             // smashed glass; dB at a metre; m a burst breaks windows at, per cube root of its size (EST)
 boost:{lift:.6,k:1.3,set:1.5,near:4},  // a leg up: m of the wall the helper's hands take off it; the time ×, s to set it up;
                             // m the helper may be from him (EST)
 walk:1.5,                   // m/s: a route's metres are priced at his walking pace (EST)
 wait:6,                     // s a man waits his turn, or for his mates to be over, before he goes anyway (EST)
 standOff:.3,                // m (Wait your turn 7.183): where he waits, his body this far short of touching it: a hand,
                             // and the step he goes on before his legs answer (the mover reads his limit before it moves him) (EST)
 /* (The stack 7.259) Men waiting their turn at a window wait in a stack along the wall beside it, each in a place of his
    own, the first nearest: not one behind another in front of it. All of them used to stop a hand short of it on their
    own routes, and their routes into one window share their last metres, so they stood in the same place, inside one
    another (two waiting men came within 0.08 m, centre to centre, in the Stronghold's houses). jamb: m from the window's
    edge to the first man's middle; gap: m between the middles of two men in the stack (a man's breadth in kit, 0.6 m at
    the battle's body radius, and a hand between); face: m from the wall's face to his middle (a body's radius and a hand);
    long: m, the longest crossing that has a stack (a window or a short gap: a long wall is crossed beside, not queued for);
    keep: s a man keeps his place in the queue after he last waited in it (a step out of the wait and back) (EST) */
 stack:{on:true,jamb:.45,gap:.8,face:.45,long:2.6,keep:1.5,hold:24,out:.8},  // on: off, they wait as before 7.259; hold: s at most he keeps his place while one man
                             // is in the window (a man stuck in it is not waited on for ever; then he goes as before); out: m
                             // further from the wall than the stack he goes along it to his place, behind the men in it (EST)
 exposure:.6,                // the price of a crossing rises by this share of his suppression (EST)
 tumble:{sill:1.05,glass:[4,8],lean:[1,3]},  // FICTION: the infected's window: sill height they fall over; s beating on the
                             // glass before it goes; s leaning in before they fall through
 stats:null
};
const fresh=()=>({surveys:0,links:0,windows:0,glazed:0,crossings:0,byKind:{},byWho:{soldier:0,police:0,civilian:0},waits:0,
 glass:0,cuts:0,refused:0,helped:0,waitTurn:0,waitCover:0,beside:0,aborted:0,tumbles:0,beaten:0,player:0,searches:0,linkSteps:0,
 stacked:0,filed:0,fitted:0});
TV.stats=fresh();
S.traverseModel=TV;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('traverseModel'))L.push('traverseModel');}
if(S.soldierShape)S.soldierShape.fields.push('_tv');

const hash=(a     ,b     )=>{let h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x632be5ab,0xc2b2ae35);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return(h>>>0)/4294967296;};
const KIND_NAME     ={step:'Stepping over',vault:'Vaulting',window:'Climbing through a window',mantle:'Getting over',push:'Pushing through a hedge',under:'Crawling under'};

/* ---- the ground: which structures are crossings -------------------------------------------------------------------- */
function eachNear(sim     ,x0     ,y0     ,x1     ,y1     ,fn     ){
 const pad=sim.GRID_PAD,gw=sim.gridW,gh=sim.gridH,cells=sim.cells;if(!cells)return;
 for(let a=Math.floor(x0/6);a<=Math.floor(x1/6);a++)for(let b=Math.floor(y0/6);b<=Math.floor(y1/6);b++){
  const gx=a+pad,gy=b+pad,list=gx>=0&&gy>=0&&gx<gw&&gy<gh?cells[gy*gw+gx]:null;
  if(list)for(let i=0;i<list.length;i++)fn(list[i]);
 }
}
/* (Walls at any angle 7.67) A turned structure's own frame: a point into it (its x along the structure's w), and back
   out; for one square to the map, the point as it is. The crossings below are worked in it. */
const LF=[0,0];
function toLoc(o     ,x     ,y     ){if(!o.yaw){LF[0]=x-o.x;LF[1]=y-o.y;return LF;}const c=D.cos(o.yaw),s=D.sin(o.yaw),dx=x-o.x,dy=y-o.y;LF[0]=dx*c+dy*s;LF[1]=-dx*s+dy*c;return LF;}
function toWorld(o     ,lx     ,ly     ){if(!o.yaw)return{x:o.x+lx,y:o.y+ly};const c=D.cos(o.yaw),s=D.sin(o.yaw);return{x:o.x+lx*c-ly*s,y:o.y+lx*s+ly*c};}
const HX=(o     )=>CinderSim.boxHalfX(o),HY=(o     )=>CinderSim.boxHalfY(o);
/* How much of o's footprint p covers, along o's long side (0..1). */
function cover(o     ,p     ){
 const ox=Math.max(0,Math.min(o.x+o.w/2,p.x+p.w/2)-Math.max(o.x-o.w/2,p.x-p.w/2));
 const oy=Math.max(0,Math.min(o.y+o.d/2,p.y+p.d/2)-Math.max(o.y-o.d/2,p.y-p.d/2));
 if(!(ox>0&&oy>0))return 0;
 return o.w>=o.d?ox/o.w:oy/o.d;
}
function glazed(sim     ,o     ){
 const b=o.building!=null&&sim.buildings?sim.buildings[o.building]:null;
 if(b&&(b.ruined||b.roofless))return 0;
 /* A town at peace has its glass in; a fought-over one mostly has not (EST: about a third left in). */
 if(sim.outbreak||sim.town)return 1;
 return hash(o.id,0x51a55)<.35?1:0;
}
function classify(sim     ,o     ){
 o.trav=false;
 if(!(o.hp>0)||o.editorRemoved||o.barricade||o.vehicle||o.noCross)return;   // (o.noCross: a roof's edge, duel-arenas.js)
 const z=o.z||0;if(z>=1.8)return;
 const t=Math.min(o.w,o.d),top=z+o.h;
 if(!(t>0))return;
 if(z>=TV.under.min){
  /* A gap under it, unless it is the upper piece of a stack (the wall over an embrasure). */
  let below=false;
  eachNear(sim,o.x-HX(o),o.y-HY(o),o.x+HX(o),o.y+HY(o),(p     )=>{if(p!==o&&p.hp>0&&(p.z||0)<z&&cover(o,p)>.2)below=true;});
  if(below||t>4)return;
  o.trav=true;o._tvk='under';o._tvTop=0;o._tvOpen=z;o._tvD=t;o._tvGlass=0;
 }else{
  const car=o.fixture==='car';
  /* (Over the top 7.393) a car's lowest way over is its bonnet or boot, its own; an engine block inside a car is under
     its bonnet, and is crossed with it (o._tvCar) */
  let eff=car?carShaped(o)?z+CS.of(o).zw:Math.min(top,TV.bonnet):top;
  if(o.engine&&TV.shape.on&&CS){let body     =null;eachNear(sim,o.x-HX(o),o.y-HY(o),o.x+HX(o),o.y+HY(o),(p     )=>{if(!body&&p!==o&&p.fixture==='car'&&p.carBody&&p.hp>0&&cover(o,p)>.8)body=p;});if(body){o._tvCar=body;eff=(body.z||0)+CS.of(body).zw;}}
  if(eff>TV.maxTop)return;
  if(o.furniture&&top>TV.furnitureTop)return;
  if(t>(eff<=1.35?TV.depthMax.low:TV.depthMax.high))return;
  /* The room above it: the lowest structure over most of it (a window's head, a lintel), if any. */
  let head=Infinity;
  eachNear(sim,o.x-HX(o),o.y-HY(o),o.x+HX(o),o.y+HY(o),(p     )=>{if(p!==o&&p.hp>0&&(p.z||0)>=top-.02&&(p.z||0)<head&&cover(o,p)>.5)head=p.z||0;});
  const open=head-top;
  if(open<TV.open.min)return;
  o.trav=true;o._tvTop=eff;o._tvOpen=open;o._tvD=t;
  o._tvk=o.material==='hedge'?'push':open<2.2?'window':'over';
  o._tvGlass=o._tvk==='window'&&o.building!=null?glazed(sim,o):0;
 }
 /* How many of a straight route's points across it (its cells and the middles of its steps, every half metre) are over
    it at the route's clearance, to share its price between them. */
 const c=o.w>=o.d?o.y:o.x,half=t/2+.29;
 /* (a turned one: the route's points every half metre across a band as wide, as it meets it at a slant) */
 o._tvN=o.yaw?Math.max(1,Math.round(4*half)-1):Math.max(1,Math.ceil(2*(c+half))-Math.floor(2*(c-half))-1);
}
/* The survey: once a battle, then each structure made since. */
function survey(sim     ){
 let R=sim._tvS;
 const W=sim.map.w,H=sim.map.h,n=sim.objects.length;
 if(R&&R.w===W&&R.h===H&&R.n===n)return R;
 if(!R||R.w!==W||R.h!==H||R.n>n){
  R=sim._tvS={w:W,h:H,n:0,links:0,foot:new Uint8Array((W+1)*(H+1)),windows:[],slots:new Map(),crossers:new Set(),active:0,busySquad:new Map(),press:new Map(),nextTumble:0,queue:new Map()};
  TV.stats .surveys++;
 }
 if(!sim.cells&&sim.rebuildSpatial)sim.rebuildSpatial();
 const F=R.foot;
 for(let i=R.n;i<n;i++){
  const o=sim.objects[i];classify(sim,o);
  if(!o.trav)continue;
  R.links++;TV.stats .links++;
  if(o._tvk==='window'){TV.stats .windows++;if(o._tvGlass)TV.stats .glazed++;R.windows.push(o);}
  const m=.55;                // a route's points over it are within half a metre of its faces
  const hx=HX(o),hy=HY(o);   // (Walls at any angle) the square round a turned one
  const x0=Math.max(0,Math.floor(o.x-hx-m)),x1=Math.min(W,Math.ceil(o.x+hx+m)),y0=Math.max(0,Math.floor(o.y-hy-m)),y1=Math.min(H,Math.ceil(o.y+hy+m));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)F[y*(W+1)+x]=1;
 }
 R.n=n;
 return R;
}
P.traverseSurvey=function(){return TV.on?survey(this):null;};

/* ---- the man --------------------------------------------------------------------------------------------------- */
const CAPS=new WeakMap();
function who(u     ){return u.civilian?'civilian':u.police?'police':'soldier';}
/* His figures are kept for a second from when they are first asked for. (6.3.4 fix) A route asked by a read — an options
   row, a card, the Director (sim._readAsk, set by bring-in.js's bringInSized) — works from his figures as they are now and
   neither reads nor keeps the kept ones: a read that kept them would move the second on to the reader's clock, and the
   routes he plans for himself afterwards would be planned with figures from another moment. */
function capsOf(sim     ,u     ){
 const read=!!sim._readAsk;
 let c=read?null:CAPS.get(u);
 if(c&&c.sim===sim&&sim.time-c.at<1)return c;
 const b=sim.bodyOf?sim.bodyOf(u):null;
 const stature=b?b.stature:1.75,leg=b&&b.seg?b.seg.hipH:.53*1.75,M=b?b.mass:80;
 const s=b&&b.strength?b.strength.index:1,f=b&&b.fitness?b.fitness.index:1,age=b?b.age:28;
 const load=sim.locoLoad?sim.locoLoad(u):u.civilian?3:24;
 const F=u.fatigue||0,trained=!u.civilian;
 const lift=s*M/(M+load)*(1-.4*F);
 const old=age>50?Math.max(.3,1-(age-50)*.015):1;
 const jump=TV.jump*lift*(trained?1:.8)*old;
 const mob=u.injury&&u.injury.mobility&&u.injury.mobility!=='walk';
 const legs=u.vitals?u.vitals.legs||0:0;
 const k=b?b.k:1;
 c={sim,at:sim.time,leg,stature,k,load,pack:load>15,
  reachTop:TV.vaultLeg*leg+Math.max(0,TV.reachK*stature+jump-TV.grip-TV.vaultLeg*leg)*clamp((lift-TV.pull[0])/(TV.pull[1]-TV.pull[0]),0,1),
  mult:(1+TV.load*load*80/M)*Math.sqrt(1/Math.max(.2,s))*Math.pow(1/Math.max(.2,f),.3)*(1+TV.fatigue*F)*(trained?1:TV.untrained)*(u.hp<40||legs>.5?TV.hurt:1),
  crawlOnly:!!mob,fit:Math.max(.3,f)};
 if(!read)CAPS.set(u,c);
 return c;
}
/* Seconds for him to make a crossing of kind `k` (the structure's: over, window, push, under), top H, opening O above
   it (or the gap under it), D across; Infinity where he cannot. Glass is added by the caller. */
function crossTime(c     ,k     ,H     ,O     ,D     ){
 const T=TV.t,L=c.leg;
 if(k==='under'){
  if(O<TV.under.min+(c.pack?TV.under.pack:0)+.1*(c.k-1))return Infinity;
  return(TV.under.down+TV.under.up+(D+.6)/(TV.under.crawl*c.fit))*Math.max(1,c.mult*.8);
 }
 if(c.crawlOnly)return Infinity;
 let t;
 if(k==='push')t=T.push[0]+T.push[1]*D;
 else if(H<=TV.stepLeg*L)t=T.step[0]+T.step[1]*D;
 else if(H<=TV.vaultLeg*L)t=T.vault[0]+T.vault[1]*H/L+T.vault[2]*D;
 else{
  if(H>c.reachTop)return Infinity;
  const lo=TV.vaultLeg*L;
  t=T.mantle[0]+T.mantle[1]*(H-lo)/(c.reachTop-lo+.05)+T.mantle[2]*D+(H>1.5?T.mantle[3]:0);
 }
 if(k==='window'){
  const need=TV.open.min+(c.pack?TV.open.pack:0)+.25*(c.k-1);
  if(O<need)return Infinity;
  t+=T.window[0]+T.window[1]*Math.max(0,T.window[2]-O)/.5;
 }
 return t*c.mult;
}
S.traverseTime=function(sim     ,u     ,kind     ,top     ,open     ,depth     ){return crossTime(capsOf(sim,u),kind,top,open,depth);};
/* (Mount up 7.150) his crossing figures (leg, stature, load, and mult: what his load, strength, fitness, tiredness, schooling
   and wounds make of a crossing's time), for the step up into a hull and down out of it (doorway.ts) */
S.traverseCaps=function(sim     ,u     ){return capsOf(sim,u);};
function hurt(u     ){return u.hp<40;}
function threatened(sim     ,u     ){
 if(u.civilian)return false;
 const m=u.memory;
 return(u.suppression||0)>.35||!!(m&&sim.time-m.time<8&&Math.abs(m.x-u.x)+Math.abs(m.y-u.y)<300);
}
function hurried(sim     ,u     ){
 if((u.suppression||0)>.4)return true;
 const m=u.memory;if(m&&sim.time-m.time<4&&dist(u,m)<25)return true;
 if(u.civilian&&sim.forInfectedNear){let near=false;sim.forInfectedNear(u.x,u.y,7,(z     )=>{if(z.alive&&dist(z,u)<7)near=true;});return near;}
 return false;
}
/* (6.3.3 merge) A person of the town at his ease goes by the doors, the gates and the pavement, as people do: he steps
   over a kerb, a log or a low rail, but does not climb through a window, smash a neighbour's pane, push through his
   hedge or go over his garden wall to save a few steps. Frightened (the town's own threat: fear over a half, or in a
   panic), with one of them close, or about his group's urgent business (holding the house, fetching his gun,
   withdrawing with them: holdout.js, group-plan.js), he takes whatever way his body can (EST). The route search prices
   it (travSearch) and the mover keeps to it on a walk planned some other way (a straight walk to a goal in the open).
   Found in the merge: on the quiet evening of FIRST NIGHT people walking home were breaking panes and going over walls
   to cut corners. */
function atEase(sim     ,u     ){
 return!!(u.civilian&&u.civ&&!((u.civ.fear||0)>.5||sim.time<(u.civ.panicUntil||0))&&!u.hold&&!u.gpFetch&&!u.gpWd&&!hurried(sim,u));
}
/* (6.3.3 merge) A house being held (holdout.js) has its windows shut and watched from inside: a way in and out for those
   holding it, not a way in for anybody else. Those coming to it come to its door, where the household decides who is
   let in (its intake). */
function shutTo(sim     ,u     ,o     ){
 if(o._tvk!=='window'||o.building==null||!sim.holdouts||!sim.holdouts.length)return false;
 for(const H of sim.holdouts)if(!H.ended&&H.b===o.building)return!(u.hold&&u.hold.hid===H.id);
 return false;
}

/* ---- the route search's side (operations.js pathTo) ----------------------------------------------------------------- */
/* The crossing a route's cell or a step's middle is over (the most demanding there), for the grid of this version. */
function objAt(sim     ,x     ,y     ,r     ){
 let best=null,bt=-1;
 eachNear(sim,x-r,y-r,x+r,y+r,(o     )=>{
  if(!o.trav||!(o.hp>0)||(o.z||0)>=1.8)return;
  if(o.yaw?!CinderSim.boxNear(o,x,y,r):Math.abs(x-o.x)>=o.w/2+r||Math.abs(y-o.y)>=o.d/2+r)return;   // (Walls at any angle) in its own frame
  const v=o._tvCar&&TV.shape.on?-1:(o._tvTop||0)+(o._tvk==='window'?1:0);if(v>bt){bt=v;best=o;}   // (Over the top 7.393) a car, not the engine inside it
 });
 return best;
}
P.travSearch=function(u     ){
 /* A man, not a point a section plans from (cqc.js, ground-sense.js, withdraw.js ask with one): a route made for nobody
    in particular goes round, since the man who is handed it may not be able to get over what a standard man could. */
 /* (Over 7.347) A point that carries the man its section's way is priced for (`as`: ai-section.ts sectionRoute and
    ground-sense.ts's legs, from S.sectionWalker) is that man here as well, as it already is to the snow's, the steep
    ground's and the trail's prices: the way goes over what he can get over, at what it costs him. Priced for nobody, a
    section's way went round every wall its men's own routes went over: in the gauntlet each bound's next stop was just
    past the end of the runners' start wall, the one gap in it the guards could see. A point without one (a drill's, or
    a section with no man to price for) goes round, as before. */
 if(u&&typeof u.id!=='number'&&u.as&&typeof u.as.id==='number')u=u.as;
 if(!TV.on||!u||u.alive!==true||typeof u.id!=='number'||u.zombie||u.vehicle||u.mounted||u.possessed||u.dragging!=null||u.carryingFor!=null||u.incapacitated)return null;
 /* (6.3.3 merge) A man running the battle lane (battle-lane.js) runs the course as it is laid: down the run-in under
    its wire, not over the metre-high bank beside it. The directing staff's rule, not his legs: it is the course that is
    being timed. */
 if(u.drillMan&&this.drill&&this.drill.kind==='lane')return null;
 const R=survey(this);if(!R.links)return null;
 const c=capsOf(this,u),ex=1+TV.exposure*Math.min(1,u.suppression||0);
 /* (6.3.3 merge) A person of the town at his ease steps over a kerb or a log, no more (atEase). */
 const easy=atEase(this,u);
 TV.stats .searches++;
 const memo=new Map();
 return{step(sim     ,sg     ,k     ,mx     ,my     ,r     ){
  let m=sg.tvo;if(!m)m=sg.tvo=new Map();
  let o=m.get(k);if(o===undefined){o=objAt(sim,mx,my,r);m.set(k,o);}
  if(!o)return 0;
  /* (Over the top 7.393) a car is priced at its height across it at this point: over its bonnet, its boot, its roof */
  const car=carShaped(o),top=car?(o.z||0)+CS.crossTop(o,mx,my):o._tvTop,mk=car?-1-(o.id*64+Math.round(top*20)):o;
  let v=memo.get(mk);
  if(v===undefined){
   const t=easy&&!(o._tvk==='over'&&top<=TV.stepLeg*c.leg)||shutTo(sim,u,o)?Infinity
    :top>c.reachTop-TV.margin&&o._tvk!=='under'&&top>TV.vaultLeg*c.leg?Infinity:crossTime(c,o._tvk,top,o._tvOpen,o._tvD);
   v=t<Infinity?Math.max(0,(t+(o._tvGlass?TV.glass.clear:0))*TV.walk*ex-o._tvN)/o._tvN:Infinity;
   memo.set(mk,v);
  }
  TV.stats .linkSteps++;
  return v;
 }};
};

/* ---- the crossing ---------------------------------------------------------------------------------------------------- */
const SAMPLE=.15,AHEAD=2.4,LONG=5.5;
/* Along his route from where he stands: the first sample closed only by crossings (s: how far), the samples beyond it
   to the first open one, and that point. Null if the route meets a structure he cannot cross first, or none. */
/* The point this far along his route from where he stands. */
function pointAlong(u     ,path     ,x        ){
 let px=u.x,py=u.y;
 for(const q of path){const dx=q.x-px,dy=q.y-py,l=Math.sqrt(dx*dx+dy*dy);if(l>=x)return{x:px+dx*x/(l||1),y:py+dy*x/(l||1)};x-=l;px=q.x;py=q.y;}
 return{x:px,y:py};
}
function scanAhead(sim     ,u     ,path     ){
 let px=u.x,py=u.y,s=0,found=-1,exit=null,idx=0,first=-1,fx=0,fy=0;
 const objs       =[];
 const last=Math.min(path.length,8);
 for(let i=0;i<last&&s<AHEAD+LONG;i++){
  const q=path[i],dx=q.x-px,dy=q.y-py,l=Math.sqrt(dx*dx+dy*dy);
  const n=Math.max(1,Math.ceil(l/SAMPLE));
  for(let j=1;j<=n;j++){
   const x=px+dx*j/n,y=py+dy*j/n,ss=s+l*j/n;
   const cl=sim.travCoverAt(x,y,.23);
   if(found<0){
    if(cl===2)return null;
    if(cl===3){if(ss>AHEAD)return null;found=ss;first=i;fx=x;fy=y;const o=objAt(sim,x,y,.23);if(o)objs.push(o);}
   }else{
    if(cl===2)return null;
    if(cl===3){const o=objAt(sim,x,y,.23);if(o&&!objs.includes(o))objs.push(o);if(ss-found>LONG)return null;}
    else{exit={x,y};idx=i;break;}
   }
  }
  if(exit)break;
  s+=l;px=q.x;py=q.y;
 }
 if(found>=0&&!exit&&last===path.length&&s<AHEAD+LONG)return{end:true,cut:first};
 if(found<0||!exit||!objs.length)return null;
 /* Through it, not round its end: from one side of it to the other (a line that only clips a corner is the mover's to
    slide round, as it slides round any corner). */
 const o     =objs[0];
 /* (Walls at any angle 7.67) a turned one in its own frame: the same tests on his place, his exit and his route there */
 if(o.yaw)return aheadTurned(sim,u,path,o,objs,found,first,fx,fy,exit,idx);
 const X0=o.x-o.w/2,X1=o.x+o.w/2,Y0=o.y-o.d/2,Y1=o.y+o.d/2;
 if(!(u.x<=X0&&exit.x>=X1||u.x>=X1&&exit.x<=X0||u.y<=Y0&&exit.y>=Y1||u.y>=Y1&&exit.y<=Y0)){
  /* Unless his route itself goes onto it (the search took it over here, at an angle): then straight across its thin
     side from where his line meets it. */
  let onto=false;
  for(let i=0;i<=Math.min(idx,path.length-1);i++){const q=path[i];if(Math.abs(q.x-o.x)<o.w/2+.29&&Math.abs(q.y-o.y)<o.d/2+.29){onto=true;break;}}
  if(!onto)return null;
  const thinX=o.w<=o.d,sg=thinX?(u.x<o.x?1:-1):(u.y<o.y?1:-1);
  const ex=thinX?o.x+sg*(o.w/2+.3):clamp(fx,X0+.2,X1-.2),ey=thinX?clamp(fy,Y0+.2,Y1-.2):o.y+sg*(o.d/2+.3);
  if(sim.travCoverAt(ex,ey,.23)>=2)return null;
  const dx=ex-u.x,dy=ey-u.y,l=Math.sqrt(dx*dx+dy*dy),n=Math.max(1,Math.ceil(l/SAMPLE));
  for(let j=1;j<n;j++)if(sim.travCoverAt(u.x+dx*j/n,u.y+dy*j/n,.23)===2)return null;
  let k=0;while(k<path.length-1&&k<8&&(thinX?(path[k].x-o.x)*sg:(path[k].y-o.y)*sg)<(thinX?o.w:o.d)/2)k++;
  return{at:found,exit:{x:ex,y:ey},idx:Math.max(0,k-1),objs,ux:dx/(l||1),uy:dy/(l||1)};
 }
 /* Out past his own breadth on the far side, along the line he came in on. */
 const dx=exit.x-u.x,dy=exit.y-u.y,l=Math.sqrt(dx*dx+dy*dy)||1,ux=dx/l,uy=dy/l;
 let ex=exit.x+ux*.25,ey=exit.y+uy*.25;
 if(sim.blocked(ex,ey,.23)){ex=exit.x;ey=exit.y;}
 return{at:found,exit:{x:ex,y:ey},idx,objs,ux,uy};
}
/* (Walls at any angle 7.67) scanAhead's end for a turned crossing: through it or onto it, in its own frame. */
function aheadTurned(sim     ,u     ,path     ,o     ,objs     ,found     ,first     ,fx     ,fy     ,exit     ,idx     ){
 const hw=o.w/2,hd=o.d/2,U=toLoc(o,u.x,u.y),ux0=U[0],uy0=U[1],E=toLoc(o,exit.x,exit.y),ex0=E[0],ey0=E[1];
 if(!(ux0<=-hw&&ex0>=hw||ux0>=hw&&ex0<=-hw||uy0<=-hd&&ey0>=hd||uy0>=hd&&ey0<=-hd)){
  let onto=false;
  for(let i=0;i<=Math.min(idx,path.length-1);i++){const q=toLoc(o,path[i].x,path[i].y);if(Math.abs(q[0])<hw+.29&&Math.abs(q[1])<hd+.29){onto=true;break;}}
  if(!onto)return null;
  const thinX=o.w<=o.d,sg=thinX?(ux0<0?1:-1):(uy0<0?1:-1),F=toLoc(o,fx,fy),flx=F[0],fly=F[1];
  const lx=thinX?sg*(hw+.3):clamp(flx,-hw+.2,hw-.2),ly=thinX?clamp(fly,-hd+.2,hd-.2):sg*(hd+.3),ew=toWorld(o,lx,ly);
  if(sim.travCoverAt(ew.x,ew.y,.23)>=2)return null;
  const dx=ew.x-u.x,dy=ew.y-u.y,l=Math.sqrt(dx*dx+dy*dy),n=Math.max(1,Math.ceil(l/SAMPLE));
  for(let j=1;j<n;j++)if(sim.travCoverAt(u.x+dx*j/n,u.y+dy*j/n,.23)===2)return null;
  let k=0;while(k<path.length-1&&k<8){const q=toLoc(o,path[k].x,path[k].y);if((thinX?q[0]:q[1])*sg>=(thinX?o.w:o.d)/2)break;k++;}
  return{at:found,exit:{x:ew.x,y:ew.y},idx:Math.max(0,k-1),objs,ux:dx/(l||1),uy:dy/(l||1)};
 }
 const dx=exit.x-u.x,dy=exit.y-u.y,l=Math.sqrt(dx*dx+dy*dy)||1,ux=dx/l,uy=dy/l;
 let ex=exit.x+ux*.25,ey=exit.y+uy*.25;
 if(sim.blocked(ex,ey,.23)){ex=exit.x;ey=exit.y;}
 return{at:found,exit:{x:ex,y:ey},idx,objs,ux,uy};
}
/* (Over the top 7.393) The highest a car's top is across it along his line from where he stands to where he comes off:
   what he gets over (its bonnet's 0.87 m, its roof's 1.45 m, the screen's slope between). */
function lineTop(o     ,u     ,e     ){
 let m=CS.of(o).zw;
 const n=Math.max(2,Math.ceil(Math.hypot(e.x-u.x,e.y-u.y)/.1));
 for(let i=0;i<=n;i++){const x=u.x+(e.x-u.x)*i/n,y=u.y+(e.y-u.y)*i/n;if(CS.topAt(o,x,y)>0)m=Math.max(m,CS.crossTop(o,x,y));}
 return m;
}
/* What the structures on the line make of it, together. */
function stretch(L     ,u     ){
 let k='over',H=0,O=Infinity,glass=[],under=true,hedge=true,depth=0;
 for(const o of L.objs){
  /* (Over the top 7.393) an engine block is under its car's bonnet, crossed with the car */
  if(o._tvCar&&TV.shape.on&&L.objs.includes(o._tvCar))continue;
  if(o._tvk!=='under')under=false;
  if(o._tvk!=='push')hedge=false;
  if(o._tvk==='window')k='window';
  if(o._tvk!=='under'){H=Math.max(H,carShaped(o)?(o.z||0)+lineTop(o,u,L.exit):o._tvTop);O=Math.min(O,o._tvOpen);}
  else O=Math.min(O,o._tvOpen);
  if(o._tvGlass)glass.push(o);
  depth=Math.max(depth,o._tvD);
 }
 if(under)k='under';else if(hedge)k='push';
 const span=Math.sqrt((L.exit.x-u.x)**2+(L.exit.y-u.y)**2);
 return{k,H,O,D:Math.min(span,Math.max(depth,span-.9)),glass,span};
}
function kindOf(st     ,c     ){
 if(st.k==='under'||st.k==='push'||st.k==='window')return st.k;
 return st.H<=TV.stepLeg*c.leg?'step':st.H<=TV.vaultLeg*c.leg?'vault':'mantle';
}
/* The body's rise over the ground at p (0..1) of the crossing, and the share of the way across (both EST shapes). */
function profile(c     ,p     ){
 const q=c.kind==='mantle'?[.3,.75]:c.kind==='window'?[.25,.8]:c.kind==='vault'?[.3,.72]:[.15,.85];
 let a;
 if(p<q[0])a=.18*p/q[0];
 else if(p<q[1]){const t=(p-q[0])/(q[1]-q[0]);a=.18+.64*t*t*(3-2*t);}
 else a=.82+.18*(p-q[1])/(1-q[1]);
 let lift=0;
 if(c.rise>0){
  if(p>q[0]*.5&&p<q[1]+(1-q[1])*.6){const t=(p-q[0]*.5)/(q[1]+(1-q[1])*.6-q[0]*.5);lift=c.rise*D.sin(Math.PI*t);if(c.kind==='mantle'&&t>.35&&t<.7)lift=c.rise;}
 }
 return{a,lift};
}
S.traverseProfile=profile;
function slotKey(o     ,x     ,y     ){let along;if(o.yaw){const q=toLoc(o,x,y);along=o.w>=o.d?q[0]+o.w/2:q[1]+o.d/2;}else along=o.w>=o.d?x-(o.x-o.w/2):y-(o.y-o.d/2);return o.id*64+Math.max(0,Math.min(63,Math.floor(along/1.2)));}   // (Walls at any angle) along a turned one's own length
/* (Over the top 7.393) where what he crosses begins and ends on his line, from its middle (tv.cx, tv.cy) along tv.dir:
   its own faces, which his feet and hands go on. st.D is the share of his move the crossing takes (the hand-made poses
   spread over it), twice a window wall's thickness where he starts a step out. Null where his line misses it. */
function faces(L     ,tv     ,a0        ,a1        ){
 const F0=D.cos(tv.dir),F1=D.sin(tv.dir),objs=L.objs.filter((o     )=>o._tvk!=='under'&&!(o._tvCar&&L.objs.includes(o._tvCar)));
 let an=Infinity,af=-Infinity;
 for(let a=a0;a<=a1;a+=.02){
  const x=tv.cx+F0*a,y=tv.cy+F1*a;
  for(const o of objs)if(o.yaw?CinderSim.boxNear(o,x,y,0):Math.abs(x-o.x)<o.w/2&&Math.abs(y-o.y)<o.d/2){if(a<an)an=a;af=a;break;}
 }
 return an<=af?[an-.01,af+.01]:null;
}
function begin(sim     ,u     ,L     ,st     ,c     ,how     ,helper      ){
 const kind=kindOf(st,c);
 let T=crossTime(c,st.k,helper?Math.max(.5,st.H-TV.boost.lift):st.H,st.O,st.D);
 if(!(T<Infinity))return null;
 if(helper)T=T*TV.boost.k+TV.boost.set;
 const rush=how==='player'?(u.suppression||0)>.4:hurried(sim,u);
 const tg=st.glass.length?(rush?TV.glass.smash:TV.glass.clear):0;
 /* A man down on the ground or kneeling gets up to go over (the time it takes, EST); a crawl starts from wherever. */
 const up=kind!=='under'&&kind!=='step'&&sim.postureWant&&u._ph!==undefined&&u._ph<.9?.6+.6*(.9-u._ph):0;
 const R=sim._tvS,o=L.objs[0],key=slotKey(o,(u.x+L.exit.x)/2,(u.y+L.exit.y)/2);
 const bstat=sim.bodyOf?sim.bodyOf(u):null,hip=bstat&&bstat.seg?bstat.seg.hipH:.93;
 /* The middle of the obstacle on his line (the drawing's frame). */
 const thinX=o.w<=o.d,half=Math.sqrt((L.exit.x-u.x)**2+(L.exit.y-u.y)**2)/2;
 /* (Walls at any angle) for a turned one its own frame: his line's share across it, and his distance to its middle line */
 let ua,mid;if(o.yaw){const c=D.cos(o.yaw),s=D.sin(o.yaw),q=toLoc(o,u.x,u.y);ua=thinX?L.ux*c+L.uy*s:-L.ux*s+L.uy*c;mid=-(thinX?q[0]:q[1]);}else{ua=thinX?L.ux:L.uy;mid=thinX?o.x-u.x:o.y-u.y;}
 const along=Math.abs(ua)>.25?mid/ua:half;
 const tv={go:true,kind,from:{x:u.x,y:u.y},to:{x:L.exit.x,y:L.exit.y},ox:o.x,oy:o.y,cx:u.x+L.ux*along,cy:u.y+L.uy*along,dir:D.atan2(L.uy,L.ux),
  t0:sim.time,tg:tg+up,T,p:0,lift:0,top:st.H,open:st.O,depth:st.D,rise:kind==='under'||kind==='step'||kind==='push'?0:Math.max(.15,st.H+(kind==='mantle'?.4:.3)-hip),   // his hips over the top (as drawn)
 
  glass:st.glass,rush,path:u.path,idx:L.idx,slot:key,squad:u.squad,post0:sim.postureWant?sim.postureWant(u):u.posture,player:how==='player',broke:false,
  helper:helper?helper.id:null};
 if(helper){helper._tv={go:false,help:true,since:sim.time,until:sim.time+tg+up+T,who:u.id};TV.stats .helped++;}
 /* (Over the top 7.393) a recorded crossing for it, where one fits (not with a leg up: a helper's hands are not in any
    take): what its fit is made from, which the battle and the page each make the same fit from (vault.ts planFor) */
 if(TV.vault.on&&VT&&!helper){
  const pb=sim.poseBuild?sim.poseBuild(u):null,F0=D.cos(tv.dir),F1=D.sin(tv.dir);
  const aFrom=(tv.from.x-tv.cx)*F0+(tv.from.y-tv.cy)*F1,aTo=(tv.to.x-tv.cx)*F0+(tv.to.y-tv.cy)*F1,fc=faces(L,tv,aFrom,aTo);
  const q     ={t0:tv.t0,seed:u.id,kind,H:st.H,D:st.D,O:st.O,T,aFrom,aTo,h:pb?pb.h:1,w:pb?pb.w:1,lk:pb&&pb.leg||1,leg:c.leg,load:c.load,still:tg+up>0};
  if(fc){q.an=fc[0];q.af=fc[1];}
  const pl=VT.planFor(q);
  if(pl){(tv       ).vault=q;tv.rise=Math.max(tv.rise,pl.rise);TV.stats .fitted++;}
 }
 u._tv=tv;
 R.slots.set(key,u.id);R.active++;R.crossers.add(u.id);
 if(u.squad!=null)R.busySquad.set(u.squad,(R.busySquad.get(u.squad)||0)+1);
 u.commitUntil=Math.max(u.commitUntil||0,sim.time+tg+up+T+.5);
 u.intent=st.glass.length?'Getting the glass out of a window':KIND_NAME[kind]||'Crossing';
 TV.stats .crossings++;TV.stats .byKind[kind]=(TV.stats .byKind[kind]||0)+1;TV.stats .byWho[who(u)]++;
 if(how==='player')TV.stats .player++;
 return tv;
}
/* The place beside: a wall is crossed at any metre of it, so a man whose place is taken goes over a metre or two along,
   where the same structure is and nobody is on it; a window has no place beside (its jambs close it). */
function beside(sim     ,u     ,L     ,st     ,R     ){
 const nx=-L.uy,ny=L.ux;
 for(const off of [1.2,-1.2,2.4,-2.4]){
  const bx=u.x+nx*off,by=u.y+ny*off;
  let clear=true;
  for(let s=.2;s<=Math.abs(off)+1e-9;s+=.2){const c=sim.travCoverAt(u.x+nx*s*Math.sign(off),u.y+ny*s*Math.sign(off),.23);if(c>=2){clear=false;break;}}
  if(!clear)continue;
  const far=st.span+L.at+.6;
  const L2     =scanAhead(sim,{x:bx,y:by},[{x:bx+L.ux*far,y:by+L.uy*far}]);
  if(!L2||L2.end||L2.at>.6)continue;
  if(!L2.objs.every((o     )=>o._tvk===L.objs[0]._tvk))continue;
  const k2=slotKey(L2.objs[0],(bx+L2.exit.x)/2,(by+L2.exit.y)/2),h=R.slots.get(k2);
  if(h!=null&&h!==u.id)continue;
  return[{x:bx,y:by},{x:L2.exit.x,y:L2.exit.y}];
 }
 return null;
}
/* (The stack 7.259) The men waiting for a place, first come first: each keeps his place in the queue while he goes on
   waiting in it (with a step out and back: TV.stack.keep), and goes out of it when he begins to cross or stops waiting. */
function queueOf(sim     ,R     ,key     ,u     ){
 let q=R.queue.get(key);if(!q){q=new Map();R.queue.set(key,q);}
 const now=sim.time,me=q.get(u.id);
 if(me&&now-me.last<=TV.stack.keep)me.last=now;else q.set(u.id,{since:now,last:now,side:0});
 const ids       =[];
 for(const [id,e] of q){if(now-e.last>TV.stack.keep){q.delete(id);continue;}ids.push(id);}
 ids.sort((a,b)=>q.get(a).since-q.get(b).since||a-b);
 return{q,ids};
}
function leaveQueue(R     ,key     ,u     ){const q=R&&R.queue.get(key);if(q)q.delete(u.id);}
/* (The stack 7.259) Where he waits his turn at a window: in the stack along the wall beside it, on his side of it, the
   first man nearest its edge and each after him a man's breadth further along (TV.stack). Each man takes the side of it
   he came up on, the other when that side is full: a place the wall does not run to (the house's corner, a drainpipe, a
   fence across) is not one, and nor is one a straight step along the wall from the window does not reach. In the
   crossing's own frame, as everything here is (a window in a turned wall). Null for a crossing too long to queue at
   (a wall is crossed beside) or when there is no place on either side: then he waits behind the others on his route. */
function stackPlace(sim     ,u     ,o     ,R     ,key     ){
 const S=TV.stack,alongX=o.w>=o.d,long=alongX?o.w:o.d,thin=alongX?o.d:o.w;
 if(!S.on||!(long<=S.long))return null;
 const loc=(x     ,y     )=>{const q=toLoc(o,x,y);return alongX?[q[0],q[1]]:[q[1],q[0]];};
 const world=(a     ,c     )=>alongX?toWorld(o,a,c):toWorld(o,c,a);
 const mine=loc(u.x,u.y),across=mine[1]<0?-1:1,c=across*(thin/2+S.face);
 const face=world(0,c);
 const {q,ids}=queueOf(sim,R,key,u);
 const n     ={'-1':0,'1':0},full     ={'-1':false,'1':false};
 const place=(sd     )=>{
  if(full[sd])return null;
  const p=world(sd*(long/2+S.jamb+n[sd]*S.gap),c);
  if(sim.blocked(p.x,p.y,.3)||!sim.clearLine(face,p)){full[sd]=true;return null;}
  n[sd]++;return p;
 };
 for(const id of ids){
  const e=q.get(id),v=sim.units[id];if(!v)continue;
  /* his side once chosen is kept, so that a man walking along the wall to his place does not move the men after him */
  if(!e.side){const a=id===u.id?mine[0]:loc(v.x,v.y)[0];e.side=a<0?-1:1;}
  let p=place(e.side);
  if(!p&&!full[-e.side])p=place(-e.side);
  if(id===u.id)return p;
 }
 return null;
}
/* (The stack 7.259) His way to his place in the stack: out from the wall, along behind the men standing at it, and in, not
   along its foot through them. His wait begins in front of the window (he sees it 2.4 m ahead on his route), and a straight
   line from there to a place further along the wall ran through every man in the nearer places. `tv.wayIn` once he is
   abreast of his place: from there it is straight in. */
function wayToPlace(sim     ,u     ,o     ,tv     ,at     ){
 if(tv.wayIn&&tv.wayAt&&Math.abs(tv.wayAt.x-at.x)+Math.abs(tv.wayAt.y-at.y)<.05)return[at];
 tv.wayIn=false;
 const S=TV.stack,alongX=o.w>=o.d,thin=alongX?o.d:o.w;
 const loc=(x     ,y     )=>{const q=toLoc(o,x,y);return alongX?[q[0],q[1]]:[q[1],q[0]];};
 const world=(a     ,c     )=>alongX?toWorld(o,a,c):toWorld(o,c,a);
 const m=loc(u.x,u.y),p=loc(at.x,at.y);
 if(Math.abs(m[0]-p[0])<.4){tv.wayIn=true;tv.wayAt=at;return[at];}
 const out=(p[1]<0?-1:1)*(thin/2+S.face+S.out),a=world(p[0],out);
 if(sim.blocked(a.x,a.y,.3)){tv.wayIn=true;tv.wayAt=at;return[at];}
 if(Math.abs(m[1])>=Math.abs(out)-.2)return[a,at];
 const b=world(m[0],out);
 return sim.blocked(b.x,b.y,.3)?[a,at]:[b,a,at];
}
/* A leg up: somebody of his own side near him, on his side of it, on his feet and not busy, who is strong enough to take
   his weight (a parent with a child at a garden wall; a man boosting a weaker or heavier-laden one up a high one). */
function helperFor(sim     ,u     ,L     ,st     ){
 let best=null,bd=TV.boost.near;
 const near=sim.menNear?sim.menNear(u.x,u.y,TV.boost.near):sim.units.map((_     ,i     )=>i);
 for(const i of near){
  const v=sim.units[i];
  if(!v||v===u||!v.alive||v.incapacitated||v.zombie||v.vehicle||v.mounted||v.possessed||v.team!==u.team||!!v.civilian!==!!u.civilian)continue;
  if(v._tv||v.dragging!=null||v.carryingFor!=null)continue;
  const d=dist(u,v);if(d>=bd)continue;
  if(((v.x-u.x)*L.ux+(v.y-u.y)*L.uy)>L.at+.1)continue;          // not on the far side
  const cv=capsOf(sim,v);
  if(cv.crawlOnly||cv.stature<1.5||cv.reachTop<TV.vaultLeg*cv.leg+.3)continue;
  best=v;bd=d;
 }
 return best;
}
function release(sim     ,u     ,tv     ){
 const R=sim._tvS;
 if(R){if(R.slots.get(tv.slot)===u.id)R.slots.delete(tv.slot);R.active=Math.max(0,R.active-1);R.crossers.delete(u.id);
  if(tv.squad!=null){const n=(R.busySquad.get(tv.squad)||1)-1;if(n>0)R.busySquad.set(tv.squad,n);else R.busySquad.delete(tv.squad);}}
 u._tv=null;
}
function breakGlass(sim     ,o     ,x     ,y     ,by     ){
 if(!o._tvGlass)return;
 o._tvGlass=0;TV.stats .glass++;
 sim.sound('glass',{x,y,material:'glass'});
 if(sim.soundEvent&&S.soundLevelModel&&S.soundLevelModel.on)sim.soundEvent('glass',x,y,{L1:TV.glass.L1,indoor:false,by});
}
function finish(sim     ,u     ,tv     ,ok     ){
 const p=tv.p;
 let at=ok||p>=.5?tv.to:tv.from;
 u.x=at.x;u.y=at.y;u._lx=u.x;u._ly=u.y;u._vx=0;u._vy=0;if(sim.markPlaced)sim.markPlaced(u);
 /* His route from the far side: the points up to where he came off the crossing are behind him. */
 if(ok){
  if(u.path===tv.path)u.path.splice(0,Math.min(u.path.length,tv.idx+1));
  else{let n=0;while(n<u.path.length&&n<6&&(u.path[n].x-at.x)*CinderDMath.cos(tv.dir)+(u.path[n].y-at.y)*CinderDMath.sin(tv.dir)<-.3)n++;if(n)u.path.splice(0,n);}
 }
 if(tv.kind!=='under'&&u.alive&&!u.incapacitated&&sim.wantPosture&&tv.post0&&tv.post0!=='stand')sim.wantPosture(u,tv.post0);
 release(sim,u,tv);
 if(ok&&tv.rush&&tv.broke&&u.alive&&!u.incapacitated&&sim.addWound&&hash(u.id,Math.floor(sim.time*7))<TV.glass.cut){
  /* Through smashed glass in a hurry: a cut to the hands or forearms (a minor wound: it bleeds a little). */
  const path=u.path,sup=u.suppression,cu=u.commitUntil;
  sim.addWound(u,'arms',.08,'glass',0,null);
  if(u.alive&&!u.incapacitated){u.path=path;u.suppression=Math.min(u.suppression,Math.max(sup,.25));u.commitUntil=cu;}
  TV.stats .cuts++;
 }
}
/* One step of a crossing: glass and getting up first, at the near side; then over, on the profile. */
function stepCrossing(sim     ,u     ,dt     ,tv     ){
 if(!u.alive||u.incapacitated||u.vehicle||u.mounted||u.thrown||u.dragging!=null||u.carryingFor!=null||(u.possessed&&!tv.player)){
  TV.stats .aborted++;tv.p=Math.min(1,Math.max(0,(sim.time-tv.t0-tv.tg)/tv.T));finish(sim,u,tv,false);return;}
 const el=sim.time-tv.t0;
 const fx=CinderDMath.cos(tv.dir),fy=CinderDMath.sin(tv.dir);
 u.angle=tv.dir;u._turnTo=tv.dir;u._turnUntil=sim.time+.3;
 u._vx=0;u._vy=0;
 /* (6.3.3 merge) The crossing is a mover of its own, not his stride (step-frame.js's placement rule): its steps are
    stamped, as a seat's or a hull's are, so measures of how smoothly his legs move him leave them out. Read by nobody
    in the battle. */
 if(sim.markPlaced)sim.markPlaced(u);
 if(el<tv.tg){
  /* At the window: the butt through the pane, the frame raked clear (or not, in a hurry). */
  if(tv.glass.length&&!tv.broke&&el>=Math.min(.4,tv.tg)){for(const o of tv.glass)breakGlass(sim,o,o.x,o.y,u.id);tv.broke=true;}
  u._lx=u.x;u._ly=u.y;
  sim.effortStep(u,dt,false);
  return;
 }
 if(tv.glass.length&&!tv.broke){for(const o of tv.glass)breakGlass(sim,o,o.x,o.y,u.id);tv.broke=true;}
 if(tv.intentSet!==true){tv.intentSet=true;u.intent=KIND_NAME[tv.kind]||'Crossing';
  if(sim.postureNow)sim.postureNow(u,tv.kind==='under'?'prone':tv.kind==='step'||tv.kind==='push'?(sim.postureWant?sim.postureWant(u):u.posture)==='prone'?'crouch':(sim.postureWant?sim.postureWant(u):u.posture):'stand');}
 const p=Math.min(1,(el-tv.tg)/tv.T);
 tv.p=p;
 /* (Over the top 7.393) on the fitted path where there is one: the drawn man's hips, his body raised with them */
 const pl=tv.vault&&VT?VT.planFor(tv.vault):null;
 const pr=pl?VT.path(pl,p*tv.T):profile(tv,p);
 tv.lift=pr.lift;
 u.x=tv.from.x+(tv.to.x-tv.from.x)*pr.a;u.y=tv.from.y+(tv.to.y-tv.from.y)*pr.a;
 u._lx=u.x;u._ly=u.y;
 /* What it takes out of him: lifting himself and his kit, at about the power of a hard climb (effort.js reads it). */
 const m=(sim.locoMass?sim.locoMass(u):104);
 u._locoPower=tv.rise>0?m*9.81*tv.rise*2/Math.max(.5,tv.T*.5):m*1.5;
 sim.effortStep(u,dt,true);
 if(p>=1)finish(sim,u,tv,true);
}

/* ---- the mover ---------------------------------------------------------------------------------------------------- */
const baseMove=P.moveMan;
P.moveMan=function(u     ,dt     ){
 if(!TV.on||u.vehicle||u.zombie)return baseMove.call(this,u,dt);
 const tv=u._tv;
 if(tv){
  if(tv.go){stepCrossing(this,u,dt,tv);return;}
  if(tv.help){
   /* Giving somebody a leg up: he stands at the wall with his hands cupped until the other is over. */
   if(this.time<tv.until&&u.alive&&!u.incapacitated){u.intent='Giving a leg up';u._vx=0;u._vy=0;const p=u.path;u.path=[];try{baseMove.call(this,u,dt);}finally{u.path=p;}return;}
   u._tv=null;
  }else if(!u.path.length)u._tv=null;
 }
 /* (The stack 7.259) In the stack he keeps his place while the window is taken. Along the wall he can be further from it
    than he looks ahead for one (2.4 m): looking again from there he would not see it, give up his wait, walk back in front
    of it and queue again at the back. His turn is the battle's, not his eyes': the window's place (R.slots) is free. */
 if(tv&&!tv.go&&!tv.help&&tv.stack&&u._tv===tv){
  const R0=this._tvS,held=R0?R0.slots.get(tv.key):null;
  if(R0&&u.path===tv.path&&u.path.length&&held!=null&&held!==u.id&&this.time-tv.since<TV.stack.hold&&!u.possessed&&!u.goThrough){
   const at=stackPlace(this,u,tv.obj,R0,tv.key);
   if(at){tv.stack=at;u.intent='Waiting his turn to cross';const p=u.path;u.path=wayToPlace(this,u,tv.obj,tv,at);try{baseMove.call(this,u,dt);}finally{u.path=p;}return;}
  }
  tv.stack=null;
 }
 const path=u.path;
 /* (The trial) a man told to go through (contact.ts u.goThrough) runs into what is in his way: he does not look for a
    way over it (on the trial's course he vaulted the drum and the sandbag wall he had been sent at) */
 if(!path.length||u.possessed||u.goThrough||!(dt>0))return baseMove.call(this,u,dt);
 const R=this._tvS;
 if(!R||!R.links)return baseMove.call(this,u,dt);
 const W=R.w+1,F=R.foot,k0=Math.round(path[0].y)*W+Math.round(path[0].x),k1=path.length>1?Math.round(path[1].y)*W+Math.round(path[1].x):-1;
 if(!(F[k0]||k1>=0&&F[k1]))return baseMove.call(this,u,dt);
 const L     =scanAhead(this,u,path);
 /* A route that ends on top of a wall or a car (a point the search let him have): he goes to its foot. */
 if(L&&L.end){path.length=L.cut;if(tv)u._tv=null;return baseMove.call(this,u,dt);}
 if(!L){if(tv)u._tv=null;return baseMove.call(this,u,dt);}
 const st=stretch(L,u),c=capsOf(this,u);
 /* (6.3.3 merge) At his ease, a walk that meets a wall, a window or a hedge stops at it as before (atEase): he is
    routed round by the search when he makes no progress. */
 if(kindOf(st,c)!=='step'&&atEase(this,u)||L.objs.some((o     )=>shutTo(this,u,o))){if(tv)u._tv=null;return baseMove.call(this,u,dt);}
 /* One at a time through each place; and a man in contact does not climb up into view while one of his section is
    up there already: he covers him over first. */
 /* (Wait your turn 7.183) A man waiting for a place keeps waiting for it as he closes up to where he waits: the place is
    read from the middle of his way over, which moves as he does, and a step nearer could move it into the next place
    along a long window, beside the man in it. */
 const key=tv&&!tv.go&&tv.key!=null&&tv.obj===L.objs[0]?tv.key:slotKey(L.objs[0],(u.x+L.exit.x)/2,(u.y+L.exit.y)/2);
 const held=R.slots.get(key),slotBusy=held!=null&&held!==u.id;
 /* (Wait your turn 7.183) A free place he goes on to as before, and is thought for at 0.45 m. One a mate is on he sees
    from as far as he looks ahead (2.4 m), so that he has the ground to stop in on his own legs; whether there is room
    to go over beside him he sees from where he was always thought for, 0.45 m out. */
 if(L.at>.45&&!slotBusy){if(tv)u._tv=null;return baseMove.call(this,u,dt);}
 const mates=u.squad!=null?R.busySquad.get(u.squad)||0:0;
 if(slotBusy&&L.at<=.45){
  const b=beside(this,u,L,st,R);
  if(b){TV.stats .beside++;u.path=[b[0],b[1],...path.slice(L.idx)];if(tv)u._tv=null;return baseMove.call(this,u,dt);}
 }
 const wait=slotBusy||(mates>0&&threatened(this,u))||(u.suppression||0)>.75&&!u.civilian;
 if(wait){
  let w=u._tv;
  if(!w||w.go){w=u._tv={go:false,since:this.time,path,key,obj:L.objs[0]};TV.stats .waits++;TV.stats [slotBusy?'waitTurn':'waitCover']++;}
  else w.path=path;
  if(this.time-w.since<TV.wait){
   u.intent=slotBusy?'Waiting his turn to cross':'Covering his mates over';
   /* (Wait your turn 7.183) He stops on his own legs, not at once: his route for the step ends where he waits, a hand
      short of the obstacle, and the mover's braking envelope (locomotion.ts, v ≤ √(2·a_brake·d)) brings him to a
      stop there. Until 7.183 his velocity was set to nought here, a stop from a run in one step (75 m/s² in
      test-move-61's battle). */
   const x=L.at-TV.standOff;
   /* (The stack 7.259) Waiting his turn, he goes to his place in the stack beside the window (stackPlace); where there is
      none (a long crossing, both sides of it full), he waits behind the men before him in the queue, a man's breadth each,
      on his own route. Until 7.259 every man waited at the same point a hand short of it, inside one another. */
   let at=null;
   if(slotBusy){
    at=stackPlace(this,u,L.objs[0],R,key);
    if(at){if(!w.stack)TV.stats .stacked++;w.stack=at;}
    else if(TV.stack.on){const i=Math.max(0,queueOf(this,R,key,u).ids.indexOf(u.id));
     if(i>0){at=pointAlong(u,path,Math.max(0,x-i*TV.stack.gap));if(!w.filed){w.filed=1;TV.stats .filed++;}}}
   }
   /* At it or past it, the point is where he stands: a route of his own still, so that a mate's shoulder in the same
      step is a nudge and not a mover taking him over (locomotion.ts drops his way then). */
   u.path=w.stack&&at===w.stack?wayToPlace(this,u,L.objs[0],w,at):[at||pointAlong(u,path,Math.max(0,x))];try{baseMove.call(this,u,dt);}finally{u.path=path;}
   /* the points of his route he has closed up past, gone from it as the mover would have them go */
   while(path.length>1){const p0=path[0],p1=path[1],ex=p0.x-u.x,ey=p0.y-u.y;if(ex*ex+ey*ey>.0324&&ex*(p1.x-p0.x)+ey*(p1.y-p0.y)>0)break;path.shift();}
   return;
  }
  if(slotBusy){u._tv=null;return baseMove.call(this,u,dt);}
 }
 const ok=begin(this,u,L,st,c,'ai');
 /* (The stack 7.259) going over, he is out of the queue: the next man moves up the wall at once */
 leaveQueue(R,key,u);
 if(!ok){
  /* He finds he cannot (tired, hurt, too high after all): a route that goes round, next time he is thought for. */
  const h=st.k!=='window'&&st.k!=='under'&&st.k!=='push'?helperFor(this,u,L,st):null;
  const hb=h?begin(this,u,L,st,c,'ai',h):null;
  if(hb){stepCrossing(this,u,dt,hb);return;}
  TV.stats .refused++;if(TV.debug)TV.debug('refused',u,st,c,L);u._tv=null;u.path=[];u.commitUntil=0;
  return baseMove.call(this,u,dt);
 }
 stepCrossing(this,u,dt,ok);
};

/* No shot while his hands are on a sill or a wall. */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ,...rest       ){
 if(TV.on&&u&&u._tv&&(u._tv.go||u._tv.help))return;
 return baseShoot.call(this,u,target,...rest);
};
/* Up there he is seen, and shot at, as high as he is (P.bodyK carries every eye, muzzle and aim point; his boxes go up). */
const baseK=P.bodyK;
P.bodyK=function(u     ){
 const k=baseK?baseK.call(this,u):1;
 const tv=u&&u._tv;
 return tv&&tv.go&&tv.lift>0?k+tv.lift/1.6:k;
};
const baseVol=P.bodyVolumes;
if(baseVol)P.bodyVolumes=function(u     ){
 const boxes=baseVol.call(this,u);
 const tv=u&&u._tv;
 if(!tv||!tv.go||!(tv.lift>0))return boxes;
 return boxes.map((b     )=>({...b,z:(b.z||0)+tv.lift}));
};
/* A burst takes the glass out of the windows near it. */
const baseBlast=P.blast;
P.blast=function(p     ){
 const r=baseBlast.call(this,p);
 const R=TV.on?this._tvS:null;
 if(R&&R.windows.length&&p){
  const reach=TV.glass.blast*D.cbrt(clamp(p.blastScale||1,.1,20));
  for(const o of R.windows)if(o._tvGlass&&Math.abs(o.x-p.x)<reach&&Math.abs(o.y-p.y)<reach&&dist(o,p)<reach){o._tvGlass=0;TV.stats .glass++;}
 }
 return r;
};

/* ---- the infected at a window (FICTION) ---------------------------------------------------------------------------- */
function wantSide(z     ,o     ,along     ){
 let tx=null,ty=null;
 const zs=z.zs;
 if(zs&&zs.target){tx=zs.target.x;ty=zs.target.y;}
 else if(z.tx!==undefined&&z.ty!==undefined&&(z.tx||z.ty)){tx=z.tx;ty=z.ty;}
 else if(z.goal){tx=z.goal.x;ty=z.goal.y;}
 else if(z.memory){tx=z.memory.x;ty=z.memory.y;}
 if(tx==null)return 0;
 const d=along?ty-o.y:tx-o.x;
 if(Math.abs(tx-o.x)+Math.abs(ty-o.y)>40)return 0;
 return d>0?1:d<0?-1:0;
}
function tumbles(sim     ){
 const R=sim._tvS;if(!R||!R.windows.length||!sim.forInfectedNear)return;
 if(sim.time<R.nextTumble)return;
 const dt=.5;R.nextTumble=sim.time+dt;
 const seen=new Set();
 for(const o of R.windows){
  if(!(o.hp>0)||o._tvTop>TV.tumble.sill)continue;
  const along=o.w>=o.d;                 // the wall runs along x: through it is along y
  const half=(along?o.w:o.d)/2-.15,thick=(along?o.d:o.w)/2;
  sim.forInfectedNear(o.x,o.y,2,(z     )=>{
   if(!z.alive||z.dead||seen.has(z.id))return;
   if(z.posture==='prone'||z.zombie==='crawler'||z.bal&&z.bal.mode!=='up')return;
   const dn=along?z.y-o.y:z.x-o.x,da=along?z.x-o.x:z.y-o.y;
   if(Math.abs(da)>half||Math.abs(dn)>thick+.7||Math.abs(dn)<thick)return;
   const side=dn>0?1:-1,want=wantSide(z,o,along);
   if(want!==-side){R.press.delete(z.id);return;}
   seen.add(z.id);
   const t=(R.press.get(z.id)||0)+dt;R.press.set(z.id,t);
   const g=TV.tumble.glass,l=TV.tumble.lean,hz=hash(z.id,o.id);
   if(o._tvGlass){
    if(t>=g[0]+(g[1]-g[0])*hz){breakGlass(sim,o,o.x,o.y,z.id);TV.stats .beaten++;R.press.set(z.id,0);}
    return;
   }
   if(t<l[0]+(l[1]-l[0])*hz)return;
   const nx=along?z.x:o.x-side*(thick+.45),ny=along?o.y-side*(thick+.45):z.y;
   if(sim.blocked(nx,ny,.3))return;
   z.x=nx;z.y=ny;R.press.delete(z.id);TV.stats .tumbles++;
   const dir=along?{x:0,y:-side}:{x:-side,y:0};
   if(S.zbodyModel&&S.zbodyModel.on&&sim.zFall)sim.zFall(z,dir,'tumbled in through a window');
   else z.posture='prone';
   if(sim.Z&&sim.Z.indexStale)sim.Z.indexStale();
  });
 }
}
/* For the tests: one pass of the windows now. */
P.traverseTumbles=function(){if(TV.on&&this._tvS)tumbles(this);};
/* (6.3.3 merge) A man on a crossing is not stuck: raking the glass out and folding through a window can keep him within
   a quarter of a metre for three seconds, and the battle's no-progress check (operations.js; town-lod.js for the town's
   people) then took his route from him on the sill. His three seconds start again where he comes off it. */
const baseNoProgress=P.noProgressCheck;
P.noProgressCheck=function(u     ){
 if(TV.on&&u._tv&&u._tv.go){u.lastPosition={x:u.x,y:u.y};u.progressAt=this.time;return;}
 return baseNoProgress.call(this,u);
};
const baseStep=P.step;
P.step=function(dt     ){
 const r=baseStep.call(this,dt);
 const R=TV.on?this._tvS:null;
 if(R){
  /* A man killed, knocked down or lifted on top of a wall is not stepped by the mover any more: he comes off it here
     (on the side he was nearer), and his place is free. */
  if(R.crossers.size)for(const id of [...R.crossers]){
   const u=this.units[id],tv=u&&u._tv;
   if(!tv||!tv.go){R.crossers.delete(id);continue;}
   if(!u.alive||u.incapacitated||u.mounted||u.vehicle||u.editorRemoved||u.lifted){TV.stats .aborted++;finish(this,u,tv,false);}
  }
  if(!this.result)tumbles(this);
 }
 return r;
};

/* ---- the player's key (pov-control.js) ------------------------------------------------------------------------------ */
/* Over, through or under what is in front of him, if anything is and he can: the answer is said to the player. */
P.playerTraverse=function(u     ,yaw     ){
 if(!TV.on||!u||!u.possessed||!u.alive||u.incapacitated)return null;
 if(u._tv&&u._tv.go)return'Already on his way over.';
 const R=survey(this);if(!R.links)return'Nothing here he can get over.';
 const fx=D.cos(yaw),fy=D.sin(yaw),path=[];
 for(let s=.5;s<=6.5;s+=.5)path.push({x:u.x+fx*s,y:u.y+fy*s});
 const L     =scanAhead(this,u,path);
 if(!L||L.end||L.at>1.2)return'Nothing in front of him to get over.';
 if(L.objs.some((o     )=>shutTo(this,u,o)))return'They are holding that house: the window is shut against him.';
 const st=stretch(L,u),c=capsOf(this,u);
 const tv=begin(this,u,L,st,c,'player');
 if(!tv){
  if(st.k==='window'||st.k==='under')return'Too small a gap for him'+(c.pack?' and his kit.':'.');
  return st.H>c.reachTop?'Too high for him to get over.':'He cannot, as he is.';
 }
 tv.path=null;
 return st.glass.length?(tv.rush?'Smashing through the window.':'Breaking the glass out, then through.'):tv.kind==='under'?'Under it.':tv.kind==='window'?'Through the window.':tv.kind==='push'?'Through the hedge.':'Over.';
};
/* For the page: where he is in a crossing (ragdoll.js traversePose reads it through gl-world.js). */
P.traverseOf=function(u     ){const tv=u&&u._tv;return tv&&tv.go?tv:null;};
})();
