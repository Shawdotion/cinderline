/* GENERATED from src/deep-tasks.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Deep Tasks 4.8 — what the detachments are for, between the battles.

   Their side reached into our rear areas every week — a fire in the dump, a convoy mined, a bridge dropped
   behind the leading sector (campaign-opfor.js) — and we could not touch theirs except by attacking. The
   detachments went onto a battlefield only for a starred casualty or a man to take alive. Now a detachment
   with three or more men fit to go can be given the week's job instead of the company, at night, on their
   ground, and every one of these is fought:

     DROP THE BRIDGE   On the road behind their front: in from our edge past their positions to the bridge
                       their men and stores come up, a charge on it, a fuse, and out before it goes. Their
                       road carries half for three weeks while their engineers put it back — two for a staff
                       that digs for a living (buildup.js): fewer replacements reach the front, and less can
                       be moved along it.
     BURN THE DUMP     Behind the sector we mean to take: their stores for the works. Nothing more is dug on
                       that sector or the ones round it for three weeks.
     CLOSE TARGET RECONNAISSANCE  The objective, watched from closer than a patrol of the company's would go,
                       by men who move as these men move: the count, the works and the mines, on the staff's
                       map for the next two operations, as a patrol's report is.

   Each is the ordinary simulation: their garrison on its positions in its works, asleep but for a sentry a
   section; the team covert (extraction.js — an observer's certainty about them leaks away; firing ends it);
   a guard on the target, taken quietly if he is awake; the charge placed against the clock; and anything
   going wrong the way night work goes wrong — a sentry sees something, the position stands to, and the team
   comes back the way it came, carrying whoever was hit. What happens to each operator is written back like
   any task (specops.js): killed or taken, he goes on the wall.

   The company has the week off: its own front is held, it rests, the depot runs its week. Their side gets
   the same week, as it always does. Figures are plausible values for a trained detachment and a demolition
   party, not measurements. */
