/* GENERATED from src/campaign-infrastructure.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What is built on the ground, by whom, and what it is worth when somebody takes it away.

   A sector used to be a name, a garrison and a fortification number. Holding it did nothing
   except let you attack the next one, so there was no reason to hold anything except the thing
   in front of you and no reason to care which sector you lost.

   Ground is worth what is ON it. Two kinds of thing get built:

   FACILITIES are what a rear area is: a field hospital that halves how long a wounded man is
   out, a workshop that makes vehicles good again, an airstrip that is the only way paratroops
   ever leave the ground, a forward dump that shortens the convoy run, a signals station that is
   worth more intelligence than a dozen prisoners. Each one takes weeks of somebody's labour and
   a lorry-load of stores, each one only works while the sector it is in is held AND in supply,
   and each one is a thing the other side would very much like to burn.

   DEFENCES are what a position is: wire, a minefield, dug trenches, a strongpoint, registered
   mortar lines. They take the same labour and the same stores, they belong to whoever holds the
   ground, and — this is the part that matters — THEY ARRIVE ON THE BATTLEFIELD. A sector you
   have wired and dug is a sector the enemy has to cross wire and trenches to take; a sector
   they have spent four weeks on is four weeks of wire between you and the objective. Defences
   are also the most attackable thing either side owns: a raid does not take ground, it breaks
   the minefield, and then the ground is worth less.

   The whole point is that the campaign map stops being a graph of who-owns-what and becomes a
   record of work. Every sector you have held for a month looks different from one you took last
   week, and it looks different ON THE FIELD rather than only on a screen. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* `labour` is engineer-weeks. `stores` is what it consumes from the quartermaster, by nature.
   `upkeep` is what it costs every week to keep working, which is why you cannot simply build
   everything. */
const FACILITIES     ={
 hospital:{label:'Field hospital',labour:6,stores:{sandbag:14,steel:60,dressing:40},
  upkeep:{dressing:8,plasma:1},
  note:'A wounded man is out for half as long. The single most valuable thing a formation can build.',
  effect:'Recovery halved for everybody on the roll'},
 workshop:{label:'Vehicle workshop',labour:5,stores:{steel:140,parts:2},
  upkeep:{parts:1,fuel:60},
  note:'Vehicles that were knocked out come back. Without it, a lost carrier is a lost carrier.',
  effect:'One vehicle made good every other operation'},
 airstrip:{label:'Forward airstrip',labour:9,stores:{sandbag:30,steel:180,fuel:400},
  upkeep:{fuel:180},
  note:'A strip of graded dirt and a windsock. Nothing drops out of an aeroplane without one.',
  effect:'Airborne insertion and air support become available'},
 dump:{label:'Forward dump',labour:4,stores:{sandbag:20,steel:70},
  upkeep:{},
  note:'Stores held forward instead of at the railhead. The convoy run gets shorter.',
  effect:'+25% of everything the theatre sends forward'},
 signals:{label:'Signals station',labour:5,stores:{steel:90,parts:1},
  upkeep:{parts:.5},
  note:'Masts, a generator and somebody listening. You learn what they are doing.',
  effect:'Intelligence accuracy up; theirs down'},
 depothq:{label:'Training depot',labour:7,stores:{sandbag:24,steel:110,r556:4000},
  upkeep:{r556:900},
  note:'Replacements arrive having fired a rifle before. It does not make them veterans.',
  effect:'Replacements arrive with real training'},
 rail:{label:'Rail spur',labour:8,stores:{steel:260},
  upkeep:{fuel:90},
  note:'A siding and two hundred metres of track. Everything heavy stops being a lorry problem.',
  effect:'Transport capacity up sharply'}
};

/* Defences are per-sector and they stack up to a level. Each level is another week of digging
   and another load of stores, and each level is visible on the battlefield. */
