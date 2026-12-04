/* GENERATED from src/wing-exercises.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Wing 4.8 — continuation, fought.

   The school after selection (selection.js) is four weeks, and every one of them is something the men do on
   the ground, fought out by the simulation with them in it as themselves, kept, and watchable:

     THE KILLING HOUSE  Pairs through the depot's shoot house with live rounds against the clock, armed figures
                        and unarmed ones in the rooms (drills.js): cleared or not, how long, how many armed
                        figures down, any round in a man who was not a threat. In the drill book.
     THE STALK          Across the training area by day onto two of the directing staff lying on the copse with
                        binoculars: to a firing position inside seventy metres of them without being seen, a shot
                        — a blank, and a flash they can see — and then the staff are told where to look, and given
                        fifteen seconds to find him. Seen on the way in is failed; found after the shot is failed;
                        neither is passed. The stalker is covert the way an operator on a task is (extraction.js):
                        the observers' certainty about him leaks away by his fieldcraft and how low he is, and the
                        shot ends it.
     AGAINST THE ODDS   The course by night with its goggles against a platoon of the depot's recruits holding the
                        copse in the enemy's kit — the enemy's share of goggles, the enemy's rifles — with marking
                        rounds: an ordinary bout of the depot's (mode-exercise.js), four against three times as
                        many.
     THE HUNTER FORCE   Unarmed and without goggles, by night, from one side of the training area to a rendezvous
                        on the other, with the recruits out in lines sweeping it and closing on anybody they see.
                        Caught is touched. Most are caught; the ones who are not are the point.

   The enemy party is the depot's recruits, from the classes far enough on to be useful at it: the recruits get
   a night of it as well, which is what they are for. Where there is no class far enough on, the module is
   decided on paper and says so.

   Figures are plausible values for a training establishment, not measurements. Determinism: each fight is
   seeded from the campaign and the course and fought at the depot's step, so the one launched to be watched
   is the one that was fought. */
