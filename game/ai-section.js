/* GENERATED from src/ai-section.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Command 2.2 — section drills.

   A section is ten men or fewer in two fire teams under one leader, and almost everything it
   does on a battlefield is one of a handful of drills it has rehearsed until nobody has to think
   about them. This file is those drills. The company commander gives a section a TASK — move
   there, attack that, put fire on that, hold this — and the drill turns the task into a place,
   a posture, a pace and a fire order for every man in it, once a second, from what the section
   leader knows.

     TRAVEL     no contact expected: a wedge on the route, walking.
     BOUND      contact likely: one fire team moves to the next piece of cover while the other is
                down and watching, then they swap. Fire and movement.
     REACT      contact: everybody down into the nearest cover facing it, return fire, report.
                Then the leader decides — hasty attack if he thinks he can win it, otherwise
                hold and tell the company.
     HASTY      one fire team fixes the enemy from where it is; the other goes round a side.
     SUPPORT    base of fire: occupy a line with a view of the objective and keep the enemy
                there down, then lift when our own assault gets close.
     ASSEMBLE   the assault waits in cover short of the objective until the fire is down.
     ASSAULT    the last forty metres: short rushes, one team down and firing while the other
                runs, grenades into what they cannot shoot, then onto it.
     CONSOLIDATE  on the objective: positions facing where the enemy went, and report.
     DEFEND     fighting positions across a frontage, each man with an arc, and he stays in it.
     RESERVE    under cover behind the fight, ready.
     WITHDRAW   break contact by fire teams, then walk.
     HOLD       no task, or the task has failed: into cover where they are, facing the threat.

   The drill writes each man's SLOT. The soldier arbiter (ai-soldier.js) is the only thing that
   turns a slot into a route and a posture, and nothing overwrites it afterwards. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
/* Close Quarters 2's parts (cqb-contract.js), read through a guard: a test that loads part of the stack has no contract. */
const cqbPart=(p     )=>!!(S.cqb2Part&&S.cqb2Part('cqbFlowModel',p));
const setup=P.setup,step=P.step;
/* Speed 7.3: the minds' switch (people.js says what it covers). */
const SM=S.speedMinds=S.speedMinds||{on:true};

const DRILL={
 cadence:1,                // seconds between one section's drill updates
 spacing:4.5,              // metres between men in a travelling wedge
 lookahead:14,             // metres ahead on the route the wedge is aimed at
 boundLeg:26,              // metres one fire team moves in a bound
 boundTimeout:24,          // seconds before a bound is called finished whether or not all are in
 boundAt:170,              // a section this close to known enemy bounds rather than travels
 rushLeg:9,                // metres in one assault rush
 rushTime:5.5,             // seconds a rush lasts before that team goes down
 loneDown:4,               // seconds a team on its own is down and firing between its legs (7.310, EST)
 assaultFrom:48,           // metres from the objective at which the final assault begins
 assemble:[55,75],         // metres from the objective of the assault position
 assembleWait:45,          // seconds the assault waits for its fire before going anyway
 sbfFire:12,               // seconds the base of fire has to have been firing
 lift:22,                  // our assault this close to the objective: the base of fire lifts
 onObjective:9,            // metres: the section's centre this close is on it
 clearFor:6,               // seconds with nothing seen close before an objective is taken
 reactTime:[3.5,7],        // seconds the section is down before the leader decides
 reactCooldown:14,
 hastyRatio:2,             // our men to estimated enemy before a leader attacks off the line of march
 hastyRange:170,
 haltWithin:90,            // an enemy further than this does not stop a section moving; it bounds
 hastyOffset:20,           // metres to the side of the contact the flanking team goes
 assaultBreak:.45,         // fraction of the assault's men lost before it goes to ground
 pinnedFail:12,            // seconds an assault can be entirely pinned before it has failed
 /* Shores 5.9: an assault on a position nobody is holding any more, and one that has stopped gaining ground. */
 emptyRadius:25,           // metres round the objective inside which nobody of theirs has been seen...
 emptyFor:20,              // ...for this long, with nobody of ours under fire: walk onto it
 stallAfter:90,            // seconds into an assault before it can be said to have stalled
 stallFor:75,              // seconds without four metres gained: it has
 defendFrontagePerMan:5,
 withdrawLeg:24,
 coverSearch:14
};
S.drillModel=DRILL;
/* (Bound 7.347) the section's drill under a name of its own: drills.ts, loaded later, puts the range's and the shoot
   house's drills on S.drillModel, so that name never holds these once the page is loaded */
S.sectionDrill=DRILL;

const DRILL_STATE     ={TRAVEL:'ADVANCE',BOUND:'ADVANCE',REACT:'REACT',HASTY:'ASSAULT',SUPPORT:'SUPPRESS',
 ASSEMBLE:'ASSAULT',ASSAULT:'ASSAULT',CONSOLIDATE:'SECURE',DEFEND:'DEFEND',RESERVE:'RESERVE',
 WITHDRAW:'WITHDRAW',HOLD:'DEFEND',CLEAR:'ASSAULT',BOMB:'ASSAULT'};
S.drillStates=DRILL_STATE;

/* ---- geometry helpers ------------------------------------------------------------------------ */

const centroid=(men     )=>({x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length});
P.clampMap=function(p     ,m=3){return{x:clamp(p.x,m,this.map.w-m),y:clamp(p.y,m,this.map.h-m)};};
/* Which way is "towards the enemy" for a side, when nobody has seen him: towards his start line. */
P.enemyBearing=function(team     ,from     ){
 if(this.enemyAxis){const a=this.enemyAxis(team,from);if(a!=null)return a;}
 if(this.bases&&this.bases.length===2&&this.bases[0]!==this.bases[1]){
  const toward=this.bases[1-team]>this.bases[team]?0:Math.PI;return toward;}
 return CinderDMath.atan2(this.map.h/2-from.y,this.map.w/2-from.x);
};
/* The nearest point a man can stand on. */
P.standable=function(p     ,r=.32){
 const q=this.clampMap(p);
 if(!this.blocked(Math.round(q.x),Math.round(q.y),r))return{x:Math.round(q.x),y:Math.round(q.y)};
 for(let ring=1;ring<=5;ring++)for(let a=0;a<8;a++){
  const t=a*Math.PI/4+ring*.3,x=Math.round(q.x+CinderDMath.cos(t)*ring),y=Math.round(q.y+CinderDMath.sin(t)*ring);
  if(x>2&&y>2&&x<this.map.w-2&&y<this.map.h-2&&!this.blocked(x,y,r))return{x,y};
 }
 return{x:Math.round(q.x),y:Math.round(q.y)};
};
function nearestIndex(route     ,p     ){let best=0,bd=Infinity;for(let i=0;i<route.length;i++){const d=Math.hypot(route[i].x-p.x,route[i].y-p.y);if(d<bd){bd=d;best=i;}}return best;}
/* A point `metres` back along a route from the route point nearest `from`. */
function behind(route     ,from     ,metres     ){
 if(!route||!route.length)return null;
 let best=0,bd=Infinity;
 for(let i=0;i<route.length;i++){const d=Math.hypot(route[i].x-from.x,route[i].y-from.y);if(d<bd){bd=d;best=i;}}
 let left=metres,i=best;
 while(i>0&&left>0){left-=Math.hypot(route[i].x-route[i-1].x,route[i].y-route[i-1].y);i--;}
 return route[i];
}
/* A point `metres` further along a route from the route point nearest `from`. */
function along(route     ,from     ,metres     ){
 if(!route||!route.length)return null;
 let best=0,bd=Infinity;
 for(let i=0;i<route.length;i++){const d=Math.hypot(route[i].x-from.x,route[i].y-from.y);if(d<bd){bd=d;best=i;}}
 let left=metres,i=best;
 while(i<route.length-1&&left>0){left-=Math.hypot(route[i+1].x-route[i].x,route[i+1].y-route[i].y);i++;}
 return route[i];
}

/* ---- cover ------------------------------------------------------------------------------------

   Where a man can be, near a place, that the threat cannot see his body at and — when it
   matters — from which he can see the threat. Read from the same geometry the rounds are: a
   spot counts as protected when a ray from a man's chest height at the threat to a crouching
   man's chest at the spot hits something first. Terrain counts: a shell hole or a trench is
   cover the same way a wall is. */
P.coverCandidates=function(near     ,radius     ,threat     ){
 const out=[];const C=this.GRID_CELL||6,pad=this.GRID_PAD||2,cells=this.cells;
 const seen=new Set();
 if(cells){
  const x0=Math.floor((near.x-radius)/C)+pad,x1=Math.floor((near.x+radius)/C)+pad,
        y0=Math.floor((near.y-radius)/C)+pad,y1=Math.floor((near.y+radius)/C)+pad;
  for(let gx=Math.max(0,x0);gx<=Math.min(this.gridW-1,x1);gx++)for(let gy=Math.max(0,y0);gy<=Math.min(this.gridH-1,y1);gy++){
   const list=cells[gy*this.gridW+gx];if(!list)continue;
   for(const o of list){if(o.hp<=0||(o.z||0)>1.2||o.h<.5||seen.has(o))continue;seen.add(o);
    /* A tree is cover only if it is wider than the man behind it, and only straight behind it from the
       fire: the spot is worked out from the threat, to a hand's breadth, and he goes to it exactly
       rather than to the nearest metre of the grid (trees.js). Asked without a threat, a tree is no
       position at all. */
    if(o.fixture==='tree'){
     if(!threat||o.w<(S.treeModel?.coverTrunk??.34))continue;
     const d=Math.hypot(o.x-threat.x,o.y-threat.y)||1,g=o.w/2+.36;
     out.push({x:Math.round((o.x+(o.x-threat.x)/d*g)*10)/10,y:Math.round((o.y+(o.y-threat.y)/d*g)*10)/10,o,fine:true});
     continue;
    }
    /* (Walls at any angle 7.67) a turned box: the same spots, laid out in its own frame and turned into the world */
    if(o.yaw){const c=CinderDMath.cos(o.yaw),s=CinderDMath.sin(o.yaw),at=(lx     ,ly     )=>({x:o.x+lx*c-ly*s,y:o.y+lx*s+ly*c,o});
     for(const side of [-1,1]){const fx=o.w>2.5?[-.3,.3]:[0],fy=o.d>2.5?[-.3,.3]:[0];
      for(const f of fy)out.push(at(side*(o.w/2+.7),f*o.d));for(const f of fx)out.push(at(f*o.w,side*(o.d/2+.7)));}
     continue;}
    for(const side of [-1,1]){
     const fx=o.w>2.5?[-.3,.3]:[0],fy=o.d>2.5?[-.3,.3]:[0];
     for(const f of fy)out.push({x:o.x+side*(o.w/2+.7),y:o.y+f*o.d,o});
     for(const f of fx)out.push({x:o.x+f*o.w,y:o.y+side*(o.d/2+.7),o});
    }}
  }
 }
 /* Ground: hollows and dug positions. */
 const ground=this.reliefNear?this.reliefNear(near,radius):(this.relief||[]).filter((r     )=>dist(r,near)<radius+r.r);
 for(const r of ground){
  if(r.h<-.4)out.push({x:r.x,y:r.y,ground:true});
  /* Behind a hummock or the lip of a rise: two spots on its far side from the point asked about. */
  else if(r.h>.3&&r.r<8)for(const s of [-1,1]){const a=CinderDMath.atan2(r.y-near.y,r.x-near.x)+s*.5;out.push({x:r.x+CinderDMath.cos(a)*r.r*.8,y:r.y+CinderDMath.sin(a)*r.r*.8,ground:true});}
 }
 if(this.coverPointsNear)for(const p of this.coverPointsNear(near,radius))out.push(p);
 /* A room's firing positions are worth a longer walk than a pace of wall (strongpoints.js). */
 return out.filter(p=>dist(p,near)<=(p.inside?radius*1.6:radius));
};
/* By default the test is a kneeling man's chest; a man lying flat is judged at his back, a man
   standing at his chest.
   Both ask only whether anything is in the way of a point, which is operations.js's losBlocked with nothing to
   leave out and nobody at the far end (the full ray, `!!ray`): asked that way, sim-fastpath.js answers it on the
   any-strike path instead of finding the nearest thing struck, the same answer (Engine 6.0; how much faster, as
   measured, is in sim-fastpath.js's narrowing 3). */
P.protectedAt=function(p     ,threat     ,posture     ){
 if(!threat)return true;
 const hz=this.heightAt?(x     ,y     )=>this.heightAt(x,y):()=>0;
 const z=posture==='prone'?.35:posture==='stand'?1.3:.8;
 return this.losBlocked({x:threat.x,y:threat.y,z:hz(threat.x,threat.y)+1.5},{x:p.x,y:p.y,z:hz(p.x,p.y)+z},null,null);
};
/* (Head down 7.409) ...and his head. protectedAt asks about his chest, and a sill, a bonnet or a heap of rubble that
   hides a kneeling man's chest can leave his face over it. That is what a man shooting at him then lays on (operations.ts
   aimPointFor: the chest, and if it is hidden the head), so it is asked about at the same height, on the line protectedAt
   asks on. Lying, his head is out in front of him, where his eye is (eyeAtSpot). */
const HEADPT={x:0,y:0,z:0};
P.headShows=function(p     ,threat     ,posture     ){
 if(!threat)return false;
 const hz=this.heightAt?(x     ,y     )=>this.heightAt(x,y):()=>0,o=this.eyeAtSpot(p,posture,threat,HEADPT),H=S.aimModel.head;
 if(posture!=='prone')o.z=hz(p.x,p.y)+(H[posture]||H.stand)*(p.id!=null&&this.bodyK?posture!==p.posture&&this.bodyTall?this.bodyTall(p):this.bodyK(p):1);
 return !this.losBlocked({x:threat.x,y:threat.y,z:hz(threat.x,threat.y)+1.5},o,null,null);
};
/* The whole of him behind something: neither his chest nor his head for anybody there to shoot at. */
P.hiddenAt=function(p     ,threat     ,posture     ){return this.protectedAt(p,threat,posture)&&!this.headShows(p,threat,posture);};
P.viewFrom=function(p     ,threat     ,posture     ){
 if(!threat)return true;
 const hz=this.heightAt?(x     ,y     )=>this.heightAt(x,y):()=>0;
 /* (One eye 7.47.1) his eye if he took the spot, facing the threat: lying, at his head (operations.js eyeAtSpot) */
 return !this.losBlocked(this.eyeAtSpot(p,posture,threat),{x:threat.x,y:threat.y,z:hz(threat.x,threat.y)+1.1},null,null);
};
/* Seed 7.1 (materials.js): WHAT HE BELIEVES A SPOT STOPS. protectedAt asks only whether the threat's line to him is
   hidden, so to everybody a hedge, a tent or a stud wall was cover, and the elite never learned better (the only
   material term was a flat price on wood, which also marked down a tree trunk and let frame, canvas and hedge pass).
   Cover stops rounds; concealment only hides (FM 3-21.8; FM 3-06.11). With the materials model on, a spot that hides
   him is asked a second question: how much of the threat's round does this man believe still arrives? Each thing on
   the line is priced by what he knows of what stops rounds (cqb-know.js `cover`: a gun owner .1, a soldier .3-.5,
   special forces near 1) and the rest as a wall, so the share he believes comes through carries the weight an
   unprotected spot carries. Nothing is rolled: a recruit takes the hedge because to him it is a wall; a veteran walks
   past it to the sandbags. Off, the old flat price on wood. `belief` is worked out once a call, when first needed. */