const DEFENCES     ={
 wire:{label:'Wire',labour:1,stores:{sandbag:8,steel:20},max:3,
  note:'Concertina across the approach. It does not stop anybody. It stops them being anywhere else.',
  field:'wire obstacles across the approach'},
 trench:{label:'Trenches',labour:2,stores:{sandbag:22},max:3,
  note:'Dug in, revetted, with a communication trench back. This is what a held sector looks like.',
  field:'a dug trench line with communication trenches'},
 mines:{label:'Minefield',labour:2,stores:{steel:60,powder:40},max:2,
  note:'Laid, recorded, and a nuisance to everybody including whoever laid it.',
  field:'a recorded minefield'},
 bunker:{label:'Strongpoint',labour:3,stores:{sandbag:40,steel:120},max:2,
  note:'Concrete, overhead cover and interlocking arcs. Expensive, and it does not move.',
  field:'concrete strongpoints with overhead cover'},
 registered:{label:'Registered lines',labour:1,stores:{mort81:12},max:2,
  note:'The mortars have fired on every approach and written the data down. It is not a building.',
  field:'pre-registered mortar lines on every approach'}
};

const INFRA={
 FACILITIES,DEFENCES,
 /* How much digging the company can do in a week. Engineers do most of it and everybody else
    does the rest, which is why a company with no engineers builds almost nothing. */
 labourPerEngineer:1,
 labourPerFitMan:.055,
 /* A facility only works while the sector is held and in supply. One that is cut off is not
    destroyed — it is simply not doing anything, which is the correct and more annoying answer. */
 requiresSupply:true,
 /* What a raid takes. Enemy sabotage that reaches a facility does not level it; it sets it back
    by this fraction of the labour that went into it. */
 raidDamage:[.35,.9],
 /* Defences degrade when they are fought over, and they do not survive the ground changing
    hands intact. */
 keptOnCapture:.3,
 /* A fighting patrol. Enemy defences could only be broken up by assaulting the sector they were
    on, which meant the player had no answer to ground that was being dug all the time except to
    attack into it — while the other side could reach into our rear areas with sabotage whenever
    they liked. This is the other direction: a small party goes out at night, cuts wire, lifts
    mines, blows a strongpoint, and comes back with fewer men than it left with. */
 raid:{
  party:[4,8],                    // how many men go
  stores:{powder:24,gren40:6},    // demolition charges and what they throw on the way out
  /* What the party is good at matters more than how many of them there are: this is the one
     thing in the campaign that a recce section is for. */
  perRecce:.06,
  recceCredit:4,                  // past a trained party of four, more men is not more stealth
  perMan:.02,
  /* What they are going against. Wire and mines are the point of a raid; a strongpoint is
     concrete and mostly survives being visited. */
  resists:{wire:.5,mines:.6,trench:1,registered:.9,bunker:1.6},
  /* They know we might come. A sector they have good intelligence on is a sector where the
     standing patrols are out — but not so much that a patrol is suicide, which is where these
     figures first landed: every term was subtractive and the chance sat on its floor. */
  alerted:.22,
  perLevel:.035,
  base:.5,
  /* What it costs. A raid that goes wrong costs most of the party; one that goes right still
     costs somebody. */
  /* A fighting patrol kills people. Nothing but a full assault could reduce a sector garrison,
     so a company that had been beaten once and let the front dig in had no lever at all: the
     garrison it could not face grew every quiet week and the only way to shrink it was to attack
     into it at odds it had already lost at. This is the lever. */
  garrison:[2,6],
  lossOnSuccess:[0,.25],
  lossOnFailure:[.15,.5],
  killed:.38,
  /* A raid is a night's work and a company only has one party trained up for it at a time. */
  everyWeeks:1
 }
};
C.infrastructureModel=INFRA;

/* ---- state ------------------------------------------------------------------------------- */

function ensure(c     ){
 C.theatreOf(c);
 if(!c.works)c.works={projects:[],built:{},log:[]};
 for(const key of Object.keys(c.theatre.nodes)){
  const node=c.theatre.nodes[key];
  node.facilities??={};
  node.defences??={};
  /* The ground both sides started on has been held for a long time, so it looks like it. */
  if(node.seeded===undefined){
   node.seeded=true;
   if(node.held===1){
    /* Even the forward sectors have been sat on long enough to have wire across the approach,
       which is what a fighting patrol goes out to cut. */
    node.defences.wire=node.depth>=3?1:1;
    if(node.depth>=3)node.defences.trench=node.depth>=4?2:1;
    if(node.depth>=3&&node.value>=4)node.defences.bunker=1;
   }
  }
 }
 return c.works;
}
C.worksOf=ensure;

/* How much work the company can do this week. An engineer is worth eighteen riflemen at this,
   which is the whole reason the establishment has any. */
