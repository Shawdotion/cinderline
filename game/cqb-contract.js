/* GENERATED from src/cqb-contract.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Close Quarters 2 — the contract (design/CQB2.md §9, §10.1, §12.0; Stage 0, the integrator).

   Nothing here changes a battle. It fixes the names every CQB 2 file shares, so four builders working in parallel meet at
   the same seams: the switch tables, the stubs each owner replaces (each answering what today's code would, so a caller
   that asks one before its owner's file exists, or with the owner's switch off, falls back to 6.3.4's path), the slot and
   team-state shapes, the call words and levels, and the event names on the living spine.

   THE RULES, for every CQB 2 file:
   1. SWITCHES. One table per model, made here with its default; the owner extends it from his own file with
      Object.assign(S.<name>, {...}) and never replaces it. Every name is in S.cqb2Switches (the @cqb2 group: SWITCHES_OFF=@cqb2)
      and in S.livingSwitches (so @living still turns everything off). A part is on when the table is on and the part is not
      false: S.cqb2Part('cqbFlowModel','calls'). Read the switch where the behaviour is decided, every time.
      With @cqb2 off the tree fights 6.3.4's battles to the bit (harness/proofall.cjs against snap634).
   2. STUBS. Each P.<name> below is the off answer. The owner's file assigns the real function over it (P.x=function...),
      and must itself return the same off answer while its switch is off. Callers may call a stub at any time.
   3. NAMES. S.cqb2Names lists every name of §9.4 with its owner. One name per thing. Fields a man carries are pushed onto
      CinderSim.Simulation.soldierShape.fields by the file that writes them (as traverse.js does), not here.
      CHANGED FROM THE DESIGN (S.cqb2Renamed), because the design's names were already taken:
      - SEE's grids and pictures live on `sim.coverage`, not `sim.cover`: Simulation already has a method `cover(u, threat)`
        (sim.js, the cover a man runs to when pinned), and a field of that name on the battle would hide it from every caller;
      - DOORS' switch is `doorBreachModel`: `S.breachModel` is the minefield breach's table (mines.js, the Bangalore);
      - FORCES' Stage 4 switch is `roomOccupantModel`: `S.occupantModel` is the vehicle passengers' table (occupants.js), and
        its file is best called `room-occupant.js`, not `occupant.js` beside `occupants.js`.
   4. EVENTS. P.cqbEmit(kind, a, b) puts an event on the living spine (living.js P.livingAt; a and b plain data or ids, never
      a man or a structure) only when somebody listens: S.cqbOn(kind, fn) or S.cqbOn('*', fn), fn.call(sim, ev) at the end of
      the step it falls in. A battle nobody listens to has nothing on its heap. Kinds are those of S.cqb2Events; an unknown
      kind is counted (S.cqb2Contract.stats.unknown) and dropped, so a misspelt name shows up in the contract's test.
   5. DETERMINISM (§10.2). No Math.random; variation from hashes of (man, item, moment); transcendentals through CinderDMath;
      cells by index, men in units order, figures by id.
   6. LOAD ORDER (§9.3). This file loads early, after operations.js's switch registry and men-index.js/fixtures.js (which must
      follow operations.js), before any CQB 2 file. The rest load where §9.3 puts them; step-frame.js stays the last
      simulation file.

   The answers to §15 (decided 2026-10-19; design/DECISIONS.md "Close Quarters 2 answers") are the defaults below: brutal by
   default (misidentification, fratricide through thin walls, startled discharges: reactionModel.pid/figures/friendLine,
   startleModel.discharge on); real door widths (doorModel.realWidth on); night eyes recover over minutes
   (roomLightModel.rods on); the coverage overlay off in play (coverageModel.overlayInPlay false; since
   2026-12-08 only CinderCoverFx.show draws it); SWAT waits for the precinct stage; an era setting for town battles, modern by default (S.settings.era, read
   through P.kitYear, lands in its own stage). */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;