function coverBelief(sim     ,u     ,threat     ){
 return{know:CinderMaterials.coverKnow(sim,u),E:CinderMaterials.threatEnergy(sim,u,threat)};
}
/* The share of the round he believes comes through at spot c, on protectedAt's own line (the same heights). */
function believedLeak(sim     ,c     ,threat     ,posture     ,belief     ){
 if(!(belief.know>0))return 0;
 const hz=sim.heightAt?(x     ,y     )=>sim.heightAt(x,y):()=>0;
 const z=posture==='prone'?.35:posture==='stand'?1.3:.8;
 return CinderMaterials.believedLeft(sim,belief.know,{x:threat.x,y:threat.y,z:hz(threat.x,threat.y)+1.5},{x:c.x,y:c.y,z:hz(c.x,c.y)+z},belief.E);
}
/* The best spot for one man. `want` is where the drill would put him in the open; `fire` asks
   for a spot he can shoot from as well as be protected at; `taken` is the spots already given
   to the rest of the section, which he must keep his distance from. */
P.findCover=function(u     ,threat     ,want     ,opts     ){
 opts=opts||{};
 const radius=opts.radius||DRILL.coverSearch,spacing=opts.spacing||2.2,taken=opts.taken||[];
 /* The stance's cover lever: how much a protected spot is worth against one he can shoot from. A
    holding company takes the deeper hole; an aggressive one the spot with the view. */
 const lever=u&&this.stanceOf?this.stanceOf(u.team).cover||1:1;
 let best=null,score=Infinity,belief=null;
 const byBelief=CinderMaterials.model.on;
 /* A firing position can be at the end of a wall — a corner, a door frame, a window jamb — from which he
    leans out to fire and is behind the wall the rest of the time (corners.js). */
 const cands=this.coverCandidates(want,radius,threat);
 if(opts.fire&&this.cornerCandidates)for(const c of this.cornerCandidates(want,radius))cands.push(c);
 for(const c of cands){
  if(c.x<3||c.y<3||c.x>this.map.w-3||c.y>this.map.h-3)continue;
  if(c.fine?this.blocked(c.x,c.y,.26):this.blocked(Math.round(c.x),Math.round(c.y),.3))continue;
  /* Not in a doorway inside a house: a door frame is a place to fire from beside, not a post (Close Quarters' rule for
     holding a building). Judged where he would be put: a spot by a jamb, put at the whole metre nearest, was the
     doorway itself in a house whose doors are on whole metres (decided 2026-12-17: a defender whose leader fell was
     posted in the doorway between two rooms) */
  if(this.buildingAt){const px=c.fine?c.x:Math.round(c.x),py=c.fine?c.y:Math.round(c.y),bd=this.buildingAt(px,py);
   if(bd&&bd.doors&&bd.doors.some((d     )=>(d.x-px)*(d.x-px)+(d.y-py)*(d.y-py)<.36))continue;}
  if(taken.some((t     )=>dist(t,c)<spacing))continue;
  /* `ahead` asks for a spot that gets him somewhere: at least `by` metres nearer `to` than he is. A
     bound that took the best cover near its next point took the corner the man was already lying at,
     ended the moment it began, and handed over to the other team, which did the same — two men
     "rushing" the chapel from the same wall for a minute and a half (Honours 2.8). */
  if(opts.ahead&&dist(c,opts.ahead.to)>dist(opts.ahead.from,opts.ahead.to)-opts.ahead.by)continue;
  /* `forwardAtMost` keeps a man waiting from walking out towards the enemy to find his cover: no more
     than so many metres ahead of where he was put, along the way the enemy is (Field Kit 3.1). */
  if(opts.forwardAtMost&&((c.x-opts.forwardAtMost.from.x)*opts.forwardAtMost.ux+(c.y-opts.forwardAtMost.from.y)*opts.forwardAtMost.uy)>opts.forwardAtMost.by)continue;
  /* `posture` asks for cover at that height: a man crawling out of a beaten zone wants anything that
     covers a man lying down. The default is a kneeling man's chest. */
  let prot=this.protectedAt(c,threat,opts.posture),lying=false;
  /* (Quarters 7.424) a low thing hides a man who lies down behind it, for less: he has to come up on his knee to shoot */
  if(threat&&!prot&&!opts.posture&&c.o&&c.o.h<1&&u&&this.comeUpHas&&this.comeUpHas(u)&&this.protectedAt(c,threat,'prone'))prot=lying=true;
  if(threat&&!prot&&!opts.allowExposed)continue;
  const view=opts.fire?this.viewFrom(c,threat,'stand')||this.viewFrom(c,threat,'crouch')||
   !!(prot&&threat&&this.leanView&&this.leanView(c,threat,'crouch',0)):true;
  /* Depth of the protection: a spot a standing man is protected at is better than one a kneeling
     man only just is. What that depth is worth, against the view, is the lever. */
  const deep=threat&&prot&&this.protectedAt(c,threat,'stand');
  /* What the thing he is behind is worth: by belief (on), or the old flat price on wood (off). */
  let stuff=0;
  if(!byBelief)stuff=c.o&&c.o.material==='wood'?2*lever:0;
  else if(threat&&prot){if(!belief)belief=coverBelief(this,u,threat);stuff=8*lever*believedLeak(this,c,threat,opts.posture,belief);}
  const s=dist(c,want)*.8+dist(c,u)*.25+(prot?0:8*lever)+(lying?S.comeUpModel.lyingCosts*lever:0)-(deep?2.5*lever:0)+(opts.fire&&!view?9/lever:0)+stuff+(this.positionCost?this.positionCost(c,u,{prot,view,deep,threat,opts}):this.lightCost?this.lightCost(c,u):0);
  if(s<score){score=s;best=c.fine?{x:c.x,y:c.y,prot,view,id:c.o?.id??null,fine:true}:{x:Math.round(c.x),y:Math.round(c.y),prot,view,id:c.o?.id??null};}
 }
 return best;
};

/* ---- what men shout ------------------------------------------------------------------------------

   Inside a section, orders and warnings are shouted, and they are short, and every one of them is
   about something that has just happened: a contact, a bound starting, a grenade. They go out on
   the section net as traffic like anything else, so the log and the voices carry exactly what was
   said and who said it — and a man with nobody within earshot says nothing. */
const RANGE_WORDS=(d     )=>d<35?'CLOSE':String(Math.round(d/25)*25);
P.clockWord=function(from     ,to     ,heading     ){
 const a=CinderDMath.atan2(to.y-from.y,to.x-from.x)-heading;
 const r=CinderDMath.atan2(CinderDMath.sin(a),CinderDMath.cos(a));
 const q=Math.abs(r);
 return q<Math.PI/4?'FRONT':q>3*Math.PI/4?'REAR':r>0?'RIGHT':'LEFT';
};
P.shout=function(sec     ,u     ,text     ,priority     ){
 if(!this.transmit||!u||!u.alive)return null;
 /* Close Quarters 2 (cqb-calls.js, `calls`): a man in a clearing team says his calls through the core, as a sound
    every listener of every side may hear, and the section's cooldown does not apply to him. */
 const CALLS=cqbPart('calls');
 if(CALLS&&u.cqbt&&u.cqbt.team!=null&&this.cqbCall&&!this.cqbCall.cqbStub)return this.cqbCall(u,text,{sec,priority,shout:true});
 const mates=this.sectionMembers(sec.key).filter((v     )=>v!==u&&dist(v,u)<(S.netModel?.voice||18)*2);
 if(!mates.length)return null;
 /* ...and in a building nobody waits 2.2 s to speak because a mate spoke: the cooldown ate every "BUILDING CLEAR!"
    (0 heard of 28, study item 9: "CLEAR!" went a moment before it). It stays for the drill's shouts in the open. */
 const indoors=CALLS&&(sec.drill==='CLEAR'||this.indoors?.(u));
 if(!indoors){
  if(priority!=='flash'&&this.time<(sec.shoutAt||0))return null;
  sec.shoutAt=this.time+2.2;
 }
 const to=mates.sort((a     ,b     )=>dist(a,u)-dist(b,u))[0];
 return this.transmit({from:u,to,net:'SQUAD:'+sec.key,type:'SHOUT',priority:priority||'priority',text});
};
P.contactCall=function(sec     ,seer     ,e     ,heading     ){
 const what=e.vehicle?'ARMOUR':e.weapon==='MG'?'MACHINE GUN':e.weapon==='AT'?'ANTI-TANK':'ENEMY';
 return this.shout(sec,seer,'CONTACT '+this.clockWord(seer,e,heading)+'! '+RANGE_WORDS(dist(seer,e))+', '+what+'!','flash');
};

/* ---- the section -------------------------------------------------------------------------------- */

P.sectionMembers=function(key     ){
 /* Speed 7.3 (S.speedMinds): his section asked first, the one test that turns nearly every man away; the same men, in
    the same order, in a new list as before. */
 if(SM.on===true){
  const out=[];
  for(const u of this.units)if(u.squad===key&&u.alive&&!u.zombie&&!u.editorRemoved&&!u.pw&&!u.mounted&&!u.incapacitated)out.push(u);
  return out;
 }
 return this.units.filter((u     )=>u.alive&&u.squad===key&&!u.zombie&&!u.editorRemoved&&!u.pw&&!u.mounted&&!u.incapacitated);
};
P.sectionState=function(key     ){
 this.sectionAI??={};
 let sec=this.sectionAI[key];
 if(!sec){const squad=(this.squads||[]).find((s     )=>s.key===key);
  sec=this.sectionAI[key]={key,team:squad?squad.team:0,task:null,drill:'HOLD',since:this.time,status:'HOLDING',
   route:null,routeTo:null,routeAt:-99,bound:null,known:new Set(),react:null,reactAt:-99,next:0,
   hasty:null,assault:null,holdAt:null,wayHow:null};}
 return sec;
};
/* Two fire teams, stable. A man stays in his team while the section changes around him; the
   teams are rebalanced only when one has got two bigger than the other. */
P.fireTeams=function(sec     ,men     ){
 const node=this.commandNet?.squads?.[sec.key];
 const leader=node?node.leader:null,deputy=node?node.deputy:null;
 for(const u of men){if(u.id===leader)u.fireteam='A';else if(u.id===deputy)u.fireteam='B';}
 let A=men.filter((u     )=>u.fireteam==='A'),B=men.filter((u     )=>u.fireteam==='B');
 for(const u of men)if(u.fireteam!=='A'&&u.fireteam!=='B'){
  /* The gun goes with the leader's team, the launcher with the other: one team can always fix
     and the other can always deal with a vehicle. */
  const t=u.weapon==='MG'?'A':u.weapon==='AT'?'B':A.length<=B.length?'A':'B';
  u.fireteam=t;(t==='A'?A:B).push(u);
 }
 while(Math.abs(A.length-B.length)>1){
  const [big,small,to]=A.length>B.length?[A,B,'B']:[B,A,'A'];
  const mover=big.filter((u     )=>u.id!==leader&&u.id!==deputy).sort((a     ,b     )=>b.id-a.id)[0];if(!mover)break;
  big.splice(big.indexOf(mover),1);small.push(mover);mover.fireteam=to;
 }
 return{A,B};
};
function setSlot(u     ,slot     ){
 const old=u.slot;
 u.slot=slot;
 if(!old||Math.abs(old.x-slot.x)>.9||Math.abs(old.y-slot.y)>.9)u.slotMoved=true;
}
/* For drills written in other files (mines.js's breach). */
P.setSlot=function(u     ,slot     ){setSlot(u,slot);};

/* The route the section is working along, refreshed when the destination changes. */
P.sectionRoute=function(sec     ,from     ,to     ){
 if(!sec.route||!sec.routeTo||dist(sec.routeTo,to)>4||this.time-sec.routeAt>18){
  const threat=sec.threat;
  /* (Over the snow 7.281) `as`: the man the section's way is priced for, its way of going over the snow (oversnow.ts):
     on skis, a skin track its least able skier can climb; none, and the way is a walker's */
  const proxy={x:from.x,y:from.y,team:sec.team,memory:threat?{x:threat.x,y:threat.y,time:this.time}:null,
   as:S.sectionWalker?S.sectionWalker(this,sec.key):null};
  let route=this.pathTo(proxy,to);
  /* No route found in one search (a long way across a town can be more than the search will look at): the way it
     lies, a waypoint every dozen metres, each of them ground a man can stand on — so that the next point along it
     is a short walk the men can find their own way to, not the far end of it (Theatre 5.0: a man three hundred
     metres from his landing site stood still, his next point the landing site itself). */
  /* (The way 7.287) Where the long way was planned (ways.ts) and its legs could not be walked, the plan's turning points,
     a waypoint every couple of dozen metres on ground priced for the section's man; the straight line only where there
     is no plan at all. On the February pass the line went up a 50-degree band its men could not climb. */
  const WM=S.mountainWayModel,planned=!route.length&&dist(from,to)>3&&WM&&WM.on===true&&WM.plan!==false&&this.waysPlanTurns?this.waysPlanTurns(proxy):null;
  sec.wayHow=route.length?(route.some((p     )=>p.t===1)?'legs':'search'):planned&&planned.length?'plan':'line';
  if(planned&&planned.length){route=planned.map((p     )=>({x:p.x,y:p.y}));WM.stats.linesAvoided++;}
  else if(!route.length&&dist(from,to)>3&&this.footReach&&!this.footReach(from,to)){
   /* (Pace 7.315) across water with no bridge or ford: no line through it (it put the section's places in a river 3 m
      deep), only the place it stands; travelSlots holds it there */
   route=[];sec.noWay={to:{x:to.x,y:to.y},at:this.time};
  }
  else if(!route.length&&dist(from,to)>3){
   if(WM)WM.stats.lines++;
   const L=dist(from,to),n=Math.max(1,Math.ceil(L/12));route=[];
   for(let i=1;i<=n;i++){const k=i/n;route.push(this.standable({x:from.x+(to.x-from.x)*k,y:from.y+(to.y-from.y)*k}));}
  }
  if(route.length&&sec.noWay&&dist(sec.noWay.to,to)<4)sec.noWay=null;   // a way found since (a bridge, a ford)
  sec.route=[{x:Math.round(from.x),y:Math.round(from.y)},...route];sec.routeTo={...to};sec.routeAt=this.time;
 }
 return sec.route;
};

