/* GENERATED from src/living.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 — the spine: one living town for every infected mode (LIVING-PLAN.md §2, §8; Stage 1 "First Night").

   THE CONTRACT, for everybody building on it. Read this before writing a line of a living file.

   1. SWITCHES. Every new behaviour sits behind a switch: a top-level table S.<name> = {on:true, ...} (S is
      CinderSim.Simulation), its name added once to S.livingSwitches (an array made by operations.js, the first file
      of the stage to load; a file loaded earlier still writes `(S.livingSwitches||(S.livingSwitches=[])).push(name)`).
      Read the switch where the behaviour is decided, every time (never copy .on into a constant at load). With every
      switch in the list off, the tree fights 6.1's battles to the bit:
        SWITCHES_OFF=@living node harness/proofall.cjs <snap61> <tree> 6           -> allSame:true
        SWITCHES_OFF=@living PROOF_SET=TIER2 node harness/proofall.cjs ...           -> allSame:true
      What is exact by construction (the regional grid edits below) also passes the plain proofall with the switches on.
      LIVING-PLAN's single table S.livingModels = {spine, town, people, ...} is these tables: one per model, listed here.
      The spine's own: S.livingSpine (this file: the battle's event heap, the town and its barrier), S.bodyClockModel
      (body-clock.js: the lanes), S.gridRegions (operations.js: the record of edits, batched rebuilds, regional walkable
      cells), S.lightFastModel (power.js: regional light).

   2. LOAD ORDER (index.html; wrappers after what they wrap; simulation files before step-frame.js, which with what is
      before it is what the tests and the depot worker load; browser-only files after portraits.js):
        after effort.js:      living.js (this), then sound-level.js, town-plan.js, town-register.js, town-log.js,
                              town-day.js, know.js, beliefs.js, choose.js, phones.js, struggle-table.js
                              (LIVING-PLAN §8.4 says after body-clock.js; effort.js is 6.1's slot beside it, and
                              test-frame-61 keeps the pair together)
        after outbreak.js:    town-contact.js, town-lod.js, groups.js, infected-mind.js, horde-county.js
        after fire-modes.js:  zbody.js, infection.js, police.js, police-arms.js, police-cars.js, police-know.js,
                              police-ai.js, dispatch.js, holdout.js, mission-firstnight.js (all before step-frame.js)
        after portraits.js:   precinct-ui.js
      Each builder adds his own lines there; registries below run in registration order, which is that order.

   3. DETERMINISM (LIVING-PLAN §2.7). No Math.random on any simulation path. A unit's dice are its own (u._dice); a
      person's are S.livingDice(town.seed, pid, n) with n his own counter, kept in the register, so promotion never
      touches them and nobody's draws hang on anybody else's. Phases and heaps key on stable ids (a person's register
      id, an infected's person id, a row's permanent id), never on an index a packed array can move. Every heap pops
      equal times in the order they were pushed (S.EventHeap: keys (time, seq), seq saved with the heap). Rules:
      (1) every result from off the step is applied at a fixed simulated time: Tier 2 exchanges with the battle only at
      the 1 Hz barrier (below), and the outputs applied at barrier T were computed from the battle's inputs up to
      T - 1 s, which is what lets the town go to a worker later and change nothing; fields and jobs are awaited at the
      start of the next step, each with an inline fallback (sight-workers.js, depot-async.js); (2) handles are pure
      views: nothing a renderer does creates, caches or advances anything the simulation reads; (3) a deliberation is
      computed at its due time from the battle as it then is (minds.js); (4) promotion depends only on the simulation
      (lines of sight from simulated agents, simulated acts, possession, which is an order), never on what is drawn.

   4. THE WORLD OBJECT. sim.town (P.townSetup(spec) or P.townAttach(town)) is one object, made before the battle and kept
      across battles by the persistent modes. Pure data: typed arrays and plain records, no reference into the battle
      (units, objects, the sim), so it can be saved, cached by (seed, spec) and stepped in a worker. Its parts and
      their owners (LIVING-PLAN §2.1, §2.4):
        town.plan    the town as data, schema below (S.townPlanSchema)             generator; Stage 1 filler: D, town-plan.js
        town.reg     every resident, group and infected as rows                     D (persons), D/organised (groups), B (infected)
        town.stores  the full stores of everybody ever promoted, by person id       D (know.js)
        town.works   sectors and the 911 centre (Stage 1); the works graph later    C (phones.js); infrastructure later
        town.ledger  what each building holds (Stage 2)                             generator
        town.log     append-only: {t, pid, kind, other, place, item, cause}         D (town-log.js)
        town.heap    the town's one event heap, in town seconds                     this file (S.EventHeap)
        town.clock   {t: town seconds of the last barrier, at0: town seconds at the battle's time 0}
        town.exchange  the barrier's queues (below)
      After a structured clone or a load, S.townRevive(town) makes its heap a heap again.

   5. EVENT QUEUES. S.EventHeap: push(t, kind, a, b) -> seq; pop() -> {t, seq, kind, a, b}; peekTime(); size;
      toJSON()/S.EventHeap.from(data) (or fromJSON) keep seq. a and b are ids or plain data, never objects of the battle.
      - The battle's: P.livingAt(t, kind, a, b) (t in battle seconds); handlers S.livingOn(kind, fn), fn.call(sim, ev);
        due events run at the end of the step they fall in ('livingEvents', after the lanes), in (t, seq) order; an
        event pushed for now or earlier while they run runs in the same pass.
      - The town's: S.townAt(town, t, kind, a, b) (t in town seconds); handlers S.townOn(kind, fn), fn(town, ev, out).
   6. LANES (body-clock.js): S.bodyLane(lane, name, fn) for men, S.rowLane(lane, name, {ids, run}) for rows; lanes
      'fast', 'tick' (5 Hz), 'slow' (1 Hz), 'minutes'; P.laneDue(lane, id).
   7. THE 1 Hz EXCHANGE between town and battle (LIVING-PLAN §2.7): once a battle second, at the end of the step whose
      end crosses it ('townBarrier', after the events):
        a. the outputs computed at the last barrier are applied to the battle: every S.townApply(name, fn) in order,
           fn.call(sim, outputs, T);
        b. the battle's inputs since then (P.townInput(kind, data): data plain, ids not units) are handed to the town;
        c. the town is stepped to town time at0 + T: every S.townCompute(name, fn) in order, fn(town, tTown, inputs,
           out), then its heap drained to tTown; what they push to `out` ({kind, ...}, plain) is applied at T + 1.
      So what the battle sees at T was worked out from what it did up to T - 1. S.townStep(town, tTown, inputs, out)
      is c alone, for the pre-roll before any battle (no inputs).
   8. TIERS. S.tiers.register(kind, {promote(id, why), demote(id), placeOf(id)}) for 'person', 'group', 'police',
      'infected'; S.tiers.get(kind). The contract of who is promoted when is town-lod.js's (LIVING-PLAN §2.2).
   9. GRID EDITS (operations.js, power.js; LIVING-PLAN §2.8). A structure changed by living code (a sofa into a doorway,
      a car pushed, a barricade broken): change it, then P.requestGridRebuild(): at most one rebuild a step, at the end
      of it ('gridFlush', last), with the edits of everybody else; between steps (set-up) it rebuilds at once. Make such
      changes from the step's end (lane work, events, the barrier's applies): the rebuild then comes before the next
      sight line, which is operations.js's RULE; a structure changed earlier in a step is seen as it was until the
      flush (the sight field keeps its box till the version changes; the sight workers likewise). A change
      that is not a structure (a door's state, a fire): P.gridEdit(kind, x0, y0, x1, y1). Blasts rebuild at once, as
      they always have. A cache keyed on the grid: take P.gridMark() when you read the world, then P.gridEditsSince(mark)
      gives the boxes changed since (null: rebuild whole); P.regionalCells(H, cell, r, fn, values) does it for a raster
      of `blocked` answers. Lights: P.addLight(spec) -> light (a lightbar), P.moveLight(l, x, y, z).
  10. PARAMETERS. Every figure shared between files is in S.livingParams once, with its source and its kind (SOURCED,
      EST for an estimate or arithmetic, FICTION for a property of the infected): S.livingParam(name) gives the value.
      A file keeps its own constants only for what nobody else reads.
  11. TESTS. test-living-contract.cjs (this contract), then each builder's test-living-1-<area>.cjs: shape and direction,
      several seeds, majorities, never golden numbers, each under two minutes on one core. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;

const SPINE={on:true,stats:{events:0,barriers:0,flushes:0,requests:0}};
S.livingSpine=SPINE;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('livingSpine'))L.push('livingSpine');}

/* ---- parameters (LIVING-PLAN §2.5) ----------------------------------------------------------------------------------

   Each: v (the value), unit, src (where it comes from), tag (SOURCED, EST, FICTION). Where the designs disagreed, the
   sourced value won; the ledger (generator) is the one source for guns, rounds, cars and generators per household. */