function labour(c     ){
 const engineers=c.roster.filter((s     )=>s.state==='FIT'&&s.role==='ENGINEER').length;
 const fit=c.roster.filter((s     )=>s.state==='FIT').length;
 /* An attached engineer detachment, where this theatre has one. campaign-fortune.js sets it
    once at raise time and it is 1 without that file. */
 return (engineers*INFRA.labourPerEngineer+fit*INFRA.labourPerFitMan)*(c.worksFactor??1);
}
C.weeklyLabour=labour;

/* ---- starting something --------------------------------------------------------------------- */

function canBuildAt(c     ,sectorKey     ,kind     ,what     ){
 ensure(c);
 const node=c.theatre.nodes[sectorKey];
 if(!node)return'No such sector.';
 if(node.held!==0)return'We do not hold it.';
 const spec=(kind==='facility'?FACILITIES:DEFENCES       )[what];
 if(!spec)return'No such thing to build.';
 if(kind==='facility'&&node.facilities[what])return FACILITIES[what].label+' is already there.';
 if(kind==='defence'&&(node.defences[what]||0)>=spec.max)
  return DEFENCES[what].label+' is at its limit here.';
 if(c.works.projects.some((p     )=>p.sector===sectorKey&&p.what===what))
  return'Already being built here.';
 if(c.works.projects.length>=4)return'Four projects is as many as the pioneers can run at once.';
 return null;
}
C.canBuildAt=canBuildAt;

function begin(c     ,sectorKey     ,kind     ,what     ){
 const refusal=canBuildAt(c,sectorKey,kind,what);
 if(refusal)return refusal;
 const spec=(kind==='facility'?FACILITIES:DEFENCES       )[what];
 const st=C.storesOf(c);
 for(const [item,n] of (Object.entries(spec.stores||{})       ))
  if((st.held[item]||0)<n)
   return'Short of '+C.stores.ITEMS[item].label.toLowerCase()+': '+n+' needed, '+
    Math.floor(st.held[item]||0)+' held.';
 for(const [item,n] of (Object.entries(spec.stores||{})       ))st.held[item]-=n;
 c.works.projects.push({
  sector:sectorKey,kind,what,
  labour:spec.labour,done:0,
  started:c.operation,
  label:spec.label
 });
 return null;
}
C.beginWork=begin;

function cancel(c     ,sectorKey     ,what     ){
 ensure(c);
 const before=c.works.projects.length;
 c.works.projects=c.works.projects.filter((p     )=>!(p.sector===sectorKey&&p.what===what));
 return before===c.works.projects.length?'Nothing of that kind is being built there.':null;
}
C.cancelWork=cancel;

/* ---- a week of work --------------------------------------------------------------------------- */

function progress(c     ,report     ){
 ensure(c);
 let available=labour(c);
 const finished       =[];
 for(const project of c.works.projects){
  if(available<=0)break;
  const node=c.theatre.nodes[project.sector];
  /* Work does not happen on ground we no longer hold, and it does not happen on ground that is
     cut off — the materials cannot get there. */
  if(!node||node.held!==0){project.stalled='lost';continue;}
  if(INFRA.requiresSupply&&!node.supplied){project.stalled='out of supply';continue;}
  project.stalled=null;
  const spend=Math.min(available,project.labour-project.done);
  project.done+=spend;
  available-=spend;
  if(project.done>=project.labour-1e-9){
   if(project.kind==='facility')node.facilities[project.what]=
    {built:c.operation,condition:1};
   else node.defences[project.what]=(node.defences[project.what]||0)+1;
   finished.push(project);
  }
 }
 c.works.projects=c.works.projects.filter((p     )=>!finished.includes(p));
 if(finished.length){
  report.built=finished.map(p=>({sector:p.sector,label:p.label,kind:p.kind}));
  for(const p of finished)
   c.works.log.unshift({operation:c.operation,sector:p.sector,label:p.label,text:'completed'});
 }
 report.labour=Math.round(labour(c)*10)/10;
 report.working=c.works.projects.map((p     )=>({label:p.label,sector:p.sector,
  done:Math.round(p.done/p.labour*100),stalled:p.stalled||null}));

 /* Upkeep. A facility that cannot be paid for stops working rather than falling down, which is
    recoverable and is what actually happens. */
 const st=C.storesOf(c);
 for(const node of (Object.values(c.theatre.nodes)       )){
  if(node.held!==0)continue;
  for(const [what,record] of (Object.entries(node.facilities)       )){
   const spec=FACILITIES[what];
   if(!spec)continue;
   let paid=true;
   for(const [item,n] of (Object.entries(spec.upkeep||{})       ))if((st.held[item]||0)<n)paid=false;
   if(paid)for(const [item,n] of (Object.entries(spec.upkeep||{})       ))st.held[item]-=n;
   record.idle=!paid;
  }
 }
 c.works.log=c.works.log.slice(0,30);
}