/* ---- the drills, as slot writers -------------------------------------------------------------- */

/* A wedge on the route, walking. */
P.travelSlots=function(sec     ,men     ,to     ,opts     ){
 opts=opts||{};
 const c=centroid(men);
 const route=this.sectionRoute(sec,c,to);
 /* (Pace 7.315) No way there on foot (sectionRoute): the section does not stand at the water's edge with its places in
    the river. It goes to ground where it is, facing the way it was sent, and says so (publishPlan), until its way
    opens or its orders change. */
 if(sec.noWay&&dist(sec.noWay.to,to)<4){
  this.holdDrill(sec,men,sec.threat||{x:to.x,y:to.y,time:-99},'No way across to '+(sec.task&&sec.task.label||'the ordered position')+': holding');
  sec.noWayHeld=this.time;return false;
 }
 /* (Word of command 7.380) the shape and the spacing the section was told aloud and still keeps (word-of-command.ts
    sec.word): single file, staggered, arrowhead or extended line; close, normal, open or wide. A shape told is kept over
    the file a covered route would have chosen: the commander has seen the ground too. */
 const said=sec.word||null,shape=said&&said.shape||null;
 const file=shape?shape==='file':opts.file||sec.routeCovered&&this.groundActive?.(sec.team);
 /* A section is led from its head, file or wedge: its middle is behind the leading man, and a point a
    lookahead beyond the middle is one the head has already reached — a section in file stood still. So
    did a wedge on a route that doubles back round an obstacle: the point went a few metres along it from
    the middle, the rear ranks' places were where they already lay, and only the point man moved — a raid
    crawling round a wall made four centimetres a second for two and a half minutes. */
 const head=route&&route.length>2?men.map((u     )=>({u,k:nearestIndex(route,u)})).sort((a     ,b     )=>b.k-a.k)[0].u:c;
 const T=dist(c,to)<DRILL.lookahead?to:(along(route,head,DRILL.lookahead)||to);
 const h=CinderDMath.atan2(T.y-c.y,T.x-c.x)||0;
 const fx=CinderDMath.cos(h),fy=CinderDMath.sin(h),rx=-fy,ry=fx;
 const s=DRILL.spacing*(opts.spacing||1)*(said&&said.spread||1);
 const node=this.commandNet?.squads?.[sec.key];
 const order=[...men].sort((a,b)=>(a.id===node?.leader?-1:b.id===node?.leader?1:0)||a.id-b.id);
 /* On the route itself, one behind another, when the task asks it (opts.along: a raid's way out through a
    town, Pristan 7.10). A wedge or a file is laid on the line through a point ahead on the route; where the
    route turns round a house, places fall inside it, and a man whose place is in a room he cannot get into
    stands where he is. THE BOOK's assault, beside the commander's house, had six of its ten places four to
    twenty-two metres off inside it, and did not move for a minute and a half. The route's points are ground the
    search has walked, so every place is one a man can get to. */
 if(opts.along&&route&&route.length>1){
  order.forEach((u,i)=>{
   const k=DRILL.lookahead-i*s*.8,p=k>=0?along(route,head,k):behind(route,head,-k);
   setSlot(u,{x:p.x,y:p.y,posture:'move',pace:opts.pace||'walk',fire:{mode:'free'},face:{x:p.x+fx*30,y:p.y+fy*30},
    stealth:!!opts.stealth,why:opts.why||'Moving in file'});
  });
  return dist(c,to)<6;
 }
 /* In file along a route planned through cover (ground-sense.js): a wedge four metres either side of
    a lane puts half the section up on the bank the lane was chosen to hide it behind. `file` is
    worked out above. */
 /* (Pace 7.315) Travelling overwatch (opts.trail, metres): the deputy's fire team follows that far behind the
    leader's, in its own wedge or file, close enough to cover it and far enough not to be caught in the same burst. */
 const trail=opts.trail>0&&order.some((u     )=>u.fireteam==='B')&&order.some((u     )=>u.fireteam!=='B')?opts.trail:0;
 const rankOf=new Map();
 if(trail){let a=0,b=0;for(const u of order)rankOf.set(u,u.fireteam==='B'?b++:a++);}
 order.forEach((u,i)=>{
  let f,r;
  const back=trail&&u.fireteam==='B'?trail:0;
  if(trail)i=rankOf.get(u);
  if(file){f=-i*s*.8;r=(i%2?.6:-.6);}
  /* staggered: two files either side of the axis, as the formation table lays one (ai-orders.ts formationSlots);
     extended line: abreast either side of the commander */
  else if(shape==='stagger'){f=-Math.floor(i/2)*s*.9;r=(i%2?1:-1)*s*.55;
   /* (Quick word) through houses each file keeps to the wall on its side (word-of-command.ts P.wallOut) */
   if(said&&said.walls&&this.wallOut){const sd=i%2?1:-1;r=sd*this.wallOut(T.x+fx*f,T.y+fy*f,rx*sd,ry*sd,Math.abs(r));}}
  else if(shape==='line'){const rank=Math.ceil(i/2),side=i%2?-1:1;f=0;r=i?side*rank*s:0;}
  else{const rank=Math.ceil(i/2),side=i%2?-1:1;f=-rank*s*.7;r=i?side*rank*s*.8:0;}
  f-=back;
  const p=this.standable({x:T.x+fx*f+rx*r,y:T.y+fy*f+ry*r});
  setSlot(u,{x:p.x,y:p.y,posture:'move',pace:opts.pace||'walk',fire:{mode:'free'},face:{x:T.x+fx*30,y:T.y+fy*30},
   stealth:!!opts.stealth,why:opts.why||(file?'Moving in single file':shape==='stagger'?'Moving in staggered file':shape==='line'?'Moving in extended line':'Moving in a wedge')});
 });
 return dist(c,to)<6;
};

/* Fire and movement by fire teams. Returns true when both teams are in at the destination. */
P.boundSlots=function(sec     ,teams     ,to     ,threat     ,opts     ){
 opts=opts||{};
 const men=[...teams.A,...teams.B];
 const c=centroid(men);
 const route=this.sectionRoute(sec,c,to);
 const leg=opts.leg||DRILL.boundLeg,pace=opts.pace||'run';
 let b=sec.bound;
 if(!b||b.to&&dist(b.to,to)>6){b=sec.bound={moving:'B',since:this.time-99,dest:null,to:{...to},held:{},legs:0,arrived:false};}
 const mover=b.moving==='A'?teams.A:teams.B,watcher=b.moving==='A'?teams.B:teams.A;
 if(!mover.length&&!watcher.length)return true;
 /* (7.310) A team on its own. `[].every` is true, so a turn for a team with nobody in it ended as it began, and a section
    down to one man (or a hasty attack's flankers) was sent off again at its next think: up and away every leg with a
    second's pause, never down long enough to fire. With nobody else's fire over it, its turn down is a turn: down and
    firing for loneDown seconds, then up for the next leg. With another's fire over it (opts.covered: the hasty attack's
    fixing team) it goes on at once, leg after leg. */
 const moverIn=b.dest&&(mover.length?mover.every((u     )=>u.slot&&dist(u,u.slot)<2.6):
  !!opts.covered||this.time-b.since>Math.min(DRILL.loneDown,opts.timeout||DRILL.boundTimeout));
 const pinned=mover.length&&mover.every((u     )=>u.suppression>.75);
 if(!b.dest||moverIn||this.time-b.since>(opts.timeout||DRILL.boundTimeout)||pinned&&this.time-b.since>8){
  /* This bound is over. Whoever was moving is now down and watching from where they got to;
     the other team goes next, from where they are to a leg beyond the team now watching. */
  if(b.dest){for(const u of mover)b.held[u.id]={x:u.slot?u.slot.x:u.x,y:u.slot?u.slot.y:u.y};b.legs++;
   const doneLeg=dist(b.dest,to)<5;
   if(doneLeg&&b.lastLeg){b.arrived=true;}
   b.lastLeg=doneLeg;
   b.moving=b.moving==='A'?'B':'A';}
  if(opts.covered&&!(b.moving==='A'?teams.A:teams.B).length)b.moving=b.moving==='A'?'B':'A';
  const nowMover=b.moving==='A'?teams.A:teams.B,nowWatch=b.moving==='A'?teams.B:teams.A;
  const base=nowWatch.length?centroid(nowWatch):c;
  /* A bound goes to the next cover, not to a fixed distance. Three lengths of leg are tried —
     short, the ordinary one and long — and the one that puts most of the team behind something
     is taken, with a small preference for the ordinary length. Out of contact there is nothing to
     be covered from and the ordinary leg is simply walked. */
  const legs=threat?[leg,leg*.55,leg*1.45]:[leg];
  let best     =null;
  for(const L of legs){
   let dest=dist(base,to)<L+4?to:(along(route,base,L)||to);
   if(dist(c,to)<5)dest=to;
   const h=CinderDMath.atan2(to.y-dest.y,to.x-dest.x)||CinderDMath.atan2(dest.y-c.y,dest.x-c.x);
   const rx=-CinderDMath.sin(h),ry=CinderDMath.cos(h),taken       =[],spots       =[];let exposed=0;
   nowMover.forEach((u     ,i     )=>{
    const off=(i-(nowMover.length-1)/2)*3.6;
    /* Along the route, not across it, when the route is the covered way (Honours 2.8). */
    const back=sec.routeCovered&&threat?behind(route,dest,i*2.8):null;
    const want=back?this.standable(back):this.standable({x:dest.x+rx*off,y:dest.y+ry*off});
    /* A bound goes forward: the cover it takes is cover further on than where the man is now. */
    const need=Math.min(L*.4,dist(u,to)-4);
    const cov       =threat?this.findCover(u,threat,want,{radius:9,taken,fire:true,ahead:need>0?{to,from:u,by:need}:null}):null;
    const p=cov||want;taken.push(p);spots.push({u,p,covered:!!cov});
    if(threat&&!cov)exposed++;
   });
   const score=exposed*20+Math.abs(L-leg)*.3;
   if(!best||score<best.score)best={score,dest,spots};
   if(!exposed)break;
  }
  b.dest={x:best.dest.x,y:best.dest.y};b.since=this.time;
  /* Under the enemy's eyes a bound is called: the team that is down says it is covering, and the
     team getting up says it is moving. Out of contact nobody needs to shout anything. */
  if(threat&&b.legs>0){
   const w=nowWatch[0],m=nowMover[0],team=(x     )=>x==='A'?'ALPHA':'BRAVO',movingTeam=b.moving,watchTeam=b.moving==='A'?'B':'A';
   /* ...and only when somebody is getting up: a team of one half (the flankers of a hasty attack, or
      what is left after the other team was lost) used to call "COVERING!" to nobody every other bound. */
   if(w&&m&&this.shout(sec,w,team(watchTeam)+' TEAM, COVERING!')&&m.alive&&this.transmit&&sec.key)
    this.transmit({from:m,to:w,net:'SQUAD:'+sec.key,type:'SHOUT',priority:'routine',text:team(movingTeam)+' TEAM, MOVING!'});
  }
  for(const s of best.spots)s.u.boundTo={x:s.p.x,y:s.p.y,covered:s.covered};
 }
 if(b.arrived)return true;
 const face=threat||{x:to.x+(to.x-c.x),y:to.y+(to.y-c.y)};
 const fire=threat?{mode:'area',at:{x:threat.x,y:threat.y}}:{mode:'free'};
 for(const u of (b.moving==='A'?teams.A:teams.B)){
  const p=u.boundTo||this.standable(b.dest);
  /* (Bound 7.347) marked on his slot as a mover in a bound, for the go-firm drill to pass him by while the other team
     covers him (mates-firm.ts eligible) */
  setSlot(u,{x:p.x,y:p.y,posture:'move',pace,fire:{mode:'free'},face,why:'Bounding forward: the other team has us covered',bound:true});
 }
 const overwatch=[],alone=!(b.moving==='A'?teams.A:teams.B).length;
 for(const u of (b.moving==='A'?teams.B:teams.A)){
  let h=b.held[u.id]||{x:u.slot&&u.slot.posture!=='move'?u.slot.x:u.x,y:u.slot&&u.slot.posture!=='move'?u.slot.y:u.y};
  /* Covering means being able to see what you are covering (Honours 2.8). A team that went down
     behind the crest it had just crossed, or back at the start line, covered nothing: it lay there
     with "no clear shot" while the other team was shot crossing the open. Once per bound it takes the
     nearest place it can fire from — the crest, the corner, the hedge — if where it is cannot. */
  if(threat&&!h.looked){
   h={x:h.x,y:h.y,looked:true};
   if(!this.viewFrom(h,threat,'crouch')&&!this.viewFrom(h,threat,'stand')&&!this.viewFrom(h,threat,'prone')){
    /* ...with cover there as well as a view: a bare crest with a view is a skyline, and a team that
       went up onto one to cover the others was shot off it. */
    const spot=this.findCover(u,threat,h,{radius:14,taken:overwatch,fire:true});
    if(spot&&spot.view&&spot.prot)h={x:spot.x,y:spot.y,looked:true};
   }
  }
  b.held[u.id]=h;overwatch.push(h);
  setSlot(u,{x:h.x,y:h.y,posture:'fire',pace:'walk',fire,face,why:alone?'Down and firing before the next leg':dist(u,h)>2?'Moving to where he can cover the other team from':'Down and covering the moving team'});
 }
 return false;
};