const PARAM=(v     ,unit     ,src     ,tag      )=>({v,unit,src,tag:tag||'SOURCED'});
S.livingParams={
 householdSize:PARAM(2.5,'people','ACS 2020-24 via Social Explorer; Bloomberg (precinct.md §2.4)'),
 adultsOwningGun:PARAM(.32,'share of adults','Pew Research Center 2023'),
 adultsLivingWithGun:PARAM(.42,'share of adults','Pew Research Center 2023'),
 gunsPerOwner:PARAM({mean:4.8,median:2},'guns','Azrael et al. 2017 (living-generator.md §11.3)'),
 roundsPerGunHousehold:PARAM({median:[100,300],tail:'heavy'},'rounds','living-generator.md §11.3: one figure for all designs','EST'),
 carsPerHousehold:PARAM(2.08,'automobiles','NRC evacuation-time study'),
 householdsWithoutCar:PARAM(.08,'share of households','ACS via Pew 2024'),
 evacuatingVehiclesPerHousehold:PARAM({output:true,against:1.44},'vehicles','an output of the model, tested against the NRC study (living-population.md §8.3)'),
 mobileVoiceLoad:PARAM({erlangsPerSubscriber:.025,eveningProfile:.5},'Erl in the busy hour','a planning figure, with an hourly profile (living-infrastructure.md §6.2)','EST'),
 ordinary911:PARAM(3.5,'calls per 1,000 people a day','Houston, about 8,000 a day for 2.3 million (precinct.md §2.9)'),
 sectorVoiceCapacity:PARAM({calls:[200,300],per:'10 MHz carrier',signalling:true},'simultaneous VoLTE calls','a planning figure, not verified (LIVING-PLAN §4.3, R17)','EST'),
 peoplePerFuelStation:PARAM(2800,'people','NACS 2025 (living-generator.md §6.1)'),
 peoplePerPharmacy:PARAM(6000,'people','NCPA 2023, back-calculated (living-generator.md)'),
 peoplePerSubstation:PARAM(10000,'people','sited by rule (living-generator.md §6.1)','EST'),
 jamDensity:PARAM(140,'vehicles a km a lane','HCM 6th ed. (living-infrastructure.md §8.1)','EST'),
 saturationFlow:PARAM(1900,'pc/h/lane','HCM 6th ed.'),
 hospitalBeds:PARAM(2.4,'staffed beds per 1,000','KFF/AHA (living-population.md §3.1)'),
 careHomeShare:PARAM(.0036,'share of the population','about 1.2 million US nursing-home residents (living-population.md §3.1)','EST'),
 vacantDwellings:PARAM(.08,'share of dwellings','living-generator.md §11.1','EST'),
 housingAttenuationB:PARAM({fromPlan:true,grown:[.07,.09],withOutbuildings:[.10,.14]},'building coverage per cell',
  "the plan's building coverage per 100 m cell: ISO 9613-2 Annex A's density of buildings (living-generator.md §14; replaces 0.3, R6)"),
 townSize:PARAM({small:8000,standard:25000,large:60000},'people','living-generator.md §17; standard is the default'),
 windowSize:PARAM({small:240,standard:360,large:480},'metres','LIVING-PLAN §14 D2 (Stage 1: the TOWN district bound to the plan)'),
 onDutyShift:PARAM({small:{min:2,max:4,v:3},standard:{min:5,max:8,v:6},large:{min:10,max:17,v:13}},'officers',
  '1.6-2.4 sworn per 1,000, about 60 % on patrol, a relief factor of about 4.8-5 (precinct.md police notes §4; LIVING-PLAN §14 D3)','EST'),
 turnClock:PARAM({median:1200,sigma:.8},'seconds (lognormal)','precinct.md §2.3, Q1','FICTION'),
 signsAt:PARAM(.3,'share of the turn clock','precinct.md §2.3','FICTION'),
 upperLimbBites:PARAM(.612,'share of human bites','Marr, Beck & Lugo 1979'),
 wakeMargin:PARAM(20,'dB above the background','precinct.md §2.4, Q2','FICTION'),
 groan:PARAM(75,'dB at 1 m, a moving infected','living-agents.md Q5','FICTION'),
 shellLoss:PARAM({closedBrick:25,windowsOpen:10},'dB through a house\'s shell','LIVING-PLAN §8.3 D (promotion)','EST'),
 demoteAfter:PARAM(30,'seconds with no trigger and nobody in sight','living-population.md §9.1 (hysteresis)','EST'),
 storeFloor:PARAM(.02,'confidence','living-agents.md M11: kept while it can still change a decision','EST'),
 leavingWithoutOrder:PARAM(.6,'share of a town in a night','LIVING-PLAN §14 D16: above it is investigated as a bug, not tuned','EST')
};
S.livingParam=function(name     ){const p=S.livingParams[name];if(!p)throw new Error('no living parameter '+name);return p.v;};

