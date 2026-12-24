/* GENERATED from src/campaign-weeks.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Depth 2.6 — weeks with more verbs than attack, meet and hold; a staff that learns from its own
   mistakes; and men who get tired.

   RECONNAISSANCE. Four men — the best the company has at moving and at looking — go forward at night
   to where they can see the objective, lie there and watch it, and come back. What they bring back is
   what they saw: men counted in positions, works, the wire, the signs on a minefield. It goes into
   the staff's picture of that sector and the next attack is planned on it, with the minefields they
   found on the map before the start line. It is a battle, fought on the sector's own ground at night
   against a garrison that is mostly asleep, and it goes wrong the way patrols do: a sentry hears
   something, a flare goes up, and four men have a long way to crawl home.

   A RAID. Two sections, at night, onto the listening post the enemy keeps out in front of his nearest
   position — three men, one awake — in, overwhelm it, take whoever puts his hands up or cannot get
   away, search it, and out before the position behind it stands to. Prisoners are the best
   intelligence either side has (prisoners.js), and a raid is how a company gets them without taking
   ground it cannot hold; nobody takes prisoners off the main body of a position. Both go out with the
   company's suppressors (stealth.js).

   DECEPTION. Not a battle: a week spent making their staff look the wrong way — dummy positions on
   another axis, a flurry of radio traffic, a reconnaissance that is meant to be seen. Their staff's
   picture of us already decides where their reserve goes (campaign-opfor.js), so if it works their
   reserve goes to the wrong sector and the next attack meets fewer men. If their intelligence is good
   they see through it, and learn from it where we are really going.

   THE ESTIMATE LEARNS. The staff's "likely hit" was a formula, and the debrief knew what actually
   happened. Now every estimate is kept, set against what the operation cost, and the staff carry the
   error forward — "our estimates have run forty per cent low over the last three operations; this one
   is corrected for it" — so a staff that keeps under-calling casualties stops doing it, and says so.

   FATIGUE. A man who fights three weeks running is not the man who fought the first of them. Each man
   carries it: it goes up for every operation he is on, more for a long or costly one, and comes down
   for every week he is not. In the battle it is slower feet, a shorter fuse under fire and a heavier
   rifle; on the roll it is a figure; on the week's card it is the company's condition, stated. Holding
   the line is how a company gets it back. */