/* Everybody down into the nearest cover facing the contact, returning fire. */
P.reactSlots=function(sec     ,men     ,contact     ){
 const taken=[];
 const R=sec.react;
 const fresh=!R||!R.slots||dist(R.slotsFor||contact,contact)>10;
 if(R&&fresh){R.slots={};R.slotsFor={x:contact.x,y:contact.y};}
 for(const u of men){
  let cov=R&&!fresh?R.slots[u.id]:undefined;
  if(cov===undefined){cov=this.findCover(u,contact,u,{radius:8,taken,fire:true});if(R)R.slots[u.id]=cov;}
  const p=cov||{x:Math.round(u.x),y:Math.round(u.y)};taken.push(p);
  setSlot(u,{x:p.x,y:p.y,posture:cov?'fire':'low',pace:'sprint',fire:{mode:'area',at:{x:contact.x,y:contact.y}},face:contact,
   why:cov?'Contact: into cover and returning fire':'Contact: down where he is and returning fire'});
 }
};
/* A line of fire positions facing `target`, centred on `at`. */
P.lineSlots=function(sec     ,men     ,at     ,target     ,opts     ){
 opts=opts||{};
 /* Shores 5.9. A position that has been dug — pits, a trench's bays, a pillbox's slit — is held from its holes: each man
    to one of them, the gun to the first (the one the position was sited for), whoever is left over beside them. Laid out
    as a line from wherever cover happened to be, a dug-in section stood on the open ground between its own pits, and a
    bombardment that would have found it in the bottom of its holes found it lying in the open. */
 if(opts.positions&&opts.positions.length){
  const ids=men.map((u     )=>u.id).join(','),L=sec.line;
  if(!L||L.task!==opts.task||L.ids!==ids){
   const order=[...men].sort((a,b)=>(a.weapon==='MG'?-1:0)-(b.weapon==='MG'?-1:0)||a.id-b.id);
   const free=opts.positions.map((p     )=>({x:p.x,y:p.y}));
   const slots     ={};
   order.forEach((u,i)=>{
    let p;
    if(free.length){const j=i===0?0:free.reduce((b     ,q     ,k     )=>dist(q,u)<dist(free[b],u)?k:b,0);p=free.splice(j,1)[0];}
    else{const q=opts.positions[i%opts.positions.length];p=this.standable({x:q.x+1.3,y:q.y+1.3});}
    slots[u.id]={x:p.x,y:p.y,id:null};
   });
   sec.line={task:opts.task,ids,target:{x:target.x,y:target.y},at:{x:at.x,y:at.y},time:this.time,slots};
  }
  for(const u of men){const s=sec.line.slots[u.id];
   setSlot(u,{x:s.x,y:s.y,posture:opts.posture||'fire',pace:opts.pace||'walk',task:opts.task,
    fire:opts.fire||{mode:'free'},face:target,why:opts.why||'In his fighting position, watching his arc'});}
  return;
 }
 /* A line is worked out once and then held: recomputed when the task or the facing changes, when
    somebody joins or leaves, when a man's cover has been knocked down, and otherwise every ten
    seconds. Men do not shuffle between positions because a search came out a metre different. */
 const ids=men.map((u     )=>u.id).join(',');
 const L=sec.line;
 const stale=!L||L.task!==opts.task||L.ids!==ids||dist(L.target,target)>12||dist(L.at,at)>3||this.time-L.time>10||
  men.some((u     )=>{const s=L.slots[u.id];return !s||s.id!=null&&!(this.objects[s.id]?.hp>0);});
 if(!stale){
  for(const u of men){const s=L.slots[u.id];
   setSlot(u,{x:s.x,y:s.y,posture:opts.posture||'fire',pace:opts.pace||'walk',task:opts.task,
    fire:opts.fire||{mode:'free'},face:target,why:opts.why||'In position, watching his arc'});}
  return;
 }
 const h=CinderDMath.atan2(target.y-at.y,target.x-at.x);
 const rx=-CinderDMath.sin(h),ry=CinderDMath.cos(h),per=opts.per||DRILL.defendFrontagePerMan*(opts.spacing||1);
 const order=[...men].sort((a,b)=>(a.weapon==='MG'?-1:0)-(b.weapon==='MG'?-1:0)||a.id-b.id);
 /* The gun takes the centre, which is the position with the widest arc. */
 const offsets=order.map((u,i)=>i===0?0:(i%2?1:-1)*Math.ceil(i/2)*per);
 const taken       =[];
 const threat=opts.threat||target;
 const slots     ={};
 order.forEach((u,i)=>{
  const want=this.standable({x:at.x+rx*offsets[i],y:at.y+ry*offsets[i]});
  const prev=L&&L.task===opts.task&&L.slots[u.id];
  const keep       =prev&&(prev.id==null||this.objects[prev.id]?.hp>0)&&dist(prev,want)<6&&!taken.some(p=>dist(p,prev)<2)?prev:null;
  const cov       =keep?null:this.findCover(u,threat,want,{radius:opts.radius||9,taken,fire:true,spacing:opts.minGap||2.4});
  const p     =keep||cov||want;taken.push(p);
  slots[u.id]={x:p.x,y:p.y,id:p.id??null};
  setSlot(u,{x:p.x,y:p.y,posture:opts.posture||'fire',pace:opts.pace||'walk',task:opts.task,
   fire:opts.fire||{mode:'free'},face:target,why:opts.why||'In position, watching his arc'});
 });
 sec.line={task:opts.task,ids,target:{x:target.x,y:target.y},at:{x:at.x,y:at.y},time:this.time,slots};
};

/* All-round defence: the section in a ring round the position, each man facing out over his own sector,
   so that whichever way the enemy comes somebody is already looking at it — the harbour, the perimeter
   of a position that can be approached from anywhere. The gun goes on the side the enemy was last
   reported; the arcs stay the ring's rather than all turning onto that report, so a second approach is
   still watched. The ring is laid once and kept: re-laid when the section or the task changes, or when
   the enemy has come round to a side well away from where the gun is. */
P.ringSlots=function(sec     ,men     ,at     ,opts     ){
 opts=opts||{};
 const n=men.length;if(!n)return;
 const ids=men.map((u     )=>u.id).join(',');
 const radius=opts.radius||6,threat=opts.threat||null;
 const want=threat?CinderDMath.atan2(threat.y-at.y,threat.x-at.x):null;
 const L=sec.ring;
 const turned=L&&want!=null&&Math.abs(CinderDMath.atan2(CinderDMath.sin(want-L.face0),CinderDMath.cos(want-L.face0)))>1.3&&this.time-L.time>30;
 if(!L||L.task!==opts.task||L.ids!==ids||dist(L.at,at)>3||turned||L.open!==!!opts.open||men.some((u     )=>{const s=L.slots[u.id];return !s||s.id!=null&&!(this.objects[s.id]?.hp>0);})){
  const face0=want??(L?L.face0:0);
  const order=[...men].sort((a,b)=>(a.weapon==='MG'?-1:0)-(b.weapon==='MG'?-1:0)||a.id-b.id);
  const slots     ={},taken       =[];
  order.forEach((u,i)=>{
   const b=face0+i*Math.PI*2/n;
   const out={x:at.x+CinderDMath.cos(b)*60,y:at.y+CinderDMath.sin(b)*60};
   const spot=this.standable({x:at.x+CinderDMath.cos(b)*radius,y:at.y+CinderDMath.sin(b)*radius});
   /* Against an enemy that can only hurt him at arm's length (the dead, a bayonet charge), cover is
      worth nothing and sight is worth everything: a wall that stops rounds also hides them until they
      are on him. His place in the ring is the one near his bearing that sees furthest out along it. */
   const p     =opts.open?this.openSpot(at,b,radius,taken)||spot:(this.findCover(u,out,spot,{radius:3.5,taken,fire:true,spacing:2})||spot);
   taken.push(p);
   slots[u.id]={x:p.x,y:p.y,b,id:p.id??null};
  });
  sec.ring={task:opts.task,ids,at:{x:at.x,y:at.y},time:this.time,face0,slots,open:!!opts.open};
 }
 const R=sec.ring,arc=Math.max(.5,Math.PI/n);
 for(const u of men){
  const s=R.slots[u.id];if(!s)continue;
  setSlot(u,{x:s.x,y:s.y,posture:opts.posture||'fire',pace:opts.pace||'walk',task:opts.task,arc,ring:true,
   fire:opts.fire||{mode:'free'},face:{x:at.x+CinderDMath.cos(s.b)*60,y:at.y+CinderDMath.sin(s.b)*60},why:opts.why||'All-round defence: watching his sector'});
 }
};

/* How far a man standing at `p` can see out along bearing `b`, up to `far` metres. */
P.viewAlong=function(p     ,b     ,far     ){
 far=far||60;
 const g=this.heightAt?this.heightAt(p.x,p.y):0;
 const to={x:clamp(p.x+CinderDMath.cos(b)*far,1,this.map.w-1),y:clamp(p.y+CinderDMath.sin(b)*far,1,this.map.h-1)};
 const g2=this.heightAt?this.heightAt(to.x,to.y):0;
 const hit=this.ray({x:p.x,y:p.y,z:g+1.5},{x:to.x,y:to.y,z:g2+1.2});
 return hit?far*clamp(hit.t,0,1):far;
};
/* The spot near a place on a ring, round bearing `b`, with the longest view out along it. */
P.openSpot=function(at     ,b     ,radius     ,taken     ){
 let best=null,score=-Infinity;
 for(const db of [0,-.18,.18,-.36,.36])for(const dr of [0,-1.5,2,4]){
  const r=Math.max(2.5,radius+dr),a=b+db;
  const p=this.standable({x:at.x+CinderDMath.cos(a)*r,y:at.y+CinderDMath.sin(a)*r});
  if(!p||taken.some((q     )=>dist(q,p)<2))continue;
  const s=this.viewAlong(p,b,60)-Math.abs(db)*6-Math.abs(dr)*.8;
  if(s>score){score=s;best=p;}
 }
 return best;
};

/* ---- one section's update ----------------------------------------------------------------------- */

P.drillSection=function(sec     ){
 const men=this.sectionMembers(sec.key);
 if(!men.length){sec.status='NO MEN';return;}
 const node=this.commandNet?.squads?.[sec.key];
 const leader=node&&this.unitById(node.leader);
 const style=leader&&leader.officerStyle||null;
 const stance=this.stanceOf?this.stanceOf(sec.team):null;
 const teams=this.fireTeams(sec,men);
 const c=centroid(men);sec.centre=c;
 const picture=this.sectionPicture(sec.key);
 let contact=this.primaryContact(picture,c);
 /* Nothing seen, but the brief says where the enemy is (an ordered attack, a depot exercise): that is
    a SUSPECTED contact, and a section inside a rifle's reach of it moves as a section expecting
    contact — by bounds, one team covering — rather than strolling out in a wedge (Honours 2.8). It
    is never reacted to as a contact: nobody has seen anybody. */
 if(!contact&&this.briefedEnemy&&sec.task&&sec.task.type==='ATTACK'){
  let best=null;
  for(const e of this.briefedEnemy(sec.team)||[]){const d=dist(e,c);if(d<DRILL.boundAt&&(!best||d<best.d))best={x:e.x,y:e.y,d};}
  if(best)contact={x:best.x,y:best.y,time:this.time,source:'brief',suspected:true};
 }
 sec.threat=contact;
 const pressure=men.reduce((s     ,u     )=>s+u.suppression,0)/men.length;
 sec.pressure=pressure;

 /* The task: what the section was last told, as it reached the leader. A player who is holding
    this section's reins gives it tasks directly; the company commander gives the rest. */
 const order=node&&node.order;
 const task=order&&order.task||sec.initiative||null;
 if(task&&(!sec.task||sec.task.id!==task.id)){this.beginTask(sec,task,men);}
 const t=sec.task;

 /* The leader is down and nobody has taken over yet: everybody into cover and wait. */
 if(this.time<(node?.successionUntil||0)||men.some((u     )=>u.handoverUntil&&this.time<u.handoverUntil)){
  this.holdDrill(sec,men,contact,'No orders: waiting for the new section commander');sec.status='LEADER DOWN';
  return this.publishPlan(sec,men,contact,pressure);
 }

 /* New contact on the line of march. */
 /* Only on the line of march: a section already in a fire position, a defence or the assault
    itself is in contact by design. And only for a contact close enough to matter — a man seen
    four hundred metres off across open ground is reported, not reacted to. */
 /* (The line 7.31) Nor for a section moving unseen (t.quiet) that has not been fired on: it does not go to ground and
    return fire at a man it has seen, which is how to be found; it goes on low and slow, holding its fire. */
 const unseenMove=!!(t&&t.quiet)&&!men.some((u     )=>this.time-(u.shotAtAt??-99)<20||(u.suppression||0)>.15);
 const moving=['TRAVEL','BOUND'].includes(sec.drill)&&!(t&&(t.type==='WITHDRAW'||t.forced))&&!unseenMove;
 const fresh=[];
 for(const u of men)for(const id of u.seen||[])if(!sec.known.has(id)){sec.known.add(id);const e=this.entity(id);if(e&&dist(e,c)<250)fresh.push(e);}
 /* A contact is a situation, not a man: the section reacts when it comes under fire or sees the
    enemy after a spell of not having done so. Reacting to every new face while already fighting
    was a section that went to ground every fourteen seconds and never got anywhere. */
 const quietFor=this.time-(sec.lastContactAt??-99);
 const inContact=men.some((u     )=>(u.seen||[]).length)||pressure>.25;
 if(inContact)sec.lastContactAt=this.time;
 /* ...except that a new enemy close by IS a new situation, however long the section has been trading
    fire with somebody further off: an outpost opening up from the hedge beside the route is not the
    position four hundred metres away that the section was already bounding under (Honours 2.8). */
 const close=fresh.filter(e=>dist(e,c)<60).sort((a,b)=>dist(a,c)-dist(b,c))[0]||null;
 if(moving&&!sec.react&&(fresh.length||pressure>.3&&sec.drill==='TRAVEL')&&(quietFor>30||close)&&this.time-sec.reactAt>DRILL.reactCooldown&&contact){
  const span=DRILL.reactTime[1]-DRILL.reactTime[0];
  const commit=style?style.commit||1:1;
  const about=close&&quietFor<=30?close:contact;
  sec.react={until:this.time+(DRILL.reactTime[0]+this.random()*span)*clamp(commit,.6,1.6),contact:{x:about.x,y:about.y},resume:sec.drill};
  sec.reactAt=this.time;sec.drill='REACT';sec.since=this.time;
  /* Whoever saw it calls it: which way, how far, what. */
  const heading=t?CinderDMath.atan2(t.at.y-c.y,t.at.x-c.x):this.enemyBearing(sec.team,c);
  const e=fresh[0];const seer=e&&men.find((u     )=>(u.seen||[]).includes(e.id));
  if(seer)this.contactCall(sec,seer,e,heading);else if(pressure>.3)this.shout(sec,men[0],'TAKE COVER! INCOMING!','flash');
  this.log?.(sec.key+' / CONTACT',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' in contact, taking cover and returning fire.');
 }
 if(sec.drill==='REACT'){
  const r=sec.react;
  this.reactSlots(sec,men,contact||r.contact);sec.status='CONTACT';
  if(this.time>=r.until){sec.react=null;this.decideAfterContact(sec,men,teams,contact||r.contact,stance,style);}
  return this.publishPlan(sec,men,contact,pressure);
 }

 if(sec.hasty){this.hastyDrill(sec,men,teams,contact);return this.publishPlan(sec,men,contact,pressure);}
 if(!t){this.holdDrill(sec,men,contact,'No task: holding in cover');sec.status='HOLDING';return this.publishPlan(sec,men,contact,pressure);}
 this.runTask(sec,men,teams,contact,t,style,stance);
 if(t.forced&&!sec.done&&sec.phase!=='consolidate')for(const u of men)if(u.slot){u.slot.forced=true;if(u.slot.posture==='move'&&u.slot.pace==='walk')u.slot.pace='run';}
 return this.publishPlan(sec,men,contact,pressure);
};
P.runTask=function(sec     ,men     ,teams     ,contact     ,t     ,style     ,stance     ){
 switch(t.type){
  case'MOVE':this.moveDrill(sec,men,teams,contact,t);break;
  case'ATTACK':this.attackDrill(sec,men,teams,contact,t,style,stance);break;
  case'SUPPORT':this.supportDrill(sec,men,teams,contact,t);break;
  case'DEFEND':case'SECURE':this.defendDrill(sec,men,contact,t,stance);break;
  case'RESERVE':this.reserveDrill(sec,men,teams,contact,t);break;
  case'WITHDRAW':this.withdrawDrill(sec,men,teams,contact,t);break;
  case'CLEAR':   /* into default: the clearing drill where the battle has one, else hold (an empty case may fall through) */
  default:if(t.type==='CLEAR'&&this.clearDrill){this.clearDrill(sec,men,teams,contact,t);break;}
   this.holdDrill(sec,men,contact,'Holding');
 }
};