/* ---- Stage 2, "Neighbourhood" (STAGE2-PLAN.md §5.1 item 7, §9.1; edition 6.3) ----------------------------------------

   The same contract as Stage 1's, with two lists instead of one:
   - S.living2Switches: Stage 2's MODELS (they change battles by design; with all of them off the tree fights the First
     Night release, snapFN, to the bit);
   - S.living2ExactSwitches: Stage 2's SPEED-UPS (each proved exact: with every switch on as with it off, the same bits).
   Every name in either list is also in S.livingSwitches, so @living still turns the whole living town off (Stage 1's
   invariant against 6.1, kept). The table S.<name> is made here, once, with its default; the builder who owns the
   model extends it from his own file with Object.assign(S.<name>, {...}) and never replaces it (a file loaded earlier
   may hold the object). At the gate every table is on, as the contract's test asks of a living switch, and nothing
   reads one yet, so on and off fight the same battle. Each builder sets his default at his merge, with the plan's
   reasons: the store of the infected (zStoreModel) on from M2 only if the battery shows no unexplained move (D-S2-1),
   the Jacobi contacts (zJacobiModel) off until their battery (D-S2-20); a default left off is then said in the
   contract's test and in UPDATE-LIVING-2.md.
   S.Z_BASE: an infected row's entity id is S.Z_BASE + zid (STAGE2 §4.1). No man or vehicle id ever reaches it, so
   P.entity sends every id at or above it to P.zEntity (z-access.js), which answers undefined while there is no store. */