(function(root){
'use strict';
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

const WEEKS     ={
 recon:{men:4,limit:720,observe:75,standoff:75},
 /* A raid goes in from twenty-five metres in the dark — charging only from inside thirty-two, and coming
    back instead if it is found further out than that — one section on the objective and the other
    putting fire on it from the flank; it starts well outside a sentry's hearing; an assault that has
    not got closer in a minute and a half has failed; men woken in the last twenty seconds with two
    rifles over them mostly put their hands up; two wounded prisoners is what it can carry home. */
 raid:{sections:2,limit:900,search:15,assaultFrom:25,abortBeyond:34,chargeFrom:32,startBack:140,outpostForward:70,
  stall:90,assaultLimit:240,dazed:20,overRange:12,carry:2,boxClear:45,boxWait:75,
  /* Onto a listening post: [metres towards us, metres out to the side] of it — round by a point abeam and
     wide, in to its flank at close quarters, the covering group forward on the other side. */
  flank:{via:[4,40],from:[-2,12],support:[26,14]}},
 sentry:.55,
 /* A deception burns fuel driving empty trucks up and down the wrong road and sandbags on positions
    nobody will sit in. */
 deceive:{seenThrough:.62,theirGain:.08,theirLoss:.05,every:2,stores:{fuel:60,sandbag:6}},
 /* What the staff expect a patrol and a raid to cost before either has been tried: a share of the men
    going, low and high. After that, what the last few actually cost. */
 cost:{recon:[0,.25],raid:[.12,.45]},
 learn:{keep:6,window:4,floor:.5,ceiling:2.5},
 fatigue:{fight:.2,long:.1,costly:.12,rest:.28,quiet:.14,cap:1,shows:.25}
};

/* ==== the campaign ================================================================================ */

const C=root.CinderCampaign;
if(C){
 C.weeksModel=WEEKS;
 let estimating=false;

 /* The patrol: the best four at fieldcraft and observation, scouts first. */
 C.reconPatrol=function(c     ,n     ){
  const score=(s     )=>{const k=s.skills||{};return(k.fieldcraft??s.training??.5)*1.2+(k.observation??s.training??.5)+(s.role==='SCOUT'?.35:0)-(s.fatigue||0)*.3;};
  return C.available(c).slice().sort((a     ,b     )=>score(b)-score(a)).slice(0,n||WEEKS.recon.men);
 };
 /* The raiding party: whole sections, the freshest first. */
 C.raidParty=function(c     ){
  const orbat=C.orbatOf?C.orbatOf(c).sections:null;
  const fit=new Set(C.available(c).map((s     )=>s.id));
  if(orbat&&orbat.length){
   const sections=orbat.map((sec     )=>({sec,men:sec.members.filter((id     )=>fit.has(id))}))
    .filter((x     )=>x.men.length>=4)
    .sort((a     ,b     )=>b.men.length-a.men.length);
   return sections.slice(0,WEEKS.raid.sections);
  }
  const men=C.available(c).map((s     )=>s.id);
  return[{sec:{key:'r1',name:'Raiding party'},men:men.slice(0,8)},{sec:{key:'r2',name:'Raiding party 2'},men:men.slice(8,16)}].filter(x=>x.men.length);
 };

 /* What recent operations of this kind actually cost, as a share of the men who went. */
 function pastShare(c     ,kind     ){
  const h=(c.history||[]).filter((r     )=>r[kind]&&r[kind].fielded).slice(-4);
  if(!h.length)return null;
  return h.reduce((a     ,r     )=>a+r[kind].lost/r[kind].fielded,0)/h.length;
 }
 /* The staff's estimate for a patrol or a raid, on the same card as an attack's: ours, theirs as the
    picture has them, the works, and the likely hit — from their own guess until there is a record,
    and from the record after. */
 function staffEstimate(c     ,kind     ,men     ,key     ){
  const est=C.sectorEstimate?C.sectorEstimate(c,key):null;
  const node=c.theatre.nodes[key]||{};
  const p=pastShare(c,kind),base=WEEKS.cost[kind];
  const losses=p==null?[Math.round(men*base[0]),Math.max(1,Math.round(men*base[1]))]
   :[Math.round(men*p*.6),Math.max(1,Math.round(men*p*1.4))];
  return{ours:men,
   /* A raid meets their outpost, a section at most; a patrol means to meet nobody, and its figure is
      the garrison it is going to count. */
   theirs:kind==='raid'?6:(est?est.garrison:node.garrison),known:kind==='raid'?false:est?est.known:true,
   prepared:est?(est.fortification??.35):node.fortification,worksKnown:est?est.fortification!=null:true,
   losses,fromRecord:p!=null};
 }
 /* How the last raid went, for the staff to say before the next one. */
 function lastRaid(c     ){
  const r=[...(c.history||[])].reverse().find(x=>x.raid);
  if(!r)return'';
  const p=r.raid;
  return' Last time: '+(p.prisoners?p.prisoners+' prisoner'+(p.prisoners===1?'':'s'):'no prisoners')+(p.fielded?', and '+p.lost+' of '+p.fielded+' hurt, killed or missing':'')+'.';
 }
 const baseChoices=C.weekChoices;
 C.weekChoices=function(c     ){
  const out=baseChoices?baseChoices.call(this,c):[];
  if(c.over||!c.theatre)return out;
  const key=c.theatre.objective;
  const name=(C.SECTORS.find((s     )=>s.key===key)||{}).name||key;
  const extra=[];
  const patrol=C.reconPatrol(c);
  if(patrol.length>=3){
   const known=c.opfor&&c.opfor.known&&c.opfor.known[key];
   extra.push({kind:'recon',sector:key,title:'Reconnoitre '+name,men:patrol.length,...staffEstimate(c,'recon',patrol.length,key),
    why:'Four men — '+patrol.map((s     )=>s.name.split(' ').pop()).join(', ')+' — go forward at night, watch the position and come back with what they saw. '+
     (known&&c.operation-known.op<=2?'We had eyes on it '+(c.operation-known.op===0?'this week':'recently')+'. ':'')+
     'The next attack is planned on what they bring back, and the minefields they find are on the map before the start line.'});
  }
  const party=C.raidParty(c);
  const raiders=party.reduce((n     ,x     )=>n+x.men.length,0);
  if(party.length>=1&&raiders>=8){
   extra.push({kind:'raid',sector:key,title:'Raid '+name+' for prisoners',men:raiders,...staffEstimate(c,'raid',raiders,key),
    why:party.map((x     )=>x.sec.name).join(' and ')+', at night, onto their outpost: in on the mortars’ box, take whoever puts his hands up, search it, and out before the rest of the line stands to. Prisoners are the best intelligence there is. A raid found on the way in comes back; one found at the wire pays for it.'+lastRaid(c)});
  }
  const decoys=(C.theatreObjectives?C.theatreObjectives(c):[]).filter((o     )=>o.key!==key);
  const last=c.lastDeception??-99;
  if(decoys.length&&c.operation-last>=WEEKS.deceive.every){
   extra.push({kind:'deceive',sector:key,title:'Make them look the wrong way',losses:[0,0],ours:0,stores:{...WEEKS.deceive.stores},decoys:decoys.map((o     )=>({key:o.key,name:o.name||(C.SECTORS.find((s     )=>s.key===o.key)||{}).name||o.key})),
    why:'A week of dummy positions, radio traffic and a reconnaissance meant to be seen, on another axis. If their staff believe it their reserve goes there and not to '+name+'. If their intelligence is good, they see through it and learn where we are really going.'});
  }
  const hold=out.findIndex((x     )=>x.kind==='hold');
  if(hold<0)return out.concat(extra);
  return out.slice(0,hold).concat(extra,out.slice(hold));
 };

 const baseKind=C.setOperationKind;
 C.setOperationKind=function(c     ,kind     ){
  if(kind==='recon'||kind==='raid'){
   if(kind==='recon'&&C.reconPatrol(c).length<3)return'There are not three men fit to go.';
   if(kind==='raid'&&C.raidParty(c).reduce((n     ,x     )=>n+x.men.length,0)<8)return'There are not two sections fit to go.';
   c.nextKind=kind;return null;
  }
  return baseKind?baseKind.call(this,c,kind):null;
 };

 /* A week of deception. Their staff decide whether to believe it (campaign-opfor.js). */
 C.deceive=function(c     ,decoy     ){
  if(c.over)return'The campaign is over.';
  const decoys=(C.theatreObjectives?C.theatreObjectives(c):[]).map((o     )=>o.key).filter((k     )=>k!==c.theatre.objective);
  if(!decoys.includes(decoy))return'That is not somewhere they would believe we are going.';
  if(c.operation-(c.lastDeception??-99)<WEEKS.deceive.every)return'They would see through a second one straight away.';
  const st=C.storesOf?C.storesOf(c):null;
  if(st){
   const short=Object.entries(WEEKS.deceive.stores).find(([k,n]     )=>(st.held[k]||0)<n);
   if(short)return'There is not the '+(short[0]==='fuel'?'fuel':'material')+' to lay it: '+(st.held[short[0]]||0)+' of '+short[1]+'.';
   for(const [k,n] of (Object.entries(WEEKS.deceive.stores)       )){st.held[k]-=n;if(st.spent)st.spent[k]=(st.spent[k]||0)+n;}
  }
  c.deception={decoy,real:c.theatre.objective,pending:true};
  c.lastDeception=c.operation+1;
  const name=(C.SECTORS.find((s     )=>s.key===decoy)||{}).name||decoy;
  return C.applyOutcome(c,{result:'HOLD',kind:'deceive',decoy,soldiers:[],
   note:'The company spent the week making them look at '+name+': dummy positions, radio traffic, and a patrol meant to be seen.'});
 };

 /* ---- the estimate learns ------------------------------------------------------------------- */

 /* How far the staff's casualty estimates have been off, recently, as a factor: what the operations
    actually cost over what was estimated, weighted to the newer ones. One means right on average. */
 C.estimateBias=function(c     ,kind     ){
  const h=(c.estimates&&c.estimates.history||[]).filter((e     )=>!kind||e.kind===kind||kind==='attack'&&e.kind!=='defend').slice(-WEEKS.learn.window);
  if(h.length<2)return{factor:1,n:h.length};
  let w=0,sum=0;
  h.forEach((e     ,i     )=>{const wt=1+i*.5;sum+=wt*CinderDMath.ln(Math.max(.25,e.actual+.5)/Math.max(.5,e.predicted+.5));w+=wt;});
  return{factor:clamp(CinderDMath.exp(sum/w),WEEKS.learn.floor,WEEKS.learn.ceiling),n:h.length};
 };
 const baseEstimate=C.operationEstimate;
 if(baseEstimate)C.operationEstimate=function(c     ,kind     ){
  const e=baseEstimate.call(this,c,kind);
  if(!e||!e.losses)return e;
  const tired=C.companyFatigue?C.companyFatigue(c):0;
  const b=C.estimateBias(c,kind);
  const f=b.factor*(1+tired*.35);
  const raw=e.losses.slice();
  e.losses=[Math.max(0,Math.round(raw[0]*f)),Math.max(1,Math.round(raw[1]*f))];
  e.rawLosses=raw;e.bias=b.factor;e.biasFrom=b.n;e.tired=tired;
  return e;
 };
 C.estimateNote=function(c     ,kind     ){
  const b=C.estimateBias(c,kind);
  if(b.n<2||Math.abs(b.factor-1)<.12)return null;
  const pct=Math.round(Math.abs(b.factor-1)*100);
  return'Our estimates have run '+pct+'% '+(b.factor>1?'low':'high')+' over the last '+b.n+' operations; this one is corrected for it.';
 };

 /* ---- fatigue -------------------------------------------------------------------------------- */

 C.companyFatigue=function(c     ){
  const fit=C.available(c);
  if(!fit.length)return 0;
  return fit.reduce((s     ,m     )=>s+(m.fatigue||0),0)/fit.length;
 };
 C.fatigueWord=function(f     ){return f<.15?'fresh':f<.35?'tired':f<.6?'worn out':'exhausted';};

 /* ---- what a week's operation looks like ------------------------------------------------------ */

 C.extend({
  onSettings(c     ,settings     ){
   const k=c.nextKind;
   const pending={kind:k||'attack'};
   c.estimates??={history:[],pending:null};
   if(k!=='recon'&&k!=='raid'){
    /* The estimate reads the operation's own settings, which ask this hook again: asked once. */
    if(!estimating){
     estimating=true;
     try{
      const e=C.operationEstimate?C.operationEstimate(c,k==='defend'?'defend':'attack'):null;
      if(e)c.estimates.pending={kind:k==='defend'?'defend':'attack',predicted:(e.losses[0]+e.losses[1])/2,raw:e.rawLosses?(e.rawLosses[0]+e.rawLosses[1])/2:null,op:c.operation};
     }finally{estimating=false;}
    }
    /* What the staff know about the ground: a recent patrol's minefields are on the map. */
    const key=c.theatre&&c.theatre.objective;
    const rec=c.opfor&&c.opfor.known&&key&&c.opfor.known[key];
    const fresh=rec&&c.operation-rec.op<=2;
    return{campaign:{...settings.campaign,minesKnown:!!(fresh&&rec.mines),fatigue:C.companyFatigue(c)}};
   }
   const key=c.theatre.objective,node=c.theatre.nodes[key];
   const sector=C.SECTORS.find((s     )=>s.key===key)||{size:180,biome:'winter',name:key};
   const season=C.theatreSeason?C.theatreSeason(c):{biome:sector.biome};
   let orbat,fielded;
   if(k==='recon'){
    const patrol=C.reconPatrol(c);
    orbat=[{key:'recon',name:'Reconnaissance patrol',members:patrol.map((s     )=>s.id),cohesion:.6}];
    fielded=patrol.length;
   }else{
    const party=C.raidParty(c);
    orbat=party.map((x     )=>({...x.sec,members:x.men}));
    fielded=party.reduce((n     ,x     )=>n+x.men.length,0);
   }
   const opposing=clamp(Math.round((node?node.garrison:24)/6),2,10);
   c.estimates.pending=null;
   return{
    timeOfDay:'night',
    /* Room to come in from: a patrol that starts inside a sentry's night sight is found at the start line. */
    mapSize:Math.max(260,Math.round((sector.size||180)/10)*10),
    biome:season.biome||sector.biome,season:season.key,   // (Living ground) the day, season.js
    squads:Math.max(orbat.length,opposing),
    armour:'none',transport:'none',fireSupport:'mortars',
    campaign:{...settings.campaign,kind:k,sector:key,sectorName:sector.name,orbat,onlyOrbat:true,fielded,opposing,
     fortification:node?node.fortification:0,expected:false,
     fatigue:C.companyFatigue(c),
     note:k==='recon'?'A night patrol: watch the position and come back with what you saw.':'A night raid: take prisoners, search the position, and get out.'}
   };
  },
  onOutcome(c     ,outcome     ,report     ,rng     ){
   c.estimates??={history:[],pending:null};
   /* The estimate, against what it cost. */
   const p=c.estimates.pending;
   if(p&&(outcome.kind==='attack'||outcome.kind==='defend'||!outcome.kind&&outcome.result!=='HOLD')){
    const hit=(outcome.soldiers||[]).filter((x     )=>x.state!=='FIT').length;
    c.estimates.history.push({op:report.operation,kind:p.kind,predicted:p.raw??p.predicted,shown:p.predicted,actual:hit});
    c.estimates.history=c.estimates.history.slice(-WEEKS.learn.keep);
    report.estimate={predicted:Math.round(p.predicted),actual:hit};
   }
   c.estimates.pending=null;
   /* Fatigue: up for the men who went, down for the men who did not. */
   const went=new Set((outcome.soldiers||[]).map((x     )=>x.id));
   const F=WEEKS.fatigue;
   const long=(outcome.duration||0)>900,costly=(outcome.soldiers||[]).filter((x     )=>x.state!=='FIT').length>(outcome.soldiers||[]).length*.3;
   for(const s of c.roster){
    if(s.state!=='FIT'&&s.state!=='WOUNDED')continue;
    if(went.has(s.id))s.fatigue=clamp((s.fatigue||0)+F.fight+(long?F.long:0)+(costly?F.costly:0),0,F.cap);
    else s.fatigue=clamp((s.fatigue||0)-(outcome.result==='HOLD'&&outcome.kind!=='deceive'?F.rest:F.quiet),0,F.cap);
   }
   report.fatigue=Math.round(C.companyFatigue(c)*100)/100;
   /* What a patrol brought back, and what a raid took. */
   if(outcome.kind==='recon'&&outcome.recon){
    const o=c.opfor||(C.opforOf&&C.opforOf(c));
    const r=outcome.recon,key=outcome.sector||c.theatre.objective;
    if(o&&r.returned>0){
     (o.known??={})[key]={op:report.operation,garrison:r.estimate,fortification:r.works?c.theatre.nodes[key]?.fortification??null:null,
      mines:r.minefields>0,seen:r.seen,by:'patrol'};
    }
    report.recon={...r,sector:key,fielded:(outcome.soldiers||[]).length,lost:(outcome.soldiers||[]).filter((x     )=>x.state!=='FIT').length};
    if(r.compromised&&o){o.intel=clamp((o.intel||.3)+.05,.05,.95);o.expects=key;}
    report.note=report.note||(r.returned?'The patrol came back'+(r.compromised?' after being seen':'')+' with '+r.seen+' of them counted'+(r.minefields?', and '+r.minefields+' minefield'+(r.minefields>1?'s':'')+' found':'')+'.':'The patrol did not come back.');
   }
   if(outcome.kind==='raid'&&outcome.raid){
    const r=outcome.raid,o=c.opfor;
    c.interrogations=(c.interrogations||0)+r.prisoners;
    report.prisonersTaken=(report.prisonersTaken||0)+r.prisoners;
    if(o){o.morale=clamp((o.morale??.7)-.02*r.prisoners-(r.searched?.02:0),.2,1);}
    const node=c.theatre.nodes[outcome.sector||c.theatre.objective];
    if(node)node.garrison=Math.max(4,node.garrison-(outcome.enemyKilled||0)-(r.prisoners||0));
    report.raid={...r,fielded:(outcome.soldiers||[]).length,lost:(outcome.soldiers||[]).filter((x     )=>x.state!=='FIT').length};
    report.note=report.note||('The raid came back with '+r.prisoners+' prisoner'+(r.prisoners===1?'':'s')+(r.searched?' and whatever was in the position':'')+'.');
   }
   if(outcome.kind==='deceive'&&c.deception)report.deception={...c.deception};
  }
 });
}

/* ==== the battle ================================================================================== */

const Sim=root.CinderSim;
if(Sim){
 const {Simulation:S,dist}=Sim,P=S.prototype;
 const opOf=P.campaignOpOf,setup=P.setup,resolve=P.resolveObjectives,readBack=P.campaignOutcome,perceive=P.perceive,step=P.step;
 const special=(k     )=>k==='recon'||k==='raid';

 /* A patrol or a raid is fought on their ground, facing their works, like an attack. */
 if(opOf)P.campaignOpOf=function(){
  const k=S.settings?.campaign?.kind;
  if(special(k)){
   if(!this.campaign||!this.sectors||!this.sectors.length||!this.bases)return null;
   if(this.mode&&this.mode!=='skirmish')return null;
   return{kind:k,defender:1,attacker:0,special:true};
  }
  return opOf.call(this);
 };

 /* At night between the lines they hold their own half of the ground and we hold ours: a sector's
    objectives run across the whole map for a daylight attack, and the ones on our side of it are not
    theirs to sleep in. The farthest two are theirs whatever the ground. */
 const positions=P.opPositions;
 if(positions)P.opPositions=function(op     ){
  const all=positions.call(this,op);
  if(!op||!op.special||!this.bases||all.length<3)return all;
  const back=(p     )=>Math.abs(p.x-this.bases[0]);
  const theirs=all.filter((p     )=>back(p)>=this.map.w*.45);
  return theirs.length>=2?theirs:all.slice().sort((a     ,b     )=>back(b)-back(a)).slice(0,2).sort((a     ,b     )=>b.weight-a.weight);
 };

 P.setup=function(){
  setup.call(this);
  if(this.campaign)this.applyCampaignFatigue();
  const op=this.campaignOp;
  /* A detachment’s night task is special too (deep-tasks.js), and sets itself up. */
  if(!op||!op.special||!WEEKS[op.kind])return;
  this.operationLimit=WEEKS[op.kind].limit;
  /* Night on their position: a sentry awake in each section, the rest asleep in their holes until
     something wakes them. */
  this.alarm={raised:false,at:null,why:null};
  for(const q of this.squads.filter((x     )=>x.team===1)){
   const men=this.units.filter((u     )=>u.squad===q.key&&u.alive&&!u.editorRemoved);
   men.forEach((u     ,i     )=>{u.resting=i>0;u.intent=i>0?'Asleep in his position':'On sentry';});
  }
  /* Ours carry what their trade carries, not what the slot they were put in was generated with. */
  const fielded=new Set((this.campaign?.fielded||[]).map((e     )=>e.unit));
  for(const u of this.units)if(u.team===0&&fielded.has(u.id))this.rearmForRole?.(u);
  /* Nobody fires until they are found: a patrol that shoots has told them it is there. A patrol goes
     out with the company's night sights; a raid does not have enough to go round. */
  for(const u of this.units)if(u.team===0&&fielded.has(u.id)){u.roeOrder='hold';if(op.kind==='recon')u.nightSight=true;
   /* The company's suppressors go out on its night work (stealth.js): a shot that has to be fired is not
      a flash on the hedge and a report the whole position hears. */
   this.fitSuppressor?.(u,true);}
  let objective=this.opPositions(op).slice().sort((a     ,b     )=>Math.abs(a.x-this.bases[0])-Math.abs(b.x-this.bases[0]))[0];
  const tw=Math.sign(this.bases[0]-objective.x)||1;
  const edge=this.homeEdge?this.homeEdge(0).at:(tw>0?this.map.w-2:2);
  /* How much ground there is between the position and our own edge, for the outpost and the start. */
  const room=Math.abs(edge-objective.x)-10;
  /* At night a position keeps an outpost forward of it: a section in cover on the likely approach,
     to hear what is coming. It is what a raid is for — small, forward, and a long way from help. It
     goes no further forward than leaves the raid room to start out of its hearing. */
  let outpost     =null;
  if(op.kind==='raid'){
   const q=this.squads.filter((x     )=>x.team===1&&this.units.some((u     )=>u.squad===x.key&&u.alive&&!u.editorRemoved))
    .map((x     )=>({x,men:this.units.filter((u     )=>u.squad===x.key&&u.alive&&!u.editorRemoved)}))
    .sort((a     ,b     )=>Math.abs(a.men[0].x-this.bases[0])-Math.abs(b.men[0].x-this.bases[0]))[0];
   /* Out in front of their own wire and mines, with a way back through them: a listening post
      behind the wire hears nothing. */
   let front=0;
   for(const b of this.belts||[])if(b.team===1&&Math.abs((b.y1+b.y2)/2-objective.y)<30)front=Math.max(front,(Math.max(b.x1,b.x2)-objective.x)*tw,(Math.min(b.x1,b.x2)-objective.x)*tw);
   for(const f of this.minefields||[])if(f.team===1&&Math.abs(f.y-objective.y)<30)front=Math.max(front,(f.x-objective.x)*tw+Math.max(f.depth,f.length)*.5);
   const fwd=clamp(Math.max(front+10,room-WEEKS.raid.startBack),20,Math.max(WEEKS.raid.outpostForward,front+10));
   if(q){
    const at=this.standable?this.standable({x:objective.x+tw*fwd,y:objective.y+(this.random()-.5)*16}):{x:objective.x+tw*fwd,y:objective.y};
    const cov=this.findCover?this.findCover(q.men[0],{x:at.x+tw*40,y:at.y},at,{radius:12}):null;
    const G=S.mineGeometry,mined=(p     )=>G&&(this.minefields||[]).some((f     )=>G.inField(f,p))||G&&(this.belts||[]).some((b     )=>G.onBelt(b,p,.5));
    const spot=cov&&!mined(cov)?cov:at;
    /* A listening post is two or three men, not a section: one awake on the gun, the others asleep beside
       it, a few paces apart in the same cover. The rest of the section stays in its holes with the
       position. The whole section used to be put out there packed into a three-by-three block — a small
       army seventy metres out, which is nothing a snatch party can take prisoners from, and nothing
       anybody posts at night. */
    const lp=q.men.slice(0,Math.min(3,q.men.length));
    let key=q.x.key;
    if(lp.length<q.men.length){
     key=q.x.key+'-LP';
     this.squads.push({...q.x,key,initial:lp.length,campaignName:(q.x.campaignName||q.x.key)+' listening post'});
     for(const u of lp)u.squad=key;
    }
    const across=tw>0?Math.PI/2:-Math.PI/2;
    lp.forEach((u     ,i     )=>{
     const off=i===0?0:(i%2?1:-1)*2.6;
     const p=this.standable?this.standable({x:spot.x+CinderDMath.cos(across)*off-tw*(i?1.2:0),y:spot.y+CinderDMath.sin(across)*off}):{x:spot.x,y:spot.y+off};
     u.x=p.x;u.y=p.y;u.path=[];u.goal=null;u.angle=tw>0?0:Math.PI;u.resting=i>0;
     u.posture=i?'prone':'crouch';u.intent=i?'Asleep at the listening post':'On sentry at the listening post';
    });
    if(key!==q.x.key)this.resetCommandNet?.();
    outpost={key,at:{x:spot.x,y:spot.y},face:{x:spot.x+tw*60,y:spot.y},men:lp.length};
    outpost.main={x:objective.x,y:objective.y};
    objective={...objective,x:spot.x,y:spot.y,id:null,name:'their outpost'};
    this.rebuildSpatial?.();
   }
  }
  this.patrol={kind:op.kind,phase:'infiltrate',objective,outpost,since:this.time,seen:new Set(),works:new Set(),observed:0,
   compromised:false,searched:0,returned:0,prisoners:0,startedWith:this.units.filter((u     )=>u.team===0&&u.alive&&!u.editorRemoved).length};
  const P0=this.patrol;
  /* Where to look from: short of the position on our side, in the best cover near there. */
  const toward=Math.sign(this.bases[0]-objective.x)||1;
  const standoff=op.kind==='recon'?WEEKS.recon.standoff:WEEKS.raid.assaultFrom;
  /* Short of it on our side, inside the map and never behind where the patrol starts from — which is
     out of a sentry's hearing: a patrol put down inside it is found at its own start line. */
  const start=this.units.filter((u     )=>u.team===0&&u.alive&&!u.editorRemoved);
  this.startBack(start,objective,toward,Math.min(room,op.kind==='recon'?standoff+80:WEEKS.raid.startBack));
  const sx=start.length?start.reduce((a     ,u     )=>a+u.x,0)/start.length:this.bases[0];
  P0.startAt={x:sx,y:start.length?start.reduce((a     ,u     )=>a+u.y,0)/start.length:this.map.h/2};
  const lim=toward>0?Math.min(sx-12,this.map.w-6):Math.max(sx+12,6);
  const wx=toward>0?Math.min(objective.x+standoff,lim):Math.max(objective.x-standoff,lim);
  const want={x:wx,y:objective.y};
  P0.from=op.kind==='recon'?this.observationPost(objective,toward,standoff,lim)||(this.standable?this.standable(want):want):
   (this.standable?this.standable(want):want);
  /* The raid's fire support: level with the assault position, twenty metres out to the flank, so its
     fire crosses the assault's front rather than going over its head. */
  if(op.kind==='raid'){
   const side=objective.y<this.map.h/2?1:-1;
   if(outpost){
    /* A snatch comes in from the flank of the post, where its sentry is not looking — he watches his
       front, towards us — and from close: round wide first, abeam of it and forty metres off, then in on
       its flank to twelve metres, from where the rush is a few seconds and the men woken by the box are
       still getting their wits back when two rifles are over them. From twenty-five metres in front of it
       the rush was fire and movement across open ground, the position behind woke, and the raid was shot
       up short of the post. The covering group lies out on the other side and forward, where its fire
       crosses the front of the post and reaches the position behind it. */
    const F=WEEKS.raid.flank;
    const at=(dx     ,dy     )=>{const p={x:clamp(objective.x+toward*dx,6,this.map.w-6),y:clamp(objective.y+dy,6,this.map.h-6)};return this.standable?this.standable(p):p;};
    P0.via=at(F.via[0],side*F.via[1]);
    P0.from=at(F.from[0],side*F.from[1]);
    P0.support=at(F.support[0],-side*F.support[1]);
   }else{
    const sp={x:P0.from.x+toward*6,y:clamp(P0.from.y+side*20,6,this.map.h-6)};
    P0.support=this.standable?this.standable(sp):sp;
   }
  }
  /* Low and slow on the way in; flat and still at the position. */
  for(const u of start)if(fielded.has(u.id))u.stanceOrder='crouch';
  this.log(op.kind==='recon'?'RECONNAISSANCE':'RAID',op.kind==='recon'
   ?'Four men, at night, onto '+(S.settings.campaign.sectorName||'the position')+': get to where it can be seen, watch it, and come back.'
   :'Two sections, at night, suppressed, onto the listening post in front of their nearest position: take the men in it, search it, and get out before the position stands to.');
 };

 /* Where a patrol can watch from: on our side of the position, far enough off to lie unseen, with a
    line of sight onto the objective and the ground round it — the patrol knows where the position is,
    not where the men in it are, so that is all it is judged on — and cover for a man lying down if
    there is any. Straight out from the objective in a town is usually the side of a house. */
 P.observationPost=function(objective     ,toward     ,standoff     ,lim     ){
  const looks=[{x:objective.x,y:objective.y},{x:objective.x,y:objective.y-12},{x:objective.x,y:objective.y+12},
   {x:objective.x+toward*14,y:objective.y},{x:objective.x+toward*14,y:objective.y-10},{x:objective.x+toward*14,y:objective.y+10}];
  let best=null,score=-Infinity;
  for(let i=0;i<48;i++){
   const r=standoff*.7+(i%4)*standoff*.18,a=(Math.floor(i/4)/11-.5)*2.2;
   const x=objective.x+toward*CinderDMath.cos(a)*r,y=objective.y+CinderDMath.sin(a)*r;
   if(x<6||y<6||x>this.map.w-6||y>this.map.h-6)continue;
   if(toward>0?x>lim:x<lim)continue;
   const p=this.standable?this.standable({x,y}):{x,y};
   if(this.blocked(Math.round(p.x),Math.round(p.y),.3))continue;
   const eye={x:p.x,y:p.y,posture:'crouch'};
   let seen=0;for(const l of looks)if(this.sight(eye,{x:l.x,y:l.y,posture:'stand'}))seen++;
   if(!seen)continue;
   const covered=this.protectedAt?this.protectedAt(p,objective,'prone'):false;
   const s=seen*3+(covered?2:0)-Math.abs(dist(p,objective)-standoff)*.03;
   if(s>score){score=s;best={x:p.x,y:p.y,seen,covered};}
  }
  return best;
 };
 /* Put the men who are going out at least `want` metres short of the objective, as the map allows: the
    generated deployment is for a daylight battle and can put them inside a sentry's night sight. */
 P.startBack=function(men     ,objective     ,toward     ,want     ){
  if(!men.length||!(want>0))return;
  const sx=men.reduce((a     ,u     )=>a+u.x,0)/men.length;
  const tx=objective.x+toward*want;
  if(toward>0?sx>=tx:sx<=tx)return;
  const dx=tx-sx;
  for(const u of men){
   const p=this.standable?this.standable({x:clamp(u.x+dx,8,this.map.w-8),y:u.y}):{x:clamp(u.x+dx,8,this.map.w-8),y:u.y};
   u.x=p.x;u.y=p.y;u.path=[];u.goal=null;u.slot=null;
  }
  this.rebuildSpatial?.();
 };
 /* Men woken by the battle: a sentry who sees or hears us, rounds cracking, a flare, a man hit. */
 P.raiseAlarm=function(why     ){
  const a=this.alarm;if(!a||a.raised)return;
  a.raised=true;a.at=this.time;a.why=why;
  for(const u of this.units)if(u.team===1&&u.resting){u.resting=false;u.wakeAt=this.time+1.5+this.random()*4;}
  if(this.patrol&&!this.patrol.compromised){this.patrol.compromised=true;this.patrol.compromisedWhy=why;}
  for(const u of this.units)if(u.team===0&&u.roeOrder==='hold')u.roeOrder=null;
  this.log('ALARM',why+'. The position is standing to.');
 };
 if(perceive)P.perceive=function(u     ){
  if(u&&(u.resting||this.time<(u.wakeAt||0))){u.seen=[];return;}
  return perceive.call(this,u);
 };
 /* A sentry before anything has happened is one cold man in a hole at three in the morning, listening
    as much as looking, over an arc he has watched for two hours. Once the position stands to, everybody
    is looking, and looking hard. */
 const observe=P.observationFactor;
 if(observe)P.observationFactor=function(u     ){
  const f=observe.call(this,u);
  return u&&u.team===1&&this.alarm&&!this.alarm.raised&&this.campaignOp&&this.campaignOp.special?f*WEEKS.sentry:f;
 };
 P.step=function(dt     ){
  if(this.result)return;
  step.call(this,dt);
  const P0=this.patrol;
  if(!P0||!this.alarm)return;
  if(!this.alarm.raised){
   for(const u of this.units){
    if(u.team!==1||!u.alive||u.editorRemoved)continue;
    if((u.seen||[]).length){this.raiseAlarm('A sentry has seen movement');break;}
    if(u.suppression>.25){this.raiseAlarm('Firing on the position');break;}
    /* A man hit is noticed when the shot was heard, or when somebody awake sees him go down or finds
       him — a sentry dropped by a suppressed round in the dark is not, by itself, an alarm. */
    if(u.incapacitated&&(this.time-(this.loudAt?.[0]??-99)<5||(this.fallSeen?this.fallSeen(u):true))){this.raiseAlarm('A man hit on the position');break;}
   }
   if(!this.alarm.raised&&(this.flares||[]).some((f     )=>f.burning&&f.team===0))this.raiseAlarm('A flare from our side');
  }
  if(P0.kind==='raid'&&(P0.phase==='assault'||P0.phase==='search')&&this.time>=(P0.surpriseAt||0)){
   P0.surpriseAt=this.time+.5;
   this.raidSurprise();
  }
  if(P0.kind==='raid'&&(P0.phase==='search'||P0.phase==='exfil'))this.carryPrisoners();
  /* The box stays down while the raid is in and on its way out: when one mission is finished and the
     mortars can fire again, another goes onto the position behind the post — so long as none of the raid
     is under it. One short mission woke the position and then left it free to shoot the raid up on its
     way home. */
  if(P0.kind==='raid'&&P0.boxed&&(P0.phase==='assault'||P0.phase==='search'||P0.phase==='exfil')&&this.time>=(P0.reboxAt||0)){
   P0.reboxAt=this.time+3;
   const m=P0.boxId!=null&&this.missionById?this.missionById(P0.boxId):null;
   if((!m||m.state==='COMPLETE')&&this.supportAvailable&&this.supportAvailable(0,'mortar')){P0.boxed=false;this.raidBox();}
  }
  if(P0.kind==='raid'){
   /* A raid's prisoners are walked to its own edge, not to a cage behind an objective it is not going
      to hold: the collection point is put there before anybody surrenders (prisoners.js loads after
      this file and opens one wherever it likes if there is not one already). */
   const st=this.prisonerState;
   if(st&&!st.cages[0]){const at=this.exitPointFor?this.exitPointFor(P0.startAt,0):P0.startAt;
    st.cages[0]={id:'cage0',x:at.x,y:at.y,w:4.6,d:4.6,h:1.1,z:0,hp:240,maxHp:240,fixture:'cage',team:0,prisonerCage:true};}
   this.prisonersHome();
  }
  /* What the patrol can see from where it is lying. */
  if(P0.kind==='recon'&&this.time>=(P0.lookAt||0)){
   P0.lookAt=this.time+.5;
   for(const u of this.units){
    if(u.team!==0||!u.alive||u.editorRemoved||u.incapacitated)continue;
    for(const id of u.seen||[]){const e=this.entity(id);if(e&&!e.vehicle&&e.team===1)P0.seen.add(id);}
    for(const o of this.objects){
     if(o.team!==1||!['trench','fieldwork','bunker'].includes(o.fixture)||P0.works.has(o.id))continue;
     /* The works are seen when the top of them is: sandbags against the skyline, the spoil of a trench. */
     /* (As dark as it is 7.421) by the one law of sight, half as far as he would make out a man standing there: starlight 27 m and
        140 by goggles, a full moon 110 and 170 */
     const law=!!(S.nightLit&&S.nightLit()&&this.eyeShare);
     const weather=law?this.weatherShare():this.visibility/Math.max(.05,this.ambientLight?this.ambientLight():1);
     const reach=law?250*weather*(this.gogglesOn&&this.gogglesOn(u)?this.tubeShareOn(o,u):this.eyeShare(o)):(u.nightSight?120:70)*weather*(this.lightFactor?Math.max(1,this.lightFactor(o)*.5):1);
     if(dist(u,o)<reach&&this.sight({x:u.x,y:u.y,posture:u.posture==='prone'?'crouch':u.posture},{x:o.x,y:o.y,posture:'stand'}))P0.works.add(o.id);
    }
   }
   if(P0.phase==='observe')P0.observed+=.5;
  }
  /* The last stretch on the belly: inside a hundred and twenty metres of their position a patrol
     crawls, and a raid inside ninety. */
  if(!P0.compromised&&(P0.phase==='infiltrate'||P0.phase==='observe')){
   const close=P0.kind==='recon'?120:90;
   for(const u of this.units){
    if(u.team!==0||!u.alive||u.editorRemoved||u.stanceOrder==null||u.stanceOrder==='auto')continue;
    u.stanceOrder=P0.phase==='observe'?(P0.observeStance||'prone'):dist(u,P0.objective)<close?'prone':'crouch';
   }
  }
  if(this.patrol.phase==='exfil')this.patrolLeaves();
 };
 /* The box: the target was registered in daylight and the mortars given the time before the raid left,
    so there is no ranging round to wake anybody. The raid lies at its assault position until the box
    comes down on the position behind the outpost, and goes in under it: the barrage is zero hour. Close
    to the raid by design — the risk was accepted when the raid was planned. */
 P.raidBox=function(){
  const P0=this.patrol;
  if(P0.boxed||!this.callForFire||!P0.outpost||!P0.outpost.main)return;
  P0.boxed=true;
  const at=P0.outpost.main;
  const ours=this.units.filter((u     )=>u.team===0&&u.alive&&!u.editorRemoved);
  if(ours.some((u     )=>dist(u,at)<WEEKS.raid.boxClear))return;
  const no=this.callForFire(0,'mortar',at,null,{force:true,player:true});
  if(no)return;
  const m=this.support[0].missions.at(-1);
  m.state='SHOT';m.observed={x:at.x,y:at.y};m.registered=true;
  P0.boxId=m.id;P0.boxCalled=this.time;
  this.log('RAID','In position. The mortars have the time: the box comes down on their position behind the outpost, and the raid goes in under it.');
 };
 /* Whether the box is coming down: its first rounds are a second from landing, or it has been fired
    and gone. With no box, the raid goes when it is ready. */
 P.boxLanded=function(){
  const P0=this.patrol;
  if(P0.boxId==null)return true;
  const m=this.missionById?this.missionById(P0.boxId):null;
  if(!m||m.state==='COMPLETE')return true;
  if(m.state!=='EFFECT'||!m.rounds)return false;
  const first=(this.incoming||[]).filter((s     )=>s.mission===m.id).reduce((a     ,s     )=>Math.min(a,s.at),Infinity);
  return first===Infinity||this.time>=first-1;
 };
 /* Men caught in their holes: woken in the last twenty seconds, or not woken at all, with two of ours
    standing over them. Most put their hands up — it is the whole reason a raid goes in at night — and
    a man of real composure and discipline fights where he is, which is the risk the raiders take. */
 P.raidSurprise=function(){
  if(!this.takePrisoner)return;
  const R=WEEKS.raid;
  for(const u of this.units){
   if(u.team!==1||!u.alive||u.pw||u.editorRemoved||u.incapacitated||u.surpriseChecked||u.lastStand)continue;
   if(!u.resting&&!(this.time<(u.wakeAt||-1e9)+R.dazed))continue;
   let over=null,n=0;
   for(const v of this.units){
    if(v.team!==0||!v.alive||v.incapacitated||v.pw||v.editorRemoved||dist(v,u)>R.overRange)continue;
    if(this.sight(v,u)){over=over||v;if(++n>=2)break;}
   }
   if(n<2)continue;
   u.surpriseChecked=true;
   const person=this.ensurePerson?.(u);
   const t=person&&person.traits||{composure:.5,discipline:.5};
   if(t.composure*.5+t.discipline*.45>.72){u.lastStand=true;u.intent='Caught in his hole: fighting where he is';continue;}
   u.resting=false;
   this.takePrisoner(u,0,'surprised');
   this.log('SURRENDER',(person?.name||'A soldier')+' is caught in his position and has put his hands up.');
  }
 };
 /* The wounded they leave behind are ours once the position is searched, and a raid carries home as
    many as it can spare the men for: a prisoner who can be questioned is what it came for. */
 P.carryPrisoners=function(){
  const P0=this.patrol;
  if(!this.beginDrag||this.time<(P0.carryAt||0))return;
  P0.carryAt=this.time+1;
  const carried=this.units.filter((v     )=>v.team===0&&v.alive&&v.dragging!=null&&this.unitById(v.dragging)?.pw).length;
  if(carried+(P0.carriedPw||0)>=WEEKS.raid.carry)return;
  for(const pw of this.units){
   if(!pw.pw||pw.custody!==0||pw.dead||pw.editorRemoved||pw.pw.counted||pw.pw.state!=='CASUALTY'||pw.draggedBy!=null)continue;
   let best=null,bd=30;
   for(const v of this.units){
    if(v.team!==0||!v.alive||v.incapacitated||v.pw||v.editorRemoved||v.dragging!=null||v.escortDuty||v.carryingFor!=null||v.treating!=null)continue;
    const d=dist(v,pw);if(d<bd){bd=d;best=v;}
   }
   if(!best)continue;
   best.aidPostOverride=this.exitPointFor?this.exitPointFor(best,0):{x:P0.startAt.x,y:best.y};
   if(this.beginDrag(best,pw)){best.intent='Carrying a wounded prisoner out';return;}
   best.aidPostOverride=null;
  }
 };
 /* Out at their own edge: a man who reaches it with the patrol is back, and anybody he is carrying
    or escorting comes back with him. */
 P.patrolLeaves=function(){
  const P0=this.patrol;
  for(const u of this.units){
   if(u.team!==0||!u.alive||u.editorRemoved||u.incapacitated||u.pw)continue;
   if(!this.offTheField||!this.offTheField(u,0))continue;
   const patient=u.dragging!=null?this.unitById(u.dragging):null;
   if(patient){
    this.dropCasualty?.(u,null);
    if(patient.pw){patient.pw.counted=true;patient.pw.state='AWAY';patient.editorRemoved=true;P0.prisoners++;P0.carriedPw=(P0.carriedPw||0)+1;}
    else{patient.alive=false;patient.editorRemoved=true;patient.withdrawnOff=true;patient.carriedOff=true;P0.carried=(P0.carried||0)+1;}
   }
   u.alive=false;u.editorRemoved=true;u.withdrawnOff=true;P0.returned++;
  }
  /* Wounded carried to the edge and set down there are home. */
  for(const u of this.units){
   if(u.team!==0||u.dead||u.editorRemoved||!u.incapacitated||u.draggedBy!=null||!this.offTheField||!this.offTheField(u,0))continue;
   u.alive=false;u.editorRemoved=true;u.withdrawnOff=true;u.carriedOff=true;P0.carried=(P0.carried||0)+1;
  }
  this.prisonersHome();
 };
 /* Prisoners walked back to our edge by their escort — into the cage there, or onto the lorry from it —
    count as taken back. */
 const home=new Set(['HELD','PROCESSING','PROCESSED','AWAY']);
 P.prisonersHome=function(){
  const P0=this.patrol;
  for(const u of this.units){
   if(!u.pw||u.custody!==0||u.dead||u.pw.counted)continue;
   if(home.has(u.pw.state)||this.offTheField&&this.offTheField(u,0)){u.pw.counted=true;u.pw.state='AWAY';u.editorRemoved=true;P0.prisoners++;}
  }
 };
 /* A patrol's wounded go home with it: the casualty point is where it came in, at its own edge. */
 const ccp=P.collectionPoint;
 if(ccp)P.collectionPoint=function(team     ,near     ){
  if(team!==0||!this.patrol||!this.exitPointFor)return ccp.call(this,team,near);
  return this.exitPointFor(near||this.patrol.startAt,0);
 };

 /* The plan, phase by phase, from what the patrol knows. */
 /* The moves carry pressOn: the company passes an order down as its own, and a section that sees the
    enemy inside ninety metres on an ordinary move halts and waits on the company — which for a patrol
    creeping up on a position it has been sent to watch is the one thing it must not do. */
 function reconPlan(           team     ,free     ,picture     ,tasks     ,why     ){
  const P0=this.patrol;
  const exit=(q     )=>this.exitPointFor?this.exitPointFor(q.at,team):{x:this.bases[team],y:q.at.y};
  for(const q of free){
   if(P0.phase==='exfil'){tasks[q.key]=S._newTask('WITHDRAW',exit(q),{reason:P0.compromised?'Seen: breaking contact and getting back':'Seen what there is to see: coming back',quiet:!P0.compromised,by:'player'});continue;}
   if(P0.phase==='observe'){tasks[q.key]=S._newTask('DEFEND',P0.from,{reason:'Lying up, watching the position',face:P0.objective,by:'player'});continue;}
   tasks[q.key]=S._newTask('MOVE',P0.from,{reason:'Moving up to where the position can be seen',pace:'slow',arrive:3,pressOn:true,by:'player'});
  }
  why.push(P0.phase==='exfil'?'Coming back':P0.phase==='observe'?'Watching the position':'Moving up');
 }
 /* The raid: the first section is the assault group, the second its fire support from the flank. */
 function raidPlan(           team     ,free     ,picture     ,tasks     ,why     ){
  const P0=this.patrol,obj=P0.objective;
  const exit=(q     )=>this.exitPointFor?this.exitPointFor(q.at,team):{x:this.bases[team],y:q.at.y};
  const order=(P0.groups??=free.map((q     )=>q.key));
  const role=(q     )=>order.indexOf(q.key)===0||!P0.support?'assault':'support';
  free.forEach((q     )=>{
   const r=role(q);
   if(P0.phase==='exfil'){
    /* A group with nobody to carry does not run for the edge while the other is still dragging prisoners
       and wounded across the open: it lies up between them and the position and covers them back, and
       goes when they are past it. */
    const carrying=(k     )=>this.units.some((u     )=>u.squad===k&&u.alive&&!u.incapacitated&&(u.dragging!=null||u.carryingFor!=null||u.escortDuty));
    const other=free.find((x     )=>x!==q);
    if(other&&!carrying(q.key)&&carrying(other.key)&&dist(other.at,exit(other))>25){
     const d=Math.hypot(obj.x-other.at.x,obj.y-other.at.y)||1;
     const at=this.standable({x:other.at.x+(obj.x-other.at.x)/d*10,y:other.at.y+(obj.y-other.at.y)/d*10});
     tasks[q.key]=S._newTask('DEFEND',at,{reason:'Covering the others out: they are carrying',face:obj,radius:8,by:'player'});return;
    }
    tasks[q.key]=S._newTask('WITHDRAW',exit(q),{reason:P0.prisoners||this.units.some((u     )=>u.pw&&u.custody===0&&!u.dead)?'Out, with the prisoners':'Out',by:'player'});return;
   }
   if(P0.phase==='search'){tasks[q.key]=S._newTask(r==='assault'?'SECURE':'DEFEND',r==='assault'?obj:P0.support,{objectiveId:obj.id,face:obj,
    reason:r==='assault'?'Searching the position':'Covering the search',by:'player'});return;}
   if(P0.phase==='assault'){
    /* The assault goes in at once and does not stop: it is lying twenty-five metres off them and
       every second it spends there is a second for their position to stand to. Its support puts its
       fire on the position behind the outpost, which is what would otherwise shoot the assault in. */
    const depth=P0.outpost&&P0.outpost.main||obj;
    tasks[q.key]=r==='assault'?S._newTask('ATTACK',obj,{objectiveId:obj.id,assembleAt:P0.from,goNow:true,forced:!!P0.charge,rushLeg:P0.charge?WEEKS.raid.chargeFrom+8:0,rushTime:P0.charge?14:0,reason:'Into the position',press:true,by:'player'})
     :S._newTask('SUPPORT',P0.support,{target:{x:depth.x,y:depth.y},objectiveId:obj.id,reason:P0.outpost?'Fire onto their position behind the outpost':'Fire onto the position for the assault',by:'player'});
    return;
   }
   const wide=r==='assault'&&P0.via&&!P0.viaDone;
   tasks[q.key]=S._newTask('MOVE',r==='assault'?(wide?P0.via:P0.from):P0.support,{reason:r==='assault'?(wide?'Round by the flank of the post, wide of it':P0.via?'In on the flank of the post':'Moving up to the assault position'):'Moving up to the fire position',pace:'slow',arrive:4,pressOn:true,by:'player'});
  });
  why.push('Raid: '+P0.phase);
 }
 (S.missionHooks??=[]).push(function(           team     ){
  const op=this.campaignOp;
  if(!op||!op.special||this.aftermath||this.decided||this.result)return null;
  if(team===1){
   /* Until the alarm goes they are asleep in their holes; after it, they hold and counter-attack. The
      outpost stays out where it was put. */
   const defend={type:'DEFEND',reserve:!!this.alarm?.raised,reserveAt:this.opReserveAt(op),positions:this.opPositions(op)};
   const o=this.patrol&&this.patrol.outpost;
   if(!o)return defend;
   return{type:'CUSTOM',plan(           team     ,free     ,picture     ,tasks     ,why     ,stance     ){
    if(free.some((q     )=>q.key===o.key))tasks[o.key]=S._newTask('DEFEND',o.at,{reason:'The outpost',face:o.face});
    this.planDefence(team,defend,free.filter((q     )=>q.key!==o.key),picture,tasks,why,stance);
   }};
  }
  return{type:'CUSTOM',plan:op.kind==='recon'?reconPlan:raidPlan,press:{attackRatio:.5}};
 });

 /* Phases and the end. */
 P.resolveObjectives=function(dt     ){
  const op=this.campaignOp;
  if(!op||!op.special)return resolve.call(this,dt);
  const P0=this.patrol;if(!P0)return;
  const ours=this.units.filter((u     )=>u.team===0&&u.alive&&!u.editorRemoved&&!u.incapacitated);
  const near=ours.filter((u     )=>dist(u,P0.from)<14||P0.support&&dist(u,P0.support)<14).length;
  if(op.kind==='recon'){
   /* Stuck short of the post: a patrol that cannot get the last few metres watches from where it lies,
      and one that cannot get anywhere near comes back. */
   if(P0.phase==='infiltrate'&&ours.length){
    const c={x:ours.reduce((a     ,u     )=>a+u.x,0)/ours.length,y:ours.reduce((a     ,u     )=>a+u.y,0)/ours.length};
    const d=dist(c,P0.from);
    if(P0.bestD==null||d<P0.bestD-2){P0.bestD=d;P0.bestAt=this.time;}
    else if(this.time-P0.bestAt>30){
     if(d<70&&this.sight({...c,posture:'crouch'},{x:P0.objective.x,y:P0.objective.y,posture:'stand'})){P0.from=this.standable?this.standable(c):c;P0.stalled=true;}
     else if(this.time-P0.bestAt>90){P0.phase='exfil';P0.since=this.time;P0.stalled=true;}
    }
   }
   if(P0.phase==='infiltrate'&&(near>=Math.max(1,Math.ceil(ours.length/2))||P0.compromised)){P0.phase=P0.compromised?'exfil':'observe';P0.since=this.time;
    if(P0.phase==='observe'){const crouch=this.protectedAt?this.protectedAt(P0.from,P0.objective,'crouch'):false;for(const u of ours)u.stanceOrder=crouch?'crouch':'prone';P0.observeStance=crouch?'crouch':'prone';}}
   if(P0.phase==='observe'&&(P0.observed>=WEEKS.recon.observe||P0.compromised)){P0.phase='exfil';P0.since=this.time;}
  }else{
   /* Seen on the way in, a long way out: the raid is off, and it comes back. Seen close: in. */
   const far=ours.length?Math.min(...ours.map((u     )=>dist(u,P0.objective))):0;
   if(P0.phase==='infiltrate'&&P0.compromised&&far>WEEKS.raid.abortBeyond){P0.phase='exfil';P0.since=this.time;P0.aborted=true;}
   /* In position: the box is called for, and the raid lies still until it lands (or until it is plain
      that it is not coming). Found first, it goes at once. */
   /* ...or as close as it is going to get: a raid that has not got any nearer in a minute goes from
      where it lies, if that is close enough to go from at all. */
   /* Round the flank first: the assault group is past its wide point when it is there, or when it has
      stopped getting any nearer to it (a wall, the map's edge) — and only then does it close. */
   if(P0.phase==='infiltrate'&&P0.via&&!P0.viaDone&&P0.groups){
    const g=ours.filter((u     )=>u.squad===P0.groups[0]);
    if(g.length){
     const c={x:g.reduce((a     ,u     )=>a+u.x,0)/g.length,y:g.reduce((a     ,u     )=>a+u.y,0)/g.length},d=dist(c,P0.via);
     if(P0.viaBest==null||d<P0.viaBest-2){P0.viaBest=d;P0.viaAt=this.time;}
     if(d<10||this.time-P0.viaAt>45){P0.viaDone=true;P0.bestD=null;const co=this.companyNode?.(0);if(co)co.nextAt=0;}
    }
   }
   if(P0.phase==='infiltrate'&&!P0.compromised&&ours.length&&(!P0.via||P0.viaDone)){
    const c={x:ours.reduce((a     ,u     )=>a+u.x,0)/ours.length,y:ours.reduce((a     ,u     )=>a+u.y,0)/ours.length};
    const d=dist(c,P0.from);
    if(P0.bestD==null||d<P0.bestD-2){P0.bestD=d;P0.bestAt=this.time;}
    else if(this.time-P0.bestAt>60&&far<60)P0.inPlace=true;
   }
   const ready=P0.phase==='infiltrate'&&(near>=Math.ceil(ours.length*.6)||P0.inPlace);
   if(ready){P0.readyAt??=this.time;this.raidBox();}
   const go=P0.compromised||ready&&(this.boxLanded()||this.time-P0.readyAt>WEEKS.raid.boxWait);
   if(P0.phase==='infiltrate'&&go){P0.phase='assault';P0.since=this.time;
    /* Going in on its own zero hour from the assault position, or found close enough to rush it
       through whatever they fire: a charge. Found further out, it is fought like any other assault. */
    P0.charge=!P0.compromised||far<=WEEKS.raid.chargeFrom;
    /* Going loud: off their bellies (the crawl in was an order, and it would hold them to a crawl for
       the whole assault), and free to fire. */
    for(const u of this.units)if(u.team===0){if(u.roeOrder==='hold')u.roeOrder=null;if(u.stanceOrder==='crouch'||u.stanceOrder==='prone')u.stanceOrder='auto';}}
   if(P0.phase==='assault'){
    /* On it: in among a position's holes, or within a few paces of a listening post — a raid that starts
       its rush twelve metres off the post is not on it before it has moved. */
    const inIt=ours.filter((u     )=>dist(u,P0.objective)<(P0.outpost?7:14)).length;
    /* Clear as far as the men on it can tell: nobody of theirs that any of ours can see on it. A man
       crouched behind the far side of a sandbag wall is found by the search, not known about before it. */
    const seen=new Set();for(const u of ours)for(const id of u.seen||[])seen.add(id);
    const held=this.units.filter((u     )=>u.team===1&&u.alive&&!u.editorRemoved&&!u.incapacitated&&!u.pw&&seen.has(u.id)&&dist(u,P0.objective)<18).length;
    /* Stalled: nobody any closer to it in a minute and a half, or too long at it altogether. Men on it
       are not stalled. */
    const closest=ours.length?Math.min(...ours.map((u     )=>dist(u,P0.objective))):Infinity;
    if(P0.closest==null||closest<P0.closest-3||inIt>=2){P0.closest=Math.min(closest,P0.closest??Infinity);P0.closerAt=this.time;}
    if(inIt>=2&&!held){P0.phase='search';P0.since=this.time;}
    else if(this.time-P0.closerAt>WEEKS.raid.stall||this.time-P0.since>WEEKS.raid.assaultLimit){P0.phase='exfil';P0.since=this.time;P0.stalled=true;}
   }
   if(P0.phase==='search'){
    P0.searched+=dt;
    /* Whoever is lying hurt in the position is ours now: searched, dressed, and carried back. */
    if(this.takePrisoner)for(const u of this.units){
     if(u.team!==1||u.dead||u.pw||u.editorRemoved||!u.incapacitated||dist(u,P0.objective)>18)continue;
     this.takePrisoner(u,0,'wounded');
    }
    if(P0.searched>=WEEKS.raid.search){P0.phase='exfil';P0.since=this.time;}
   }
  }
  /* A patrol that is losing men comes back whatever phase it is in. */
  if(P0.phase!=='exfil'&&ours.length<Math.ceil(P0.startedWith/2)){P0.phase='exfil';P0.since=this.time;}
  if(P0.phase==='exfil'&&!P0.freed){P0.freed=true;for(const u of this.units)if(u.team===0&&(u.stanceOrder==='prone'||u.stanceOrder==='crouch'))u.stanceOrder='auto';}
  if(this.result)return;
  const out=!ours.length;
  if(P0.phase==='exfil'&&out||this.time>=this.operationLimit){
   const back=P0.returned;
   if(op.kind==='recon'){
    const got=back>0&&(P0.seen.size>0||P0.works.size>0||this.minefields?.some((f     )=>f.known[0]));
    this.result=got?'VICTORY':'DEFEAT';
    this.endReason=back?('The patrol is back'+(P0.compromised?' after being seen':'')+': '+P0.seen.size+' of them counted'):'The patrol has not come back';
   }else{
    this.result=P0.prisoners>0||P0.searched>=WEEKS.raid.search?'VICTORY':'DEFEAT';
    this.endReason=P0.aborted&&!P0.prisoners?'The raid was seen on the way in and came back':'The raid is back with '+P0.prisoners+' prisoner'+(P0.prisoners===1?'':'s')+(P0.searched>=WEEKS.raid.search?' and the position searched':'');
   }
   if(this.time>=this.operationLimit&&!out)this.endReason+=' — first light, and some of them are still out there';
  }
 };
 /* A patrol or a raid does not light itself up: it goes out without flares, and the light that finds it
    is theirs. */
 const flare=P.sectionFlare;
 if(flare)P.sectionFlare=function(sec     ){
  if(sec.team===0&&this.patrol)return null;
  return flare.call(this,sec);
 };
 /* Men walking off their own edge are not a company that has lost its men, and a patrol does not
    break off: it comes back or it does not. */
 const culminate=P.checkCulmination,breakOff=P.checkBreakOff;
 if(culminate)P.checkCulmination=function(){if(this.campaignOp&&this.campaignOp.special)return;return culminate.call(this);};
 if(breakOff)P.checkBreakOff=function(){if(this.campaignOp&&this.campaignOp.special)return;return breakOff.call(this);};
 /* No aftermath after a patrol: whoever is still out there is out there. */
 const aftermathApplies=P.aftermathApplies;
 if(aftermathApplies)P.aftermathApplies=function(){return this.campaignOp&&this.campaignOp.special?false:aftermathApplies.call(this);};

 P.campaignOutcome=function(){
  const out=readBack.call(this);
  const op=this.campaignOp;
  if(!out||!op||!op.special||!this.patrol)return out;
  const P0=this.patrol;
  /* Nobody took or lost ground: the week is a HOLD as far as the front is concerned, with what the
     patrol or the raid did carried on the outcome. Men still out on the field when the light comes
     are missing: the ones who are not dead are the other side's. */
  out.kind=op.kind;out.success=this.result==='VICTORY';out.result='HOLD';
  out.sector=S.settings?.campaign?.sector||null;
  out.duration=this.time;
  const minefields=(this.minefields||[]).filter((f     )=>f.known[0]&&f.team===1).length;
  if(op.kind==='recon')out.recon={returned:P0.returned,seen:P0.seen.size,works:P0.works.size,minefields,
   /* The count, extrapolated, and the positions they could see: a fire position is a man or two. */
   compromised:P0.compromised,estimate:this.reconEstimate(),alarm:this.alarm?.why||null};
  else out.raid={returned:P0.returned,prisoners:P0.prisoners,searched:P0.searched>=WEEKS.raid.search,compromised:P0.compromised};
  return out;
 };

 /* What the patrol's count comes to, as our staff would work it: position by position, from the men
    counted and the works seen, with the positions it could not see assumed held like the ones it could. */
 P.reconEstimate=function(){
  const P0=this.patrol;if(!P0)return null;
  const pos=this.opPositions?this.opPositions(this.campaignOp):(this.sectors||[]);
  if(!pos.length)return Math.max(4,Math.round(P0.seen.size*1.2));
  const nearest=(e     )=>pos.reduce((b     ,p     )=>!b||dist(p,e)<dist(b,e)?p:b,null);
  /* Each man counted goes to the position he was seen at; a position seen dug in is known to be held
     even if nobody was seen in it. */
  const count=new Map();
  for(const id of P0.seen){const e=this.entity(id);if(e){const p=nearest(e);count.set(p,(count.get(p)||0)+1);}}
  for(const o of this.objects)if(P0.works.has(o.id)){const p=nearest(o);if(!count.has(p))count.set(p,0);}
  if(!count.size)return null;
  /* Men in the positions that were watched are undercounted — asleep in their holes, behind the
     parapet — by about a third. A position held at all is held by a section at least, and the ones
     that could not be seen are taken to be held like the ones that could, up to a reinforced section
     each: over every objective in the sector, which is what they will be holding when we come for it. */
  const seenMen=[...count.values()].reduce((a,b)=>a+b,0);
  const all=Math.max(pos.length,(this.sectors||[]).length);
  const perPos=clamp(seenMen*1.3/count.size,6,9);
  return Math.round(Math.max(seenMen*1.3,perPos*all));
 };
 /* A man goes out with what his trade carries (the generated slot he was put in may not be). */
 P.rearmForRole=function(u     ){
  const want=u.campaignRole;if(!want||u.weapon===want)return;
  u.weapon=want;u.role=want;u.weaponId=null;
  this.ensureWeapon?.(u);
  if(this.initAmmunition){u.magazines=null;this.initAmmunition(u);this.syncReserve?.(u);}
  u.grenadeLoad=null;u.grenades=undefined;
 };

 /* Tired men: slower feet and a shorter fuse, from the campaign's figure for each man. */
 P.applyCampaignFatigue=function(){
  const roster=new Map((this.campaign.state?.roster||[]).map((s     )=>[s.id,s]));
  for(const u of this.units){
   if(u.team!==0||u.campaignId==null)continue;
   const s     =roster.get(u.campaignId);if(!s)continue;
   u.campaignRole=s.role;
   const f=s.fatigue||0;if(f<=0)continue;
   u.fatigue=Math.max(u.fatigue||0,f*.7);
   const p=this.ensurePerson?.(u);
   if(p){p.stress=clamp((p.stress||0)+f*.25,0,1);p.fatigue=f;}
   u.morale=clamp((u.morale??1)-f*.18,.2,1);
  }
 };
}
})(typeof globalThis!=='undefined'?globalThis:this);