P.beginTask=function(sec     ,task     ,men     ){
 sec.task=task;sec.since=this.time;sec.bound=null;sec.route=null;sec.hasty=null;sec.assault=null;sec.phase=null;sec.harbour=null;sec.waitFrom=null;
 sec.react=null;sec.done=false;
 sec.drill=task.type==='MOVE'||task.type==='WITHDRAW'||task.type==='RESERVE'?'TRAVEL':
  task.type==='ATTACK'?'TRAVEL':task.type==='SUPPORT'?'TRAVEL':task.type==='DEFEND'||task.type==='SECURE'?'DEFEND':'HOLD';
 for(const u of men){u.boundTo=null;}
};

/* After the first few seconds down: what now. */
P.decideAfterContact=function(sec     ,men     ,teams     ,contact     ,stance     ,style     ){
 const t=sec.task;
 const resume=()=>{sec.drill=t?(t.type==='SUPPORT'||t.type==='ATTACK'||t.type==='MOVE'||t.type==='WITHDRAW'||t.type==='RESERVE'?'BOUND':'DEFEND'):'HOLD';sec.bound=null;};
 if(!t){sec.drill='HOLD';return;}
 /* Contact on the objective of an attack is the attack. Contact on the way there — an outpost over
    the route, a man in the hedge beside it — is not: it is nearer to us than to the objective, and it
    is dealt with before the section goes on past it (Honours 2.8; within seventy metres of the
    objective used to count as "on it", and a section bounded along a lane past two men firing into
    it from twenty metres). */
 if(t.type==='ATTACK'&&(dist(contact,t.at)<30||dist(contact,t.at)<dist(contact,centroid(men))*.8)){resume();return;}
 if(t.type==='WITHDRAW'||t.type==='SUPPORT'||t.type==='RESERVE'){resume();return;}
 /* An order from the player is the player's decision to have made: the section carries it out
    under fire, bounding, rather than deciding for him that it would rather do something else. */
 if(t.by==='player'||t.pressOn){resume();return;}
 const est=this.estimateNear(this.sectionPicture(sec.key),contact,30);
 const ratio=est.men?men.length/est.men:9;
 const aggression=(style?style.aggression||1:1)*(stance&&stance.attackRatio<50?1.6/stance.attackRatio:0);
 const need=DRILL.hastyRatio/Math.max(.3,aggression||0.001);
 const c=centroid(men);
 /* Fire from a long way off is not a reason to stop moving: it is a reason to move properly —
    by bounds, cover to cover, one team watching. The section only stops and waits on the
    company for an enemy close enough and strong enough to fight it where it stands. */
 const range=dist(c,contact);
 if(range>DRILL.haltWithin||est.men<Math.max(2,men.length*.5)&&range>DRILL.haltWithin*.6){resume();sec.status='MOVING UNDER FIRE';return;}
 if(aggression>0&&ratio>=need&&range<DRILL.hastyRange&&sec.pressure<.45&&!est.vehicles&&men.length>=4){
  sec.hasty={at:{x:contact.x,y:contact.y},since:this.time,phase:'fix',flank:null};
  sec.drill='HASTY';sec.since=this.time;
  this.log?.(sec.key+' / HASTY ATTACK',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+': one team fixing, the other going round.');
  return;
 }
 /* Not worth attacking off the line of march: hold where we are and let the company decide. The
    task stays; the section carries on with it when the contact has gone quiet. */
 sec.drill='HOLD';sec.holdAt=this.time;sec.status='HALTED BY CONTACT';sec.halted=true;
};

/* ---- drills --------------------------------------------------------------------------------------- */

P.holdDrill=function(sec     ,men     ,contact     ,why     ){
 /* Nothing in contact: the harbour, below. A section with no enemy in front of it used to keep every
    man on the spot he happened to be standing on — which, at the start of an operation, was a knot of
    a dozen men a metre apart on the start line, upright and in the open, for as long as nobody gave
    them anything to do. */
 if(!contact){this.harbourDrill(sec,men,why);return;}
 sec.harbour=null;
 const taken=[];
 /* A section with nothing to do but this — waiting for orders, or with none — looks further for cover and
    keeps its men apart (Field Kit 3.1). One halted in the middle of a task keeps to the ground it is on:
    its men are in the positions the task put them in, and a section that has just lost its leader does
    not go off across the compound to find new ones. */
 const idle=!sec.task;
 for(const u of men){
  /* A spot he was given a moment ago stands even if it is only a place to lie down in the open: there
     was nothing better near, and asking again every second would not have found any. */
  const keep     =u.slot&&u.slot.hold&&dist(u.slot,u)<4&&(!contact||this.protectedAt(u.slot,contact)||idle&&this.time<(u.slot.until||0))&&
   !(idle&&taken.some(t=>dist(t,u.slot)<HOLD_GAP-.5));
  let p     =keep?u.slot:null,until=keep?u.slot.until:0;
  if(!p){
   /* Cover near him; failing that, cover a bound away; failing that, flat where he is — but not on top
      of the next man: a burst that finds one of them should not find three. */
   let cov=idle?this.findCover(u,contact,u,{radius:8,taken,fire:true,spacing:HOLD_GAP}):this.findCover(u,contact,u,{radius:8,taken,fire:true});
   if(!cov&&idle)cov=this.findCover(u,contact,u,{radius:16,taken,fire:true,spacing:HOLD_GAP});
   /* flat where he is: there, not at the whole metre nearest (decided 2026-12-17: rounded, a defender in a room whose
      leader fell was posted 0.8 m away on the far side of its wall, and would have gone out of the building to it) */
   p=cov||(idle?this.spreadSpot(u,taken,HOLD_GAP):{x:u.x,y:u.y});
   if(!cov&&idle)until=this.time+8;
  }
  taken.push(p);
  setSlot(u,{x:p.x,y:p.y,posture:contact?'fire':'low',pace:'run',hold:true,until,
   fire:contact?{mode:'area',at:{x:contact.x,y:contact.y}}:{mode:'free'},face:contact||null,why});
 }
};
const HOLD_GAP=3.5;
/* The nearest place to a man that is clear of the spots already given out, by `gap` metres. */
P.spreadSpot=function(u     ,taken     ,gap     ){
 const here={x:Math.round(u.x),y:Math.round(u.y)};
 if(!taken.some((t     )=>dist(t,here)<gap))return here;
 for(let ring=1;ring<=4;ring++)for(let a=0;a<8;a++){
  const t=a*Math.PI/4+ring*.4,p={x:Math.round(u.x+CinderDMath.cos(t)*ring*1.5),y:Math.round(u.y+CinderDMath.sin(t)*ring*1.5)};
  if(p.x<3||p.y<3||p.x>this.map.w-3||p.y>this.map.h-3||this.blocked(p.x,p.y,.3))continue;
  if(!taken.some((q     )=>dist(q,p)<gap))return p;
 }
 return here;
};

/* ---- waiting: the harbour (Field Kit 3.1) -----------------------------------------------------------

   A section waiting — for orders, for its turn, for a new commander — does what any section leader
   does with men he has nothing for: gets them off their feet and out of sight, spread out so that one
   burst or one shell does not find them all, and every man watching something. The waiting place is
   where the section was when the waiting began; the men take the cover nearest a spread line across the
   way the enemy is (what the side has reported, or failing that his side of the ground), five metres or
   more apart, the gun in the middle, and in a section of five or more the last man faces back the way
   they came — nobody has told them the enemy will come from the front. The layout is kept rather than
   re-worked every second: laid again when somebody joins or leaves, when a man's cover is knocked down,
   or when the enemy is reported round to a quite different side. The player's own sections do it too
   while they wait for him: a section leader does not need to be told to get his men down. */
const HARBOUR={spacing:5,depth:1.6,search:10,gap:3.2,rear:5,moved:18,turn:.9,relay:25,wait:6,forward:4};
S.harbourModel=HARBOUR;
P.harbourDrill=function(sec     ,men     ,why     ){
 /* A man the player has given an order of his own is the player's until it is done. */
 men=men.filter((u     )=>!u.manual&&!(this.time<(u.manualUntil||0)));
 if(!men.length)return;
 /* Waiting, not pausing: a section whose orders come in a few seconds does not shake itself out first.
    Until then, each man gets down where he is. */
 if(sec.waitFrom==null||sec.harbourTask!==(sec.task&&sec.task.id)){sec.waitFrom=this.time;sec.harbourTask=sec.task&&sec.task.id;}
 if(this.time-sec.waitFrom<HARBOUR.wait){
  for(const u of men)if(!u.slot||!u.slot.hold)setSlot(u,{x:Math.round(u.x),y:Math.round(u.y),posture:'low',pace:'walk',hold:true,fire:{mode:'free'},face:null,why:why||'Holding'});
  return;
 }
 const c=centroid(men);
 let H=sec.harbour;
 /* The place is where the waiting started. Moving on — an order, a withdrawal — ends it. */
 if(!H||dist(H.at,c)>HARBOUR.moved&&dist(H.origin,c)>HARBOUR.moved){const at={x:Math.round(c.x),y:Math.round(c.y)};H=sec.harbour={origin:at,at,laid:null};}
 /* Not beside a fire: nobody lies down to wait in the heat, and the place moves off it. */
 for(const f of this.fires||[]){
  if(f.intensity<.05||dist(f,H.at)>f.r+7)continue;
  const d=dist(H.at,f)||1,ux=d>.5?(H.at.x-f.x)/d:-CinderDMath.cos(this.enemyBearing(sec.team,H.at)),uy=d>.5?(H.at.y-f.y)/d:-CinderDMath.sin(this.enemyBearing(sec.team,H.at));
  H.at=this.standable({x:f.x+ux*(f.r+10),y:f.y+uy*(f.r+10)});H.laid=null;
 }
 const face=this.faceFor?this.faceFor(sec.team,H.at):(()=>{const b=this.enemyBearing(sec.team,H.at);return{x:H.at.x+CinderDMath.cos(b)*60,y:H.at.y+CinderDMath.sin(b)*60};})();
 const b=CinderDMath.atan2(face.y-H.at.y,face.x-H.at.x);
 const ids=men.map((u     )=>u.id).join(',');
 const L=H.laid;
 const turned=L&&Math.abs(CinderDMath.atan2(CinderDMath.sin(b-L.b),CinderDMath.cos(b-L.b)))>HARBOUR.turn&&this.time-L.time>HARBOUR.relay;
 const broken=L&&men.some((u     )=>{const s=L.slots[u.id];return !s||s.id!=null&&!(this.objects[s.id]?.hp>0);});
 if(!L||L.ids!==ids||turned||broken){
  const stance=this.stanceOf?this.stanceOf(sec.team):null;
  /* (Word of command 7.380) and the spacing the section was told aloud (word-of-command.ts sec.word) */
  const per=HARBOUR.spacing*clamp(stance?stance.spacing||1:1,.8,1.8)*(sec.word&&sec.word.spread||1);
  const fx=CinderDMath.cos(b),fy=CinderDMath.sin(b),rx=-fy,ry=fx;
  const node=this.commandNet?.squads?.[sec.key];
  /* The gun in the middle, the leader next to it, the rest out to either side; the last man back. */
  const order=[...men].sort((a,c2)=>((c2.weapon==='MG')       )-((a.weapon==='MG')       )||((c2.id===node?.leader)       )-((a.id===node?.leader)       )||a.id-c2.id);
  const rear=order.length>=5?order[order.length-1]:null;
  const line=rear?order.slice(0,-1):order;
  const taken       =[],slots     ={};
  const lay=(u     ,want     ,look     )=>{
   /* Cover from the way he is watching, near his place in the line; the nearest spot to it if there is
      none — flat on the ground is the cover there is then. */
   const cov       =this.findCover(u,look,want,{radius:HARBOUR.search,taken,fire:true,spacing:HARBOUR.gap,
    forwardAtMost:{from:H.at,ux:fx,uy:fy,by:HARBOUR.forward}});
   const p     =cov||want;taken.push(p);
   slots[u.id]={x:p.x,y:p.y,id:p.id??null,look:{x:look.x,y:look.y}};
  };
  line.forEach((u,i)=>{
   const side=i===0?0:(i%2?1:-1)*Math.ceil(i/2)*per;
   /* Staggered a little in depth, so the line is not a rank a gun can walk its fire along. */
   const depth=i%2?-HARBOUR.depth:0;
   const want=this.standable({x:H.at.x+rx*side+fx*depth,y:H.at.y+ry*side+fy*depth});
   lay(u,want,{x:want.x+fx*70,y:want.y+fy*70});
  });
  if(rear){
   const want=this.standable({x:H.at.x-fx*HARBOUR.rear,y:H.at.y-fy*HARBOUR.rear});
   lay(rear,want,{x:want.x-fx*70,y:want.y-fy*70});
  }
  H.laid={ids,b,time:this.time,slots};
 }
 const S2=H.laid.slots;
 for(const u of men){
  const s=S2[u.id];if(!s)continue;
  const back=Math.abs(CinderDMath.atan2(CinderDMath.sin(CinderDMath.atan2(s.look.y-s.y,s.look.x-s.x)-b),CinderDMath.cos(CinderDMath.atan2(s.look.y-s.y,s.look.x-s.x)-b)))>2;
  const what=back?'down in cover, watching the rear':'down in cover, watching his arc';
  const lead=why&&why!=='Holding'?why.replace(/: holding in cover$/,''):'';
  setSlot(u,{x:s.x,y:s.y,posture:'low',pace:'walk',hold:true,fire:{mode:'free'},face:s.look,
   why:lead?lead+': '+what:what.charAt(0).toUpperCase()+what.slice(1)});
 }
};