S.Z_BASE=1<<24;
S.living2Switches=['zStoreModel','zStageModel','zJacobiModel','siegeHerdModel','crowdPerceptModel','soundFieldModel',
 'distanceFieldModel','townGrowModel','talkModel','needsModel','tier1Model','townWordModel','phonesFullModel','arrivalsModel',
 'pictureViewModel','strangersModel','groupMindModel','groupPlanModel','holdoutFullModel','sortieModel','policeGroupModel',
 'groupWithdrawModel','houseLureModel','fuseOutModel'];
S.living2ExactSwitches=['groundTilesModel','powerScaleModel','indoorsIndexModel','townWorkerModel'];
{const L=S.livingSwitches||(S.livingSwitches=[]);
 for(const n of [...S.living2Switches,...S.living2ExactSwitches]){
  if(!S[n]||typeof S[n]!=='object')S[n]={on:true};
  if(!L.includes(n))L.push(n);
 }}
Object.assign(S.livingParams,{
 tier3Rate:PARAM({arterialPerHour:.5,hospitalEveryH:6},'bitten travellers arriving','STAGE2-PLAN D-S2-9: how loose the outbreak is in the region; 0 gives Living 1b-S\'s evening only','FICTION'),
 weidmann:PARAM({v0:1.34,gamma:1.913,jam:5.4},'m/s; 1/m²; people a m²','Weidmann 1993, Transporttechnik der Fussgänger, as given in Seyfried et al. 2009 (living-agents.md M8)'),
 zJam:PARAM(9,'infected a m²','STAGE2-PLAN D-S2-21: above Fruin\'s "about 7 a square metre, almost a fluid mass" (Fruin 1993 via Still), toward the 10 of crushes; the infected press on without discomfort','FICTION'),
 zAccel:PARAM(4.9,'m/s²','the legs\' cap, mu·g with mu 0.5 (living-agents.md M8; STAGE2-PLAN §4.4)','EST'),
 grownWindow:PARAM({standard:1000,compact:480},'metres','STAGE2-PLAN D-S2-15: FIRST NIGHT\'s grown window for every town size, 480 m offered as compact (living-generator.md §17); Stage 1\'s windowSize above is kept for the filler','EST')
});