/* ---- 1. the switches (§10.1) --------------------------------------------------------------------------------------- */
const TABLES     ={
 /* SEE. `measure` is the exact instrument (audits and the room card): on in drills, the inspector, the Director and the
    harness, off in ordinary play. `merge` off gives an all-knowing team picture, for isolating a belief bug. */
 coverageModel:{on:true,measure:false,attention:true,drive:true,merge:true,believed:true,bodies:true,tiers:true,graph:true,transit:true,
  overlayInPlay:false,cell:.5,hider:{walk:1.5,crawl:.4},inTouch:8,callFresh:10,pictureLife:120},
 reactionModel:{on:true,near:true,orient:true,pid:true,figures:true,reflex:true,lay:true,vigilance:true,bridge:true,prp:true,stop:true,
  variability:true,friendLine:true},
 roomLightModel:{on:true,interior:true,adaptDay:true,rods:true,silhouette:true,glass:true,torchUse:true,torchOcclude:true,bounce:true,
  dazzle:true,nvg:true},
 /* FLOW. `moveCalm` (calm on the move falls with speed) applies to every battle, not only rooms (§5.6, D35). */
 cqbFlowModel:{on:true,team:true,pool:true,house:true,size:true,numbers:true,chain:true,threshold:true,sectors:true,calls:true,muzzle:true,
  entry:true,bang:true,halls:true,posts:true,leapfrog:true,marks:true,plan:true,aim:true,handover:true,support:true,contain:true,teams:true,
  rotate:true,moveCalm:true},
 /* FORCES. Off: every man is the fully drilled, calm man (A = 1, the practised latency, the drilled weights). */
 cqbKnowModel:{on:true,learn:true,familiarity:true,hardWay:true,wrongLessons:true},
 cqbForcesModel:{on:true,town:true,outbreak:true,police:true,civHold:true,era:true,defend:true,bringIn:true,houseMode:true,evacuate:true},
 /* DEVICES. `landed`: the reaction to a grenade that has landed, for everybody (§6.1). */
 deviceModel:{on:true,issue:true,economy:true,technique:true,safety:true,materials:true,expected:true,dust:true,landed:true},
 startleModel:{on:true,discharge:true},
 stunModel:{on:true,eye:true,ear:true,heat:true},
 doorModel:{on:true,realWidth:true,info:true,bump:true},
 doorBreachModel:{on:true},
 /* The hostage hold and the fake surrender need men's grappling (melee M1b): off until it merges. */
 roomOccupantModel:{on:true,civilians:true,infected:true,hostage:false,fakeSurrender:false}
};
S.cqb2Switches=Object.keys(TABLES);
{const L=S.livingSwitches||(S.livingSwitches=[]);
 for(const n of S.cqb2Switches){
  if(!S[n]||typeof S[n]!=='object')S[n]=TABLES[n];else for(const k in TABLES[n])if(!(k in S[n]))S[n][k]=TABLES[n][k];
  if(!L.includes(n))L.push(n);
 }}
/* A part is on when its model is on and the part is not false. */
S.cqb2Part=function(model     ,part     ){const M=S[model];return!!(M&&M.on===true&&(part==null||M[part]!==false));};