(function(root){
'use strict';

const DEEP     ={
 kinds:{
  deepbridge:{key:'deepbridge',title:'Drop the bridge behind ',label:'DROP IT →',road:.5,weeks:3,work:30,fuse:45,limit:1500,
   target:'bridge',what:'the bridge',
   why:'In from our edge at night, past their positions to the bridge their men and stores come up, a charge on it, and out before it goes. If it goes, their road carries half for three weeks while they mend it: fewer of their replacements reach the front, and less can be moved along it.'},
  deepdump:{key:'deepdump',title:'Burn the dump behind ',label:'BURN IT →',road:.15,works:true,weeks:3,work:24,fuse:40,limit:1500,
   target:'dump',what:'the dump',
   why:'In at night to the stores dump behind the sector, charges and incendiaries into it, and out before it goes. If it burns, nothing more is dug on that sector or the ones round it for three weeks.'},
  ctr:{key:'ctr',title:'Close target reconnaissance of ',label:'WATCH IT →',watch:75,standoff:55,limit:1300,target:'watch',what:'the position',
   why:'The detachment goes in at night to closer than a patrol of the company would — to where it can count the men in the holes — watches, and comes back. The count, the works and the mines are on the staff’s map for the next two operations.'}
 },
 men:4,                // the team: up to a detachment's four
 minMen:3,             // a task for fewer than this is not given
 repair:{methodical:2},// weeks their engineers take to put a bridge back, where it is not the kind's own
 /* The night. Seconds the team lies up short of the target watching it before going on; how far short. */
 lieUp:{watch:12,short:44},
 guard:2,              // their men on the target, awake
 /* The guards are taken from the lie-up where there is a line on them — the marksman and the best rifle, both at
    once, suppressed — and from closer only where there is not: men with goggles see a crawling man at twenty
    metres, and creeping up on them, as first done, was being seen doing it nine nights in ten. */
 takeFrom:44,
 /* Estimates before any record: a share of the team hurt, killed or missing. */
 cost:[0,.5]
};

/* ==== the campaign ================================================================================ */

const C=root.CinderCampaign;
if(C){
 C.deepModel=DEEP;
 const isDeep=(k     )=>!!DEEP.kinds[k];
 C.isDeepTask=isDeep;
 const ready=(op     )=>C.operatorReady?C.operatorReady(op):!(op.outFor>0)&&!op.gone;
 /* Who could go: a detachment with enough men fit to go, the best record first. */
 function detachmentFor(c     ){
  const dets=C.academyDetachments?C.academyDetachments(c):[];
  return dets.map((d     )=>({d,fit:(d.operators||[]).filter(ready)}))
   .filter((x     )=>x.fit.length>=DEEP.minMen)
   .sort((x     ,y     )=>y.fit.length-x.fit.length||((y.d.deep&&y.d.deep.done)||0)-((x.d.deep&&x.d.deep.done)||0))[0]||null;
 }
 C.deepDetachment=(c     )=>{const x=detachmentFor(c);return x?{name:x.d.name,men:x.fit.length}:null;};
 const name=(k     )=>((C.SECTORS.find((s     )=>s.key===k)||{}).name||k).replace(/^The /,'the ');
 /* Where each job is. The bridge: on their road, a sector of theirs behind the front that the front hangs
    off. The dump: behind the objective. The watch: the objective itself. */
 function targets(c     ){
  const t=c.theatre;if(!t)return null;
  const N=C.sectorNeighbours||(()=>[]);
  const red=Object.values     (t.nodes).filter(n=>n.held===1);
  const front=red.filter((n     )=>n.contested);
  const rear=red.filter((n     )=>!n.contested&&n.supplied!==false&&N(n.key).some((k     )=>t.nodes[k]&&t.nodes[k].held===1&&t.nodes[k].contested))
   .map((n     )=>({n,feeds:N(n.key).filter((k     )=>t.nodes[k]&&t.nodes[k].held===1&&t.nodes[k].contested).length}))
   .sort((x     ,y     )=>y.feeds-x.feeds||x.n.depth-y.n.depth);
  const bridge     =rear[0]?rear[0].n:front.slice().sort((x     ,y     )=>y.depth-x.depth)[0]||null;
  const obj=t.nodes[t.objective];
  const behind=obj?red.filter((n     )=>n.key!==obj.key&&N(obj.key).includes(n.key)&&n.depth>=obj.depth).sort((x     ,y     )=>x.depth-y.depth||y.garrison-x.garrison)[0]||null:null;
  return{deepbridge:bridge?bridge.key:null,deepdump:(behind||obj||{}).key||null,ctr:obj&&obj.held===1?obj.key:null};
 }
 C.deepTargets=targets;
 /* What the staff expect it to cost: their guess, until there is a record, and the record after. */
 function estimate(c     ,kind     ,men     ){
  const h=(c.deepTasks||[]).filter((x     )=>x.kind===kind||kind!=='ctr'&&x.kind!=='ctr').slice(-4);
  if(!h.length)return[Math.round(men*DEEP.cost[0]),Math.max(1,Math.round(men*DEEP.cost[1]))];
  const share=h.reduce((a     ,x     )=>a+x.lost/Math.max(1,x.fielded),0)/h.length;
  return[Math.round(men*share*.5),Math.max(1,Math.round(men*share*1.5))];
 }
 function lastOf(c     ){
  const r=(c.deepTasks||[]).slice(-1)[0];
  if(!r)return'';
  return' Last time ('+r.title+'): '+(r.done?'done':'not done')+(r.compromised?', and seen':'')+'; '+r.lost+' of '+r.fielded+' hurt, killed or missing.';
 }
 /* The week's choices: one for each job there is somewhere to do, before holding the line. */
 const baseChoices=C.weekChoices;
 C.weekChoices=function(c     ){
  const out=baseChoices?baseChoices.call(this,c):[];
  if(c.over||!(C.ashore?C.ashore(c):true)||!c.theatre)return out;
  const det=detachmentFor(c);
  if(!det)return out;
  const T     =targets(c),extra=[];
  const men=Math.min(DEEP.men,det.fit.length);
  for(const [kind,K] of Object.entries     (DEEP.kinds)){
   const sector=T&&T[kind];
   if(!sector)continue;
   const node=c.theatre.nodes[sector];
   const est=C.sectorEstimate?C.sectorEstimate(c,sector):null;
   extra.push({kind,deep:true,sector,title:K.title+name(sector),men,detachment:det.d.name,
    why:det.d.name+' — '+det.fit.slice(0,men).map((o     )=>o.name.split(' ').pop()).join(', ')+'. '+K.why+lastOf(c),
    ours:men,theirs:est?est.garrison:node.garrison,known:est?est.known:true,
    prepared:est&&est.fortification!=null?est.fortification:node.fortification,worksKnown:!!(est&&est.fortification!=null),
    losses:estimate(c,kind,men),night:true});
  }
  const hold=out.findIndex((x     )=>x.kind==='hold');
  if(hold<0)return out.concat(extra);
  return out.slice(0,hold).concat(extra,out.slice(hold));
 };
 const baseKind=C.setOperationKind;
 C.setOperationKind=function(c     ,kind     ){
  if(isDeep(kind)){
   if(!(C.ashore?C.ashore(c):true))return'Not before the company is ashore.';
   const det=detachmentFor(c);
   if(!det)return'No detachment has '+DEEP.minMen+' men fit to go.';
   const T     =targets(c);
   if(!T||!T[kind])return'There is nowhere for that job just now.';
   c.nextKind=kind;
   c.nextDeep={kind,sector:T[kind],detachment:det.d.name,men:det.fit.slice(0,DEEP.men).map((o     )=>o.id)};
   return null;
  }
  return baseKind?baseKind.call(this,c,kind):null;
 };

 C.extend({
  onSettings(c     ,settings     ){
   const k=c.nextKind;
   if(!isDeep(k)||!c.nextDeep||!c.theatre)return null;
   const D=c.nextDeep,K=DEEP.kinds[k];
   const node=c.theatre.nodes[D.sector];
   if(!node)return null;
   const sector=C.SECTORS.find((s     )=>s.key===D.sector)||{size:180,biome:'winter',name:D.sector};
   const season=C.theatreSeason?C.theatreSeason(c):{biome:sector.biome};
   const opposing=Math.max(2,Math.min(10,Math.round(node.garrison/6)));
   return{
    timeOfDay:'night',
    mapSize:Math.max(220,Math.round((sector.size||180)/10)*10),
    biome:season.biome==='ashen'&&sector.biome!=='woodland'?sector.biome:(season.biome||sector.biome),
    squads:Math.max(2,opposing),armour:'none',transport:'none',fireSupport:'none',compactLayout:'',
    campaign:{...settings.campaign,kind:k,sector:D.sector,sectorName:sector.name,orbat:[],onlyOrbat:true,fielded:0,opposing,
     fortification:node.fortification,expected:false,
     deep:{kind:k,detachment:D.detachment,men:D.men.slice(),label:K.what+(k==='ctr'?' at ':' behind ')+name(D.sector)},
     note:K.title+name(D.sector)+': by night, and back before first light.'}
   };
  },
  onOutcome(c     ,outcome     ,report     ){
   if(!isDeep(outcome.kind)||!outcome.deep)return;
   const d=outcome.deep,K=DEEP.kinds[outcome.kind];
   c.nextDeep=null;
   const sector=d.sector||outcome.sector;
   const o=c.opfor;
   const rec={op:report.operation,kind:outcome.kind,title:K.title+name(sector),sector,detachment:d.detachment,done:!!d.done,
    compromised:!!d.compromised,fielded:d.fielded||0,lost:(outcome.operators||[]).filter((x     )=>x.state!=='FIT').length};
   (c.deepTasks??=[]).push(rec);c.deepTasks=c.deepTasks.slice(-24);
   const dets=C.academyDetachments?C.academyDetachments(c):[];
   const det=dets.find((x     )=>x.name===d.detachment);
   if(det){det.deep??={tried:0,done:0,seen:0};det.deep.tried++;if(d.done)det.deep.done++;if(d.compromised)det.deep.seen++;}
   if(d.done&&outcome.kind!=='ctr'&&C.roadCut){
    const weeks=(o&&DEEP.repair[o.doctrine])||K.weeks;
    C.roadCut(c,{kind:K.target,label:K.what+' behind '+name(sector),sector,road:K.road||0,works:!!K.works,weeks,by:d.detachment});
   }
   /* What they saw goes on the staff's map, as a patrol's report does (campaign-weeks.js). */
   if(outcome.kind==='ctr'&&o&&d.returned>0&&d.estimate!=null){
    (o.known??={})[sector]={op:report.operation,garrison:d.estimate,fortification:d.works?c.theatre.nodes[sector]?.fortification??null:null,
     mines:d.minefields>0,seen:d.seen,by:'patrol'};
   }
   /* Seen is seen: they know somebody was there, and look harder. */
   if(d.compromised&&o){o.intel=Math.min(.94,(o.intel||.3)+.04);if(outcome.kind==='ctr')o.expects=sector;}
   report.deep={...rec,label:d.label};
   report.note=(K.title+name(sector)+': '+(outcome.kind==='ctr'?(d.returned?'they came back with '+(d.seen||0)+' of them counted':'nobody came back'):(d.done?'done':'not done'))+
    (d.compromised?', and they know somebody was there':'')+'. '+(rec.lost?rec.lost+' of '+rec.fielded+' hurt, killed or missing.':'Everybody back.'));
  }
 });
}

/* ==== the battle ================================================================================== */

const Sim=root.CinderSim;
if(Sim){
 const {Simulation:S,dist,clamp}=Sim,P=S.prototype;
 const baseOpOf=P.campaignOpOf,baseSetup=P.setup,baseStep=P.step,baseResolve=P.resolveObjectives,baseOutcome=P.campaignOutcome,
  baseBreak=P.checkBreakOff,baseCulm=P.checkCulmination,baseAfter=P.aftermathApplies,baseFlare=P.sectionFlare,baseAid=P.aidSiteFor;
 const kindOf=()=>{const k=S.settings?.campaign?.kind;return DEEP.kinds[k]?k:null;};

 /* Their ground, held, at night: an operation on held ground like a patrol's, their garrison on its
    positions in its works. */
 if(baseOpOf)P.campaignOpOf=function(){
  const k=kindOf();
  if(k){
   if(!this.campaign||!this.sectors||!this.sectors.length||!this.bases)return null;
   if(this.mode&&this.mode!=='skirmish')return null;
   return{kind:k,defender:1,attacker:0,special:true,deep:true};
  }
  return baseOpOf.call(this);
 };

 /* Somewhere a man can stand, near where it was wanted, clear of what is there. */
 function spotNear(sim     ,p     ,r     ){
  const ok=(q     )=>q.x>4&&q.y>4&&q.x<sim.map.w-4&&q.y<sim.map.h-4&&!sim.blocked(q.x,q.y,Math.max(.6,r||.6));
  if(ok(p))return sim.standable?sim.standable(p):p;
  for(let ring=1;ring<16;ring++)for(let a=0;a<10;a++){
   const t=a/10*Math.PI*2+ring*.37,q={x:p.x+CinderDMath.cos(t)*ring*1.4,y:p.y+CinderDMath.sin(t)*ring*1.4};
   if(ok(q))return sim.standable?sim.standable(q):q;
  }
  return sim.standable?sim.standable(p):p;
 }

 P.setup=function(){
  baseSetup.call(this);
  this.deepTask=null;
  const k=kindOf();
  const camp=S.settings?.campaign||{};
  if(!k||!camp.deep||!this.campaign||!this.campaignOp)return;
  const K=DEEP.kinds[k],D=camp.deep,op=this.campaignOp;
  const campaign=this.campaign.state;
  const CC=root.CinderCampaign;
  /* Night on their ground: a sentry awake in each section, the rest asleep in their holes. */
  this.alarm={raised:false,at:null,why:null};
  for(const q of this.squads.filter((x     )=>x.team===1)){
   const men=this.units.filter((u     )=>u.squad===q.key&&u.alive&&!u.editorRemoved);
   men.forEach((u     ,i     )=>{u.resting=i>0;u.intent=i>0?'Asleep in his position':'On sentry';});
  }
  /* Our edge, and their positions from it. */
  const edgeX=this.homeEdge?this.homeEdge(0).at:(this.bases[0]<this.map.w/2?2:this.map.w-2);
  const toward=edgeX<this.map.w/2?-1:1;      // the way back to us, along x
  const positions=(this.opPositions?this.opPositions(op):this.sectors).slice();
  const far=positions.slice().sort((a     ,b     )=>Math.abs(b.x-edgeX)-Math.abs(a.x-edgeX));
  const near=positions.slice().sort((a     ,b     )=>Math.abs(a.x-edgeX)-Math.abs(b.x-edgeX));
  const start={x:clamp(edgeX-toward*6,4,this.map.w-4),y:this.map.h/2};
  let target     ,lup,obj     =null;
  if(k==='ctr'){
   /* The position nearest us, watched from a place a man can lie and see it, closer than a patrol's. */
   const p=near[0]||{x:this.map.w/2,y:this.map.h/2};
   target={x:p.x,y:p.y};
   const lim=clamp(edgeX-toward*12,6,this.map.w-6);
   lup=(this.observationPost&&this.observationPost(p,toward,K.standoff,lim))||spotNear(this,{x:p.x+toward*K.standoff,y:p.y},.5);
   start.y=clamp(lup.y+(this.random()-.5)*20,8,this.map.h-8);
  }else{
   /* Going deep is going round. Their positions and their reserve behind them are what the staff know of
      (the brief, a patrol's report), and a team walked straight across the sector went into the middle of
      them — the first version put the lie-up five metres from their deepest position. The way in is the
      lane along a flank with the most room between it and everything known of theirs; the bridge or the
      dump is behind them on that side, near their own edge; the lie-up is off its flank; and the way out is
      the way in. */
   const known=positions.map((p     )=>({x:p.x,y:p.y}));
   if(this.opReserveAt)known.push(this.opReserveAt(op));
   const farX=clamp((this.homeEdge?this.homeEdge(1).at:(edgeX<this.map.w/2?this.map.w-2:2))+toward*16,12,this.map.w-12);
   /* The lanes: along both flanks, and through every gap between two of their positions, each ranked by
      the room it leaves from everything of theirs that is known. A position is its men in their holes a
      dozen metres either side of it, not a point. */
   const ys=known.map((p     )=>p.y).sort((a     ,b     )=>a-b);
   const cand=[10,this.map.h-10,this.map.h*.2,this.map.h*.8];
   for(let i=1;i<ys.length;i++)if(ys[i]-ys[i-1]>30)cand.push((ys[i]+ys[i-1])/2);
   const lanes=cand.map(y=>{
    let room=Infinity;
    for(const p of known){const lo=Math.min(start.x,farX),hi=Math.max(start.x,farX);const dx=p.x<lo?lo-p.x:p.x>hi?p.x-hi:0;room=Math.min(room,Math.hypot(dx,p.y-y)-12);}
    return{y:clamp(y,8,this.map.h-8),room};
   }).sort((a,b)=>b.room-a.room);
   this.deepLanes=lanes.map(l=>({y:l.y,room:Math.round(l.room)}));
   const laneY=lanes[0].y;
   const mass=known.reduce((s     ,p     )=>s+p.y,0)/Math.max(1,known.length);
   const want={x:farX,y:clamp(laneY+(mass-laneY)*.3,12,this.map.h-12)};
   target=spotNear(this,want,2.5);
   this.deepLane={y:laneY,room:Math.round(lanes[0].room)};
   if(K.target==='bridge'){obj=this.object(target.x,target.y,2.4,7.5,1.1,'concrete',650);obj.fixture='deeptarget';obj.team=1;obj.label='the bridge';}
   else{
    obj=this.object(target.x,target.y,3.2,3.2,1.6,'wood',320);obj.fixture='deeptarget';obj.team=1;obj.label='the dump';
    for(const [dx,dy] of [[3.6,1.2],[-3.4,-1],[.4,3.8]]){const q=spotNear(this,{x:target.x+dx,y:target.y+dy},1.2);const o=this.object(q.x,q.y,2.2,2.2,1.3,'wood',200);o.fixture='crates';o.team=1;}
   }
   /* The lie-up: off its flank on the lane's side, and the way in along the lane. */
   const side=Math.sign(laneY-target.y)||1;
   lup=spotNear(this,{x:target.x+toward*8,y:clamp(target.y+side*DEEP.lieUp.short,8,this.map.h-8)},.5);
   start.y=clamp(laneY,8,this.map.h-8);
   const along=spotNear(this,{x:clamp(target.x+toward*22,8,this.map.w-8),y:clamp(laneY,8,this.map.h-8)},.5);
   this.deepRoute=[along];
   /* A guard on it, awake: the two of theirs nearest. */
   const guards     =this.units.filter((u     )=>u.team===1&&u.alive&&!u.editorRemoved&&!u.vehicle).sort((a     ,b     )=>dist(a,target)-dist(b,target)).slice(0,DEEP.guard);
   guards.forEach((u     ,i     )=>{
    const q     =spotNear(this,{x:target.x+(i?-1:1)*3.2,y:target.y+(i?2:-2)},.4);
    /* Looking along the road, one each way, as men on a bridge do — not at the one patch of dark the party
       happens to be in. */
    Object.assign(u,{x:q.x,y:q.y,path:[],goal:null,posture:'crouch',resting:false,manual:true,deepGuard:true,
     angle:i?Math.PI/2:-Math.PI/2,intent:'Guarding '+(obj?obj.label:'it')});
    this.faceNow?.(u,i?Math.PI/2:-Math.PI/2);
   });
  }
  /* The team: the detachment's own men, as themselves, covert, goggled, suppressed. */
  const dets=CC&&CC.academyDetachments&&campaign?CC.academyDetachments(campaign):[];
  const det=dets.find((d     )=>d.name===D.detachment)||null;
  const ops=det?(det.operators||[]).filter((op2     )=>D.men.includes(op2.id)&&!(op2.outFor>0)&&!op2.gone):[];
  const roles=['SCOUT','RIFLE','MEDIC','MARKSMAN'];
  const team       =[];
  ops.slice(0,DEEP.men).forEach((op2     ,i     )=>{
   const at=spotNear(this,{x:start.x,y:start.y+(i-1.5)*2.2},.4);
   const u=this.newInfantry(0,roles[i%roles.length],D.detachment,at);
   Object.assign(u,{covert:true,isOperator:true,manual:true,roe:'hold',posture:'crouch',rank:'OP',nightSight:true,deepJob:true,
    operator:{detachment:D.detachment,id:op2.id,task:'deep:'+k,slot:i,label:D.label}});
   const p=this.ensurePerson(u);
   if(p){p.name=op2.name;if(CC&&CC.portraitKey)p.portraitKey=CC.portraitKey(op2);p.skills={...op2.skills};p.skillsAtStart={...op2.skills};
    p.experience='Operator';p.detachment=D.detachment;}
   this.fitSuppressor?.(u,true);
   u.angle=CinderDMath.atan2(lup.y-u.y,lup.x-u.x);
   team.push(u.id);
  });
  /* The lanes are taken before they are cleared: cleared first, the task had none to fall back on, and a team
     that found no way through the first went home rather than trying the next. */
  const route=[...(this.deepRoute||[]),lup],back=(this.deepRoute||[]).slice().reverse(),lanes=this.deepLanes||[];
  this.deepRoute=null;this.deepLanes=null;
  this.deepTask={kind:k,label:D.label,detachment:D.detachment,start,lup,target,obj:obj?obj.id:null,team,phase:'in',route,leg:0,back,backLeg:0,lane:this.deepLane||null,
   lanes,laneIdx:0,best:Infinity,bestAt:this.time,toward,
   progress:0,watched:0,lay:0,seen:new Set(),works:new Set(),fuse:null,done:false,compromised:false,returned:0,fielded:team.length,
   carrier:{},left:0,since:this.time};
  this.covertWork=(this.covertWork||0)+1;
  this.operationLimit=K.limit;
  this.rebuildSpatial?.();
  this.resetCommandNet?.();
  this.log('NIGHT',D.detachment+': '+(K.title+(S.settings.campaign.sectorName||'their sector'))+' — '+team.length+' men, by night, and back before first light.');
 };

 /* Another way in, along another lane: along it to beside the target, and the lie-up off its flank on that side. */
 P.deepReplan=function(T     ,laneY     ){
  const side=Math.sign(laneY-T.target.y)||1;
  T.lup=spotNear(this,{x:T.target.x+T.toward*8,y:clamp(T.target.y+side*DEEP.lieUp.short,8,this.map.h-8)},.5);
  const along=spotNear(this,{x:clamp(T.target.x+T.toward*22,8,this.map.w-8),y:clamp(laneY,8,this.map.h-8)},.5);
  const back={x:T.start.x,y:clamp(laneY,8,this.map.h-8)};
  T.route=[back,along,T.lup];T.back=[along,back];T.leg=0;T.backLeg=0;T.lane={y:laneY};
 };
 /* A place to take a guard from: twenty-six to thirty-eight metres out from him on our side, a man can lie
    there, and lying there he can see him. The nearest to where the man going is now. */
 P.lineOn=function(g     ,u     ){
  let best=null,bd=Infinity;
  for(let k=0;k<24;k++){
   const a=CinderDMath.atan2(u.y-g.y,u.x-g.x)+((k%8)/7-.5)*2.2,r=26+Math.floor(k/8)*6;
   const q={x:clamp(g.x+CinderDMath.cos(a)*r,4,this.map.w-4),y:clamp(g.y+CinderDMath.sin(a)*r,4,this.map.h-4)};
   if(this.blocked(q.x,q.y,.4))continue;
   if(!this.sight({x:q.x,y:q.y,posture:'prone'},g))continue;
   const d=dist(q,u);if(d<bd){bd=d;best=q;}
  }
  return best;
 };
 /* A sentry at three in the morning, before anything has happened, is one cold man listening. */
 const baseObserve=P.observationFactor;
 if(baseObserve)P.observationFactor=function(u     ){
  const f=baseObserve.call(this,u);
  return u&&u.team===1&&this.deepTask&&this.alarm&&!this.alarm.raised&&!(this.campaignOp&&this.campaignOp.special)?f*.55:f;
 };

 /* Taking the guard is a race. From the first suppressed round at him, the two of them have a few seconds:
    both down inside it and nobody has shouted; either still up at the end of it and he has. Rounds cracking
    past the guards, and a guard going down, are the taking, not an alarm — anybody else awake who is shot
    at or sees it is. */
 const TAKE=6;
 function alarmCheck(sim     ,T     ){
  if(!sim.alarm||sim.alarm.raised)return;
  const raise=(why     )=>sim.raiseAlarm?sim.raiseAlarm(why):(sim.alarm.raised=true,sim.alarm.why=why);
  const taking=T.takeAt!=null&&sim.time-T.takeAt<TAKE;
  if(T.takeAt!=null&&!taking&&sim.units.some((v     )=>v.deepGuard&&v.alive&&!v.incapacitated&&!v.editorRemoved)){raise('A guard got a shout off');return;}
  for(const u of sim.units){
   if(u.team!==1||!u.alive||u.editorRemoved||u.resting)continue;
   if((u.seen||[]).some((id     )=>T.team.includes(id))){raise(u.deepGuard?'A guard has seen them':'A sentry has seen movement');return;}
   if(u.deepGuard&&T.takeAt!=null)continue;
   if(u.suppression>.3){raise('Firing on the position');return;}
   if(u.incapacitated&&(sim.time-(sim.loudAt?.[0]??-99)<5||(sim.fallSeen?sim.fallSeen(u):false))){raise('A man hit on the position');return;}
  }
 }
 /* Whoever is down, picked up by whoever is nearest and free, and carried out at the carry's pace. */
 function carry(sim     ,T     ,up     ,dt     ){
  for(const id of T.team){
   const v=sim.entity(id);
   if(!v||v.dead||!v.incapacitated||v.editorRemoved||v.carriedOff)continue;
   let bearer=sim.entity(T.carrier[id]);
   if(!bearer||!bearer.alive||bearer.incapacitated){
    bearer=up.filter((u     )=>!Object.values(T.carrier).includes(u.id)).sort((a     ,b     )=>dist(a,v)-dist(b,v))[0]||null;
    T.carrier[id]=bearer?bearer.id:null;
   }
   if(!bearer)continue;
   if(dist(bearer,v)>1.6){sim.stepOperator(bearer,v,dt,{hurry:true,arrive:1.2});bearer.intent='Going to '+(sim.ensurePerson?.(v)?.name||'him');continue;}
   v.x=bearer.x-CinderDMath.cos(bearer.angle||0)*.8;v.y=bearer.y-CinderDMath.sin(bearer.angle||0)*.8;v.carriedBy=bearer.id;
   bearer.carryingMan=v.id;
  }
 }

 P.step=function(dt     ){
  baseStep.call(this,dt);
  const T=this.deepTask;
  if(!T||this.result)return;
  const K=DEEP.kinds[T.kind];
  alarmCheck(this,T);
  /* Seen before the charge goes is compromised; the charge going is not — they were gone — but seen on the way out after it is. */
  const seenNow=this.alarm&&this.alarm.raised&&T.done&&this.units.some((v     )=>v.team===1&&v.alive&&!v.editorRemoved&&(v.seen||[]).some((id     )=>T.team.includes(id)));
  if(this.alarm&&this.alarm.raised&&!T.compromised&&(!T.done||seenNow)){
   T.compromised=true;
   if(T.phase!=='out'&&!(T.phase==='work'&&T.progress>.7)){T.phase='out';this.log('NIGHT','Seen: '+T.detachment+' is coming back the way it came.');}
   for(const id of T.team){const u=this.entity(id);if(u&&u.alive){u.roe='free';u.exposed=true;}}
  }
  const team=T.team.map((id     )=>this.entity(id)).filter(Boolean);
  const up=team.filter((u     )=>u.alive&&!u.incapacitated&&!u.editorRemoved);
  carry(this,T,up,dt);
  const carriers=new Set(Object.values(T.carrier).filter(x=>x!=null));
  const slot=(u     ,at     ,i     )=>({x:at.x+((i%2)?1:-1)*Math.ceil(i/2)*2.4*(T.phase==='watch'?1.4:1),y:at.y+((i%3)-1)*1.6});
  /* Their guards on the target: taken first, quietly, from close, if they are awake and it has not gone wrong. */
  const guards=this.units.filter((v     )=>v.deepGuard&&v.alive&&!v.incapacitated&&!v.editorRemoved);
  if(T.phase==='in'){
   /* Leg by leg along the way in: the lane, then the lie-up. */
   const at=T.route[Math.min(T.leg,T.route.length-1)];
   let there=0;
   /* Low and slow near anything of theirs they know about: within sixty metres of it, on their bellies. */
   const known=this.knownHostiles?this.knownHostiles(0):[];
   up.forEach((u     ,i     )=>{if(carriers.has(u.id))return;const near=known.some((v     )=>dist(v,u)<60);
    if(this.stepOperator(u,slot(u,at,i),dt,{arrive:2.4,crawl:near}))there++;else if(dist(u,at)<7)there++;});
   if(up.length&&there>=Math.ceil(up.length*.75)&&T.leg<T.route.length-1){T.leg++;there=0;}
   /* No nearer in two minutes: no way through there. The next lane, if there is one; if not, the job is off and they come back. */
   if(up.length){const cx=up.reduce((q     ,u     )=>q+u.x,0)/up.length,cy=up.reduce((q     ,u     )=>q+u.y,0)/up.length,d=Math.hypot(cx-at.x,cy-at.y);
    if(d<T.best-3){T.best=d;T.bestAt=this.time;}
    if(this.time-T.bestAt>110&&T.kind!=='ctr'){
     T.laneIdx++;T.best=Infinity;T.bestAt=this.time;
     const next=T.lanes[T.laneIdx];
     if(next){this.deepReplan(T,next.y);this.log('NIGHT','No way through there: trying another way in.');}
     else{T.phase='out';T.abandoned=true;this.log('NIGHT','No way through to '+DEEP.kinds[T.kind].what+': coming back.');}
    }
   }
   if(up.length&&there>=Math.ceil(up.length*.75)&&T.leg>=T.route.length-1){
    T.phase=T.kind==='ctr'?'watch':'lay';T.lay=0;
    this.log('NIGHT',T.kind==='ctr'?'In position, watching.':'Lying up short of '+(K.what)+', watching it.');
   }
  }else if(T.phase==='watch'){
   T.watched+=dt;
   for(const u of up){u.posture='prone';u.path=[];u.intent='Watching the position';
    for(const id of u.seen||[]){const e=this.entity(id);if(e&&e.team===1&&!e.vehicle)T.seen.add(id);}
    for(const o of this.objects){
     if(o.team!==1||!['trench','fieldwork','bunker'].includes(o.fixture)||T.works.has(o.id))continue;
     if(dist(u,o)<110&&this.sight({x:u.x,y:u.y,posture:'crouch'},{x:o.x,y:o.y,posture:'stand'}))T.works.add(o.id);
    }
   }
   if(T.watched>=K.watch){T.phase='out';this.log('NIGHT','Seen what there is to see: coming back.');}
  }else if(T.phase==='lay'){
   T.lay+=dt;
   for(const u of up){u.posture='prone';u.path=[];u.intent='Lying up, watching '+K.what;}
   if(T.lay>=DEEP.lieUp.watch)T.phase='close';
  }else if(T.phase==='close'||T.phase==='work'){
   /* Two to the job; the others cover it from the lie-up. */
   const awake=guards.filter((v     )=>dist(v,T.target)<12);
   if(awake.length&&!T.compromised){
    /* The guards, first, and all of them at once. Each has a man of ours on him with a line from the ground:
       the marksman and the best of the others, from the lie-up where they can see him, and a man who cannot
       works round on his belly to a place thirty-odd metres out that can — still whenever the guard looks
       his way (wing-exercises.js: the stalk). They fire together on the signal. One at a time, from
       creeping close, the second always got his shout off; and men with goggles see a man creeping up on
       them, as the first version found out nine nights in ten. */
    T.closeSince??=this.time;
    if(!T.takers){
     T.takers={};
     const pool=up.filter((u     )=>!carriers.has(u.id)).sort((a     ,b     )=>((b.weapon==='MARKSMAN')       )-((a.weapon==='MARKSMAN')       )||
      ((this.ensurePerson(b)?.skills?.marksmanship)??.6)-((this.ensurePerson(a)?.skills?.marksmanship)??.6));
     awake.forEach((g     ,i     )=>{
      const u=pool.find((v     )=>!Object.values     (T.takers).some(t=>t.by===v.id)&&this.sight(v,g))||pool.find((v     )=>!Object.values     (T.takers).some(t=>t.by===v.id));
      if(u)T.takers[g.id]={by:u.id,at:this.sight(u,g)?null:this.lineOn(g,u)};
     });
    }
    for(const [gid,t] of Object.entries     (T.takers)){
     const u=this.entity(t.by),g=this.entity(+gid);
     if(!u||!u.alive||u.incapacitated||!g)continue;
     if(T.takeAt==null){
      if(t.at&&dist(u,t.at)>1.6){
       if(this.time>=(u.lookAt||0)){u.lookAt=this.time+.8+this.random()*.4;const eye=(this.ensurePerson(u)?.skills?.observation)??.6;
        u.frozen=this.lookedAtBy?this.lookedAtBy(u,[g])&&this.random()<.45+.55*eye:false;}
       if(u.frozen){u.path=[];u.posture='prone';u.intent='Still: the guard is looking this way';}
       else{this.stepOperator(u,t.at,dt,{arrive:1.4,crawl:true});u.intent='Working round for a line on the guard';}
      }else{u.path=[];u.posture='prone';u.intent='On the guard, waiting for the signal';}
      u.roe='hold';
     }
    }
    const takers=Object.entries     (T.takers).map(([gid,t])=>({g:this.entity(+gid),u:this.entity(t.by)})).filter(x=>x.u&&x.g&&x.u.alive);
    const lined=takers.filter(x=>this.sight(x.u,x.g));
    const ready=takers.length>=awake.length&&lined.length===takers.length||this.time-T.closeSince>120&&lined.length;
    if(T.takeAt==null&&ready){T.takeAt=this.time;this.log('NIGHT','Taking the guards.');}
    if(T.takeAt!=null)for(const {u,g} of takers){
     const on=g.alive&&!g.incapacitated?g:awake.find((v     )=>v.alive&&!v.incapacitated);
     if(!on)continue;
     /* For the head: the guards wear their army's plates, and a round stopped by one is a man who shouts. */
     u.roe='free';u.aimTarget=on.id;u.aimFor='head';u.intent='Taking the guard';
     if(u.seen&&!u.seen.includes(on.id))u.seen.push(on.id);
    }
    for(const u of up)if(!takers.some(x=>x.u===u)&&!carriers.has(u.id)){this.stepOperator(u,slot(u,T.lup,0),dt,{arrive:2});u.posture='prone';u.intent='Covering';}
   }else{
    const workers=up.filter((u     )=>!carriers.has(u.id)).slice(0,2);
    const cover=up.filter((u     )=>!workers.includes(u));
    cover.forEach((u     ,i     )=>{this.stepOperator(u,slot(u,T.lup,i),dt,{arrive:2});u.posture='prone';u.intent='Covering the job';});
    for(const u of up)u.aimFor=null;
    for(const u of workers){if(!T.compromised)u.roe='hold';this.stepOperator(u,T.target,dt,{arrive:2.2});}
    const at=workers.filter((u     )=>dist(u,T.target)<3.4);
    if(at.length){
     T.phase='work';
     const rate=(at.length>=2?1:.6)*(this.alarm&&this.alarm.raised?.6:1);
     T.progress=clamp(T.progress+dt*rate/K.work,0,1);
     for(const u of at){u.posture='prone';u.intent=K.target==='bridge'?'Placing the charge':'Laying the charges in the dump';}
     if(T.progress>=1&&!T.fuse){
      T.fuse={at:this.time+K.fuse};T.phase='out';
      this.log('NIGHT','The charge'+(K.target==='dump'?'s are':' is')+' placed and the fuse is burning: getting out.');
     }
    }
   }
  }
  if(T.phase==='out'){
   /* The way out is the way in: back along the lane, then off our own edge. Seen, it is the shortest way. */
   const leg=!T.compromised&&T.backLeg<T.back.length?T.back[T.backLeg]:null;
   if(leg&&up.filter((u     )=>dist(u,leg)<8).length>=Math.ceil(up.length*.6))T.backLeg++;
   up.forEach((u     ,i     )=>{
    const home=leg?slot(u,leg,i):{x:T.start.x,y:clamp(T.start.y+((i%3)-1)*2,4,this.map.h-4)};
    this.stepOperator(u,home,dt,{hurry:T.compromised,carrying:carriers.has(u.id),arrive:3});
    if(!carriers.has(u.id))u.intent=T.compromised?'Seen: getting back':'Back the way we came';
   });
  }
  /* The charge. */
  if(T.fuse&&!T.done&&this.time>=T.fuse.at){
   T.done=true;
   const o=this.objects[T.obj];
   if(o){
    this.blast?.({x:o.x,y:o.y,z:(this.heightAt?.(o.x,o.y)||0)+.6,owner:null,team:0,blastScale:K.target==='bridge'?1.7:1.3,fragments:5,kind:'demolition'});
    o.hp=0;for(const x of this.objects)if(x.fixture==='crates'&&dist(x,o)<8)x.hp=0;
    this.rebuildSpatial?.();
   }
   if(this.raiseAlarm)this.raiseAlarm((K.target==='bridge'?'The bridge':'The dump')+' has gone up');
   this.log('NIGHT',(K.target==='bridge'?'The bridge is down.':'The dump is burning.'));
  }
  /* Home: a man back at our edge is out of it, with whoever he is carrying. */
  for(const u of team){
   if(!u.alive||u.editorRemoved||u.incapacitated)continue;
   if(Math.abs(u.x-T.start.x)>6||(T.phase!=='out'&&!T.compromised))continue;
   const man=u.carryingMan!=null?this.entity(u.carryingMan):null;
   if(man&&!man.editorRemoved){man.alive=false;man.editorRemoved=true;man.withdrawnOff=true;man.carriedOff=true;}
   u.alive=false;u.editorRemoved=true;u.withdrawnOff=true;T.returned++;
  }
 };

 P.resolveObjectives=function(dt     ){
  const T=this.deepTask;
  if(!T)return baseResolve.call(this,dt);
  if(this.result)return;
  const left=T.team.map((id     )=>this.entity(id)).filter((u     )=>u&&!u.editorRemoved&&!u.dead);
  const standing=left.filter((u     )=>!u.incapacitated);
  const fuseOut=!T.fuse||T.done;
  const over=(!standing.length&&fuseOut)||this.time>=this.operationLimit;
  if(!over)return;
  /* First light: whoever is still out there is theirs. */
  for(const u of left){u.surrendered=true;u.prisoner=true;T.left++;}
  const ok=T.kind==='ctr'?T.watched>=DEEP.kinds.ctr.watch*.6&&T.returned>0:T.done;
  this.result=ok?'VICTORY':'DEFEAT';
  this.endReason=(this.time>=this.operationLimit?'First light: ':'')+(T.kind==='ctr'?(ok?'the position watched':'the position not watched'):(ok?DEEP.kinds[T.kind].what+' gone':DEEP.kinds[T.kind].what+' still standing'))+
   '; '+T.returned+' of '+T.fielded+' back'+(T.left?', '+T.left+' left behind':'');
 };
 if(baseBreak)P.checkBreakOff=function(){if(this.deepTask)return;return baseBreak.apply(this,arguments);};
 if(baseCulm)P.checkCulmination=function(){if(this.deepTask)return;return baseCulm.apply(this,arguments);};
 if(baseAfter)P.aftermathApplies=function(){return this.deepTask?false:baseAfter.call(this);};
 if(baseFlare)P.sectionFlare=function(sec     ){if(sec&&sec.team===0&&this.deepTask)return null;return baseFlare.call(this,sec);};
 if(baseAid)P.aidSiteFor=function(team     ){if(this.deepTask&&team===0)return null;return baseAid.call(this,team);};
 /* The moment he fires he is an ordinary man in the open for the rest of the night (extraction.js). */
 const baseShoot=P.shoot;
 if(baseShoot)P.shoot=function(u     ,target     ){
  if(u&&u.deepJob){u.exposed=true;const T=this.deepTask;if(T&&T.takeAt==null&&target&&target.deepGuard)T.takeAt=this.time;}
  return baseShoot.apply(this,arguments);
 };
 /* The guards hold their post until they are woken properly. */
 const baseThink=P.thinkUnit;
 P.thinkUnit=function(u     ){
  if(u&&u.deepGuard&&u.alive&&this.deepTask&&!(this.alarm&&this.alarm.raised)){
   this.perceive?.(u);
   if(u.seen&&u.seen.length)return baseThink.call(this,u);
   return;
  }
  if(u&&u.deepGuard&&this.alarm&&this.alarm.raised)u.manual=false;
  return baseThink.call(this,u);
 };

 /* What their count comes to, as the staff would work it: the way a patrol's is (campaign-weeks.js). */
 P.deepEstimate=function(){
  const T=this.deepTask;if(!T)return null;
  const pos=this.opPositions?this.opPositions(this.campaignOp):(this.sectors||[]);
  const seen=T.seen.size;
  if(!pos.length)return Math.max(4,Math.round(seen*1.2));
  const nearest=(e     )=>pos.reduce((b     ,p     )=>!b||dist(p,e)<dist(b,e)?p:b,null);
  const count=new Map();
  for(const id of T.seen){const e=this.entity(id);if(e){const p=nearest(e);count.set(p,(count.get(p)||0)+1);}}
  for(const o of this.objects)if(T.works.has(o.id)){const p=nearest(o);if(!count.has(p))count.set(p,0);}
  if(!count.size)return null;
  /* Closer than a patrol: the men in the holes are undercounted less. */
  const seenMen=[...count.values()].reduce((a,b)=>a+b,0);
  const all=Math.max(pos.length,(this.sectors||[]).length);
  const perPos=clamp(seenMen*1.15/count.size,6,9);
  return Math.round(Math.max(seenMen*1.15,perPos*all));
 };

 P.campaignOutcome=function(){
  const out=baseOutcome?baseOutcome.call(this):null;
  const T=this.deepTask;
  if(!out||!T)return out;
  out.kind=T.kind;out.result='HOLD';out.success=this.result==='VICTORY';out.duration=this.time;
  out.sector=S.settings?.campaign?.sector||null;
  const minefields=(this.minefields||[]).filter((f     )=>f.known&&f.known[0]&&f.team===1).length;
  out.deep={kind:T.kind,label:T.label,detachment:T.detachment,sector:out.sector,done:!!T.done||(T.kind==='ctr'&&this.result==='VICTORY'),
   compromised:!!T.compromised,returned:T.returned,fielded:T.fielded,left:T.left,seen:T.seen.size,works:T.works.size,minefields,
   estimate:T.kind==='ctr'?this.deepEstimate():null,alarm:this.alarm&&this.alarm.why||null};
  return out;
 };
}
})(typeof globalThis!=='undefined'?globalThis:this);
