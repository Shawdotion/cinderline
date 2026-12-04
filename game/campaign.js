/* GENERATED from src/campaign.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The war between the battles.

   A skirmish has no consequences: the men are generated when it starts and forgotten when it
   ends, so nothing that happens to them costs anything. A campaign is the thing that makes
   them cost something. Its whole content is three rules:

   1. THE ROSTER IS FINITE AND IT IS THE SAME PEOPLE. Every man is a record with a name, a
      service history, a skill vector, his quirks and his wound list. He carries all of it from
      one operation into the next. A man killed on the second operation is not available for
      the third, and no amount of winning brings him back.

   2. THERE IS A CAP. Not a cost curve, a cap: a hard ceiling on how many men and how many
      vehicles the formation may hold. Replacements arrive slowly and only up to it. This is
      what stops a campaign turning into an economy, and it is what makes the question
      "is this objective worth eleven casualties" a real question rather than a rhetorical one.

   3. GROUND IS HELD OR IT IS NOT. The front is a chain of sectors. You fight for the one in
      front of you; taking it moves the front forward and opens what is behind it, losing it
      moves the front back. The campaign ends when one side runs out of ground or the other
      runs out of men.

   Everything in this file is pure state and pure functions over it. It knows how to hand a
   battle its starting conditions and how to read a finished battle's roster back, and it knows
   nothing else about the simulation — no rendering, no stepping, no geometry. That is
   deliberate: a campaign that reaches into the battle is a campaign that has to be rewritten
   every time the battle changes. */
