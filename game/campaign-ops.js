/* GENERATED from src/campaign-ops.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What kind of battle a week produces, and what it looks like on the ground.

   Every campaign operation used to be the district fight: both sides walk in from opposite edges
   towards three flags in the middle, and whoever sits on more of them for longer wins on points.
   That is a meeting engagement, and it is the one kind of battle this campaign almost never
   actually has. The theatre says one side HOLDS the sector — has held it for weeks, has dug in on
   it, has wire out — and the other side is coming to take it. So:

   AN ATTACK is an attack on held ground. The defender starts on the objective, in the works the
   theatre says it has built, facing the way the attack must come; it holds the objective from
   cover beside it, keeps a reserve back, and counter-attacks anything it loses. The attacker
   starts off the objective and has to cross the ground. Nobody is scoring points: the objective
   is taken when the attackers are on most of it with nobody contesting it for a minute, and the
   attack has failed when it breaks or the light goes.

   A DEFENCE is the same battle the other way round, and it is the one the campaign never let the
   player fight. When their staff decides to attack a sector of ours, the attack forms up for a week
   first — and the company can go and be there. If it does, it fights it: its own sections on its
   own works, facing their attack. If it goes somewhere else instead, the sector is held by whoever
   was left on it, which is decided as a proportion, as it always was, and is worse for the
   company having been away.

   THE WEEK'S DECISION is therefore a real choice between different kinds of battle, each with a
   staff estimate of its cost stated plainly: attack the objective, meet their attack, or hold the
   line and refit. The estimate is only that — it reads the odds, the preparation and the company's
   state the way a staff officer would, and it is often wrong in the way those are. */