/* ---- Melee M1a "Quiet killing" (melee.md §15; MELEE-M1A-REVISED.md, which wins where they differ; branch hands-int) ----

   The same contract again. S.meleeSwitches lists the melee models; each table S.<name> is made here, once, with on:true,
   and its owner extends it from his own file with Object.assign(S.<name>, {...}) (never replaces it); each name is also
   in S.livingSwitches, so @living still turns the whole living town off.
     menBalanceModel  B  men-balance.js, body.js   men's balance (D1): XcoM, stagger, falls, getting up; the Plan
     meleeModel       C  melee-arms.js, melee-contact.js, grapple.js; M melee-mind.js, melee-log.js; P duel-yard.js
                         close combat as bodies: objects as physics, the race, wounds by mechanism, grips and weapon
                         retention, the first rungs, the log (§13's EST table is the owners' Object.assign onto this one)
     meleeSoundModel  M  melee-sound.js   what a fight sounds like and who hears it (§4.21; it voices the old exchange too)
     meleePoseModel   P  melee-figure.js, melee-pose.js   the drawn body is the simulated body: DRAWING ONLY, never read
                         by the step (browser files, after portraits.js)
   Pairs (§15.7): meleeModel needs menBalanceModel; meleeSoundModel stands alone.
   Off, the game is 6.3.4 to the bit: SWITCHES_OFF=@melee node harness/proofall.cjs <snap634> <tree> 2 -> allSame. At
   hands-0 every table is on and nothing reads one, so the tree is exact with them on too. S.handsSwitches (§15.7's name)
   is the same array, so @hands and @melee are one list. Later slices push their own names here (woundTimeModel,
   meleeMenModel, meleeDrillModel, meleeTableModel). */
S.meleeSwitches=['menBalanceModel','meleeModel','meleeSoundModel','meleePoseModel'];
S.handsSwitches=S.meleeSwitches;
{const L=S.livingSwitches||(S.livingSwitches=[]);
 for(const n of S.meleeSwitches){
  if(!S[n]||typeof S[n]!=='object')S[n]={on:true};
  if(!L.includes(n))L.push(n);
 }}

/* ---- dice ------------------------------------------------------------------------------------------------------------
   A person's own: the town's seed, his id and his own counter. A strong integer mix (no Math.random, no Math.exp),
   the same in every engine. */
function mix32(h     ){h^=h>>>16;h=Math.imul(h,0x21f0aaad);h^=h>>>15;h=Math.imul(h,0x735a2d97);h^=h>>>15;return h>>>0;}
S.livingDice=function(seed     ,id     ,n     ){
 let h=mix32((seed|0)^0x9e3779b9);h=mix32(h^Math.imul((id|0)+0x7feb352d,0x846ca68b));h=mix32(h^Math.imul((n|0)+0x165667b1,0xc2b2ae35));
 return h/4294967296;
};