P.moveDrill=function(sec     ,men     ,teams     ,contact     ,t     ){
 const to=t.at;
 const c=centroid(men);
 /* A place that has to be reached, not approached: the stair out of the house. An ordinary move
    is done within a few metres and becomes fighting positions in cover near the point — which
    for the house put the survivor behind the stairwell wall, five metres from the way out, until
    they came for him. Close to it, every man is given the point itself. */
 if(t.arrive){
  const goal=this.standable(to);
  if(dist(c,goal)<DRILL.lookahead){
   men.forEach((u     ,i     )=>{
    const p=i?this.standable({x:goal.x+(i%2?1:-1)*Math.ceil(i/2)*1.3,y:goal.y}):goal;
    setSlot(u,{x:p.x,y:p.y,posture:'move',pace:t.pace||'run',fire:{mode:'free'},face:contact||null,
     why:'Making for '+(t.label||'the objective')});
   });
   sec.drill='TRAVEL';sec.done=men.every((u     )=>dist(u,goal)<t.arrive);
   sec.status=sec.done?'ARRIVED':'MOVING';
   return;
  }
 }
 /* A section that was halted by contact carries on when it has gone quiet. */
 if(sec.drill==='HOLD'&&sec.halted){
  const quiet=!contact||this.time-contact.time>18;
  if(!quiet){this.holdDrill(sec,men,contact,'Halted by contact: waiting on the company');sec.status='HALTED BY CONTACT';return;}
  sec.halted=false;sec.drill='BOUND';
 }
 if(sec.done){this.defendDrill(sec,men,contact,{...t,type:'DEFEND',face:t.face},null,true);sec.status='IN POSITION';return;}
 const near=contact&&dist(contact,c)<DRILL.boundAt&&this.time-contact.time<30;
 /* (The line 7.31) A move to be made unseen (t.quiet, the line's "sneaking"): low and slow, no rushes and no
    bounding, which is how to be found, until the section is fired on; then it is an ordinary move under fire. The
    same rule as a withdrawal the enemy has not found (withdrawDrill below). */
 const unseen=!!t.quiet&&!men.some((u     )=>this.time-(u.shotAtAt??-99)<20||(u.suppression||0)>.15);
 /* (Pace 7.315) How the section goes, when its orders leave it to the leader: from the chance of contact on the ground
    ahead as he believes it and how long the task can wait (pace.ts), in place of bounding inside 170 m of a contact */
 const how=!unseen&&!t.forced&&t.bound!=='always'&&t.bound!=='never'&&this.paceHow?this.paceHow(sec,men,contact,t,true,!!near):null;
 const wantBound=!unseen&&!t.forced&&(t.bound==='always'||t.bound!=='never'&&(how?how.how==='bound':near));
 if(wantBound&&sec.drill!=='BOUND'){sec.drill='BOUND';sec.bound=null;}
 /* A move ordered not to bound — forced, or a dash out of a killing ground — is not turned into bounding
    by the contact drill putting the section back on its feet (Landfall 3.2). */
 if(!wantBound&&sec.drill==='BOUND'&&(unseen||t.forced||t.bound==='never'||(how?how.how!=='bound':!near&&this.time-(sec.boundSince||0)>20))){sec.drill='TRAVEL';}
 if(sec.drill==='BOUND'){sec.boundSince??=this.time;
  /* (Bound 7.347) A move may be ordered by rushes, as an assault's last forty metres are (attackDrill): its legs and their
     seconds from the task (t.rushLeg, t.rushTime), else the bound's own. The ordinary legs (26 m, or 14 or 38 to end in
     cover) are for closing on an enemy a long way off: crossing the arena's floor 47 m from six rifles the first bound
     took the 38 m leg, to a barricade six metres in front of their muzzles. */
  if(this.boundSlots(sec,teams,to,contact,{pace:t.pace==='sprint'?'sprint':'run',leg:t.rushLeg,timeout:t.rushTime})){sec.done=true;}
  sec.status='BOUNDING';}
 else{if(this.travelSlots(sec,men,to,{pace:unseen?'slow':t.pace||(how?how.pace:'walk'),trail:how&&how.gap||0,stealth:unseen,spacing:this.stanceOf?this.stanceOf(sec.team).spacing:1,why:unseen?'Moving unseen: low and slow':how?how.why.replace(/:.*/,'')+' to '+(t.label||'the ordered position'):'Moving to '+(t.label||'the ordered position')}))sec.done=true;
  sec.status=unseen?'MOVING UNSEEN':'MOVING';}
};

P.hastyDrill=function(sec     ,men     ,teams     ,contact     ){
 const h=sec.hasty;
 const target=contact&&dist(contact,h.at)<35?contact:h.at;
 const c=centroid(men);
 if(this.time-h.since>100||h.phase==='done'){sec.hasty=null;sec.drill=sec.task?'BOUND':'HOLD';sec.bound=null;return;}
 /* Fix: team A goes down where it is and puts fire on him. */
 this.lineSlots(sec,teams.A,centroid(teams.A.length?teams.A:men),target,{task:'hasty-fix',fire:{mode:'area',at:{x:target.x,y:target.y}},threat:target,
  why:'Fixing the enemy while the other team goes round',per:3.5});
 if(!h.flank){
  const dx=target.x-c.x,dy=target.y-c.y,l=Math.hypot(dx,dy)||1;
  const sides=[1,-1].map(s=>this.standable({x:target.x-dy/l*DRILL.hastyOffset*s-dx/l*6,y:target.y+dx/l*DRILL.hastyOffset*s-dy/l*6}));
  sides.sort((a,b)=>this.routeExposure(c,a,target)-this.routeExposure(c,b,target));
  h.flank=sides[0];
 }
 if(h.phase==='fix'){
  /* The flanking team bounds on its own: its own route and its own bound state, kept apart from
     the section's so that the task it was on is still there to resume. */
  h.sub??={key:sec.key,team:sec.team,bound:null,route:null,routeTo:null,routeAt:-99,threat:target};
  h.sub.threat=target;
  const done=this.boundSlots(h.sub,{A:[],B:teams.B},h.flank,target,{leg:18,covered:true});
  for(const u of teams.B)if(u.slot)u.slot.why='Going round the flank';
  if(teams.B.every((u     )=>dist(u,h.flank)<5)||done){h.phase='assault';h.at2=this.time;}
 }else if(h.phase==='assault'){
  for(const u of teams.B){
   const p=this.standable({x:target.x+(u.id%3-1)*2,y:target.y+(u.id%2?1.5:-1.5)});
   setSlot(u,{x:p.x,y:p.y,posture:'move',pace:'sprint',fire:{mode:'free'},face:target,why:'Assaulting from the flank',grenade:true});
  }
  const seen=men.some((u     )=>(u.seen||[]).some((id     )=>{const e=this.entity(id);return e&&dist(e,target)<18;}));
  if(!seen&&teams.B.some((u     )=>dist(u,target)<8)){h.clearSince??=this.time;if(this.time-h.clearSince>DRILL.clearFor)h.phase='done';}
  else h.clearSince=null;
  if(this.time-h.at2>40)h.phase='done';
 }
 sec.status='HASTY ATTACK';
};

P.supportDrill=function(sec     ,men     ,teams     ,contact     ,t     ){
 const at=t.at,target=t.target||contact||t.at;
 const c=centroid(men);
 if(!sec.phase)sec.phase='moving';
 if(sec.phase==='moving'){
  if(sec.drill==='HOLD'&&sec.halted){sec.halted=false;sec.drill='BOUND';}
  /* (Pace 7.315) the leader's judgement (pace.ts), as for a move */
  const held=!!contact&&dist(contact,c)<DRILL.boundAt;
  const how=this.paceHow?this.paceHow(sec,men,contact,t,true,held):null;
  const near=how?how.how==='bound':held;
  const arrived=near?this.boundSlots(sec,teams,at,contact):this.travelSlots(sec,men,at,{why:how?how.why.replace(/:.*/,'')+' to the fire position':'Moving to the fire position',pace:how?how.pace:undefined,trail:how&&how.gap||0});
  if(!near&&sec.drill!=='TRAVEL')sec.drill='TRAVEL';
  if(near)sec.drill='BOUND';
  if(arrived||dist(c,at)<6){sec.phase='firing';sec.firingSince=this.time;sec.drill='SUPPORT';}
  sec.status='MOVING TO FIRE POSITION';
  return;
 }
 sec.drill='SUPPORT';
 /* The fire. Area fire onto the objective's reported contacts, spread along it, and when our own
    assault is close to the objective it lifts: only aimed fire at men who can actually be seen
    and are not near our own people. */
 const lifted=this.assaultCloseTo?this.assaultCloseTo(sec.team,t.target||t.at,DRILL.lift):false;
 const picture=this.sectionPicture(sec.key);
 const onObj=picture.filter((r     )=>dist(r,target)<30&&this.time-r.time<30&&(!this.firmReport||this.firmReport(picture,r)));   // (7.325) not one man's hearing
 /* With nothing reported on the objective yet, the fire goes onto what the brief and the ground say is
    held — the edge and the windows (ai-company.js) — not into the middle of it, which nothing can see. */
 const marks=onObj.length?onObj:this.fireMarks?this.fireMarks(sec.team,target,at):[target];
 /* Each man fires on a mark he can see from his own place in the line — worked out when the line is,
    and when the marks move — and on any of them only if he can see none. */
 const pick=(u     )=>{
  const seen=sec.fireView&&sec.fireView.by[u.id];
  const pool=seen&&seen.length?seen.map((i     )=>marks[i]).filter(Boolean):marks;
  return pool[u.id%pool.length]||target;
 };
 const fire=(u     )=>{
  if(lifted)return{mode:'free',lifted:true};
  const r=pick(u);
  return{mode:'area',at:{x:r.x+(this.random()-.5)*3,y:r.y+(this.random()-.5)*3}};
 };
 /* The line faces what it is to fire on, so that the spots chosen along it are ones it can be seen from. */
 const look=marks.length?{x:Math.round(marks.reduce((s     ,m     )=>s+m.x,0)/marks.length),y:Math.round(marks.reduce((s     ,m     )=>s+m.y,0)/marks.length)}:target;
 this.lineSlots(sec,men,at,look,{task:'support:'+t.id,threat:look,per:4,
  why:lifted?'Fire lifted: our assault is on the objective':'Base of fire: keeping the objective down',fire:{mode:'free'}});
 const L=sec.line,markKey=marks.map((m     )=>Math.round(m.x/4)+':'+Math.round(m.y/4)).join(';');
 if(L&&(!sec.fireView||sec.fireView.time!==L.time||sec.fireView.key!==markKey)){
  sec.fireView={time:L.time,key:markKey,by:{}};
  for(const u of men){const s=L.slots[u.id];if(!s)continue;
   sec.fireView.by[u.id]=marks.map((m     ,i     )=>this.viewFrom(s,m,'crouch')||this.viewFrom(s,m,'stand')?i:-1).filter((i     )=>i>=0);}
 }
 for(const u of men){if(u.slot)u.slot.fire=fire(u);}
 sec.status=lifted?'FIRE LIFTED':'FIRING';
 if(sec.status==='FIRING'&&!sec.fireStart)sec.fireStart=this.time;
};
/* Whether any of this side's assaulting sections is inside `range` of a point — the signal for a
   base of fire to lift. Read from the section AI of this side, which is what a flare or a radio
   call carries. */
P.assaultCloseTo=function(team     ,at     ,range     ){
 for(const k in this.sectionAI||{}){const s=this.sectionAI[k];
  if(s.team!==team||!s.task||s.task.type!=='ATTACK'||dist(s.task.at,at)>20)continue;
  if(s.drill!=='ASSAULT'&&s.drill!=='CONSOLIDATE')continue;
  const men=this.sectionMembers(k);if(men.some((u     )=>dist(u,at)<range))return true;}
 return false;
};
/* How long a supporting section has had fire down on this objective, as the assault knows it. */
P.supportEstablished=function(team     ,task     ){
 if(!task.sbf)return null;
 const s=this.sectionAI?.[task.sbf];
 if(!s||s.team!==team||!s.task||s.task.type!=='SUPPORT')return null;
 if(s.status!=='FIRING'||!s.fireStart)return 0;
 return this.time-s.fireStart;
};