(function(root){
'use strict';
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

const OPS     ={
 /* Seconds of daylight. A company attack on a prepared position is not decided in nine minutes. */
 limit:{attack:1500,defend:1200},
 hold:60,                  // seconds the attacker must hold the objective, uncontested
 majority:.6,              // the share of the objective (by weight) that is "the objective"
 attackBroken:.45,         // an enemy attack on us breaks when it has lost this share
 defenceBroken:.7,         // a defence gives up the position when it has lost this share
 press:{attackRatio:.8},   // an attack that was ordered goes in at odds its commander calls thin
 away:.4,                  // what the company's absence leaves of a sector's defence
 /* The staff estimate: a share of the force expected to be hit, from the odds and the ground. */
 cost:{attack:{base:.06,prepared:.24,odds:.1},defend:{base:.04,prepared:-.06,odds:.1},spread:[.55,1.6]}
};

/* ==== the campaign ================================================================================ */

const C=root.CinderCampaign;
if(C){
 C.opsModel=OPS;

 /* Their attack, if one is forming up and we have been told. We are told because it is visible —
    men and stores coming up, registration fire, a patrol that did not come back — not because we
    are told how many; the number is our estimate of it, with our error on it. */
 C.threatOf=function(c     ){
  const o=c.opfor,t=c.theatre;
  if(!o||!o.pending||!t||!t.nodes[o.pending.sector]||t.nodes[o.pending.sector].held!==0)return null;
  const accuracy=C.ourIntelligence?C.ourIntelligence(c):.4;
  const rng=C.makeRng((c.seed^0x5eed^(c.operation*104729))>>>0);
  const guess=Math.max(6,Math.round(o.pending.men*(1+(rng()-.5)*2*(1-accuracy)*.6)));
  return{sector:o.pending.sector,name:(C.SECTORS.find((s     )=>s.key===o.pending.sector)||{}).name||o.pending.sector,
   men:guess,since:o.pending.since};
 };

 /* The staff estimate for one kind of operation. */
 C.operationEstimate=function(c     ,kind     ){
  const t=c.theatre;if(!t)return null;
  const fit=C.available(c).length;
  let theirs,prepared,key,known=true,worksKnown=true;
  if(kind==='defend'){
   const threat=C.threatOf(c);if(!threat)return null;
   theirs=threat.men;key=threat.sector;prepared=t.nodes[key].fortification;
  }else{
   key=t.objective;const node=t.nodes[key];if(!node)return null;
   /* From the intelligence picture only: this used to fall back on the true garrison and the true
      works whenever the picture had no estimate of them. Unknown works are planned for as dug in. */
   const est=C.sectorEstimate?C.sectorEstimate(c,key):null;
   theirs=est?est.garrison:node.garrison;prepared=est?(est.fortification??.35):node.fortification;
   if(est){known=est.known;worksKnown=est.fortification!=null;}
  }
  /* What will actually be fielded — whole sections of six — rather than every fit man, which put
     a different figure for "ours" on the card from the one under the orders a few lines below. */
  const st=C.operationSettings?C.operationSettings(c):null;
  const men=st&&st.campaign&&st.campaign.fielded?st.campaign.fielded:Math.min(fit,72);
  const K=OPS.cost[kind==='defend'?'defend':'attack'];
  const share=clamp(K.base+K.prepared*prepared+K.odds*theirs/Math.max(1,men),.02,.6);
  const lo=Math.max(0,Math.round(men*share*OPS.cost.spread[0])),hi=Math.max(1,Math.round(men*share*OPS.cost.spread[1]));
  return{kind,sector:key,name:(C.SECTORS.find((s     )=>s.key===key)||{}).name||key,ours:men,theirs,prepared,
   ratio:men/Math.max(1,theirs),losses:[lo,hi],known,worksKnown};
 };

 /* What this week can be. The list is the decision; its order is the staff's recommendation. */
 C.weekChoices=function(c     ){
  if(c.over)return[];
  const out=[];
  const threat=C.threatOf(c);
  if(threat){
   const e=C.operationEstimate(c,'defend');
   out.push({kind:'defend',...e,
    title:'Meet their attack on '+threat.name,
    why:'About '+threat.men+' of them are forming up against '+threat.name+'. If the company is there, it fights them from its own works; if it is not, whoever is left on the sector does.'});
  }
  const attack=C.operationEstimate(c,'attack');
  if(attack)out.push({kind:'attack',...attack,
   title:'Attack '+attack.name,
   why:'They hold it with about '+attack.theirs+(attack.known===false?' (a guess: we have nothing on it)':'')+', '+(attack.worksKnown===false?'works unknown':attack.prepared>.6?'well dug in':attack.prepared>.3?'dug in':'lightly prepared')+'. Taken when we are on most of it and holding it.'+
    (threat?' The company will not be at '+threat.name+' when they come.':'')});
  out.push({kind:'hold',title:'Hold the line and refit',
   why:'Nobody attacks anything. The wounded come back, replacements come up, and the other side has a quiet week too.'+
    (threat?' Their attack on '+threat.name+' is met by whoever is on it, with the company close behind.':'')});
  return out;
 };
 C.setOperationKind=function(c     ,kind     ){
  if(kind==='defend'&&!C.threatOf(c))return'There is no attack forming up to meet.';
  c.nextKind=kind==='defend'?'defend':'attack';
  return null;
 };

 C.extend({
  onSettings(c     ,settings     ){
   const threat=c.nextKind==='defend'?C.threatOf(c):null;
   if(!threat)return{campaign:{...settings.campaign,kind:'attack'}};
   const t=c.theatre,o=c.opfor,node=t.nodes[threat.sector];
   const sector=C.SECTORS.find((s     )=>s.key===threat.sector)||{size:180,biome:'winter',name:threat.sector};
   const season=C.theatreSeason?C.theatreSeason(c):{biome:sector.biome};
   const opposing=clamp(Math.round(o.pending.men/6),2,12);
   const ours=settings.campaign?.fielded||0;
   const works=node.defences||{};
   const level=Math.max(node.fortification||0,Object.values     (works).reduce((a     ,b     )=>a+b,0)*.12);
   return{
    mapSize:sector.size,
    biome:season.biome==='ashen'&&sector.biome!=='woodland'?sector.biome:season.biome,season:season.key,   // (Living ground) the day, season.js
    squads:Math.max(settings.squads,opposing),
    odds:{ours,theirs:o.pending.men,ratio:ours/Math.max(1,o.pending.men)},
    campaign:{...settings.campaign,kind:'defend',
     sector:threat.sector,sectorName:sector.name,opposing,
     fortification:node.fortification,
     /* Our works, not theirs: the defence is fought from what the company built on its own ground. */
     defences:{...works},defenceLevel:level,
     defenceNote:Object.entries(works).filter(([,n]     )=>n>0).map(([k,n])=>n+' '+k).join(', '),
     expected:false,readiness:level}
   };
  },
  onOutcome(c     ){c.nextKind=null;}
 });
}

/* ==== the battle ================================================================================== */

const Sim=root.CinderSim;
if(Sim){
 const {Simulation:S,dist}=Sim,P=S.prototype;
 const setup=P.setup,resolve=P.resolveObjectives,readBack=P.campaignOutcome,culminate=P.checkCulmination;

 /* The operation this battle is, if it is a campaign attack or defence on the district map. */
 P.campaignOpOf=function(){
  const k=S.settings?.campaign?.kind;
  if(!this.campaign||!k||!['attack','defend'].includes(k))return null;
  if(this.mode&&this.mode!=='skirmish')return null;
  if(!this.sectors||!this.sectors.length||!this.bases)return null;
  return{kind:k,defender:k==='attack'?1:0,attacker:k==='attack'?0:1};
 };
 /* Which way the attack comes from: towards the attacker's edge, along x. */
 P.opToward=function(op     ,p     ){return Math.sign(this.bases[op.attacker]-p.x)||1;};

 /* The works, on the objective and facing the attack — not in a line at the defender's own map
    edge, where they were being dug a hundred metres behind the ground they were for. */
 P.buildFieldworks=function(level     ,expected     ,kinds     ){
  const op=this.campaignOpOf();
  if(!op)return;
  if(!(level>0)&&!kinds)return;
  const team=op.defender,have=kinds||{},described=[];
  /* Dug where the ground allows, as near as it can be to where it was wanted: a strongpoint whose
     spot has a building on it goes beside the building, not nowhere. */
  const fits=(x     ,y     ,w     ,d     )=>!(x<4||y<4||x>this.map.w-4||y>this.map.h-4||this.blocked(x,y,Math.max(1.2,Math.max(w,d)*.5)));
  const put=(p     ,w     ,d     ,h     ,material     ,hp     ,fixture     ,search      )=>{
   let at=fits(p.x,p.y,w,d)?p:null;
   for(let ring=1;!at&&ring<=(search||0);ring++)for(let a=0;a<8&&!at;a++){
    const t=a*Math.PI/4+ring*.4,q={x:p.x+CinderDMath.cos(t)*ring*1.5,y:p.y+CinderDMath.sin(t)*ring*1.5};
    if(fits(q.x,q.y,w,d))at=q;
   }
   if(!at)return null;
   const o=this.object(at.x,at.y,w,d,h,material,hp);o.fixture=fixture;o.team=team;return o;
  };
  const sectors=this.sectors.slice().sort((a     ,b     )=>(b.weight||1)-(a.weight||1));
  const trench=have.trench??Math.round(level*2);
  const bunkers=have.bunker??(level>.6?1:0);
  const wire=have.wire??(level>.5?1:0);
  const mines=have.mines||0;
  const emplacements=Math.round(level*8)+(expected?4:0);
  for(const [i,p] of sectors.entries()){
   const f=this.opToward(op,p);
   /* Fire trenches across the front of the objective: pieces long along the line, so that they
      stop a round coming from the attacker's side. */
   for(let belt=0;belt<trench;belt++)
    for(let k=-2;k<=2;k++)put({x:p.x+f*(12+belt*7),y:p.y+k*5+(this.random()-.5)*1.5},1.1,4.2,.95,'sand',420,'trench');
   /* Sandbagged fire positions round it, a share of the total to each objective. */
   const mine=Math.round(emplacements*(p.weight||1)/sectors.reduce((s     ,q     )=>s+(q.weight||1),0));
   for(let k=0;k<mine;k++){
    const a=(k/(Math.max(1,mine-1))-.5)*2.2;
    put({x:p.x+f*CinderDMath.cos(a)*(8+(k%2)*3),y:p.y+CinderDMath.sin(a)*10},1.1,3.2,1.05+level*.4,'sand',300+level*280,'fieldwork');
   }
   if(i<bunkers)put({x:p.x+f*9,y:p.y+(this.random()-.5)*6},3.4,3.4,2.3,'concrete',1400,'bunker',6);
   /* Wire across the front of the objective, with the defender's own gap in it, and marked fields
      of real mines in front of the wire (mines.js). Zones that slow are the fallback when the mine
      and wire model is not loaded. */
   if(this.layWireBelt&&this.layMinefield){
    for(let belt=0;belt<wire;belt++){
     const x=clamp(p.x+f*(24+belt*6),5,this.map.w-5),half=16;
     this.layWireBelt(team,x,clamp(p.y-half,4,this.map.h-4),x,clamp(p.y+half,4,this.map.h-4),[.3+this.random()*.4]);
    }
    for(let m=0;m<mines;m++){
     const fm=this.layMinefield(team,{x:clamp(p.x+f*(32+m*9),6,this.map.w-6),y:clamp(p.y+(this.random()-.5)*8,8,this.map.h-8),
      angle:Math.PI/2,length:30,depth:9,marked:true,mix:{AP:.6,APB:.3,AT:.1}});
     if(S.settings?.campaign?.minesKnown)fm.known[op.attacker]=true;
    }
   }else if(this.zones){
    for(let belt=0;belt<wire;belt++)for(let k=-1;k<=1;k++)
     this.zones.push({type:'wire',x:p.x+f*(24+belt*6),y:p.y+k*9,r:6});
    for(let m=0;m<mines;m++)this.zones.push({type:'wire',mined:true,x:p.x+f*(30+m*4),y:p.y+(this.random()-.5)*14,r:7});
   }
  }
  if(trench)described.push(trench+' belt'+(trench>1?'s':'')+' of trench');
  if(bunkers)described.push(bunkers+' strongpoint'+(bunkers>1?'s':''));
  if(wire)described.push(wire+' belt'+(wire>1?'s':'')+' of wire');
  if(mines)described.push(mines+' recorded minefield'+(mines>1?'s':''));
  this.rebuildSpatial?.();
  const whose=team===0?'Our position':'The position';
  this.log('GROUND',(described.length?whose+' has '+described.join(', ')+'. ':whose+' has been dug in. ')+
   (team===1?(expected?'They are stood to and waiting for us.':'They do not appear to be expecting us.'):'They will come at it from the '+(this.opToward(op,this.sectors[0])>0?'east':'west')+'.'));
 };

 /* The objectives the defender holds, most important first, facing the attack. */
 P.opPositions=function(op     ){
  return this.sectors.slice().sort((a     ,b     )=>(b.weight||1)-(a.weight||1)).map((p     )=>({
   id:p.id,x:p.x,y:p.y,owner:p.owner,weight:p.weight||1,name:'the '+p.name.toLowerCase()+' objective',
   face:{x:p.x+this.opToward(op,p)*60,y:p.y}}));
 };
 P.opReserveAt=function(op     ){
  const c=this.sectors.reduce((a     ,p     )=>({x:a.x+p.x/this.sectors.length,y:a.y+p.y/this.sectors.length}),{x:0,y:0});
  return this.standable?this.standable({x:c.x-this.opToward(op,c)*28,y:c.y}):{x:c.x-this.opToward(op,c)*28,y:c.y};
 };

 /* The defender starts where it has been living for a week: on its objectives, in its works. */
 P.deployDefence=function(op     ){
  const team=op.defender;
  const sections=this.squads.filter((q     )=>q.team===team&&this.units.some((u     )=>u.squad===q.key&&u.alive&&!u.editorRemoved&&!u.airborneReserve));
  const positions=this.opPositions(op);
  const holding=Math.min(positions.length,sections.length);
  const placed       =[];
  const free     =(p     )=>!this.blocked(p.x,p.y,.4)&&!placed.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<1.4);
  sections.forEach((q     ,i     )=>{
   const men=this.units.filter((u     )=>u.squad===q.key&&u.alive&&!u.editorRemoved&&!u.airborneReserve);
   const at=i<holding?positions[i]:this.opReserveAt(op);
   const f=this.opToward(op,at);
   /* Firing places behind the works that face the attack: the near side of every trench piece,
      emplacement and strongpoint within reach of the objective, along its length. */
   const spots       =[];
   if(i<holding)for(const o of this.objects){
    if(o.team!==team||!['trench','fieldwork','bunker'].includes(o.fixture)||dist(o,at)>26)continue;
    for(let s=-(o.d/2-.6);s<=o.d/2-.6+1e-6;s+=1.5)spots.push({x:o.x-f*(o.w/2+.6),y:o.y+s});
   }
   spots.sort((a,b)=>dist(a,at)-dist(b,at));
   men.forEach((u     ,j     )=>{
    let p     =spots.find(free       );
    if(p)spots.splice(spots.indexOf(p),1);
    else p={x:at.x+f*(4+(j%2)*3)+(this.random()-.5)*1.5,y:at.y+(j-(men.length-1)/2)*3.1}       ;
    for(let k=0;k<16&&!free(p);k++)
     p={x:at.x+f*(3+this.random()*9),y:at.y+(this.random()-.5)*22}       ;
    u.x=Math.max(3,Math.min(this.map.w-3,p.x));u.y=Math.max(3,Math.min(this.map.h-3,p.y));
    u.path=[];u.goal=null;u.posture='crouch';u.angle=f>0?0:Math.PI;
    placed.push({x:u.x,y:u.y});
   });
   /* Ours get standing orders to hold what they are standing on, as a garrison would have. */
   if(team===0&&this.commandNet){
    const node=this.commandNet.squads[q.key];
    const t=S._newTask(i<holding?'DEFEND':'RESERVE',{x:at.x,y:at.y},{by:'player',face:i<holding?at.face:null,
     objectiveId:i<holding?at.id:null,reason:i<holding?'Hold '+at.name+' (standing orders)':'Company reserve behind the objectives (standing orders)'});
    if(node)node.order={squad:q.key,intent:t.type,task:t,goal:t.at,issued:0,received:0};
   }
  });
 };

 P.setup=function(){
  setup.call(this);
  const op=this.campaignOpOf();
  if(!op)return;
  this.campaignOp=op;
  /* A bigger operation has more ground to cross and more of it to take, and the light it is given
     is in proportion (campaign-scale.js states the size in the brief). */
  this.operationLimit=Math.round(OPS.limit[op.kind]*(S.settings?.campaign?.timeScale||1));
  for(const p of this.sectors){p.owner=op.defender;p.control=op.defender===0?1:-1;p.contested=false;}
  this.deployDefence(op);
  this.rebuildSpatial?.();
  const men=(team     )=>this.units.filter((u     )=>u.team===team&&u.alive&&!u.editorRemoved&&!u.zombie).length;
  op.start=[men(0),men(1)];
  op.holdingSince=null;
  const where=S.settings.campaign.sectorName||'the sector';
  this.log(op.kind==='attack'?'ATTACK':'DEFENCE',op.kind==='attack'
   ?'They hold '+where+'. Take the objectives and hold them: most of it, nobody contesting it, for a minute.'
   :'They are coming at '+where+'. Hold the objectives until their attack breaks.');
 };

 (S.missionHooks??=[]).push(function(           team     ){
  const op=this.campaignOp;
  if(!op||this.aftermath||this.decided)return null;
  if(team===op.defender)return{type:'DEFEND',reserve:true,reserveAt:this.opReserveAt(op),positions:this.opPositions(op)};
  /* How dug in the attacker believes the position is: ours from the staff's intelligence picture
     (unknown works are assumed dug in), theirs from a week of watching our works while forming up.
     The company commander asks for better odds against a prepared position (ai-company.js). */
  const cs=S.settings?.campaign||{};
  let prepared=0;
  if(op.attacker===0){const st=this.campaign&&this.campaign.state,C=root.CinderCampaign;
   const est=st&&C&&C.sectorEstimate&&cs.sector?C.sectorEstimate(st,cs.sector):null;
   prepared=est?(est.fortification??.35):(cs.fortification||0);}
  else prepared=cs.defenceLevel||0;
  const m     ={type:'SEIZE',objectives:this.sectors.map((s     )=>({id:s.id,x:s.x,y:s.y,r:S.sectorRadius||12,weight:s.weight||1,owner:s.owner,name:s.name,prepared}))};
  if(op.attacker===1)m.press=OPS.press;
  return m;
 });

 /* Ground is held by being on it, as in the district fight; nobody scores it. */
 P.resolveObjectives=function(dt     ){
  const op=this.campaignOp;
  if(!op||this.aftermath)return resolve.call(this,dt);
  for(const p of this.sectors){
   const counts=[0,0];
   for(const u of this.units)if(u.alive&&!u.zombie&&dist(u,p)<S.sectorRadius)counts[u.team]++;
   if(counts[0]&&!counts[1])p.control=Math.min(1,p.control+dt/12);
   else if(counts[1]&&!counts[0])p.control=Math.max(-1,p.control-dt/12);
   p.contested=counts[0]>0&&counts[1]>0;
   if(p.control>=1)p.owner=0;if(p.control<=-1)p.owner=1;
  }
  const total=this.sectors.reduce((s     ,p     )=>s+(p.weight||1),0)||1;
  const taken=this.sectors.filter((p     )=>p.owner===op.attacker&&!p.contested).reduce((s     ,p     )=>s+(p.weight||1),0)/total;
  op.taken=taken;
  this.capture=op.attacker===0?taken:1-taken;
  if(taken>=OPS.majority)op.holdingSince??=this.time;else op.holdingSince=null;
  if(this.result||this.decided)return;
  const standing=(team     )=>this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie&&!u.pw&&!u.editorRemoved&&!u.incapacitated).length;
  const lost=(team     )=>1-standing(team)/Math.max(1,op.start[team]);
  let winner=null,reason=null;
  if(op.holdingSince!=null&&this.time-op.holdingSince>=OPS.hold){winner=op.attacker;reason='The objective is taken and held';}
  else if(!standing(op.defender)){winner=op.attacker;reason='Nobody is left holding the position';}
  else if(!standing(op.attacker)){winner=op.defender;reason='The attack has been destroyed';}
  else if(op.attacker===1&&lost(1)>=OPS.attackBroken){winner=0;reason='Their attack has broken';}
  else if(lost(op.defender)>=OPS.defenceBroken){winner=op.attacker;reason='Too few are left to hold the position';}
  else if(this.time>=this.operationLimit){
   winner=taken>=OPS.majority?op.attacker:taken>0?-1:op.defender;
   reason='Out of daylight'+(winner===op.defender?': the position is still held':winner===-1?' with the objective divided':'');
  }
  if(winner===null)return;
  this.result=winner===-1?'DRAW':winner===0?'VICTORY':'DEFEAT';
  this.endReason=reason;
 };

 /* A company holding a position does not give it up at the first quarter of its strength: it holds
    until the attack breaks or it cannot. Culmination is the attacker's rule. */
 P.checkCulmination=function(){
  const op=this.campaignOp;
  if(op&&op.defender===0&&!this.aftermath)return;
  return culminate.call(this);
 };

 P.campaignOutcome=function(){
  const out=readBack.call(this);
  if(out&&this.campaignOp){out.kind=this.campaignOp.kind;out.sector=S.settings?.campaign?.sector||null;}
  return out;
 };

 /* What the interface says about it. */
 P.campaignOpStatus=function(){
  const op=this.campaignOp;if(!op)return null;
  const holding=op.holdingSince!=null?Math.max(0,Math.ceil(OPS.hold-(this.time-op.holdingSince))):null;
  return{kind:op.kind,sector:S.settings?.campaign?.sectorName||'',taken:op.taken||0,majority:OPS.majority,
   holding,limitIn:Math.max(0,Math.ceil(this.operationLimit-this.time)),
   objectives:this.sectors.map((p     )=>({name:p.name,owner:p.owner,contested:p.contested}))};
 };
}
})(typeof globalThis!=='undefined'?globalThis:this);