/* ---- the event heap ---------------------------------------------------------------------------------------------------
   A binary heap of {t, seq, kind, a, b} keyed (t, seq): seq is the heap's own counter, so two events at the same time
   pop in the order they were pushed, on every run and after a save and a load (R36). Its state is two plain fields
   (items, seq), so a structured clone carries it and S.EventHeap.from() makes it a heap again. */
class EventHeap{                                      
 constructor(){this.items=[];this.seq=0;}
 get size(){return this.items.length;}
 push(t     ,kind     ,a     ,b     ){
  if(typeof t!=='number'||t!==t)throw new Error('event heap: a time that is not a number ('+t+') for '+kind);
  const e={t,seq:++this.seq,kind,a:a===undefined?null:a,b:b===undefined?null:b},h=this.items;
  let i=h.length;h.push(e);
  while(i>0){const p=(i-1)>>1,q=h[p];if(q.t<e.t||q.t===e.t&&q.seq<e.seq)break;h[i]=q;i=p;}
  h[i]=e;return e.seq;
 }
 peekTime(){return this.items.length?this.items[0].t:Infinity;}
 peek(){return this.items.length?this.items[0]:null;}
 pop(){
  const h=this.items;if(!h.length)return null;
  const top=h[0],last=h.pop();
  if(h.length){
   let i=0;const n=h.length;
   for(;;){let c=2*i+1;if(c>=n)break;const d=c+1;
    if(d<n&&(h[d].t<h[c].t||h[d].t===h[c].t&&h[d].seq<h[c].seq))c=d;
    const x=h[c];if(last.t<x.t||last.t===x.t&&last.seq<x.seq)break;
    h[i]=x;i=c;}
   h[i]=last;
  }
  return top;
 }
 /* Take out every event for which fn(e) is true (a plan cancelled): the rest keep their keys and their order. */
 remove(fn     ){const keep=this.items.filter((e     )=>!fn(e)),n=this.items.length-keep.length;if(n){this.items=[];for(const e of keep.sort((x     ,y     )=>x.t-y.t||x.seq-y.seq))this.items.push(e);}return n;}
 toJSON(){return{seq:this.seq,items:this.items.map((e     )=>({t:e.t,seq:e.seq,kind:e.kind,a:e.a,b:e.b}))};}
 static fromJSON(d     ){return EventHeap.from(d);}
 static from(d     ){
  if(d instanceof EventHeap)return d;
  const H     =new EventHeap();if(!d)return H;
  /* Sorted by key, an array is already a heap. */
  H.items=(d.items||[]).map((e     )=>({t:e.t,seq:e.seq,kind:e.kind,a:e.a??null,b:e.b??null})).sort((x     ,y     )=>x.t-y.t||x.seq-y.seq);
  H.seq=Math.max(d.seq|0,...H.items.map((e     )=>e.seq),0);
  return H;
 }
}
S.EventHeap=EventHeap;

/* ---- the battle's events ------------------------------------------------------------------------------------------- */
const LIVING_ON=new Map();
S.livingOn=function(kind     ,fn     ){if(fn)LIVING_ON.set(kind,fn);else LIVING_ON.delete(kind);};
P.livingAt=function(t     ,kind     ,a     ,b     ){return(this._livingHeap||(this._livingHeap=new EventHeap())).push(t,kind,a,b);};

/* ---- the town ---------------------------------------------------------------------------------------------------------

   The plan, schema v1 (LIVING-PLAN §2.1; living-generator.md §2.3, §11). Coordinates are town metres, x east and y
   south as on the battle's map; the battle's window sits at plan.window {x, y, w, h} (its corner x, y in town metres),
   so a point of the battle (bx, by) is the town's (x + bx, y + by). Ids are indexes into their lists and never
   change. Stage 1 fills it with D's ring filler (town-plan.js); Stage 2's town-grow.js writes the same records. */