P.attackDrill=function(sec     ,men     ,teams     ,contact     ,t     ,style     ,stance     ){
 const obj=t.at,c=centroid(men);
 /* An order to go now — a raid lying at its assault position when it goes loud — skips the approach
    and the wait for fire: the men are already as close as they are going to get unseen. */
 if(!sec.phase&&t.goNow){
  sec.phase='assault';sec.assault={startMen:men.length,since:this.time,pinnedSince:null};sec.bound=null;sec.route=null;
  this.shout(sec,this.sectionLeader?.(sec.key)||men[0],'GO, GO, GO!','flash');
 }
 if(!sec.phase)sec.phase='approach';
 const fire=stance?stance.fire:1;
 if(sec.phase==='approach'){
  if(sec.drill==='HOLD'&&sec.halted){sec.halted=false;sec.drill='BOUND';}
  /* The assault position: short of the objective, on the approach, in cover from it — or where the
     order put it (a raid chooses its own, closer in the dark than a daylight attack could get). */
  if(!sec.assemblyPoint&&t.assembleAt)sec.assemblyPoint=t.assembleAt;
  if(!sec.assemblyPoint){
   const via=t.via||c;
   const dx=obj.x-via.x,dy=obj.y-via.y,l=Math.hypot(dx,dy)||1;
   /* Short of the objective by the usual distance — or, where the whole approach is shorter than
      that (a shoot house, a village street), by half of what there is (Honours 2.8). */
   const back=Math.min(DRILL.assemble[0]+this.random()*(DRILL.assemble[1]-DRILL.assemble[0]),Math.max(14,l*.5));
   const want=this.standable({x:obj.x-dx/l*back,y:obj.y-dy/l*back});
   const cov=this.findCover(men[0],obj,want,{radius:12,allowExposed:true});
   sec.assemblyPoint=cov||want;
  }
  const to=t.via&&!sec.viaDone?t.via:sec.assemblyPoint;
  const threatNear=contact&&dist(contact,c)<DRILL.boundAt;
  const arrived=threatNear?this.boundSlots(sec,teams,to,contact):this.travelSlots(sec,men,to,{why:t.via&&!sec.viaDone?'Going round by the flank':'Moving up to the assault position'});
  sec.drill=threatNear?'BOUND':'TRAVEL';
  if(arrived||dist(c,to)<7){
   if(t.via&&!sec.viaDone){sec.viaDone=true;sec.bound=null;sec.route=null;}
   else{sec.phase='assemble';sec.assembleAt=this.time;sec.bound=null;}
  }
  sec.status=t.via&&!sec.viaDone?'FLANKING':'APPROACHING';
  return;
 }
 if(sec.phase==='assemble'){
  sec.drill='ASSEMBLE';
  this.lineSlots(sec,men,sec.assemblyPoint,obj,{task:'assemble:'+t.id,threat:contact||obj,per:3,posture:'fire',
   why:'In the assault position, waiting for the fire to come down',fire:contact?{mode:'area',at:{x:contact.x,y:contact.y}}:{mode:'free'}});
  const fired=this.supportEstablished(sec.team,t);
  const ready=t.forced||(fired===null?this.time-sec.assembleAt>6:fired>=DRILL.sbfFire*fire);
  if(ready||this.time-sec.assembleAt>DRILL.assembleWait*fire){
   sec.phase='assault';sec.assault={startMen:men.length,since:this.time,pinnedSince:null};sec.bound=null;sec.route=null;
   this.log?.(sec.key+' / ASSAULT',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' going in.');
   this.shout(sec,this.sectionLeader?.(sec.key)||men[0],'ASSAULT! GO, GO, GO!','flash');
   this.commandEvent?.(sec.team,'ORDER',sec.key+' assaulting');
  }
  sec.status='ASSEMBLED';
  return;
 }
 if(sec.phase==='assault'){
  sec.drill='ASSAULT';
  const a=sec.assault;
  const press=style?style.pressOnCasualty||1:1;
  /* Broken: too many down, or everybody pinned for too long. */
  const allPinned=men.every((u     )=>u.suppression>.7);
  if(allPinned){a.pinnedSince??=this.time;}else a.pinnedSince=null;
  if(men.length<=a.startMen*(1-DRILL.assaultBreak*press)||a.pinnedSince&&this.time-a.pinnedSince>DRILL.pinnedFail*press){
   sec.phase='failed';sec.failedAt=this.time;
   this.log?.(sec.key+' / ASSAULT FAILED',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' has gone to ground short of the objective.');
   this.commandEvent?.(sec.team,'CONTACT',sec.key+' assault failed');
   return;
  }
  /* Shores 5.9. Nobody there. Rushing by teams is how a section crosses ground somebody is firing over; onto a position
     where nobody of theirs has been seen for a while, with nobody of ours under fire, it is fire and movement against
     nothing — and up a steep slope it was a section bounding three metres up and three back for a quarter of an hour,
     too slow for the clear check to catch it and never re-tasked, because a section in its assault is left to finish
     it. The leader takes them onto it at a run, and they are on it. */
  const cAt=centroid(men),dObj=dist(cAt,obj);
  /* (On sight 7.395) ...nor is it empty while one of them can see an armed man of theirs within bounding distance of
     himself, wherever that man stands: it counted only men seen within 25 m of the objective, so a section that could
     see a rifleman forty metres off its flank walked onto the position upright, saying there was nobody there, and a
     walking man does not fire past 25 m (seed 56675947: Hidde Tjepkema and Gion Ca'Torcla, 59 m to 22 m, no round). */
  const armedBy=(u     ,e     )=>!!this.onSightHas&&this.onSightHas(u)&&!e.vehicle&&
   (this.threatens?this.threatens(e):true)&&(!!e.zombie||!this.canShoot||this.canShoot(e))&&dist(u,e)<DRILL.boundAt;
  const enemyNear=men.some((u     )=>(u.seen||[]).some((id     )=>{const e=this.entity(id);return e&&e.alive!==false&&(dist(e,obj)<DRILL.emptyRadius||armedBy(u,e));}))||
   !!(contact&&this.time-(contact.time??this.time)<6&&dist(contact,obj)<DRILL.emptyRadius);
  if(enemyNear||men.some((u     )=>u.suppression>.35))a.quietSince=null;else a.quietSince??=this.time;
  const empty=a.quietSince!=null&&this.time-a.quietSince>DRILL.emptyFor;
  /* ...and an assault that has stopped gaining ground has failed, whatever it is waiting for: its company can then
     give it something else to do (ai-company.js leaves a section in its assault alone). */
  if(a.best==null||dObj<a.best-4){a.best=dObj;a.gained=this.time;}
  if(this.time-a.since>DRILL.stallAfter&&this.time-a.gained>DRILL.stallFor){
   sec.phase='failed';sec.failedAt=this.time;
   this.log?.(sec.key+' / ASSAULT STALLED',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' has stopped short of the objective and is going firm.');
   this.commandEvent?.(sec.team,'CONTACT',sec.key+' assault stalled');
   return;
  }
  if(empty){
   this.travelSlots(sec,men,obj,{why:'Nobody there: onto the position'});
   for(const u of men)if(u.slot)u.slot.why='Nobody there: onto the position';
  }else{
  /* Short rushes, one team down and firing while the other runs — or, where the order says so (a
     raid twenty-five metres off a position that is waking up), one rush the whole way in. */
  this.boundSlots(sec,teams,obj,contact||obj,{leg:t.rushLeg||DRILL.rushLeg,pace:'sprint',timeout:t.rushTime||DRILL.rushTime});
  /* An aggressive commander's assault does not go to ground for fire it can push through. */
  const push=stance&&stance.key==='aggressive'||t.forced;
  for(const u of men)if(u.slot){u.slot.grenade=true;if(push)u.slot.forced=true;u.slot.why=u.slot.posture==='move'?'Assault: rushing':'Assault: down and firing while the others rush';}
  }
  const near=men.filter((u     )=>dist(u,obj)<DRILL.onObjective+3).length;
  const seenClose=men.some((u     )=>(u.seen||[]).some((id     )=>{const e=this.entity(id);return e&&!e.vehicle&&dist(e,obj)<16;}));
  if(near>=Math.ceil(men.length/2)&&!seenClose){a.clearSince??=this.time;
   if(this.time-a.clearSince>DRILL.clearFor){sec.phase='consolidate';sec.consolidatedAt=this.time;
    this.log?.(sec.key+' / ON OBJECTIVE',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' is on the objective.');
    this.commandEvent?.(sec.team,'SITREP',sec.key+' on objective');}}
  else a.clearSince=null;
  sec.status='ASSAULTING';
  return;
 }
 if(sec.phase==='consolidate'){
  sec.drill='CONSOLIDATE';
  this.defendDrill(sec,men,contact,{...t,type:'DEFEND',id:t.id+':c'},stance,true);
  sec.status='ON OBJECTIVE';
  return;
 }
 if(sec.phase==='failed'){
  this.holdDrill(sec,men,contact,'The assault failed: in cover short of the objective');
  sec.status='ASSAULT FAILED';
 }
};

P.defendDrill=function(sec     ,men     ,contact     ,t     ,stance     ,quiet     ){
 const at=t.at;
 /* Which way to face: the reported enemy if there is any, otherwise the way the enemy is. */
 let face=t.face||null;
 const recent=contact&&this.time-contact.time<40?contact:null;
 if(t.allRound){
  this.ringSlots(sec,men,at,{task:(t.id||'defend')+':ring',threat:recent,radius:t.radius||6,fire:{mode:'free'},open:!!this.meleeFoe?.[sec.team],
   why:recent?'All-round defence: engaging':'All-round defence: watching his sector'});
  if(!quiet){sec.drill='DEFEND';sec.status=recent?'ENGAGED':'IN POSITION';}
  return;
 }
 if(recent&&dist(recent,at)<220)face=recent;
 if(!face){const b=this.enemyBearing(sec.team,at);face={x:at.x+CinderDMath.cos(b)*60,y:at.y+CinderDMath.sin(b)*60};}
 const key=(t.id||'defend')+':'+Math.round(face.x/15)+':'+Math.round(face.y/15);
 const spacing=stance?stance.spacing:1;
 if(sec.defendKey!==key){sec.defendKey=key;sec.defendSet=this.time;}
 this.lineSlots(sec,men,at,face,{task:key,threat:face,spacing,radius:10,positions:t.positions,
  fire:recent?{mode:'area',at:{x:recent.x,y:recent.y}}:{mode:'free'},
  why:recent?'Defending: engaging the reported enemy':'In a fighting position, watching his arc'});
 if(!quiet){sec.drill='DEFEND';sec.status=recent?'ENGAGED':'IN POSITION';}
};

P.reserveDrill=function(sec     ,men     ,teams     ,contact     ,t     ){
 const c=centroid(men);
 if(!sec.done){
  const how=this.paceHow?this.paceHow(sec,men,contact,t,false):null;   // (Pace 7.315) a reserve does not bound
  if(this.travelSlots(sec,men,t.at,{why:how?how.why.replace(/:.*/,'')+' into reserve':'Moving into reserve',pace:how?how.pace:undefined,trail:how&&how.gap||0})||dist(c,t.at)<6)sec.done=true;
  sec.drill='TRAVEL';sec.status='MOVING TO RESERVE';return;
 }
 sec.drill='RESERVE';
 const face=contact||(()=>{const b=this.enemyBearing(sec.team,t.at);return{x:t.at.x+CinderDMath.cos(b)*60,y:t.at.y+CinderDMath.sin(b)*60};})();
 this.lineSlots(sec,men,t.at,face,{task:'reserve:'+t.id,threat:face,per:3.5,posture:'low',why:'In reserve: under cover, ready'});
 sec.status='IN RESERVE';
};

/* Men carrying — a casualty on a drag or across the shoulders, a body, prisoners under escort — are the
   slowest thing a section has and the one thing it cannot leave. A section getting out with them goes at
   their pace, and every man not carrying is between them and the enemy, facing it: covering them back
   with fire if it is being fought, low and watching if it is not, a screen that moves when they move and
   smoke between if there is any. (Landfall 3.2: a raid came home with its prisoners and its wounded
   dragged across open ground while the rest of it was already at the edge.) */
P.screenCarriers=function(sec     ,men     ,contact     ,t     ){
 const burdened=(u     )=>u.dragging!=null||u.carryingFor!=null||!!u.bodyCarry||!!u.escortDuty;
 const carriers=men.filter(burdened);
 if(!carriers.length)return false;
 const free=men.filter((u     )=>!burdened(u)&&u.treating==null);
 if(!free.length)return false;
 const anchor=centroid(carriers);
 if(dist(anchor,t.at)<10)return false;
 const fresh=contact&&this.time-contact.time<60;
 let tx=fresh?contact.x-anchor.x:anchor.x-t.at.x,ty=fresh?contact.y-anchor.y:anchor.y-t.at.y;
 const L=Math.hypot(tx,ty)||1;tx/=L;ty/=L;
 const px=-ty,py=tx;
 const hot=!!contact&&this.time-contact.time<20&&men.some((u     )=>this.time-(u.shotAtAt??-99)<20||(u.suppression||0)>.15);
 if(hot&&!sec.smoked&&this.sectionSmoke&&this.sectionSmoke(sec.key,free,anchor,contact,t.at,'covering the men carrying'))sec.smoked=true;
 const taken       =[];
 free.forEach((u     ,i     )=>{
  const k=free.length===1?0:(i/(free.length-1)-.5)*2;
  const back=hot?7:9,lat=k*Math.min(10,3+free.length*1.6);
  let p     ={x:anchor.x+tx*back+px*lat,y:anchor.y+ty*back+py*lat};
  const cov       =contact&&this.findCover?this.findCover(u,contact,p,{radius:5,taken,fire:true}):null;
  p=cov||this.standable(p);
  taken.push(p);
  setSlot(u,{x:p.x,y:p.y,posture:hot?'fire':'low',pace:hot?'run':'walk',hold:dist(u,p)<2.5,
   fire:hot?{mode:'area',at:{x:contact.x,y:contact.y}}:{mode:'free'},face:fresh?{x:contact.x,y:contact.y}:{x:anchor.x+tx*40,y:anchor.y+ty*40},
   why:hot?'Covering the men carrying: fire on the enemy':'Screening the men carrying'});
 });
 sec.drill='WITHDRAW';sec.status=hot?'COVERING THE CARRY':'SCREENING THE CARRY';
 return true;
};