(function(root){
'use strict';

const WX={
 stalk:{limit:1200,firing:68,set:8,after:12,binoculars:1.3,told:1.6,observers:2,glance:.35},
 hunted:{limit:900,catchAt:2.6,chaseFor:40,pace:1.3,run:2.5,bands:[58,98,134],hunters:[8,14],
  /* The man on the run: how wide a hunter's look is, how far off it matters, how close one walking his way
     makes him lie still whether he can see him or not, and how close they are before he goes flat. */
  glance:.5,watch:45,coming:22,crawlNear:30},
 odds:{limit:900,enemy:[9,12]},
 /* The recruits who make the enemy party: a class this far into its course at least. */
 enemyFrom:5
};
function hash(s     ){let n=2166136261;for(const ch of String(s)){n^=ch.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
const SKILLS=['marksmanship','handling','acquisition','observation','discipline','fieldcraft','composure'];

/* ==== the battle ================================================================================== */

const Sim=root.CinderSim;
if(Sim){
 const {Simulation:S,dist,clamp}=Sim,P=S.prototype;
 S.wingExerciseModel=WX;
 const baseSetup=P.setup,baseStep=P.step,baseResolve=P.resolveObjectives,baseThink=P.thinkUnit,baseObserve=P.observationFactor,
  baseShoot=P.shoot,baseBreak=P.checkBreakOff,baseCulm=P.checkCulmination,baseAfter=P.aftermathApplies,baseSurr=P.resolveSurrender,
  baseMelee=P.updateMelee,baseIssue=P.grenadeIssue,baseFlare=P.sectionFlare;

 function dress(sim     ,u     ,man     ,experience     ){
  const p=sim.ensurePerson(u);
  if(!p)return;
  p.name=man.name;p.experience=experience||'Recruit';p.serviceMonths=man.serviceMonths||0;
  if(man.portraitKey)p.portraitKey=man.portraitKey;
  if(man.skills)p.skills={...p.skills,...man.skills};
  p.skillsAtStart=p.skills?{...p.skills}:null;
  if(man.traits)p.traits={...p.traits,...man.traits};
  p.quirks=[];
  p.training=sim.skillAverage?sim.skillAverage(p):(p.training||.5);
 }
 function spot(sim     ,want     ,taken     ){
  let p=sim.standable?sim.standable(want):want;
  for(let k=0;(sim.blocked(p.x,p.y,.35)||taken.some((q     )=>dist(q,p)<1.1))&&k<60;k++){
   const a=k*2.4,d=.8+k*.2;
   p=sim.standable?sim.standable({x:want.x+CinderDMath.cos(a)*d,y:want.y+CinderDMath.sin(a)*d}):{x:want.x+CinderDMath.cos(a)*d,y:want.y+CinderDMath.sin(a)*d};
  }
  taken.push(p);return p;
 }

 P.setup=function(){
  baseSetup.call(this);
  this.wingEx=null;
  const W=S.settings&&S.settings.wing;
  if(W&&S.settings.scenario==='wing'&&this.mode==='skirmish')this.applyWing(W);
  /* A bout of the Wing's: goggles issued side by side, after the armies have issued theirs (factions.js). */
  const ex=S.settings&&S.settings.exercise;
  if(this.exercise&&ex&&ex.goggles)for(const u of this.units){
   if(u.vehicle)continue;
   const g=ex.goggles[u.team]??0;
   u.nightSight=g>=1||(g>0&&(hash('nvg:'+u.id+':'+(ex.id||''))%1000)/1000<g);
  }
 };

 /* The men onto the ground: ours from the generated pool of one side, theirs from the other, each himself;
    everybody else off it. */
 P.applyWing=function(W     ){
  const taken       =[];
  const pool=(t     )=>this.units.filter((u     )=>u.team===t&&!u.vehicle&&!u.zombie&&!u.editorRemoved);
  const ours=pool(0),theirs=pool(1);
  const usedUnits       =[];
  const put=(list     ,rows     ,team     )=>rows.map((row     ,i     )=>{const u=list[i];if(!u)return null;usedUnits.push(u);return{u,row};}).filter(Boolean);
  const men=put(ours,W.men,0);
  const other=put(theirs,W.kind==='stalk'?W.observers:W.hunters,1);
  this.units=usedUnits;
  this.units.forEach((u     ,i     )=>{u.id=i;});
  const keys=new Set(this.units.map((u     )=>u.squad));
  this.squads=this.squads.filter((q     )=>keys.has(q.key));
  this.vehicles=[];this.transports=[];
  this.scenario='wing';
  const X     ={kind:W.kind,id:W.id||null,label:W.label||'',men:{},theirs:{},results:{},done:false,duration:0};
  this.wingEx=X;
  for(const {u,row} of men){
   dress(this,u,row,'Operator');
   Object.assign(u,{covert:true,isOperator:true,manual:true,roe:'hold',posture:'crouch',wingMan:true,path:[],goal:null,slot:null,
    morale:1,suppression:0,stanceOrder:'auto'});
   u.nightSight=W.kind==='hunted'?false:!!u.nightSight;
   u.grenadeLoad=null;u.grenades=undefined;u.flareKit={};
   X.men[u.id]={key:row.id,name:row.name,state:'GOING',at:null,closest:Infinity};
  }
  for(const {u,row} of other){
   dress(this,u,row,W.kind==='stalk'?'Veteran':'Recruit');
   Object.assign(u,{manual:true,roe:'hold',path:[],goal:null,slot:null,morale:1,suppression:0,wingTheirs:W.kind==='stalk'?'observer':'hunter'});
   u.grenadeLoad=null;u.grenades=undefined;u.flareKit={};
   X.theirs[u.id]={name:row.name};
  }
  const M=this.map;
  if(W.kind==='stalk'){
   /* The staff on the forward slope of the copse, kneeling, looking west down the training area with their
      binoculars. Lying behind the trench parapet, as first placed, they could see nothing over it at all. */
   const op={x:127,y:56};
   other.forEach(({u}     ,i     )=>{const p     =spot(this,{x:op.x,y:op.y+(i?4:-4)},taken);Object.assign(u,{x:p.x,y:p.y,posture:'crouch',angle:Math.PI,stanceOrder:'crouch'});});
   X.op=op;
   /* Each stalker from his own start on the west edge. Before he moves he reads the ground: where he can
      shoot from — inside seventy metres, with a line on them from the ground — and how to get there seen as
      little as possible, the sunken lane, the hedges, the farm, the fold behind the start line. A better
      stalker looks at more of it before he chooses (his fieldcraft), and so finds better ground. The
      perception he is then crawling past is the battle's own, and in the open in daylight it finds a man in
      seconds: the stalk is won on the ground chosen, as stalks are. */
   const lanes=men.length;
   const eyes=other.map(({u}     )=>u);
   men.forEach(({u}     ,i     )=>{
    const y=clamp(M.h*(.15+.7*(lanes>1?i/(lanes-1):.5)),8,M.h-8);
    const p     =spot(this,{x:7,y},taken);
    Object.assign(u,{x:p.x,y:p.y,angle:0});
    const craft=(this.ensurePerson(u)?.skills?.fieldcraft)??.6;
    const plan     =this.stalkPlan(u,op,eyes,craft,taken);
    X.men[u.id].fire=plan.fire;X.men[u.id].start=p;X.men[u.id].route=plan.route;X.men[u.id].leg=0;X.men[u.id].seenOfRoute=plan.exposure;
   });
  }else{
   /* The rendezvous on the far side; the hunters out in lines across the ground between. */
   X.rv={x:M.w-8,y:M.h/2};
   const per=Math.ceil(other.length/WX.hunted.bands.length);
   other.forEach(({u}     ,i     )=>{
    const band=Math.floor(i/per),k=i%per;
    const bx=WX.hunted.bands[band%WX.hunted.bands.length]+(k%2?3:-3);
    const y=clamp(M.h*(.12+.76*((k+.5)/per)),6,M.h-6);
    const p     =spot(this,{x:bx,y},taken);
    Object.assign(u,{x:p.x,y:p.y,angle:Math.PI,posture:'stand',hunterBand:band,sweepTo:(k%2)?6:M.h-6,sweepX:bx});
   });
   men.forEach(({u}     ,i     )=>{
    const p     =spot(this,{x:6,y:clamp(M.h/2+(i-(men.length-1)/2)*7,6,M.h-6)},taken);
    Object.assign(u,{x:p.x,y:p.y,angle:0});
    /* Each goes his own way across: the course splits up, as men on the run do. */
    X.men[u.id].via={x:M.w*.55,y:clamp(M.h*(.12+.76*(men.length>1?i/(men.length-1):.5)),8,M.h-8)};
   });
   X.chase={};
  }
  this.covertWork=(this.covertWork||0)+1;
  this.operationLimit=W.kind==='stalk'?WX.stalk.limit:WX.hunted.limit;
  this.rebuildSpatial?.();
  this.resetCommandNet?.();
  this.log('WING',W.kind==='stalk'?'The stalk: '+men.length+' men from the west edge onto two of the staff on the copse with binoculars. Seen is failed.'
   :'The hunter force: '+men.length+' men on the run across the training area to the rendezvous, '+other.length+' recruits out looking for them.');
 };

 /* What a stalker can see of where he would be seen from: sample points along a way, lying down, each
    weighted by how near the eyes are to it. */
 P.stalkExposure=function(points     ,eyes     ){
  let seen=0,n=0;
  for(const p of points){
   n++;
   const at={x:p.x,y:p.y,posture:'prone'};
   for(const e of eyes)if(this.sight(e,at)){seen+=1/(.45+dist(e,p)/150);break;}
  }
  return n?seen/n:0;
 };
 function along(a     ,b     ,step     ){const d=dist(a,b),k=Math.max(1,Math.ceil(d/step)),out=[];for(let i=1;i<=k;i++)out.push({x:a.x+(b.x-a.x)*i/k,y:a.y+(b.y-a.y)*i/k});return out;}
 /* What the eyes can see of the training area, lying down: a four-metre grid, once a stalk — finer than the
    sunken lane is wide, or a route along it cuts its corners over the crest. */
 const CELL=4;
 P.stalkGround=function(eyes     ){
  if(this._stalkGround)return this._stalkGround;
  const M=this.map,nx=Math.ceil(M.w/CELL),ny=Math.ceil(M.h/CELL),seen=new Float32Array(nx*ny),open=new Uint8Array(nx*ny);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const p={x:Math.min(M.w-2,i*CELL+CELL/2),y:Math.min(M.h-2,j*CELL+CELL/2)};
   open[j*nx+i]=this.blocked(p.x,p.y,.6)?0:1;
   seen[j*nx+i]=this.stalkExposure([p],eyes);
  }
  return this._stalkGround={nx,ny,seen,open};
 };
 /* How a stalker reads the ground. Dead ground is dead ground to anybody, but how far he will go round to
    stay in it, and how often he misreads a fold for cover that is not, are his fieldcraft: the best go a
    long way round and are rarely wrong; the worst take the short way and believe the ground hides them. */
 P.stalkPlan=function(u     ,op     ,eyes     ,craft     ,taken     ){
  const M=this.map,F=WX.stalk.firing,G=this.stalkGround(eyes);
  const skill=clamp(craft,0,1);
  const weigh=6+skill*34;
  const misread=new Float32Array(G.nx*G.ny);
  for(let k=0;k<misread.length;k++)misread[k]=clamp(G.seen[k]+(this.random()-.5)*(1-skill)*1.2,0,2);
  const cellOf=(p     )=>({i:clamp(Math.floor(p.x/CELL),0,G.nx-1),j:clamp(Math.floor(p.y/CELL),0,G.ny-1)});
  const centre=(k     )=>({x:Math.min(M.w-2,(k%G.nx)*CELL+CELL/2),y:Math.min(M.h-2,Math.floor(k/G.nx)*CELL+CELL/2)});
  /* The least seen way from where he is to every cell, as he reads it. */
  const from=cellOf(u),start=from.j*G.nx+from.i;
  const cost=new Float64Array(G.nx*G.ny).fill(Infinity),prev=new Int32Array(G.nx*G.ny).fill(-1),done=new Uint8Array(G.nx*G.ny);
  cost[start]=0;
  for(;;){
   let k=-1,best=Infinity;
   for(let q=0;q<cost.length;q++)if(!done[q]&&cost[q]<best){best=cost[q];k=q;}
   if(k<0)break;
   done[k]=1;
   const i=k%G.nx,j=Math.floor(k/G.nx);
   for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
    if(!di&&!dj)continue;
    const a=i+di,b=j+dj;if(a<0||b<0||a>=G.nx||b>=G.ny)continue;
    const n=b*G.nx+a;if(!G.open[n]||done[n])continue;
    const len=(di&&dj?1.414:1)*CELL;
    const c=cost[k]+len*(1+weigh*misread[n]);
    if(c<cost[n]){cost[n]=c;prev[n]=k;}
   }
  }
  /* Where to shoot from: a cell inside the distance with a line on them lying down, the cheapest to reach —
     which is a cell with dead ground up to it — and the least seen to lie in. */
  let fire=null,fc=Infinity;
  for(let k=0;k<cost.length;k++){
   if(!Number.isFinite(cost[k]))continue;
   const p=centre(k),d=Math.min(...eyes.map((e     )=>dist(e,p)));
   if(d>F||d<F*.55)continue;
   if(!eyes.some((e     )=>this.sight({x:p.x,y:p.y,posture:'prone'},e)))continue;
   /* ...and not where another man is already going to lie: three in one fold are three found together. */
   const crowd=(this._stalkFires||[]).reduce((n     ,q     )=>n+(dist(q,p)<14?1:0),0);
   const c=cost[k]+weigh*misread[k]*CELL*4+crowd*400;
   if(c<fc){fc=c;fire=k;}
  }
  const at=fire!=null?centre(fire):{x:op.x-F,y:op.y};
  (this._stalkFires??=[]).push(at);
  const firePoint=spot(this,at,taken);
  const route       =[];
  for(let k=fire;k!=null&&k>=0&&k!==start;k=prev[k])route.unshift(centre(k));
  /* Every cell where the way turns; the last is the firing point itself. */
  const thin=route.filter((p,i)=>{if(i===0||i===route.length-1)return true;const a2     =route[i-1],c2     =route[i+1];return Math.sign(p.x-a2.x)!==Math.sign(c2.x-p.x)||Math.sign(p.y-a2.y)!==Math.sign(c2.y-p.y);});
  thin.push(firePoint);
  let pts       =[],last={x:u.x,y:u.y};for(const w of thin){pts=pts.concat(along(last,w,5));last=w;}
  return{fire:firePoint,route:thin,exposure:Math.round(this.stalkExposure(pts,eyes)*100)/100};
 };

 /* Whether any of these men has his eyes on him: head pointed within the glance of him, and a line to him. */
 P.lookedAtBy=function(u     ,eyes     ,glance     ){
  const cg=CinderDMath.cos(glance||WX.stalk.glance);
  return eyes.some((o     )=>{if(!o||!o.alive)return false;const dx=u.x-o.x,dy=u.y-o.y,d=Math.hypot(dx,dy)||1;
   return(dx*(o._hx??CinderDMath.cos(o.angle||0))+dy*(o._hy??CinderDMath.sin(o.angle||0)))/d>=cg&&this.sight(o,u);});
 };
 /* The staff are looking hard, with binoculars; and harder still where they have just been told to look. */
 if(baseObserve)P.observationFactor=function(u     ){
  const f=baseObserve.call(this,u);
  if(!u||!this.wingEx)return f;
  if(u.wingTheirs==='observer')return f*WX.stalk.binoculars*(this.time-(u.toldAt??-99)<WX.stalk.after?WX.stalk.told:1);
  return f;
 };
 /* Theirs look, and the hunters walk; nobody here thinks for them but this file. */
 P.thinkUnit=function(u     ){
  if(u&&this.wingEx&&(u.wingTheirs||u.wingMan)){
   /* ...but their eyes are their own (senses.js): where each is looking, and the dark coming on. Skipping
      that left the staff staring due west for a whole stalk, and a man due west of them could never move. */
   if(u.alive){this.perceive?.(u);this.stepAdaptation?.(u);this.attend?.(u);}
   return;
  }
  return baseThink.call(this,u);
 };
 /* A blank, on the stalk: the flash and the report, and the end of being hard to see. */
 P.shoot=function(u     ,target     ){
  if(this.wingEx&&u&&u.wingMan)return;
  return baseShoot.apply(this,arguments);
 };
 if(baseBreak)P.checkBreakOff=function(){if(this.wingEx)return;return baseBreak.apply(this,arguments);};
 if(baseCulm)P.checkCulmination=function(){if(this.wingEx)return;return baseCulm.apply(this,arguments);};
 if(baseAfter)P.aftermathApplies=function(){return this.wingEx?false:baseAfter.call(this);};
 if(baseSurr)P.resolveSurrender=function(){if(this.wingEx)return;return baseSurr.call(this);};
 if(baseMelee)P.updateMelee=function(dt     ){if(this.wingEx)return;return baseMelee.call(this,dt);};
 if(baseIssue)P.grenadeIssue=function(u     ){const load=baseIssue.call(this,u);if(this.wingEx)for(const k in load)load[k]=0;return load;};
 if(baseFlare)P.sectionFlare=function(sec     ){if(this.wingEx)return null;return baseFlare.call(this,sec);};

 /* A man walking somewhere along a route: the hunters. The next stretch of it worked out, not the whole way,
    and a way not found — or a step into something — is an answer that stands for a moment: asked again
    every frame, a dozen hunters sweeping the far side of the area ran the search out of room thirty times
    a second each, and an exercise of fifteen minutes took two of wall time. */
 const REACH=60;
 function walk(sim     ,u     ,to     ,pace     ,dt     ){
  const far=dist(u,to);
  if(((!u.path||!u.path.length)&&sim.time>=(u.noWalkRoute||0))||sim.time>(u.walkRoute||0)||dist(u.walkFor||{x:1e5,y:1e5},to)>4){
   u.walkRoute=sim.time+3;u.walkFor={x:to.x,y:to.y};
   const goal=far>REACH?{x:u.x+(to.x-u.x)*REACH/far,y:u.y+(to.y-u.y)*REACH/far}:to;
   /* Across open ground a man walks straight at it: the route-finder is for when something is in the way. */
   const d=dist(u,goal),n=Math.ceil(d/1.5);let clear=true;
   for(let i=1;i<=n&&clear;i++){const t=i/n;if(sim.blocked(u.x+(goal.x-u.x)*t,u.y+(goal.y-u.y)*t,.3))clear=false;}
   u.path=clear?[{x:goal.x,y:goal.y}]:sim.pathTo?sim.pathTo(u,goal):[];
   u.noWalkRoute=u.path.length?0:sim.time+2;
  }
  const next=u.path&&u.path[0]||to;
  const step=Math.min(dist(u,next),pace*dt);
  if(step<.01){if(u.path&&u.path.length)u.path.shift();return dist(u,to)<1.5;}
  const a=CinderDMath.atan2(next.y-u.y,next.x-u.x),nx=u.x+CinderDMath.cos(a)*step,ny=u.y+CinderDMath.sin(a)*step;
  if(!sim.blocked(nx,ny,.3)){u.x=nx;u.y=ny;u.angle=a;}
  else{u.path=[];u.noWalkRoute=sim.time+.8;}
  if(u.path&&u.path.length&&dist(u,u.path[0])<.9)u.path.shift();
  return dist(u,to)<1.5;
 }

 P.step=function(dt     ){
  baseStep.call(this,dt);
  const X=this.wingEx;
  if(!X||this.result)return;
  if(X.kind==='stalk')this.stepStalk(X,dt);
  else this.stepHunted(X,dt);
 };

 P.stepStalk=function(X     ,dt     ){
  const S_=WX.stalk;
  const obs=this.units.filter((u     )=>u.wingTheirs==='observer'&&u.alive);
  for(const u of this.units){
   const m=X.men[u.id];
   if(!m||!u.alive||m.state==='PASSED'||m.state==='SEEN'||m.state==='SEEN AFTER THE SHOT'||m.state==='TIME')continue;
   const d=Math.min(...obs.map((o     )=>dist(o,u)));
   m.closest=Math.min(m.closest,d);
   const seen=obs.some((o     )=>(o.seen||[]).includes(u.id));
   if(m.state==='GOING'||m.state==='SET'){
    if(seen){m.state='SEEN';m.at=Math.round(d);m.time=Math.round(this.time);this.wingSettle(u,'Seen at '+m.at+' m: stood up');
     this.log('WING',m.name+' seen at '+m.at+' m.');continue;}
    if(m.state==='GOING'){
     /* Still while they are looking his way: he watches them as they watch the ground, and moves when their
        eyes are elsewhere — if he notices, which is his own eye for it. */
     if(this.time>=(m.lookAt||0)){
      m.lookAt=this.time+.8+this.random()*.5;
      const eye=(this.ensurePerson(u)?.skills?.observation)??.6;
      const looked=obs.some((o     )=>{const dx=u.x-o.x,dy=u.y-o.y,d=Math.hypot(dx,dy)||1;return(dx*(o._hx??CinderDMath.cos(o.angle||0))+dy*(o._hy??CinderDMath.sin(o.angle||0)))/d>=CinderDMath.cos(S_.glance)&&this.sight(o,u);});
      m.frozen=looked&&this.random()<.45+.55*eye;
     }
     if(m.frozen){u.path=[];u.posture='prone';u.intent='Still: they are looking this way';continue;}
     const to=(m.route&&m.route[m.leg])||m.fire;
     if(this.stepOperator(u,to,dt,{arrive:2,crawl:true})){
      if(m.route&&m.leg<m.route.length-1)m.leg++;
      else{m.state='SET';m.setAt=this.time;u.path=[];u.posture='prone';u.intent='In his firing position, settling';}
     }
     else u.intent='Stalking';
    }else if(this.time-m.setAt>=S_.set){
     /* The shot: a blank, a flash and a report, and the staff told where to look. */
     /* A blank: a crack and a puff the staff are told to look for, not a muzzle flash that lights him. */
     m.state='SHOT';m.shotAt=this.time;m.from=Math.round(d);u.exposed=false;
     for(const o of obs){o.toldAt=this.time;o.angle=CinderDMath.atan2(u.y-o.y,u.x-o.x);}
     u.intent='Shot taken: still, and waiting';
     this.log('WING',m.name+' has taken his shot from '+m.from+' m.');
    }
   }else if(m.state==='SHOT'){
    if(seen){m.state='SEEN AFTER THE SHOT';m.at=Math.round(d);m.time=Math.round(this.time);this.wingSettle(u,'Found after his shot');
     this.log('WING',m.name+' found after his shot, at '+m.at+' m.');}
    else if(this.time-m.shotAt>=S_.after){m.state='PASSED';m.time=Math.round(this.time);this.wingSettle(u,'Not found: passed');
     this.log('WING',m.name+' passed the stalk: shot from '+m.from+' m and not found.');}
   }
  }
 };
 /* A man whose stalk is over stands up where he is and is still: the stalk is over for him. */
 P.wingSettle=function(u     ,why     ){u.path=[];u.posture='stand';u.stanceOrder='stand';u.covert=false;u.intent=why;u.wingSettled=true;};

 P.stepHunted=function(X     ,dt     ){
  const H=WX.hunted;
  const hunters=this.units.filter((u     )=>u.wingTheirs==='hunter'&&u.alive);
  const running=this.units.filter((u     )=>X.men[u.id]&&u.alive&&X.men[u.id].state==='GOING');
  /* The hunters: a section that has seen somebody closes on where he was, at a run, for as long as it keeps
     seeing him and a little after; the rest sweep their band, up and down it. */
  for(const h of hunters){
   const sighted=(h.seen||[]).map((id     )=>this.entity(id)).find((v     )=>v&&X.men[v.id]&&X.men[v.id].state==='GOING');
   if(sighted){for(const o of hunters)if(o.hunterBand===h.hunterBand)X.chase[o.id]={id:sighted.id,at:{x:sighted.x,y:sighted.y},until:this.time+H.chaseFor};}
  }
  for(const h of hunters){
   const ch=X.chase[h.id];
   if(ch&&this.time<ch.until){
    const v=this.entity(ch.id);
    const at=v&&(h.seen||[]).includes(v.id)?{x:v.x,y:v.y}:ch.at;
    walk(this,h,at,H.run,dt);h.posture='stand';h.intent='After him';
    if(v&&X.men[v.id].state==='GOING'&&dist(h,v)<H.catchAt){
     const m=X.men[v.id];m.state='CAUGHT';m.time=Math.round(this.time);m.where={x:Math.round(v.x),y:Math.round(v.y)};m.by=X.theirs[h.id]?.name||'a recruit';
     this.wingSettle(v,'Caught by the hunter force');v.posture='sit';
     this.log('WING',m.name+' caught by '+m.by+' at '+Math.round(this.time/60)+' minutes.');
     for(const o of hunters)if(X.chase[o.id]&&X.chase[o.id].id===v.id)delete X.chase[o.id];
    }
    continue;
   }
   if(ch)delete X.chase[h.id];
   if(walk(this,h,{x:h.sweepX,y:h.sweepTo},H.pace,dt))h.sweepTo=h.sweepTo<this.map.h/2?this.map.h-6:6;
   h.intent='Sweeping';h.posture='stand';
  }
  /* The men on the run: across to the rendezvous each his own way, low; running when they are being chased.
     A line of hunters across the whole of the ground cannot be gone round, only through: a man watches the
     line, lies still when one of them is looking his way or walking towards him — if he notices, which is his
     own eye — and moves when their backs are turned, flat on the ground when they are close (The Wing 4.8).
     Walking on regardless, every man on the course was caught inside four minutes. */
  for(const u of running){
   const m=X.men[u.id];
   const chased=hunters.some((h     )=>X.chase[h.id]&&X.chase[h.id].id===u.id&&dist(h,u)<45);
   const to=m.leg?X.rv:m.via;
   if(!chased){
    if(this.time>=(m.lookAt||0)){
     m.lookAt=this.time+.8+this.random()*.5;
     const eye=(this.ensurePerson(u)?.skills?.observation)??.6;
     const cg=CinderDMath.cos(H.glance);
     const threat=hunters.some((o     )=>{const dx=u.x-o.x,dy=u.y-o.y,d=Math.hypot(dx,dy)||1;if(d>H.watch)return false;
      const facing=(dx*(o._hx??CinderDMath.cos(o.angle||0))+dy*(o._hy??CinderDMath.sin(o.angle||0)))/d;
      return facing>=cg&&(d<H.coming||this.sight(o,u));});
     m.frozen=threat&&this.random()<.45+.55*eye;
    }
    if(m.frozen){u.path=[];u.posture='prone';u.intent='Still: a hunter looking this way';continue;}
   }
   const close=!chased&&hunters.some((o     )=>dist(o,u)<H.crawlNear);
   if(this.stepOperator(u,to,dt,{hurry:chased,arrive:3,crawl:close})){
    if(!m.leg){m.leg=1;continue;}
    m.state='RV';m.time=Math.round(this.time);this.wingSettle(u,'At the rendezvous');
    this.log('WING',m.name+' is at the rendezvous after '+Math.round(this.time/60)+' minutes.');
   }else u.intent=chased?'Being chased':'On the run';
  }
 };

 P.resolveObjectives=function(dt     ){
  const X=this.wingEx;
  if(!X)return baseResolve.call(this,dt);
  if(this.result)return;
  const open     =Object.values     (X.men).filter(m=>m.state==='GOING'||m.state==='SET'||m.state==='SHOT');
  if(open.length&&this.time<this.operationLimit)return;
  for(const m of open){m.state='TIME';m.time=Math.round(this.time);}
  X.done=true;X.duration=Math.round(this.time);
  this.result='ENDEX';
  this.endReason=X.kind==='stalk'?Object.values     (X.men).filter(m=>m.state==='PASSED').length+' of '+Object.values     (X.men).length+' passed the stalk.'
   :Object.values     (X.men).filter(m=>m.state==='RV').length+' of '+Object.values     (X.men).length+' reached the rendezvous.';
  this.log('ENDEX',this.endReason);
 };
 P.wingOutcome=function(){
  const X=this.wingEx;if(!X)return null;
  return{kind:X.kind,duration:X.duration||Math.round(this.time),men:Object.values     (X.men).map(m=>({key:m.key,name:m.name,state:m.state,at:m.at??null,
   time:m.time??null,closest:Number.isFinite(m.closest)?Math.round(m.closest):null,from:m.from??null,where:m.where||null,by:m.by||null}))};
 };
}

/* ==== the campaign: running them ================================================================== */

const C=root.CinderCampaign,A=root.CinderAcademy;
if(C&&A){
 const round=(v     ,n     )=>Math.round(v*Math.pow(10,n))/Math.pow(10,n);
 const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
 const mmss=(t     )=>{t=Math.round(t||0);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
 /* The face a man has everywhere (campaign.js portraitKey): the candidate he was at the depot, where he came
    through it, his place on the roll if not. */
 function faceId(m     ){const k=String(m.portraitKey||'');const a=k.match(/^cand:(a\d+):/);return a?a[1]:m.rosterId||m.id;}
 function row(m     ){
  const skills     ={};for(const k of SKILLS)skills[k]=round(clamp(m.what[k]??.5,.05,.97),3);
  return{id:faceId(m),name:m.name,skills,traits:m.traits||{caution:.5,composure:.6,discipline:.6,empathy:.5},
   serviceMonths:36,portraitKey:m.portraitKey||null,experience:'Operator'};
 }
 function snap(m     ,lead     ){
  const r     =row(m);
  return[r.id,r.name,lead?1:0,0,r.serviceMonths,...SKILLS.map(k=>Math.round(r.skills[k]*1000)),...['caution','composure','discipline','empathy'].map(k=>Math.round((r.traits[k]??.5)*1000))];
 }
 /* The enemy party: recruits of the classes far enough on, as they truly are (the depot's own bouts are fought
    with their aptitude). */
 function recruits(c     ,n     ){
  const a=C.academyEnsure(c);
  const out=[];
  for(const i of a.intakes||[]){
   if(i.state!=='RUNNING'||i.week<WX.enemyFrom)continue;
   for(const x of i.candidates||[])if(x.state==='TRAINING')out.push(x);
  }
  out.sort((x,y)=>hash(x.id+':'+c.seed)-hash(y.id+':'+c.seed));
  return out.slice(0,n);
 }
 /* Two of the directing staff: men who have done it — the detachments' men who served and left, where there
    are any (specops.js), and the Wing's own staff where not. */
 function staffRows(c     ,seed     ){
  const a=C.academyEnsure(c);
  const alumni=((a.cadre&&a.cadre.alumni)||[]).slice(0,2);
  const out=alumni.map((o     )=>({id:o.id,name:o.name,skills:{...o.skills,observation:Math.max(o.skills.observation||.7,.78)},
   traits:{caution:.6,composure:.8,discipline:.85,empathy:.5},serviceMonths:96,portraitKey:o.portraitKey||null}));
  const N=root.CinderNames;
  let k=0;
  while(out.length<WX.stalk.observers){
   const r=(()=>{let s=hash(seed+':ds:'+k++);return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};})();
   const name=N&&N.fullName?N.fullName(r,new Set()):'Directing staff '+k;
   out.push({id:'ds'+k,name,skills:{marksmanship:.7,handling:.75,acquisition:.8,observation:.82,discipline:.85,fieldcraft:.8,composure:.85},
    traits:{caution:.6,composure:.8,discipline:.85,empathy:.5},serviceMonths:110,portraitKey:null});
  }
  return out;
 }
 const enemyArmy=(c     )=>(c.factions&&c.factions[1])||'federation';
 const ownArmy=(c     )=>(c.factions&&c.factions[0])||'coalition';
 function nvgOf(army     ){const F=Sim&&Sim.Simulation.factions;return F&&F[army]&&F[army].kit?F[army].kit.nvg??.3:.3;}

 /* Every setting the simulation reads, so the run recorded and the run watched are one battle. */
 C.wingSettings=function(spec     ){
  return{aiProfile:'tactical',timeOfDay:spec.kind==='hunted'?'night':'day',weather:'CLEAR',lighting:'natural',environment:'barren',
   mode:'skirmish',squads:4,mapSize:180,fireSupport:'none',scenario:'wing',compactLayout:'trainingarea',duelArms:'pistol',survivors:6,
   garrison:14,waves:10,biome:'summer',vehicleLoadout:'varied',transport:'none',armour:'none',obstacles:'none',fires:'off',airborneHeld:0,
   power:0,grid:'down',factions:spec.factions||['coalition','coalition'],drones:0,
   wing:{kind:spec.kind,id:spec.id,label:spec.label,men:spec.men,observers:spec.observers||[],hunters:spec.hunters||[]}};
 };
 C.wingRun=function(spec     ){
  const Ss=Sim&&Sim.Simulation;if(!Ss||!spec)return null;
  const saved=Ss.settings;
  try{
   Ss.settings=C.wingSettings(spec);
   const s=new Ss(spec.seed);
   s.setAutoplay(true);
   const limit=(s.operationLimit||900)+10,hz=C.wingExerciseHz||30;
   for(let i=0;i<limit*hz&&!s.result;i++)s.step(1/hz);
   return s.wingOutcome?s.wingOutcome():null;
  }finally{Ss.settings=saved;}
 };

 /* One module of continuation, fought. What selection.js reads back: per man a line, how well, and whether it
    went well; and what can be watched. */
 C.wingFight=function(c     ,key     ,men     ,opts     ){
  opts=opts||{};
  const seed=(opts.seed>>>0)||1;
  if(key==='house'){
   if(!C.drillRun||!C.drillSettings)return null;
   const out     ={men:[],watch:[]};
   for(let i=0;i<men.length;i+=2){
    const pair=men.slice(i,i+2);
    c.drillSerial=(c.drillSerial||0)+1;
    const spec={id:'D'+c.drillSerial,kind:'house',practice:'house',label:'The killing house',seed:(hash(seed+':house:'+i)%99999989)+1,
     week:C.academyEnsure(c).week,operation:c.operation||0,night:false,men:pair.map(row),wing:true,faction:ownArmy(c)};
    const o=C.drillRun(spec);
    if(!o)return null;
    const rec={id:spec.id,kind:'house',practice:'house',label:spec.label,seed:spec.seed,week:spec.week,operation:spec.operation,night:false,
     duration:o.duration,reason:o.reason,cleared:o.cleared??null,threats:o.threats??null,noshoots:o.noshoots??null,wing:true,
     men:o.men.map((m     )=>({key:m.id,name:m.name,line:C.drillLine(o,m),score:C.drillScore(o,m),threats:m.threats??null,noshootsHit:m.noshoots??null,shots:m.shots})),
     spec,measured:[]};
    (c.drills??=[]).unshift(rec);
    out.watch.push({kind:'drill',id:spec.id,label:pair.map((m     )=>m.name.split(' ').pop()).join(' and ')});
    for(const m of pair){
     const r=o.men.find((x     )=>x.id===faceId(m))||o.men[pair.indexOf(m)]||{};
     const score=C.drillScore(o,r);
     out.men.push({key:m.key,line:C.drillLine(o,r),score,ok:score>=.5});
    }
   }
   out.summary=out.men.filter((x     )=>x.ok).length+' of '+men.length+' through it cleanly.';
   return out;
  }
  if(key==='stalk'){
   const spec={id:'W'+seed,kind:'stalk',label:'The stalk',seed,men:men.map(row),observers:staffRows(c,seed),factions:[ownArmy(c),ownArmy(c)]};
   const o=C.wingRun(spec);
   if(!o)return null;
   const out     ={men:[],watch:[{kind:'wing',spec,label:'The stalk'}]};
   for(const m of men){
    const r=o.men.find((x     )=>x.key===faceId(m))||{};
    let line,score;
    if(r.state==='PASSED'){line='Closed to '+r.from+' m unseen, shot taken, and not found after it — passed';score=clamp(.62+(WX.stalk.firing-(r.from||60))/200,.55,.95);}
    else if(r.state==='SEEN AFTER THE SHOT'){line='Shot from '+r.from+' m, and found after it — failed';score=.42;}
    else if(r.state==='SEEN'){line='Seen at '+r.at+' m — failed the stalk';score=clamp(.38-(r.at||120)/600,.05,.38);}
    else{line='Not in a firing position by the end of the time — failed';score=.25;}
    out.men.push({key:m.key,line,score:round(score,3),ok:r.state==='PASSED'});
   }
   out.summary=o.men.filter((x     )=>x.state==='PASSED').length+' of '+men.length+' passed the stalk.';
   return out;
  }
  if(key==='hunted'){
   const enemy=recruits(c,clamp(men.length*3,WX.hunted.hunters[0],WX.hunted.hunters[1]));
   if(enemy.length<6)return null;
   const hunters=enemy.map(x=>({id:x.id,name:x.name,skills:{...x.aptitude},traits:x.traits,serviceMonths:x.serviceMonths||0,
    portraitKey:C.portraitKey?C.portraitKey(x):null}));
   const spec={id:'W'+seed,kind:'hunted',label:'The hunter force',seed,men:men.map(row),hunters,factions:[ownArmy(c),enemyArmy(c)]};
   const o=C.wingRun(spec);
   if(!o)return null;
   const out     ={men:[],watch:[{kind:'wing',spec,label:'The hunter force'}]};
   for(const m of men){
    const r=o.men.find((x     )=>x.key===faceId(m))||{};
    let line,score;
    if(r.state==='RV'){line='Reached the rendezvous in '+mmss(r.time)+', never caught';score=.8;}
    else if(r.state==='CAUGHT'){line='Caught by '+r.by+' after '+mmss(r.time);score=clamp(.25+(r.time||0)/WX.hunted.limit*.4,.25,.6);}
    else{line='Still out at the end, not caught and not there';score=.55;}
    out.men.push({key:m.key,line,score:round(score,3),ok:r.state!=='CAUGHT'});
   }
   out.summary=o.men.filter((x     )=>x.state==='RV').length+' of '+men.length+' reached the rendezvous; '+o.men.filter((x     )=>x.state==='CAUGHT').length+' caught.';
   return out;
  }
  if(key==='odds'){
   if(!C.exerciseFight)return null;
   const enemy=recruits(c,clamp(men.length*3,WX.odds.enemy[0],WX.odds.enemy[1]));
   if(enemy.length<6)return null;
   const lead=men.slice().sort((x     ,y     )=>(y.what.composure||0)-(x.what.composure||0))[0];
   const spec={id:'W'+seed,kind:'odds',label:'Against the odds',ground:'trainingarea',attacker:0,seed,limit:WX.odds.limit,night:true,
    goggles:[1,nvgOf(enemyArmy(c))],factions:[ownArmy(c),enemyArmy(c)],
    men:[men.map((m     )=>snap(m,m===lead)),enemy.map((x,i)=>C.exerciseSnapshot(x,i===0,false))]};
   const o=C.exerciseFight(spec);
   if(!o)return null;
   const won=o.winner===0;
   const out     ={men:[],watch:[{kind:'bout',spec,label:'Against the odds'}]};
   for(const m of men){
    const r=o.men.find((x     )=>x.academyId===faceId(m))||{};
    const hits=(r.hits||0)-(r.fratricide||0);
    const line=hits+' of the platoon put out; '+(r.out?'put out himself':'never touched')+(won?' — the copse taken':' — the copse still theirs');
    const score=clamp(.3+hits*.12+(r.out?0:.2)+(won?.15:0),0,1);
    out.men.push({key:m.key,line,score:round(score,3),ok:!r.out||hits>=2});
   }
   out.summary=(won?'The copse taken':'The copse held')+': '+o.men.filter((x     )=>x.team===1&&x.out).length+' of '+enemy.length+' of the platoon put out, '+
    o.men.filter((x     )=>x.team===0&&x.out).length+' of the course.';
   return out;
  }
  return null;
 };
 /* For watching: the settings of a kept fight. */
 C.wingWatchSettings=function(w     ){
  if(!w)return null;
  if(w.kind==='wing')return C.wingSettings(w.spec);
  if(w.kind==='bout')return C.exerciseSettings(w.spec);
  return null;
 };
}
})(typeof globalThis!=='undefined'?globalThis:this);