S.townPlanSchema={
 version:1,cell:100,
 cells:'cw x ch cells of 100 m, row-major from (origin.x, origin.y); typed arrays: dwellings (Uint16), pop (Uint16), '+
  'B (Float32: building coverage, the sound\'s housing attenuation), feeder (Int16, -1 none), sector (Int16, -1 none), '+
  'zone (Uint8: 0 open, 1 houses, 2 flats, 3 high street, 4 works, 5 civic, 6 farm), road (Uint8: 0 none, else the best class through it)',
 streets:'{id, a:[x,y], b:[x,y], cls (1 arterial .. 4 lane), width, name}',
 buildings:'{id, x, y, w, d, angle, kind, era, storeys, material, dwellings:[ids], workplace (id or -1), site (id or -1), cell}',
 dwellings:'{id, building, unit, storey, area, bedrooms, entrance:[x,y], household (id or -1)}',
 sites:'{id, kind (hospital, police, fire, school, bar, shop, care, bus, cellsite, substation, fuel, pharmacy, church), building, x, y, cell, '+
  'sectors (cell sites: three ids), beds, staff}',
 workplaces:'{id, building, kind, staff:{day, evening, night}, hours:[open, close] (town seconds of the day), keyholders:[pids]}',
 contents:'{building, stock:{food, water, meds, guns, rounds, fuel}} (the ledger\'s seed)',
 pockets:'{id, cells:[ids], entrances:[[x,y]]} (living-generator.md §5)',
 cuts:'{id, x, y, kind (bridge, underpass, cut point)}'
};
S.newTownPlan=function(spec     ){
 spec=spec||{};
 return{version:1,seed:spec.seed|0,cell:100,origin:{x:0,y:0},cw:0,ch:0,cells:null,window:spec.window?{...spec.window}:null,
  streets:[],buildings:[],dwellings:[],sites:[],workplaces:[],contents:[],pockets:[],cuts:[]};
};
/* The plan's cells, cw x ch of them. */
S.townPlanCells=function(plan     ,cw     ,ch     ){
 const n=cw*ch;plan.cw=cw;plan.ch=ch;
 plan.cells={dwellings:new Uint16Array(n),pop:new Uint16Array(n),B:new Float32Array(n),feeder:new Int16Array(n).fill(-1),
  sector:new Int16Array(n).fill(-1),zone:new Uint8Array(n),road:new Uint8Array(n)};
 return plan.cells;
};
/* A town: spec {seed, size ('small' | 'standard' | 'large') or population, start (town seconds; 20:00 if left out),
   window {x, y, w, h}, mode}. Its parts are empty: their owners fill them. */
S.newTown=function(spec     ){
 spec={...(spec||{})};
 const sizes=S.livingParam('townSize');
 const population=spec.population||sizes[spec.size||'standard']||sizes.standard;
 const start=spec.start!=null?+spec.start:20*3600;
 return{kind:'town',schema:1,spec,seed:spec.seed|0,population,
  plan:S.newTownPlan(spec),
  reg:{count:0,persons:null,households:null,groups:[],infected:null},
  stores:{},
  works:{sectors:[],centre911:null},
  ledger:null,
  log:[],
  heap:new EventHeap(),
  clock:{t:start,at0:start},
  exchange:{inbox:[],pending:[],next:null,last:null}};
};
/* After a structured clone or a load: the heap a heap again. */
S.townRevive=function(town     ){if(town&&town.heap)town.heap=EventHeap.from(town.heap);return town;};
S.townAt=function(town     ,t     ,kind     ,a     ,b     ){return town.heap.push(t,kind,a,b);};
const TOWN_ON=new Map();
S.townOn=function(kind     ,fn     ){if(fn)TOWN_ON.set(kind,fn);else TOWN_ON.delete(kind);};
P.townSetup=function(spec     ){return this.townAttach(spec&&spec.kind==='town'?spec:S.newTown(spec));};
/* The town to this battle: the battle's time 0 is now town time clock.t - this.time; the first barrier is the next
   whole battle second. What was queued for another battle is dropped. */
P.townAttach=function(town     ){
 S.townRevive(town);
 this.town=town;
 town.clock.at0=town.clock.t-this.time;
 const X=town.exchange;X.inbox=[];X.pending=[];X.next=Math.floor(this.time+1e-9)+1;X.last=null;
 return town;
};

