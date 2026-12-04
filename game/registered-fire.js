/* GENERATED from src/registered-fire.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Factions 4.3 — registered fire: the defence's guns already laid.

   Every fire mission in the game was an observed mission from nothing: a man saw a target, passed a grid, the
   battery worked out its data, fired a ranging round, waited for the correction and only then fired for effect —
   the better part of a minute and a half from the call to the rounds that matter. That is right for a target of
   opportunity. It is not how a prepared defence fights. A defence that has had time registers its fire before the
   attack comes: the approaches it expects to be crossed — the open ground in front of its trenches, the foot of
   the sea wall, the gap in the wire — are fired on in advance, the fall of shot is corrected onto them, and the
   data is written down against a number. DF ONE. When the enemy is on DF one, the commander calls it by its
   number and the tubes, already laid, fire for effect in seconds. The closest of them, across the front of the
   positions, is the final protective fire: planned inside the danger distance, because the men it protects are
   in holes.

   That is why an opposed landing on a defended beach without preparation fails: the foot of the wall is
   registered, and the men who reach it are under mortar fire inside half a minute of arriving. And it is why
   preparation is worth what it costs.

   Who registers: a side defending prepared ground with indirect fire to call — the beach defence, the fortress
   garrison round its keep, a campaign position its defender has had time to dig (campaign-ops.js). Not a side
   in a meeting engagement, which has registered nothing. Figures are plausible, not measured: laid tubes fire
   in five to ten seconds of the call (a battery of guns, ten to eighteen), and a registered point is a few
   metres off where it was fired, not tens. */