P.withdrawDrill=function(sec     ,men     ,teams     ,contact     ,t     ){
 const c=centroid(men);
 /* Breaking contact is for a section the enemy is fighting: rounds coming at it, men pinned. One the
    enemy has not found — a patrol coming back from watching a position, a section getting out before it
    is seen — does not bound, sprint and throw smoke, which is exactly how to be found. It goes back low
    and slow while it is close to them, and only stands up and walks once it is well away. A patrol that
    had not been seen used to peel back by fire teams in rushes, forty metres from a sleeping position. */
 const near=contact&&this.time-contact.time<20&&dist(contact,c)<220;
 const firedOn=men.some((u     )=>this.time-(u.shotAtAt??-99)<20||(u.suppression||0)>.15);
 const hot=near&&firedOn;
 if(dist(c,t.at)<8){sec.drill='HOLD';this.defendDrill(sec,men,contact,{...t,type:'DEFEND'},null,true);sec.status='WITHDRAWN';return;}
 if(this.screenCarriers(sec,men,contact,t))return;
 if(!hot&&(near||t.quiet)){
  sec.drill='TRAVEL';
  const close=!!(contact&&dist(contact,c)<150);
  this.travelSlots(sec,men,t.at,{pace:close?'slow':'walk',stealth:close,along:!!t.along,
   why:close?'Slipping away: low and slow, not yet seen':'Coming back, unseen'});
  sec.status='WITHDRAWING UNSEEN';
  return;
 }
 if(hot){
  /* The last of it is run. Within a bound or so of where it is going — or once bounding has stopped
     getting it anywhere — a section does not go on peeling back a few metres at a time under fire and
     flares: it gets up and goes, all of it at once, for the cover it is making for. A raid that had been
     found crawling in lay for three minutes twenty metres short of its own lines, covering itself back
     a leg at a time, and lost five men doing it. */
  if(!sec.wd||sec.wd.id!==t.id)sec.wd={id:t.id,best:Infinity,at:this.time};
  const togo=dist(c,t.at);
  if(togo<sec.wd.best-3){sec.wd.best=togo;sec.wd.at=this.time;}
  if(togo<DRILL.withdrawLeg*1.5||this.time-sec.wd.at>45){
   sec.drill='WITHDRAW';
   this.travelSlots(sec,men,t.at,{pace:'sprint',along:!!t.along,why:'Breaking contact: the last of it at a run'});
   /* A dash is not called off for a round going past: that is what it is for. */
   for(const u of men)if(u.slot)u.slot.forced=true;
   sec.status='BREAKING CONTACT';
   return;
  }
  /* Peel: the team nearest the enemy covers, the other goes back a leg to cover, and they swap. */
  sec.drill='WITHDRAW';
  if(!sec.smoked&&contact){
   /* Smoke between the section and the enemy, thrown by whoever has it — through the grenade
      model when it is loaded, so it lands where it lands and drifts with the wind. */
   if(this.sectionSmoke){if(this.sectionSmoke(sec.key,men,c,contact,t.at,'breaking contact'))sec.smoked=true;}
   else{const smoker=men.find((u     )=>u.smokeCharges>0);
    if(smoker){smoker.smokeCharges--;
     this.smokeAdd('HC',(c.x+contact.x)/2,(c.y+contact.y)/2,{disc:{x:(c.x+contact.x)/2,y:(c.y+contact.y)/2,r:4.5,life:20},team:smoker.team,thrower:smoker,threat:contact});
     sec.smoked=true;if(this.metrics)this.metrics.smokes++;}}
  }
  this.boundSlots(sec,teams,t.at,contact,{leg:DRILL.withdrawLeg,pace:'run'});
  for(const u of men)if(u.slot)u.slot.why=u.slot.posture==='move'?'Breaking contact: moving back':'Breaking contact: covering the other team back';
  sec.status='BREAKING CONTACT';
 }else{
  sec.drill='TRAVEL';
  this.travelSlots(sec,men,t.at,{pace:'run',along:!!t.along,why:'Withdrawing'});
  sec.status='WITHDRAWING';
 }
};

/* ---- publishing ---------------------------------------------------------------------------------

   The section's state as everybody else reads it — the interface, the radio voices, the other
   files that ask "is this section withdrawing". Same shape the old plan record had. */
P.publishPlan=function(sec     ,men     ,contact     ,pressure     ){
 const t=sec.task;
 if(sec.noWayHeld===this.time)sec.status='NO WAY';   // (Pace 7.315) held short of water it cannot cross
 const node=this.commandNet?.squads?.[sec.key];
 const squad=(this.squads||[]).find((s     )=>s.key===sec.key);
 /* What the section is doing, in the planner's vocabulary: the task it is carrying out, and for
    an attack, which part of it. How it is moving at this instant is the drill, reported
    separately. */
 const state=sec.drill==='REACT'?'REACT':sec.drill==='HASTY'?'ASSAULT':
  sec.drill==='WITHDRAW'||t&&t.type==='WITHDRAW'?'WITHDRAW':
  t&&t.type==='SUPPORT'?'SUPPRESS':
  t&&t.type==='ATTACK'?(sec.phase==='consolidate'||sec.phase==='hold'?'SECURE':sec.phase==='failed'?'DEFEND':t.via&&!sec.viaDone?'FLANK':'ASSAULT'):
  t&&t.type==='CLEAR'?'ASSAULT':
  t&&t.type==='MOVE'?(sec.done?'DEFEND':'ADVANCE'):
  DRILL_STATE[sec.drill]||'DEFEND';
 const old=this.plans[sec.key];
 const reason=(t?t.reason||'':'No task')+(sec.status?' — '+sec.status.toLowerCase():'');
 const plan={state,reason,drill:sec.drill,status:sec.status,task:t?{type:t.type,id:t.id,by:t.by,label:t.label}:null,
  center:sec.centre,pressure,morale:men.reduce((s     ,u     )=>s+(u.morale??1),0)/men.length,contact:contact||null,
  goal:t?{x:t.at.x,y:t.at.y}:sec.centre,objective:t?.objectiveId??null,team:sec.team,type:squad?.type,
  since:old&&old.state===state?old.since:this.time,leader:node?.leader,link:node?.link||'lost',
  reports:node?node.reports.length:0,phase:sec.bound?(sec.bound.moving==='A'?0:1):0,stance:this.stances?.[sec.team],
  options:[]};
 if(old?.state!==state){this.metrics&&this.metrics.planChanges++;this.commandEvent?.(sec.team,'DECISION',sec.key+': '+state+' — '+reason);}
 this.plans[sec.key]=plan;
 for(const u of men){u.plan=state;u.reason=reason;u.tacticalRole=u.slot&&u.slot.posture==='move'?'MOVE':'COVER';}
};

/* ---- a man pinned in the open ---------------------------------------------------------------------

   The man himself can only go flat and crawl for a fold in the ground (ai-soldier.js). What gets him
   out when there is none is his section: somebody puts smoke between him and the gun, and every
   rifle that is not moving puts its fire on the gun, so that its gunner has something to think about
   other than the man lying in front of him. Once the smoke is up he can move (the reflex sees it),
   and the section's covering fire stays on the gun until he is out or the smoke is gone.

   Asked after the drill has written everybody's place, so it changes only where the fire goes and
   who throws, never where a man is sent: the drill still decides whether the section is attacking,
   holding or getting out. */
const PINNED={
 recent:12,            // seconds: the gun that pinned him is a current threat for this long
 reach:70,             // metres: section members this far from him can help with fire
 smokeWait:9,          // seconds a thrown smoke is given to build before another goes into the gap
 announceEvery:25      // seconds between the section calling it
};
S.pinnedDrillModel=PINNED;
/* The 6.2 review — 6.1'S GUNFIGHT DRILLS STAND ASIDE AGAINST THE INFECTED (S.infectedDrillsModel). Drills written for a fight
   with guns ran against things that have none, and the log said so: "MAN DOWN IN THE OPEN ... smoke going down in front
   of him, and fire onto the gun that has him pinned" (no gun: he was "pinned" by his own stress); engineers digging
   "hasty cover facing the enemy reported 85 m to the north" while their section lay up quiet; "down under the shellfire,
   waiting for it to lift" with no shellfire (a grenade or a bloater burst near him); the siege's command posture
   flipping between 0 % and 200 % of "the other side's effective strength" every half minute; every put-down logged as a
   man killed in action under the name the enemy roll gave the body; and a staged sergeant's line flipping to "moving
   before the covering fire is set" every nine seconds for an hour. In a battle whose enemy is the infected (the town's
   missions, FIRST NIGHT, the siege, the House) these stand aside, each where it lives: this drill (here), the works
   during a lie-up or a quiet team's task (engineering.js), the stay-down under bursts (explosions.js), the posture
   (reorganisation.js), the put-down's line (zbody.js: as the person it was, when the town knows who that was, else not
   at all); and a police officer's own job keeps its line (experience.js). S.infectedDrillsModel.on is the switch
   (S.livingSwitches): off, as before. */
const DRILLS={on:true,stats:{works:0,stayDown:0,putDown:0,labels:0}};
S.infectedDrillsModel=DRILLS;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('infectedDrillsModel'))L.push('infectedDrillsModel');}
P.infectedDrillsAside=function(){return DRILLS.on&&(!!this.outbreak||this.mode==='survival');};
P.coverPinned=function(sec     ){
 if(this.infectedDrillsAside()){sec.coveringPinned=null;return null;}
 const men=this.sectionMembers(sec.key).filter((u     )=>u.alive&&!u.incapacitated&&!u.vehicle);
 sec.coveringPinned=null;
 if(men.length<2)return null;
 let worst=null,gun=null,score=-Infinity;
 for(const u of men){
  if(!u.pinned)continue;
  const th=this.soldierThreat(u);
  if(!th||this.time-th.time>PINNED.recent)continue;
  /* Flat behind something, he is where he should be until it eases. It is the man the gun can
     still see lying down who needs the section. */
  if(this.protectedAt(u,th,'prone'))continue;
  const s=u.suppression*2-dist(u,th)/200;
  if(s>score){score=s;worst=u;gun=th;}
 }
 if(!worst)return null;
 const at={x:gun.x,y:gun.y};
 /* (Heard twice 7.325) The section's fire goes onto the gun where it was seen or heard twice: a pinned man under the
    cracks takes the gun to be where a crack seemed to come from, beside him, often among his own section (7.310). On a
    guess he still gets his smoke; the fire waits for the gun to be placed. */
 const firm=!gun.once&&(!this.firmReport||this.firmReport(this.sectionPicture(sec.key),{...gun,by:gun.by??worst.id}));
 const name=this.ensurePerson?.(worst)?.name||'the man in front';
 sec.coveringPinned={id:worst.id,gun:at,since:sec.coveringPinned?.since??this.time};
 /* Smoke. He is the nearest man to where it needs to be, and a man flat on the ground can still
    get a grenade out; otherwise whoever of the section can reach the spot. */
 /* A grenade takes a couple of seconds to land and the cloud as long again to build, so a smoke
    already thrown for him is given that long before anybody throws another into the same gap. */
 if(this.smokeAlready&&this.screenPoint&&!this.smokeAlready(worst,at)&&this.time>=(sec.pinnedSmokeAt||0)){
  const spot=this.screenPoint(worst,at,worst);
  let done=false;
  this.initGrenades?.(worst);
  if(this.throwGrenade&&this.grenadeCount?.(worst,'SMOKE')>0&&worst.suppression<.97&&this.time>=(worst.grenadeAt||0)&&
   this.throwGrenade(worst,spot,'SMOKE')){
   done=true;worst.intent='Smoke: screening himself from the gun';
  }
  if(!done&&this.sectionSmoke)done=this.sectionSmoke(sec.key,men.filter((u     )=>u!==worst),worst,at,worst,'screening '+name+', pinned in the open');
  if(done)sec.pinnedSmokeAt=this.time+PINNED.smokeWait;
  if(done&&this.time>=(sec.pinnedCallAt||0)){
   sec.pinnedCallAt=this.time+PINNED.announceEvery;
   this.log?.(sec.key+' / MAN DOWN IN THE OPEN',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+
    ': smoke going down in front of '+name+(firm?', and fire onto the gun that has him pinned.':'.'));
  }
 }
 /* Fire. Men in a fire position put it on the gun; men who are moving keep moving, and an order to
    hold fire (a decided battle, an assault going in) stands. A man who can see the gunner shoots
    at him whatever this says — this is for the men who cannot, laying their fire where he is. */
 for(const u of men){
  if(!firm)break;
  if(u===worst||u.pinned||!u.slot)continue;
  if(u.slot.posture==='move')continue;
  if(u.slot.fire&&(u.slot.fire.mode==='hold'||u.slot.fire.lifted))continue;
  if(dist(u,worst)>PINNED.reach)continue;
  u.slot.fire={mode:'area',at:{x:at.x,y:at.y}};
  u.slot.why='Covering fire: keeping the gun off '+name;
 }
 return sec.coveringPinned;
};
const drillOne=P.drillSection;
P.drillSection=function(sec     ){
 const r=drillOne.call(this,sec);
 this.coverPinned(sec);
 return r;
};

/* ---- stepping ------------------------------------------------------------------------------------- */

P.stepSections=function(){
 if(!this.squads)return;
 for(const squad of this.squads){
  if(squad.destroyed)continue;
  const sec=this.sectionState(squad.key);
  if(this.time<sec.next)continue;
  sec.next=this.time+DRILL.cadence+(squad.index||0)%4*.07;
  /* A section of the player's waiting for him to say something is still led by its own section
     leader in the one thing nobody needs telling: it gets down into cover, spread out and watching
     (the harbour), and answers fire from there. Everything else waits for the order. */
  sec.waiting=!this.sectionUnderAI(squad.key,squad.team)&&!this.sectionHasTask(squad.key);
  /* A scene staged man by man (a bench test, a lab) says so, and its men are left where they were put. */
  if(sec.waiting&&this.sectionInitiative===false)continue;
  this.drillSection(sec);
 }
};
/* A section with a task is drilled whoever gave the task: the player's orders to his own sections
   are tasks too, executed by the same drills. */
/* Whether a man's section is somewhere it can spare him for work — digging, building — rather than
   moving or fighting through something. */
P.sectionAllowsWork=function(u     ){const s=this.sectionAI?.[u.squad];return !s||!s.task||['DEFEND','HOLD','RESERVE','CONSOLIDATE'].includes(s.drill);};
/* (The sand table 7.406) The place a man was given to fight from, if he was given one. An order to defend may name its
   places (the holes of a dug position, a house's windows, the spots a map's maker stood a group in) and lineSlots gives
   each man his. A line worked out from the cover there is the section's own choosing, and is not this. */
P.placeGiven=function(u     ){const s=this.sectionAI?.[u.squad],t=s&&s.task,p=u.slot;return t&&t.type==='DEFEND'&&t.positions&&t.positions.length&&p&&p.task===s.defendKey?p:null;};
P.sectionHasTask=function(key     ){const n=this.commandNet?.squads?.[key];return !!(n&&n.order&&n.order.task);};
/* (7.380) reinsOf answers 'auto' for any side the player does not hold, red's included */
P.sectionUnderAI=function(key     ,team     ){return !this.reinsOf||this.reinsOf(key,team)==='auto';};

P.setup=function(){setup.call(this);this.sectionAI={};};
P.step=function(dt     ){
 if(this.result)return;
 if(!this.aiAuthoredScene?.())this.stepSections();
 step.call(this,dt);
};
})();