/* ---- what the campaign gets out of it ------------------------------------------------------------ */

/* Every facility we hold, in supply, and being paid for. Everything downstream reads this rather
   than the map, so a facility in a cut-off sector correctly does nothing. */
function working(c     )     {
 ensure(c);
 const out     ={};
 for(const node of (Object.values(c.theatre.nodes)       )){
  if(node.held!==0||(INFRA.requiresSupply&&!node.supplied))continue;
  for(const [what,record] of (Object.entries(node.facilities)       )){
   if(record.idle)continue;
   (out[what]??=[]).push(node.key);
  }
 }
 return out;
}
C.facilitiesWorking=working;
function has(c     ,what     ){return!!working(c)[what];}
C.hasFacility=has;

/* Defences on one sector, as the battle wants them: a single level per kind and one number for
   the whole position, which is what the operation generator scales its fieldworks off. */
function defencesAt(c     ,sectorKey     ){
 ensure(c);
 const node=c.theatre.nodes[sectorKey];
 if(!node)return{level:0,kinds:{}};
 const kinds={...node.defences};
 let weight=0;
 for(const [what,level] of (Object.entries(kinds)       )){
  const spec=DEFENCES[what];
  if(!spec)continue;
  weight+=level/spec.max;
 }
 return{
  level:clamp(weight/Object.keys(DEFENCES).length,0,1),
  kinds,
  described:Object.entries(kinds).filter(([w,l]     )=>l>0&&DEFENCES[w])
   .map(([w,l]     )=>DEFENCES[w].field+(l>1?' ('+l+' belts)':''))
 };
}
C.defencesAt=defencesAt;

/* ---- what happens to it all ---------------------------------------------------------------------- */

function applyOutcome(c     ,outcome     ,report     ,rng     ){
 ensure(c);
 const t=c.theatre;

 /* Ground that changed hands. Defences are largely wrecked in the taking — that is what taking
    a position means — and facilities on it are lost outright, because the people who built them
    do not hand over the keys. */
 if(report.took){
  const node=t.nodes[report.took];
  if(node){
   for(const what of Object.keys(node.defences))
    node.defences[what]=Math.floor(node.defences[what]*INFRA.keptOnCapture);
   const captured=Object.keys(node.facilities);
   if(captured.length)report.capturedWorks=captured.map(w=>FACILITIES[w]?.label||w);
   /* What we take intact is a real prize and the reason a sector with a workshop on it is worth
      attacking rather than bypassing. A quarter of it survives. */
   for(const what of captured)
    if(rng()>.25)delete node.facilities[what];
  }
 }
 if(report.lostGround){
  const node=t.nodes[report.lostGround];
  if(node){
   const lost=Object.keys(node.facilities);
   if(lost.length)report.worksLost=lost.map(w=>FACILITIES[w]?.label||w);
   node.facilities={};
   for(const what of Object.keys(node.defences))node.defences[what]=0;
  }
 }

 /* An assault wrecks the defences of the sector it was aimed at whether or not it succeeded. */
 const fought=outcome.kind==='defend'&&outcome.sector?outcome.sector:t.objective;
 const target=t.nodes[fought];
 if(target&&outcome.result!=='HOLD')
  for(const what of Object.keys(target.defences))
   target.defences[what]=Math.max(0,target.defences[what]-1);

 /* THEY dig too. A sector of theirs that nobody has attacked gets another week of work, which
    is the mechanism that makes leaving a sector alone expensive later. */
 /* They dig on everything they hold. The objective used to be excluded outright, which meant
    naming a sector as the objective stopped it being fortified for as long as it stayed named —
    a player could park the map pointer on the hardest sector in the theatre and watch it soften.
    The only sector that does not get another week of work is one that was actually assaulted
    this week, and the rule above has already taken a level off that one. */
 const assaulted=outcome.result!=='HOLD'?fought:null;
 for(const node of (Object.values(t.nodes)       )){
  if(node.held!==1||node.key===assaulted)continue;
  if(rng()>.42)continue;
  const kinds=Object.keys(DEFENCES);
  const what=kinds[Math.floor(rng()*kinds.length)];
  if((node.defences[what]||0)<DEFENCES[what].max)node.defences[what]=(node.defences[what]||0)+1;
 }

 progress(c,report);

 /* What the facilities actually do, applied here so that everything downstream reads one
    place. A hospital is worth more than any other thing on this list. */
 const live     =working(c);
 /* With the staff loaded (staff.js) the hospital halves a man's time out when he is nursed — care is
    the orderlies' hours, the worst first — and the workshop makes a vehicle good when the fitters have
    put the hours into it. Without it, the fixed rates these were calibrated against. */
 if(live.hospital){
  if(C.staffHospital)C.staffHospital(c,report);
  else{
   for(const man of c.roster)
    if(man.state==='WOUNDED'&&!man.invalided&&man.outFor>0)
     man.outFor=Math.max(0,man.outFor-1);
   report.hospital=true;
  }
 }
 /* The workshop works on what was knocked out. A company that has never lost a vehicle has an
    empty workshop, which is the point of showing it. */
 if(live.workshop&&C.staffRepairVehicle)C.staffRepairVehicle(c,report);
 else if(live.workshop&&c.operation%2===0&&(c.vehicleWrecks||0)>0&&c.vehicles<C.RULES.vehicleCap){
  c.vehicles++;
  c.vehicleWrecks--;
  report.workshopRepair=true;
 }
 if(live.depothq)report.trainedReplacements=true;
}