/* ---- 2. names (§9.4) ----------------------------------------------------------------------------------------------- */
const N=(what     ,owner     ,stage     )=>({what,owner,stage});
S.cqb2Names={
 'p.cqb':N('the person\'s close-quarters record (melee keeps p.cqc)','FORCES',1),
 'u.cqbt':N('a man\'s team state (S.cqbtMake)','FLOW',1),
 'u.slot.cqb':N('the existing boolean "in a cqb slot" (cqc.js)','unchanged',0),
 'S.paces.cqb':N('the existing close-quarters pace (cqc.js)','unchanged',0),
 'sim.cqbTeams':N('team records','FLOW',1),
 'sim.coverage':N('grids, pictures, jobs, stats (renamed from the design\'s sim.cover: Simulation.prototype.cover is the cover search)','SEE',1),
 'u.coverTier':N('quiet, wary or clearing (S.cqbTiers)','SEE',1),
 'u.att':N('attention: the cell, its bearing, since when','SEE',1),
 'u.lay':N('the laid line','SEE',2),
 'u.react':N('reaction records','SEE',2),
 'u.figures':N('figures seen and not yet targets','SEE',2),
 'u._misTarget':N('a misidentified friend or civilian, local to this man','SEE',2),
 'u.light':N('his light: kit and mode','SEE',2),
 'u.torch':N('his light on or off (existing)','SEE',1),
 'u._flash':N('the flash dose','KIT',2),
 'u.ear':N('the reserved ear (threshold shift)','KIT',2),
 'u._startleAt':N('the reserved startle time','KIT',2),
 'u._startleMag':N('the reserved startle size','KIT',2),
 'u.selector':N('safe or fire','FLOW',2),
 'u._burstExpectedUntil':N('a burst he expects (heard FRAG OUT or saw the throw)','DEVICES',1),
 'u.deviceHold':N('holding out of a device\'s danger: {id, until, zone}','DEVICES',1),
 'sim.doors':N('door records','DOORS',3),
 'b.doors[i].door':N('a plan door\'s record','DOORS',3),
 'b.geoV':N('regional geometry serials by room','SEE',1),
 'P.roomSerial(b, r)':N('a room\'s geometry serial','SEE',1),
 'team.doorBelief':N('what the team believes of each door','DOORS',3),
 'team.plan':N('the team\'s plan of the house','FLOW',4),
 'team.belief':N('which rooms the team believes clear','FLOW',1),
 'team.house':N('the building\'s graph: rooms, ways back in, the outside node','SEE',1),
 'team.roles':N('each man\'s number, side, rank, point, wedge and state','FLOW',1),
 'u.occ':N('an occupant\'s state','FORCES',4),
 'S.cqb2Switches':N('the switch list (@cqb2), every name also in S.livingSwitches','integrator',0),
 'S.doorBreachModel':N('the breaching switch (the design called it breachModel; S.breachModel is the minefield breach of mines.js)','DOORS',3),
 'S.roomOccupantModel':N('the occupants\' switch (the design called it occupantModel; S.occupantModel is the passengers of occupants.js)','FORCES',4),
 'events':N('cqb:*, door:*, breach:*, device:* on the living spine (S.cqb2Events)','each owner',1)
};
/* The design's names that were already taken, and what the contract calls them. */
S.cqb2Renamed={'sim.cover':'sim.coverage','S.breachModel':'S.doorBreachModel','S.occupantModel':'S.roomOccupantModel','occupant.js':'room-occupant.js'};
S.cqbTiers=['quiet','wary','clearing'];
S.cqbTeamModes=['CLEAR','SEARCH','TRANSIT','REACH','HOLD'];
S.cqbTeamStates=['MOVING','STACKED','ENTERING','IN','DOMINATED','CLEAR','HELD UP','DONE','FAILED'];
S.cqbEntryKinds=['DYNAMIC','GRENADE-FIRST','DELIBERATE','LIMITED','HOLD','CALLOUT','TRANSIT','REACH','THROUGH-THE-WALL','SIMULTANEOUS',
 'FIRE-INTO','BYPASS','NAIVE'];
S.cqbDeviceKinds=['FRAG','HE','FLASH','SMOKE'];
/* The tenets' keys and layers (§7.1). The catalogue with its constants, S.cqbTenets, is FORCES' (cqb-know.js). */
S.cqbTenetKeys={outside:'man',funnel:'man',corner:'man',wall:'man',muzzle:'man',safety:'man',longgun:'man',deadspace:'man',hands:'man',
 light:'man',door:'man',breach:'man',device:'man',bang:'man',cover:'man',byfire:'man',cook:'man',hold:'man',buildings:'man',
 stack:'team',heels:'team',opposite:'team',sectors:'team',size:'team',calls:'team',modes:'leader'};
/* SEE's one feature list (§4.7), which FORCES' danger weights read. */
S.cqbFeatures=['hardCorner','behindLeaf','lowBehind','leg','concealed','seesUs','nearOpening','window','deep','dark','centre','salient'];

/* ---- 3. shapes -------------------------------------------------------------------------------------------------------
   The slot (§5.1, §5.7): today's fields (cqc.js setSlot) first, then CQB 2's, every one present from the start so a slot
   keeps one layout. `face` and `arc` are the wedge's centre point and half-width, which senses.js already reads;
   `sector` is {c, w, from, to} (a bearing, a half-width, the bounding bearings), added once. */