(function(){
'use strict';
const Sim=typeof CinderSim!=='undefined'?CinderSim:null;if(!Sim)return;
const {Simulation:S,dist,clamp}=Sim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,baseWorks=P.buildFieldworks;

const REG={
 ready:{mortar:[5,9],gun:[10,18]},  // seconds from the call to the first rounds leaving the tubes
 error:{mortar:4,gun:7},            // metres: a registered point is a fired point
 radius:24,                         // metres round a target inside which what is seen there calls it
 seen:2,                            // ...how many of them, a vehicle counting two
 fresh:12,                          // seconds a report is good for
 per:{mortar:3,gun:2},              // targets each asset registers
 again:30,                          // seconds before the same number is called again
 /* A registered target is a line, not a point: each tube on its own point along it — a linear sheaf across the
    ground being covered — and it is fired at the rapid rate: twice an ordinary mission's rounds, three times for
    the final protective fire. */
 width:{mortar:70,gun:100},
 rounds:{dfMul:2,fpfMul:3},
 look:2                             // seconds between the commander's looks at his targets
};
S.registeredFireModel=REG;

/* Register: `points` are {x,y,name,axis}, the most important first; the first is the final protective fire.
   `axis` is the unit vector the sheaf is laid along — along the ground being covered, across the way the enemy
   comes. `scale` is how many of each asset there are: a larger defence registers more targets, and has a final
   protective fire in front of each part of it. */
P.registerTargets=function(team     ,points     ,why     ,scale     ){
 if(!this.support||!this.support[team])return[];
 const kinds=Object.keys(this.support[team].available||{}).filter(k=>k==='mortar'||k==='gun');
 if(!kinds.length||!points.length)return[];
 this.registered??=[[],[]];
 const list=this.registered[team];
 let n=list.length;
 const k=Math.max(1,scale||1),first=list.length===0;
 kinds.forEach((kind,ki)=>{
  points.slice(0,REG.per[kind]*k).forEach((p     ,i     )=>{
   n++;
   const ax=p.axis||{x:0,y:1},al=Math.hypot(ax.x,ax.y)||1;
   list.push({id:'DF'+n,kind,x:clamp(p.x,2,this.map.w-2),y:clamp(p.y,2,this.map.h-2),name:p.name||null,fpf:first&&ki===0&&i<k,
    axis:{x:ax.x/al,y:ax.y/al},width:REG.width[kind]||70,why:why||null,called:-1e9,calls:0});
  });
 });
 if(list.length)this.log?.('FIRE PLAN',(team?'Their':'Our')+' '+why+': '+list.map((t     )=>t.id+(t.fpf?' (FPF)':'')+(t.name?' '+t.name:'')).join(', ')+' registered.');
 return list;
};

/* Calling one: the tubes are laid, the data is proven, the danger distance was cleared when it was planned. */
P.callRegistered=function(team     ,t     ,by     ){
 if(!this.supportAvailable||!this.supportAvailable(team,t.kind))return'The '+t.kind+'s are not ready.';
 const observer=by||this.units.find((u     )=>u.alive&&u.team===team&&u.radio&&(u.radioBattery??1)>.1)||this.units.find((u     )=>u.alive&&u.team===team);
 if(!observer)return'Nobody to call it.';
 const r=this.callForFire(team,t.kind,{x:t.x,y:t.y},observer,{force:true,registered:t,player:!!by});
 if(r===null){
  t.called=this.time;t.calls++;
  this.commandEvent?.(team,'FIRE MISSION',t.id+(t.fpf?', FINAL PROTECTIVE FIRE':'')+', FIRE.');
 }
 return r;
};

/* The commander's eye on his numbers: enemy seen on one of them is what it was registered for. */
P.stepRegistered=function(){
 if(!this.registered||this.time<(this._regLook||0))return;
 this._regLook=this.time+REG.look;
 for(const team of [0,1]){
  const list=this.registered[team];if(!list||!list.length)continue;
  /* The player calls his own; an AI side, and ours when it is being run for us, call theirs. */
  if(team===0&&!(this.autoplay||this.reinsDefault==='auto'||this.sideRunsItself&&this.sideRunsItself(0)))continue;
  const reports=(this.picture?this.picture(team):[]).filter((r     )=>this.time-r.time<REG.fresh);
  if(!reports.length)continue;
  let best=null,most=0;
  for(const t of list){
   if(this.time-t.called<REG.again)continue;
   /* On the line, within its half-width along it and the radius across it. */
   let n=0;
   for(const r of reports){
    const dx=r.x-t.x,dy=r.y-t.y,along=Math.abs(dx*t.axis.x+dy*t.axis.y),across=Math.abs(-dx*t.axis.y+dy*t.axis.x);
    if(along<t.width/2+6&&across<REG.radius)n+=r.vehicle?2:1;
   }
   if(n>=REG.seen&&(n>most||n===most&&t.fpf)){most=n;best=t;}
  }
  if(best)this.callRegistered(team,best);
 }
};

/* ---- who has registered what ------------------------------------------------------------------------ */
/* A defended beach: the foot of the sea wall in front of each stretch of the dunes — where every man who gets off
   the sand bunches, and the last cover before the positions — and the middle of the sand. The draw is the final
   protective fire. */
P.registerBeach=function(){
 const Lg=this.landing,F=this.beachFeatures||{};
 /* Shores 5.9: the foot of the cover where this coast has it, not where the first beach had its wall. */
 const wall=(y     )=>this.beachCover?this.beachCover(y):S.beachModel?S.beachModel.wall:84;
 if(!Lg||!Lg.posts||!Lg.posts.length)return;
 const posts=Lg.posts.filter((p     )=>p.face&&p.x<(F.registerX||160)).sort((a     ,b     )=>(b.weight||1)-(a.weight||1));
 const pts=[],foot=F.coverName?'the foot of '+F.coverName:'the foot of the wall';
 for(const p of posts)pts.push({x:wall(p.y)-5,y:p.y,axis:{x:0,y:1},name:foot+' below '+(p.name||'the dunes')});
 for(const p of posts)pts.push({x:wall(p.y)-28,y:p.y,axis:{x:0,y:1},name:'the sand below '+(p.name||'the dunes')});
 this.registerTargets(1,pts,'defensive fire on the beach',this.beachSectors||1);
};
/* A garrison round its keep: the four ways in. */
P.registerKeep=function(){
 const k=this.keep;if(!k||!this.siege)return;
 const pts=[0,1,2,3].map(i=>{const a=i*Math.PI/2+.3;return{x:k.x+CinderDMath.cos(a)*72,y:k.y+CinderDMath.sin(a)*72,axis:{x:-CinderDMath.sin(a),y:CinderDMath.cos(a)},name:'the approach '+['east','south','west','north'][i]};});
 this.registerTargets(0,pts,'defensive fire round the keep');
};
/* A dug position in the campaign: in front of each objective, along the way the attacker has to come. */
if(baseWorks)P.buildFieldworks=function(level     ,expected     ,kinds     ){
 const r=baseWorks.apply(this,arguments);
 const op=this.campaignOpOf?this.campaignOpOf():null;
 if(op&&(level>0||kinds)&&this.opToward){
  const team=op.defender;
  const sectors=(this.sectors||[]).slice().sort((a     ,b     )=>(b.weight||1)-(a.weight||1));
  const pts=sectors.map((p     )=>{const f=this.opToward(op,p);return{x:p.x+f*85,y:p.y,axis:{x:0,y:1},name:'in front of '+(p.name||'the position')};});
  this.registerTargets(team,pts,'defensive fire in front of the position');
 }
 return r;
};

P.setup=function(){
 this.registered=[[],[]];
 baseSetup.call(this);
 if(S.settings&&S.settings.registeredFire==='off')return;
 if(this.landing)this.registerBeach();
 if(this.siege&&this.keep)this.registerKeep();
};
P.step=function(dt     ){
 baseStep.call(this,dt);
 if(!this.result&&this.registered)this.stepRegistered();
};

/* For the interface. */
P.registeredReport=function(team     ){
 return(this.registered&&this.registered[team]||[]).map((t     )=>({id:t.id,kind:t.kind,x:Math.round(t.x),y:Math.round(t.y),name:t.name,fpf:t.fpf,
  calls:t.calls,ready:!!(this.supportAvailable&&this.supportAvailable(team,t.kind))}));
};
})();