/* ---- raiding their defences ---------------------------------------------------------------- */

/* Whether a fighting patrol can go out at all, and why not if it cannot. Same contract as
   everything else here: null when it can, a sentence when it cannot. */
function canRaid(c     ,sectorKey     ){
 ensure(c);
 const R=INFRA.raid;
 const t=c.theatre;
 const node=t&&t.nodes[sectorKey];
 if(!node)return'There is no such sector.';
 if(node.held!==1)return'That sector is ours already.';
 /* A patrol walks out and walks back. It does not cross four sectors to do it. */
 if(!C.theatreExposed(c).some((n     )=>n.from.includes(sectorKey)||n.key===sectorKey)&&
    !node.from?.some((k     )=>t.nodes[k]&&t.nodes[k].held===0))
  return'Nothing of ours is close enough to that sector to patrol into it.';
 const level     =Object.values(node.defences||{}).reduce((a     ,b     )=>a+b,0);
 if(level<=0)return'There is nothing on that sector worth blowing up.';
 if(c.works.raidedOn===c.operation)return'The patrol has already been out this week.';
 const fit=c.roster.filter((s     )=>s.state==='FIT');
 if(fit.length<R.party[0]+8)
  return'The company cannot find a patrol and still hold its own line.';
 const st=c.stores;
 if(st)for(const [key,need] of Object.entries(R.stores))
  if((st.held?.[key]||0)<need)
   return'No demolition stores. A patrol with nothing to blow the wire with is a walk.';
 return null;
}
C.canRaid=canRaid;

/* Send it. Resolved as a proportion rather than as a battle, because it is a battle we were not
   at — the same treatment the campaign gives a counter-attack between operations. */