S.cqbSlotFields=['x','y','cqb','posture','cqcPosture','pace','forced','fire','via','first','face','arc','ready','task','danger','grenade','why',
 'role','sector','carry','follow','light'];
S.cqbSlot=function(fields     ){const o     ={};for(const k of S.cqbSlotFields)o[k]=null;o.cqb=true;if(fields)for(const k in fields)o[k]=fields[k];return o;};
S.cqbSector=function(c     ,w     ,from     ,to     ){return{c,w,from:from??c-w,to:to??c+w};};
/* A man's team state (§5.1). `contact` is melee's (§5.16, CC8): {since, by, kind, muzzle}; while it is set melee writes his
   trunk, muzzle and pose and the slot writes nothing. */
S.cqbtMake=function(){return{team:null,number:0,side:0,rank:0,carry:null,finger:null,selector:null,ahead:null,cue:null,heard:null,
 bracedUntil:0,handshake:null,contact:null};};
/* What SEE's audit hands the harness and the room card under coverageModel.measure: one plain row per room being worked. */
S.cqbMeasureRow=function(){return{t:0,team:0,b:-1,r:-1,cells:0,unknown:0,contaminated:0,watched:0,losing:0,dominated:false,clear:false,
 suspect:false,pockets:0};};

/* ---- 4. calls (§5.10) -------------------------------------------------------------------------------------------------
   Levels at 1 m by vocal effort (ANSI S3.5-1997 [verify]), aligned with sound-level.js's shout key; the drill's words. */
S.cqbCallLevels={normal:62,raised:68,loud:75,shouted:82,
 quiet:56};   // (7.316) talk kept down between men a few metres apart (chatter.js), Pearsons et al.'s casual voice (EST)
S.cqbCallWords=['UP','GO','SHORT ROOM','CLEAR','ROOM CLEAR','DOOR LEFT','DOOR RIGHT','HALLWAY','COMING IN','COME IN','COMING OUT','COME OUT',
 'MAN DOWN','RELOADING','GUN DOWN','FRAG OUT','BANG OUT','GRENADE','STATUS','MOVE','LAST MAN','COMING THROUGH','BUILDING CLEAR','STACKED',
 'POLICE','SHOW ME YOUR HANDS','I\'M ARMED! I\'VE CALLED THE POLICE','WHO\'S THERE'];

/* ---- 5. events (§9.4) ---------------------------------------------------------------------------------------------- */
S.cqb2Events={
 cqb:['team','state','stack','go','cross','dominated','sector-clean','pocket','opening-unheld','losing','room-clear','building-clear',
  'suspect','reclear','post','last-man','call','freeze','freeze-end','startle','discharge','stall','aim-stall','man-down','handover','mode',
  'halt'],
 device:['issue','refuse','throw','land','burst','seen','reaction','hold','dust'],
 door:['try','open','close','lock','unlock','wedge','listen','bump','state'],
 breach:['blow','fail','hole','charge','shotgun','rake']
};
const KNOWN=new Set();for(const g in S.cqb2Events)for(const k of S.cqb2Events[g])KNOWN.add(g+':'+k);
/* The stage merged (raised by the integrator at each merge; the ledger asserts its rows by it): Stage 1, "Clear by sight". */
const CONTRACT={stage:1,stats:{emitted:0,unknown:0}};
S.cqb2Contract=CONTRACT;
const LISTEN=new Map();   // kind (or '*') -> [fn]
function fan(           ev     ){
 const a=LISTEN.get(ev.kind),b=LISTEN.get('*');
 if(a)for(const f of a)f.call(this,ev);
 if(b)for(const f of b)f.call(this,ev);
}
S.cqbOn=function(kind     ,fn     ){
 if(kind!=='*'&&!KNOWN.has(kind))throw new Error('cqb-contract: no event '+kind+' (S.cqb2Events)');
 let l=LISTEN.get(kind);if(!l)LISTEN.set(kind,l=[]);
 if(fn&&!l.includes(fn))l.push(fn);
 if(S.livingOn){if(kind==='*')for(const k of KNOWN)S.livingOn(k,fan);else S.livingOn(kind,fan);}
 return()=>{const i=l.indexOf(fn);if(i>=0)l.splice(i,1);};
};
P.cqbEmit=function(kind     ,a     ,b     ){
 if(!KNOWN.has(kind)){CONTRACT.stats.unknown++;return false;}
 const l=LISTEN.get(kind),all=LISTEN.get('*');
 if(!(l&&l.length)&&!(all&&all.length))return false;
 if(!this.livingAt)return false;
 CONTRACT.stats.emitted++;
 this.livingAt(this.time,kind,a,b);
 return true;
};