(function(root){
'use strict';
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

const RULES={
 /* The establishment. A reinforced company: three platoons of about thirty, plus attachments.
    The cap is on what you may HOLD, not on what you may field in one operation. */
 manpowerCap:96,
 vehicleCap:6,
 /* Replacements, and the thing that makes them mean something: THE DRAFT IS FINITE. There is
    a pool of men behind the front for the whole campaign, it is not large, and when it is gone
    the company is whatever is left of it. A trickle arrives each operation, it does not scale
    with how badly you were hurt — being mauled is not rewarded with a bigger draft — and it is
    drawn from the pool rather than conjured. This is the single hardest rule in the file and
    it is the one that turns "is this objective worth eleven casualties" into a real question. */
 replacementsPerOperation:[1,4],
 /* Men already trained and waiting at the depot go forward together when there is room for them, up to
    this many a week (Build-up 4.8). The trickle above is the theatre's draw on raw men; a class that has
    passed out is not a trickle, and holding twenty trained men at the depot while the company was short of
    them was the thing that kept a company that held the line from ever getting back to strength. */
 postingPerOperation:8,
 draftPool:.55,                      // multiple of starting strength held in the depot, total
 vehicleReplacementEvery:5,          // operations between one vehicle being made good
 /* Recovery. A stabilised casualty is out for a long time and then comes back; a badly hurt
    one is out for longer and often does not come back at all. Figures are operations. */
 recovery:{light:2,serious:5,critical:10},
 diedOfWounds:.19,                   // chance a critical casualty does not survive evacuation
 invalided:.22,                       // chance a critical casualty never returns to duty
 // How much a man learns from an operation he survived, on top of what the battle itself taught.
 seasoning:.012,
 supplyPerHold:120,
 startingSupply:300
};

/* The front. A chain, not a grid: this is a line of contact, and a line has a shape. Each
   sector says what kind of ground it is, which decides the biome, the size of the map and what
   can be brought to the fight. */
const SECTORS=[
 {key:'railhead',   name:'The railhead',        biome:'winter',   size:180, note:'Sidings, a coaling tower and two hundred metres of open track.'},
 {key:'millroad',   name:'Mill road',           biome:'thaw',     size:160, note:'A metalled road between flooded fields. Nothing to either side of it.'},
 {key:'birchline',  name:'The birch line',      biome:'woodland', size:200, note:'Close country. Contact at forty metres and no observation at all.'},
 {key:'kilnworks',  name:'The kiln works',      biome:'ashen',    size:150, note:'Already burnt once. Standing walls, no roofs, ash to the ankle.'},
 {key:'southsteppe',name:'The south steppe',    biome:'summer',   size:240, note:'Open. Whoever is caught in the middle of it stays there.'},
 {key:'quarry',     name:'The quarry',          biome:'arid',     size:170, note:'Terraced stone. Every position overlooks another one.'},
 {key:'watercross', name:'The water crossing',  biome:'thaw',     size:190, note:'One bridge, one ford, and an argument about both.'},
 {key:'citadel',    name:'The citadel road',    biome:'winter',   size:220, note:'The last of it. Whoever holds this holds the district.'}
];

/* Roles a formation is made of, and what proportion of it they are. */
const ESTABLISHMENT     =[
 ['RIFLE',.44],['MG',.14],['AT',.09],['MEDIC',.08],['ENGINEER',.08],
 ['MARKSMAN',.06],['SCOUT',.06],['GRENADIER',.03],['SUPPLY',.02]
];

/* ---- extension points ---------------------------------------------------------------------

   The campaign spine — a roster, a cap, a front and a result — is deliberately small and
   deliberately alone: everything in this file works with nothing else loaded, which is what
   makes it testable and what stopped it rotting while the rest of the simulation was rebuilt
   around it. The deep systems that arrived later (an itemised store where every round is
   counted, a theatre map that reacts, an opposing command that has its own plans, and the
   bonds between the men) do not go in here. They register a hook and are called at the four
   moments that matter. A campaign saved with them and loaded without them still loads. */
const HOOKS       =[];
function extend(hook     ){HOOKS.push(hook);return hook;}
function fire(name     ,...args       ){
 const out=[];
 for(const hook of HOOKS)if(typeof hook[name]==='function')out.push(hook[name](...args));
 return out;
}

function makeRng(seed     ){
 let s=(seed>>>0)||1;
 return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
}

/* One shared pool, in `names.js`. Thirty given names and thirty surnames put three men with
   the same name in one company of sixty-four often enough to be the first thing a player
   noticed about the roster. The fallback is here so the campaign still stands alone with
   nothing else loaded, which is the property that has kept this file testable. */
const NAMES=(typeof globalThis!=='undefined'&&globalThis.CinderNames)||
 (typeof require!=='undefined'?(()=>{try{return require('./names.js');}catch(e){return null;}})():null)||
 {FIRST:['Casey','Riley','Avery','Ellis'],LAST:['Foster','Ward','Singh','Hayes'],
  fullName(r     ){return this.FIRST[Math.floor(r()*this.FIRST.length)]+' '+
   this.LAST[Math.floor(r()*this.LAST.length)];}};
const FIRST=NAMES.FIRST,LAST=NAMES.LAST;

/* ---- the formation ----------------------------------------------------------------------- */

function makeSoldier(rng     ,index     ,taken     ,culture     ){
 const months=Math.floor(rng()*80);
 /* His name as his people give it, and what else that gives him: a callsign, a house, a coast (Colours 4.4). */
 const who=culture&&NAMES.personFor?NAMES.personFor(culture,rng,taken):null;
 const extra     ={};
 if(who)for(const k of ['alias','aliasMeaning','house','houseMeaning','houseLost','coast','patronymic','hometown','people'])if(who[k]!==undefined)extra[k]=who[k];
 return{...extra,
  id:'c'+index,
  /* `taken` is the set of names already on this roll. Two men with the same name in the same
     company is a thing that happens; three in one section, which thirty surnames guaranteed,
     is a thing that reads as a bug. */
  name:who?who.name:NAMES.fullName(rng,taken),
  role:null,                           // filled by the establishment pass
  serviceMonths:months,
  training:clamp(.3+months/130,.3,.9),
  /* The skill vector is created lazily by the battle the first time this man is fielded, and
     read back afterwards. The campaign stores it but does not invent it: there is one
     definition of what a skill is, and it lives in experience.js. */
  skills:null,quirks:null,
  operations:0,kills:0,wounds:[],
  /* DETACHED: away at selection or its continuation, on the roll and coming back unless he passes.
     POSTED: passed, and gone to the special forces — off the company's establishment for good (selection.js). */
  state:'FIT',                         // FIT | WOUNDED | DEAD | CAPTURED | DETACHED | POSTED
  outFor:0,                            // operations remaining before he is fit
  decorations:[]
 };
}

function newCampaign(opt     ){
 opt=opt||{};
 const seed=(opt.seed||Math.floor(Math.random()*1e8))>>>0;
 const rng=makeRng(seed);
 const strength=clamp(opt.strength||64,12,RULES.manpowerCap);
 const roster     =[];
 const taken=new Set();
 /* Which armies (Factions 4.3): ours, and the one across the line. A company raised before there were factions
    is the Coalition against the Federation, which is what it always was. */
 const S_=typeof globalThis!=='undefined'&&globalThis.CinderSim&&globalThis.CinderSim.Simulation;
 const known=(k     )=>!!(S_&&S_.factions&&S_.factions[k]);
 const factions=[known(opt.own)?opt.own:'coalition',known(opt.enemy)?opt.enemy:'federation'];
 const culture=S_&&S_.factions&&S_.factions[factions[0]]?S_.factions[factions[0]].culture:'western';
 for(let i=0;i<strength;i++)roster.push(makeSoldier(rng,i,taken,culture));
 // Hand out roles to the establishment's proportions rather than at random.
 let cursor=0;
 for(const [role,share] of ESTABLISHMENT){
  const n=Math.round(strength*share);
  for(let i=0;i<n&&cursor<roster.length;i++)roster[cursor++].role=role;
 }
 for(;cursor<roster.length;cursor++)roster[cursor].role='RIFLE';

 return{
  version:2,seed,
  name:opt.name||'Cinderline',
  factions,
  roster,
  /* One. A company starts the war with what it has been given, which is not much; the rest is
     earned, captured or made good by the workshop. */
  vehicles:clamp(opt.vehicles??1,0,RULES.vehicleCap),
  supply:RULES.startingSupply,
  front:0,                             // index into SECTORS: the sector currently contested
  deepest:0,                           // the furthest the front has ever been pushed
  operation:0,
  history:[],
  replacementsHeld:0,
  /* The depot. Men who have not been assigned to the company yet, and there are only so many
     of them for the whole war. */
  /* What the company is supposed to be. Replacements fill it back up to this and no further:
     a formation does not get bigger than its establishment by surviving, and the comment on
     the replacement draw has always said so while the code counted against a global ceiling
     half again as large. Resting for three months rebuilt sixty-four men into eighty-three. */
  establishment:strength,
  draft:Math.round(strength*RULES.draftPool),
  draftUsed:0,
  /* Raised through the depot (academy.js): nobody is on the roll until the founding course has
     passed out, and there is no operation until then. Without a depot loaded, or when asked for
     a company outright, the roll above is the company, as it always was. */
  founding:opt.founding?{state:'PENDING'}:null,
  over:null                            // 'WON' | 'LOST' when it is finished
 };
}

/* Built separately from the object literal so a hook can see a complete campaign. */
function createCampaign(opt     ){
 const c=newCampaign(opt);
 fire('onCreate',c,makeRng((c.seed+0x9e37)>>>0));
 return c;
}

/* ---- what a battle is handed ------------------------------------------------------------- */

/* Who is available: fit men, in the order a commander would pick them — specialists first so a
   depleted company still fields its machine guns, then by experience. A man posted to the staff
   (`hq`, staff.js) works in the headquarters and is not fielded. */
function available(c     ){
 const order     ={MG:0,AT:1,MEDIC:2,ENGINEER:3,MARKSMAN:4,SCOUT:5,GRENADIER:6,SUPPLY:7,RIFLE:8};
 return c.roster.filter((s     )=>s.state==='FIT'&&!s.hq)
  .sort((a     ,b     )=>(order[a.role]??9)-(order[b.role]??9)||b.training-a.training);
}

/* The settings an operation needs. Section size is fixed; how many sections you can field is
   simply how many men you have, which is the whole point of the cap. */
function operationSettings(c     ,opt     ){
 opt=opt||{};
 const sector=SECTORS[clamp(c.front,0,SECTORS.length-1)];
 const fit=available(c);
 const perSquad=6;
 /* As many sections as the men make, up to a battalion's fight (Theatre 5.0: thirty-two). */
 const squads=clamp(Math.floor(fit.length/perSquad),1,32);
 const settings     ={
  mode:opt.mode||'skirmish',
  squads,
  mapSize:sector.size,
  biome:sector.biome,
  /* Armour is what the campaign still owns, not a roll. A formation that has lost its carriers
     fights without them until one is made good. */
  armour:c.vehicles<=0?'none':c.vehicles>=3?'full':'carriers',

  fireSupport:c.supply>=200?'guns':c.supply>=90?'mortars':'none',
  campaign:{sector:sector.key,operation:c.operation+1,fielded:Math.min(fit.length,squads*perSquad)},
  /* The two armies, every operation (Factions 4.3), and the drones over them. */
  factions:(c.factions||['coalition','federation']).slice(0,2),
  drones:c.drones??1
 };
 /* Applied one hook at a time rather than collected and merged, because each of them builds
    its contribution on top of what the one before it decided — the theatre names the sector,
    the stores decide what can be carried onto it, and the order of battle decides who carries
    it. Merging them all against the original would silently drop everything but the last. */
 for(const hook of HOOKS){
  if(typeof hook.onSettings!=='function')continue;
  const change=hook.onSettings(c,settings,opt);
  if(change)Object.assign(settings,change);
 }
 /* Wheeled transport, decided last because it follows what the formation has finally been
    found to be able to field.

    A district operation fields a utility vehicle as a matter of course — that is what a
    company holding a district has, and it is the thing you use INSTEAD of armour rather than
    a luxury on top of it. A campaign operation is different: it fields what the formation
    actually owns. By this point the hooks have settled `armour` from the holding AND from
    whether there is any vehicle ammunition to put in it, and "this formation is not putting
    vehicles on the road this week" is the same answer for both kinds. The refinement it does
    not make — that a Mule with an empty ring gun is still worth having as transport — is left
    out on purpose: it is one more rule for a case the player cannot see. An explicit request
    still wins, because a caller who states a setting has said something. */
 if(opt.transport)settings.transport=opt.transport;
 else if(settings.transport===undefined)
  settings.transport=settings.armour==='none'?'none':'seeded';
 return settings;
}

/* ---- reading a battle back --------------------------------------------------------------- */

/* `outcome` is what the operation reports: who won, and one record per fielded man — whether he
   came through it, how badly he was hurt, what he did and what he learned. The battle builds
   this; the campaign does not go looking for it. */
function applyOutcome(c     ,outcome     ){
 if(c.over)return c;
 /* A company still on its founding course has not been raised, and fights nothing. */
 if(c.founding&&c.founding.state!=='RAISED')return null;
 const rng=makeRng(c.seed+c.operation*7919);
 const report     ={operation:++c.operation,
  sector:outcome.kind==='defend'&&outcome.sector?outcome.sector:SECTORS[c.front].key,
  kind:outcome.kind||(outcome.result==='HOLD'?'hold':'attack'),result:outcome.result,
  killed:[],wounded:[],captured:[],returned:[],replacements:0,note:outcome.note||''};
 /* The week begins: anything that has to decide its week with the outcome in hand and before the
    rest reads it — the staff's work (staff.js) — does it here. */
 fire('onWeekBegins',c,outcome,report);

 const byId=new Map(c.roster.map((s     )=>[s.id,s]));
 const recovering=new Set(c.roster.filter((s     )=>s.state==='WOUNDED').map((s     )=>s.id));
 for(const record of outcome.soldiers||[]){
  const s     =byId.get(record.id);
  if(!s)continue;
  s.operations++;
  s.kills+=record.kills||0;
  if(record.skills)s.skills=record.skills;
  if(record.quirks)s.quirks=record.quirks;
  if(record.wounds&&record.wounds.length)s.wounds.push(...record.wounds);
  s.training=clamp((s.training||.5)+RULES.seasoning,0,.95);

  if(record.state==='DEAD'){
   s.state='DEAD';report.killed.push(s.name);
   /* His body brought off by the detachment sent for him (Hunters 4.2): buried by his own. */
   if(record.bodyRecovered){s.bodyRecovered=true;(report.bodiesRecovered??=[]).push(s.name);}
   continue;
  }
  if(record.state==='CAPTURED'){
   s.state='CAPTURED';
   (report.captured??=[]       ).push(s.name);
   continue;
  }
  if(record.state==='WOUNDED'){
   /* How long he is out depends on what was done to him, and the worst of them do not come
      back at all — a man evacuated with an arterial chest wound is a casualty the formation
      has lost whether or not he was alive when the helicopter left. */
   const tier=record.severity==='critical'?'critical':record.severity==='serious'?'serious':'light';
   if(tier==='critical'&&rng()<RULES.diedOfWounds){
    s.state='DEAD';report.killed.push(s.name+' (died of wounds)');
    continue;
   }
   s.state='WOUNDED';
   s.outFor=RULES.recovery[tier];
   /* Invalided. A man can survive a wound and still be finished as a soldier, and a campaign
      that quietly returns everybody who did not die is a campaign where the only cost of a
      casualty is a few operations of absence. He stays on the roll, he counts against the
      cap, and he never comes back. */
   if(tier==='critical'&&rng()<RULES.invalided){s.invalided=true;s.outFor=999;
    (report.invalided??=[]).push(s.name);}
   report.wounded.push(s.name);
  }
 }

 // Everybody in hospital gets one operation closer to coming back.
 for(const s of c.roster){
  if(s.state!=='WOUNDED'||!recovering.has(s.id)||s.invalided)continue;
  s.outFor=Math.max(0,s.outFor-1);
  if(s.outFor===0){s.state='FIT';report.returned.push(s.name);}
 }

 /* Replacements, up to the cap and no further. A formation at its establishment gets none, and
    the draft does not grow because you had a bad day. */
 /* A man posted to the special forces is no longer the company's; a man away at selection still is. */
 const holding=c.roster.filter((s     )=>s.state!=='DEAD'&&s.state!=='POSTED').length;
 /* Older saves predate the field; their establishment is however many men have ever been on
    the roll, which is the raise plus whatever replacements they have already taken. */
 if(c.establishment===undefined)c.establishment=clamp(c.roster.length,12,RULES.manpowerCap);
 const room=Math.max(0,Math.min(c.establishment,RULES.manpowerCap)-holding);
 const offered=RULES.replacementsPerOperation[0]+
  Math.floor(rng()*(RULES.replacementsPerOperation[1]-RULES.replacementsPerOperation[0]+1));
 // ...and never more than the depot still holds.
 if(c.draft===undefined)c.draft=Math.round(c.roster.length*RULES.draftPool);
 /* A theatre that is generous with men sends more of them, and one that is not sends fewer.
    campaign-fortune.js sets this once at raise time. */
 const scaled=Math.max(1,Math.round(offered*(c.draftFactor??1)));
 /* Men a hook is already holding, ready to be posted. A training establishment takes its
    candidates out of the draft when it forms a course and holds the survivors until they pass
    out, so at any moment some of the formation's replacements are people rather than draft —
    and they are available whether or not the draft itself still has anybody in it. */
 const held=fire('onDraftHeld',c).reduce((n,v)=>n+(v||0),0);
 /* ...and how much of the draft is already spoken for. A formation with a training
    establishment behind it does not post men straight off the train: every one of them is on
    a course, or about to be, so the pool is still there and is still what decides whether the
    campaign is finished — it simply cannot be drawn on directly any more. With nothing
    holding it, nothing is reserved and this file draws from it exactly as it always did. */
 const reserved=Math.min(c.draft,fire('onDraftReserved',c).reduce((n,v)=>n+(v||0),0));
 /* ...as many of them as the orderly room can document and post this week (staff.js). */
 const postCap=typeof API.staffPostingCap==='function'?API.staffPostingCap(c):RULES.postingPerOperation;
 const going=held>0?Math.max(scaled,Math.min(held,RULES.postingPerOperation,postCap)):scaled;
 const taking=Math.max(0,Math.min(room,going,(c.draft-reserved)+held));
 let drawn=0;
 for(let i=0;i<taking;i++){
  /* Ask whoever is holding men first. What comes back is a complete roster record with a name,
     a history and a measured skill vector; what the fallback below makes is a stranger. A
     campaign loaded without any of those hooks takes the fallback every time, which is what
     this file did before the depot existed. */
  const supplied=fire('onReplacement',c,rng,report).find(Boolean);
  if(supplied){c.roster.push(supplied);continue;}
  if(c.draft-drawn<=reserved)break;
  drawn++;
  /* A replacement does not arrive sharing a name with somebody already on the roll — the
     orderly room would have noticed. */
  const s     =makeSoldier(rng,c.roster.length,new Set(c.roster.map((m     )=>m.name)),NAMES.cultureOf?NAMES.cultureOf(c):null);
  /* A replacement is a replacement: young, short of service, and he fills whichever role the
     formation is most short of rather than whichever one he fancies. */
  s.serviceMonths=Math.floor(rng()*14);
  s.training=clamp((.3+s.serviceMonths/130)*(c.trainingFactor??1),.3,.8);
  s.role=shortestRole(c);
  c.roster.push(s);
 }
 c.draft=Math.max(0,c.draft-drawn);c.draftUsed=(c.draftUsed||0)+taking;
 report.replacements=taking;

 if(outcome.vehiclesLost){
  c.vehicles=Math.max(0,c.vehicles-outcome.vehiclesLost);
  /* What was knocked out, as opposed to what the formation is simply short of. A workshop
     works on wrecks; it does not conjure vehicles the company never had. */
  c.vehicleWrecks=(c.vehicleWrecks||0)+outcome.vehiclesLost;
 }
 if(c.operation%RULES.vehicleReplacementEvery===0&&c.vehicles<RULES.vehicleCap)c.vehicles++;

 // The front moves.
 if(outcome.result==='VICTORY'){
  c.supply+=RULES.supplyPerHold;
  c.front=Math.min(SECTORS.length,c.front+1);
  c.deepest=Math.max(c.deepest,c.front);
  report.frontTo=c.front;
  if(c.front>=SECTORS.length){c.over='WON';report.note='The last sector is taken.';}
 }else if(outcome.result==='DEFEAT'){
  c.supply=Math.max(0,c.supply-60);
  c.front=Math.max(0,c.front-1);
  report.frontTo=c.front;
 }else{
  c.supply=Math.max(0,c.supply-25);
 }
 c.supply=Math.max(0,c.supply-(outcome.result==='HOLD'?12:40));  // an operation costs stores

 /* Running out of people ends it. The threshold is not zero: a formation that cannot field two
    sections is not a formation, it is a group of survivors, and it is withdrawn.

    But it is not measured on who is fit TODAY. Recovery now runs to ten operations for a bad
    wound, so a company can come out of one hard operation with nine men on their feet, eleven
    in hospital and twenty in the depot — and that company is not finished, it is rebuilding.
    Judging it on fit strength alone ended campaigns that had two thirds of their establishment
    still alive. What finishes a formation is having nobody left to rebuild WITH. */
 const fit=c.roster.filter((s     )=>s.state==='FIT').length;
 const returning=c.roster.filter((s     )=>s.state==='WOUNDED'&&!s.invalided||s.state==='DETACHED').length;
 if(!c.over&&fit+returning+(c.draft||0)<10)c.over='LOST';
 if(c.over==='LOST')report.note='There is nobody left to rebuild the company with.';
 else if(fit<10)report.note=report.note||'The company cannot field a fighting sub-unit. '+
  'It holds what it has until enough of them are back.';

 /* Everything the deep systems do with the result happens here, after the spine has settled
    the roster and the front and before the report is filed, so what they write goes into the
    same record. */
 fire('onOutcome',c,outcome,report,rng);

 c.history.push(report);
 return report;
}

function shortestRole(c     ){
 const want=new Map(ESTABLISHMENT       );
 const held=c.roster.filter((s     )=>s.state!=='DEAD');
 let worst     ='RIFLE',gap=-Infinity;
 for(const [role,share] of ESTABLISHMENT){
  const have=held.filter((s     )=>s.role===role).length;
  const should=held.length*share;
  if(should-have>gap){gap=should-have;worst=role;}
 }
 return worst;
}

/* ---- readouts ---------------------------------------------------------------------------- */

function strength(c     ){
 const fit=c.roster.filter((s     )=>s.state==='FIT').length;
 const wounded=c.roster.filter((s     )=>s.state==='WOUNDED').length;
 const dead=c.roster.filter((s     )=>s.state==='DEAD').length;
 const captured=c.roster.filter((s     )=>s.state==='CAPTURED').length;
 const detached=c.roster.filter((s     )=>s.state==='DETACHED').length;
 const posted=c.roster.filter((s     )=>s.state==='POSTED').length;
 return{fit,wounded,dead,captured,detached,posted,holding:fit+wounded+captured+detached,cap:RULES.manpowerCap,
  establishment:c.establishment,vehicles:c.vehicles,vehicleCap:RULES.vehicleCap,supply:c.supply};
}
function sector(c     ){return SECTORS[clamp(c.front,0,SECTORS.length-1)];}

/* ---- persistence -------------------------------------------------------------------------- */

/* The browser's own storage, as it always was. In the page the saves are kept by campaign-saves.js —
   on disk beside the game when it is served, in the browser's database when it is not, with backups —
   and this is what it falls back on, and what a test round-trips. */
const KEY='cinderline.campaign';
/* Where that is. Off the page — in a worker, where Engine 6.0 is getting the battle ready to go, or in node — there is
   no localStorage; a host there may lend one as root.cinderStorage (anything with getItem, setItem and removeItem),
   and with neither a save says it was not kept rather than throwing or pretending. Reading the property can itself
   throw where the browser blocks storage, hence the try. */
function storage(){try{return root.localStorage||root.cinderStorage||null;}catch(e){return root.cinderStorage||null;}}
function save(c     ){
 const store=storage();if(!store)return false;
 try{store.setItem(KEY,JSON.stringify(c));return true;}catch(e){return false;}
}
/* A campaign read back from anywhere — this browser, a save file, a slot on disk — made current: checked
   for being a campaign at all, given what an older save lacks, and handed to every hook that keeps state
   of its own so each can bring its part up to date. Null if it is not a campaign this code can run. */
function hydrate(c     ){
 if(!c||typeof c!=='object'||!Array.isArray(c.roster))return null;
 if(c.version!==1&&c.version!==2)return null;
 /* A campaign written before the depot existed is given one, sized to what it started with,
    so an old save does not become an army with infinite replacements. */
 if(c.draft===undefined)c.draft=Math.max(0,Math.round(c.roster.length*RULES.draftPool)-(c.operation||0)*2);
 c.version=2;
 fire('onLoad',c);
 return c;
}
function load(){
 try{
  const store=storage(),raw=store&&store.getItem(KEY);
  if(!raw)return null;
  return hydrate(JSON.parse(raw));
 }catch(e){return null;}
}
function clear(){try{storage()?.removeItem(KEY);}catch(e){}}

/* ---- holding the line ------------------------------------------------------------------------

   The verb a campaign of this shape cannot do without. A company that has been mauled is not
   obliged to attack again next week, and forcing it to was what actually ended campaigns —
   nine men were sent at a dug-in garrison because the only thing the campaign knew how to do
   was launch an operation.

   Holding is an operation that is not a battle. A week passes: the wounded get a week closer
   to coming back, the depot sends what it is going to send, the quartermaster draws his
   resupply and the workshop works. It is not free. The other side gets the same week — they
   dig in, they move reserves, they run their agents, and they may take ground off you while
   you are resting — and you are not taking any ground yourself while it happens. */
function holdLine(c     ,note     ){
 if(c.over)return null;
 if(c.founding&&c.founding.state!=='RAISED')return null;
 return applyOutcome(c,{result:'HOLD',soldiers:[],note:note||'The company held its ground and refitted.'});
}

/* One face per man, wherever he is fought — the depot, the company, a drill, a detachment. A battle makes
   its own person for every unit, numbered by the battle, and the face used to be drawn from that number, so
   the same man had a different face in every operation. The key is who he is: the candidate he was if he
   came through the depot (which is the same man on the course, on the roll and in a detachment), his
   place on the roll if not — and his name, which keeps two campaigns' men of the same number apart. */
function portraitKey(rec     ){
 if(!rec)return null;
 if(rec.portraitKey)return rec.portraitKey;
 const id=String(rec.id??'');
 const cand=rec.academy&&rec.academy.candidate!=null?String(rec.academy.candidate):
  id.startsWith('depot:')?id.slice(6):/^a\d+$/.test(id)?id:null;
 return(cand!=null?'cand:'+cand:'man:'+id)+':'+(rec.name||'');
}

const API     ={RULES,SECTORS,ESTABLISHMENT,newCampaign:createCampaign,rawCampaign:newCampaign,
 available,operationSettings,applyOutcome,holdLine,strength,sector,save,load,clear,hydrate,storageKey:KEY,makeRng,
 extend,makeSoldier,shortestRole,portraitKey};
root.CinderCampaign=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