function raid(c     ,sectorKey     ,rng     ){
 const refusal=canRaid(c,sectorKey);
 if(refusal)return{ok:false,note:refusal};
 rng=rng||C.makeRng((c.seed+c.operation*104729+(c.works.raids||0)*7919)>>>0);
 const R     =INFRA.raid;
 const node=c.theatre.nodes[sectorKey];

 /* Who goes. The recce section is what this is for, so they are taken first, and the rest is
    made up of whoever is fit. */
 /* Fieldcraft is use of ground, cover and exposure, and observation is finding what is there
    to be found: between them they are what a night patrol is. There is no 'stealth' skill in
    this simulation and asking for one returned the same fallback for every man, so the party
    was picked at random and nobody got any credit for being good at this. */
 /* Not the commanding officer, and not the men commanding sections. A company commander does
    not go out on a fighting patrol, and a section that loses its commander to one has lost him
    for the operation as surely as if he had been hit in the attack. */
 const commanders=new Set([c.commandingOfficer].filter(Boolean));
 if(C.orbatOf)for(const sec of C.orbatOf(c).sections)
  if(sec.commander)commanders.add(sec.commander.id??sec.commander);
 const fit=c.roster.filter((s     )=>s.state==='FIT'&&!commanders.has(s.id))
  .sort((a     ,b     )=>score(b)-score(a));
 /* And a commander detailing a fighting patrol takes his scouts, his engineers and his breacher
    first, because that is what they are for — sorting on skill alone sent whoever happened to
    have the best fieldcraft and left the demolition men behind. */
 function score(s     ){
  return (s.skills?.fieldcraft||0)+(s.skills?.observation||0)+
   (s.role==='SCOUT'||s.role==='ENGINEER'||s.role==='BREACHER'?1.4:0);
 }
 const want=R.party[0]+Math.floor(rng()*(R.party[1]-R.party[0]+1));
 const party=fit.slice(0,Math.min(want,fit.length));
 /* The men this is actually for. These are the roster's own role names — it was looking for
    two that do not exist in this establishment, so the term was always zero and a patrol never
    got any credit for taking the right people. */
 const recce=party.filter((s     )=>s.role==='SCOUT'||s.role==='ENGINEER'||s.role==='BREACHER').length;

 // The stores go out with them whether or not they come back.
 if(c.stores&&c.stores.held)
  for(const [key,need] of (Object.entries(R.stores)       ))
   c.stores.held[key]=Math.max(0,(c.stores.held[key]||0)-need);

 const o=C.opforSummary?C.opforSummary(c):null;
 const alert=(o?o.intel||0:0)*R.alerted;
 const skill=party.reduce((a     ,s     )=>a+(s.skills?.fieldcraft||.4)*R.perMan,0)+
  Math.min(recce,R.recceCredit)*R.perRecce;
 const guarded=Object.values     (node.defences||{}).reduce((a     ,b     )=>a+b,0)*R.perLevel;
 const chance=Math.max(.08,Math.min(.9,R.base+skill-alert-guarded));
 const success=rng()<chance;

 /* What they broke. Wire and mines are what a patrol can do something about in a night; a
    strongpoint is concrete and mostly survives being visited. */
 const broke=[];
 if(success){
  const kinds=Object.keys(node.defences||{}).filter(k=>node.defences[k]>0)
   .sort((a,b)=>(R.resists[a]||1)-(R.resists[b]||1));
  let budget=1+(rng()<.35?1:0)+(recce>=4?1:0);
  for(const kind of kinds){
   const resist=R.resists[kind]||1;
   /* A patrol cannot demolish a concrete strongpoint on the way past because it happens to have
      a charge left. It has to be able to afford the thing outright, which is what keeps wire and
      mines the point of a raid and a bunker a job for an assault. */
   if(budget<resist)break;
   const take=Math.min(node.defences[kind],Math.max(1,Math.floor(budget/resist)));
   node.defences[kind]-=take;
   budget-=take*resist;
   broke.push({kind,label:DEFENCES[kind]?.label||kind,levels:take});
  }
 }
 /* And whoever was on the wire when they came through it. */
 let killed=0;
 if(success){
  killed=Math.min(node.garrison||0,
   R.garrison[0]+Math.floor(rng()*(R.garrison[1]-R.garrison[0]+1)));
  node.garrison=Math.max(0,(node.garrison||0)-killed);
  const o=C.opforOf?C.opforOf(c):null;
  if(o){
   o.strength=Math.max(12,o.strength-killed);
   /* And they have to find those men again out of the same reserve that thickens the front, so
      a season of patrolling is a season the line in front of us does not grow. */
   o.reserve=Math.max(0,(o.reserve||0)-Math.round(killed*.6));
   o.losses=(o.losses||0)+killed;
  }
 }

 /* What it cost. A raid that goes right still costs somebody, and one that goes wrong costs
    most of the party — which is the whole reason this is a decision rather than a free action. */
 const band=success?R.lossOnSuccess:R.lossOnFailure;
 const share=band[0]+rng()*(band[1]-band[0]);
 const hit=Math.min(party.length,Math.round(party.length*share));
 const lost=[];
 for(let i=0;i<hit;i++){
  const man=party[Math.floor(rng()*party.length)];
  if(!man||man.state!=='FIT')continue;
  if(rng()<R.killed){man.state='DEAD';lost.push({id:man.id,name:man.name,state:'DEAD'});}
  else{
   man.state='WOUNDED';
   man.outFor=C.RULES.recovery[rng()<.5?'light':'serious'];
   lost.push({id:man.id,name:man.name,state:'WOUNDED'});
  }
 }
 /* And the men who came back learned something, because they did the thing. */
 for(const man of party)
  if(man.state==='FIT'&&man.skills)
   man.skills.fieldcraft=Math.min(.9,(man.skills.fieldcraft||.4)+(success?.02:.012));

 c.works.raidedOn=c.operation;
 c.works.raids=(c.works.raids||0)+1;
 const entry={operation:c.operation,sector:sectorKey,success,broke,killed,
  party:party.length,lost,chance:Math.round(chance*100)};
 (c.works.raidLog??=[]).unshift(entry);
 c.works.raidLog=c.works.raidLog.slice(0,12);
 return{ok:true,...entry,
  note:success
   ?'The patrol got in. '+(broke.length
     ?broke.map(b=>b.label.toLowerCase()+(b.levels>1?' ('+b.levels+' belts)':'')).join(' and ')+
      ' gone off '+(C.SECTORS.find((s     )=>s.key===sectorKey)?.name||sectorKey)+'.'
     :'Nothing left on it worth the charges.')+
    (killed?' '+killed+' of theirs on the wire.':'')+
    (lost.length?' '+lost.length+' did not come back untouched.':' Everybody came back.')
   :'They were waiting. The patrol got nowhere and came back '+lost.length+' short.'};
}
C.raid=raid;