/* ---- 6. the stubs: each the answer with its owner's switch off -------------------------------------------------------
   `stub` sets a function only if no file has set one yet, so the order of loading never lets the contract overwrite an
   owner's work. A stub carries fn.cqbStub = true: P.x.cqbStub says its owner's file is not in yet (the tests read it). */
const stub=(name     ,fn     )=>{if(typeof P[name]!=='function'){fn.cqbStub=true;P[name]=fn;}};
/* FORCES (cqb-know.js, cqb-forces.js). Off: the fully drilled, calm man. */
const DRILLED=Object.freeze({
 danger:Object.freeze({hardCorner:1,behindLeaf:1,lowBehind:1,leg:1,concealed:1,seesUs:1,nearOpening:1,window:1,deep:.4,dark:.4,centre:.1,salient:.3}),
 tolerance:.02,
 point:Object.freeze({exposure:1,doorLine:1,friendLine:1,ownSector:1,centrality:0,follow:0,affiliation:0}),
 lightCost:1,
 readK:.75,
 /* The extras P.cqbWeights adds (int-1.md §2), at the drilled, calm man's values so the off answer has the same shape:
    the identification criterion, the muzzle leading the eyes, the salience gain, the funnel's forcing (A_funnel), stress. */
 criterion:.85,muzzleLead:1,salienceGain:1,forced:1,s:0
});
S.cqbDrilledWeights=DRILLED;
stub('cqbAvail',function(u     ,tenet     ){return 1;});
stub('cqbStress',function(u     ){return 0;});
stub('cqbWeights',function(u     ){return DRILLED;});
stub('cqbKnowOf',function(u     ){return null;});
stub('cqbDescribe',function(u     ){return'';});
stub('kitYear',function(u     ){return null;});              // null: no era known, today's issue and gates
/* The harness's and the drills' dressing (who=CIV, POL, I44, I66, INF, ELITE or continuum:N; §11.1): FORCES draws the man's
   p.cqb for that level or archetype from his person key. Off: nothing (he keeps his skills only). */
stub('cqbDress',function(u     ,who     ,key     ){return null;});
/* Asked by FORCES (int-1.md §1) and FLOW (int-2.md §2): each the answer FORCES' code gives where no record exists. Callers test
   fn.cqbStub and keep their own timing when it is set. */
stub('cqbDefPost',function(u     ,post     ,b     ,plan     ){return post;});             // FLOW's hook in buildingDefence: the post unchanged
stub('cqbPlaybook',function(x     ){return null;});                         // null: today's drill and issue
stub('cqbTau',function(u     ,tenet     ,mate     ){return 0;});
stub('cqbLatency',function(u     ,tenet     ,mate     ){return 0;});
stub('cqbDecide',function(u     ,nNew     ,nPre     ,nUn     ){return null;});            // null: the caller keeps its own timing
stub('cqbGoAt',function(u     ,ahead     ,o     ){return null;});
stub('cqbSurprise',function(u     ,mag     ){});
stub('cqbPractise',function(u     ,keys     ,q     ,real     ){});
stub('cqbDoorRead',function(leader     ,b     ,room     ,o     ){return null;});          // null: no read, the team goes when stacked
/* FLOW (cqb-team.js, cqb-door.js, cqb-calls.js; sound-level.js as Sound owner). Off: nothing is taken, nothing said through
   the core; the caller keeps today's path (clearBuildingDrill, shout, the police and outbreak halts). */