/* ---- tiers (LIVING-PLAN §2.2) --------------------------------------------------------------------------------------- */
const TIER_KINDS=['person','group','police','infected'],TIERS=new Map();
S.tiers={
 register(kind     ,impl     ){if(!TIER_KINDS.includes(kind))throw new Error('tiers: no kind '+kind+' ('+TIER_KINDS.join(', ')+')');
  for(const f of ['promote','demote','placeOf'])if(typeof impl[f]!=='function')throw new Error('tiers: '+kind+' has no '+f);
  TIERS.set(kind,impl);},
 get(kind     ){return TIERS.get(kind)||null;},
 kinds(){return[...TIERS.keys()];}
};

/* ---- the 1 Hz exchange ---------------------------------------------------------------------------------------------- */
const COMPUTE       =[],APPLY       =[];
/* Registered again under the same name: replaced; as null: taken off. */
const reg=(list     ,name     ,fn     )=>{const i=list.findIndex((x     )=>x.name===name);if(!fn){if(i>=0)list.splice(i,1);return;}if(i>=0)list[i]={name,fn};else list.push({name,fn});};
S.townCompute=function(name     ,fn     ){reg(COMPUTE,name,fn);};
S.townApply=function(name     ,fn     ){reg(APPLY,name,fn);};
/* The battle's word to the town, delivered at the next barrier. Plain data only. */
P.townInput=function(kind     ,data     ){
 const T=this.town;if(!SPINE.on||!T)return;
 T.exchange.inbox.push({t:this.time,kind,data:data===undefined?null:data});
};
/* The town stepped to town time tTown: the registered stages, then its heap drained. */
S.townStep=function(town     ,tTown     ,inputs     ,out     ){
 inputs=inputs||[];out=out||[];
 for(let i=0;i<COMPUTE.length;i++)COMPUTE[i].fn(town,tTown,inputs,out);
 const H=town.heap;let n=0;
 while(H.size&&H.peekTime()<=tTown){
  const e=H.pop(),fn=TOWN_ON.get(e.kind);
  if(fn)fn(town,e,out);
  if(++n>5e6)throw new Error('town: more than five million events in one step (an event that pushes itself for now?)');
 }
 town.clock.t=tTown;
 return out;
};
/* One barrier, at battle second T. */
P.townBarrier=function(T     ){
 const town=this.town,X=town.exchange;
 const out=X.pending;X.pending=[];
 for(let i=0;i<APPLY.length;i++)APPLY[i].fn.call(this,out,T);
 const inputs=X.inbox;X.inbox=[];
 X.pending=S.townStep(town,town.clock.at0+T,inputs,[]);
 X.last=T;SPINE.stats.barriers++;
};

/* ---- the batched rebuild (operations.js records what it changed) -------------------------------------------------- */
/* Living code that has changed a structure asks for this; one rebuild serves every request of the step. */
P.requestGridRebuild=function(){
 SPINE.stats.requests++;
 if(!S.gridRegions||!S.gridRegions.on||!this.inStep){this.rebuildSpatial();return;}
 this._gridDue=true;
};

/* ---- the step's end (step-frame.js): events, the barrier, the batched rebuild, in that order, after the lanes ------ */
if(S.onStepEnd){
 S.onStepEnd('livingEvents',function(         ){
  if(!SPINE.on)return;
  const H=this._livingHeap;if(!H||!H.size)return;
  let n=0;
  while(H.size&&H.peekTime()<=this.time+1e-9){
   const e=H.pop(),fn=LIVING_ON.get(e.kind);
   if(fn)fn.call(this,e);
   SPINE.stats.events++;
   if(++n>1e6)throw new Error('living events: more than a million in one step (an event that pushes itself for now?)');
  }
 });
 S.onStepEnd('townBarrier',function(         ){
  if(!SPINE.on)return;
  const town=this.town;if(!town||!town.exchange)return;
  const X=town.exchange;if(X.next==null)X.next=Math.floor(this.time+1e-9)+1;
  let n=0;
  while(this.time>=X.next-1e-9){this.townBarrier(X.next);X.next++;if(++n>3600)break;}
 });
 S.onStepEnd('gridFlush',function(         ){
  if(!this._gridDue)return;
  this._gridDue=false;SPINE.stats.flushes++;
  this.rebuildSpatial();
 });
}
})();