function summary(c     ){
 ensure(c);
 const live=working(c);
 const mine=Object.values(c.theatre.nodes).filter((n     )=>n.held===0);
 return{
  facilities:Object.entries(live).map(([what,where])=>({
   key:what,label:FACILITIES[what].label,at:where,effect:FACILITIES[what].effect})),
  idle:mine.flatMap((n     )=>Object.entries(n.facilities).filter(([,r]     )=>r.idle)
   .map(([w])=>({label:FACILITIES[w]?.label||w,at:n.key}))),
  projects:c.works.projects.map((p     )=>({label:p.label,sector:p.sector,
   percent:Math.round(p.done/p.labour*100),stalled:p.stalled||null})),
  labour:Math.round(labour(c)*10)/10,
  /* The one figure a commander wants: how long the thing he is building will take at the rate
     the company can actually work. */
  weeksLeft:c.works.projects.length
   ?Math.ceil(c.works.projects.reduce((a     ,p     )=>a+(p.labour-p.done),0)/Math.max(.1,labour(c)))
   :0,
  /* What the fighting patrol did last time it went out, and whether it can go again. */
  raids:(c.works.raidLog||[]).slice(0,4),
  canRaid:!canRaid(c,c.theatre.objective),
  raidRefusal:canRaid(c,c.theatre.objective)
 };
}
C.worksSummary=summary;

C.extend({
 onCreate(c     ){ensure(c);},
 onLoad(c     ){ensure(c);},
 onSettings(c     ,settings     ){
  ensure(c);
  const t=c.theatre;
  const theirs=defencesAt(c,t.objective);
  const live     =working(c);
  return{
   campaign:{...settings.campaign,
    /* The defences the company is attacking INTO. campaign-battle.js turns this into wire,
       trenches and strongpoints on the map. */
    defences:theirs.kinds,
    defenceLevel:Math.max(settings.campaign?.fortification||0,theirs.level),
    defenceNote:theirs.described .join(', '),
    /* And what we have behind us that changes how the operation is fought. */
    airstrip:!!live.airstrip,
    signals:!!live.signals,
    forwardDump:!!live.dump},
   /* Who is emplaned. An airborne section only exists if the company has somewhere to fly it
      off from, and the men in it are the men who go in by air rather than on the start line. */
   airborne:(()=>{
    if(!live.airstrip||!C.orbatOf)return null;
    const sections=C.orbatOf(c).sections.filter((s     )=>s.type==='airborne');
    const men=sections.reduce((n     ,s     )=>n+s.members.filter((id     )=>
     c.roster.find((m     )=>m.id===id&&m.state==='FIT')).length,0);
    return men>0?{count:men,sections:sections.map((s     )=>s.name)}:null;
   })()
  };
 },
 onOutcome(c     ,outcome     ,report     ,rng     ){applyOutcome(c,outcome,report,rng);}
});

if(typeof module!=='undefined'&&module.exports)module.exports=INFRA;
})(typeof globalThis!=='undefined'?globalThis:this);