stub('cqbTeamMake',function(men     ,by     ,opts     ){return null;});
stub('cqbTakeBuilding',function(team     ,b     ,opts     ){return false;});
stub('cqbTakeRoom',function(team     ,b     ,room     ,door     ,opts     ){return false;});
stub('cqbHoldRoom',function(menOrGroup     ,b     ,room     ){return false;});
stub('cqbInvestigate',function(u     ,at     ){return false;});
stub('cqbCall',function(u     ,word     ,opts     ){return null;});
stub('cqbHaltSpot',function(u     ,at     ,b     ){return at;});
stub('cqbContain',function(team     ,b     ){return null;});
stub('indoorLoss',function(a     ,b     ){return 0;});
stub('expectedArrivals',function(at     ,level     ,horizon     ){return null;});
/* SEE (room-grid.js, coverage.js, reaction.js, room-light.js). Off: null, and the caller falls back to today's sampled points,
   deadSpace, rays and lights. */
stub('roomSerial',function(b     ,r     ){return 0;});
stub('coverScore',function(team     ,b     ,r     ,candidates     ,opts     ){return null;});
stub('coverCapacity',function(team     ,b     ,r     ){return null;});
stub('searchSpot',function(team     ,b     ,r     ){return null;});
stub('roomCover',function(team     ,b     ,r     ){return null;});       // {dominated, clear, suspect, pockets, ...} for one room
stub('pieSteps',function(u     ,door     ){return null;});
stub('reachExposed',function(u     ){return null;});
stub('threatPicture',function(u     ){return null;});
stub('darkAt',function(p     ){return null;});
stub('litAt',function(p     ){return null;});
stub('cqbMeasureSnapshot',function(){return null;});       // rows of S.cqbMeasureRow under coverageModel.measure
/* SEE-1's further queries (UPDATE-CQB2-1-SEE.md; int-2.md §2). */
stub('coverHouse',function(team     ,b     ){return null;});          // the building's picture: {allClear, rooms, edges}
stub('coverMark',function(team     ,b     ,r     ,state     ){return false;});   // FLOW's word on a room ('clear' on his reading, 'held') into it
stub('coverEvents',function(team     ,since     ){return[];});
stub('coverLead',function(u     ,b     ,r     ,door     ,side     ){return null;});  // the hard corner on his side
stub('coverOf',function(u     ){return null;});
stub('coverPromote',function(u     ,tier     ){return false;});
stub('coverHeard',function(v     ,speaker     ,word     ){});
/* DEVICES (devices.js). Off: grenades.js and explosions.js as in 6.3.4. P.burstSafety is the one burst contract AI2 consumes:
   any explosive, any man, anywhere (a launcher's round, a rifle grenade), not rooms only. */
stub('burstSafety',function(u     ,kind     ,at     ,technique     ){return{ok:true,risk:0,why:null};});
stub('deviceFor',function(team     ,door     ,room     ){return null;});
stub('deviceDanger',function(p     ,t     ){return 0;});
stub('burstExpected',function(u     ,burst     ){return false;});
stub('landedReaction',function(u     ,g     ){return null;});       // the reaction to a landed grenade: dive, move, kick, throw back, freeze
/* KIT (startle.js, stun.js). P.startle is senses.js's and stays where it is. */
stub('flashDose',function(u     ,src     ){return 0;});
stub('earDose',function(u     ,level     ){return 0;});
/* DOORS (doors.js, breach.js). P.blowEnergy and P.doorForce are melee's to fill (§9.5). */
stub('doorRecord',function(b     ,i     ){return null;});         // b.doors[i].door
stub('clearOpening',function(d     ){return null;});
stub('doorForce',function(door     ,side     ,N     ){return 0;});
stub('blowEnergy',function(u     ,tool     ,target     ){return null;});
stub('holeIn',function(wall     ,at     ,size     ){return null;});
stub('entryOptions',function(team     ,b     ,room     ,from     ){return null;});
/* FORCES, Stage 4 (occupant.js). */
stub('occupantState',function(u     ){return null;});      // u.occ
})();
