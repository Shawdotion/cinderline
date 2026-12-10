/* GENERATED from src/ghost.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The ghost battle (showcase/reading/battle-thread-plan.md, way B): the battle the page draws, built from the same seed
   as the battle a worker fights, never stepped, and laid each step with what changed in the real one.

   Why a ghost: the page reads the live battle everywhere (the 120-man evacuation, 141 frames at 7.40: 53,143 reads of
   men's fields a frame, 3,815 ground heights, 188 members and 41 methods). Building the same battle from the same seed
   gives the page every static thing (the map, the ground, the buildings, the men as they were made) and every method; the
   worker's diff gives it what moved. So no page file changes.

   THE DIFF (P.ghostDiff, on the battle): for every man, each field against what was last sent of it: a plain value when
   it differs; a record or list by its patch (only what changed inside it); a man inside a record as {$ref: id}. A man new
   since the last diff is sent whole. The battle's own members likewise, each by its policy (GH.members).
   THE APPLY (P.ghostApply, on the ghost): each value laid on the ghost's own man of that id (one made, as the battle
   makes them, when the id is new), each {$ref} turned back into the ghost's own.

   EVERY FIELD, NOT A LIST (7.334). Built at 7.67 (17-18 Nov), the diff sent the fields the page was measured to read, and
   a field the page came to read later was silently left as the setup made it. Two hundred and sixty editions on, a man
   carries 684 fields and the page reads many it did not. So now every field a man carries goes, and every member of the
   battle the same way. A record too large to walk (GH.budget) is left as the ghost has it and named in GH.big, so a cache
   of the battle's own can never cost the worker a step or the page a copy of the world. Nothing here runs unless asked for.

   EACH AT ITS OWN PACE (7.335). A field goes as often as the page needs it. What the drawing reads goes every step and all
   of it together (GH.man), so the picture is always one step of the battle and never a man half of whom is a step behind
   the rest. What the page reads otherwise (a panel, a pass over the men a few times a second) goes every tenth of a second
   (GH.restPlainEvery), a record of it every second (GH.restEvery). What the page never reads goes once a second (GH.unread),
   so a page that comes to read it is a second behind at most and never wrong. The diff cannot know a field changed without
   looking at it, and a look costs the same whether it had or not: so the pace is set by what the page does with a field,
   not by how often the field changes. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const GH      = S.ghostModel = S.ghostModel || {};
  /* The men's fields the drawing reads every frame (7.67's read map, the evacuation at 25 s, 141 frames; and what the
     drawing names since: from-life's body, a man's memory of a mark, his kit's fit, a startle, his feet), sent every step.
     The last line (7.335) is what the page was found reading for most men in every frame with a step laid, and was being
     sent a tenth late (9 Dec, sk360, every read of every field of the ghost's men counted in three views, 4 s and 45 s
     in): his weapon's raise, his brace and strain, his perch, his kit for snow and rock and hall. Two records it reads so
     are left at their pace: his carrier's cache (_carrierC, which holds his armour's record and his body) and what he
     expects (expect, a list of beliefs), each a walk of many values every step for a read of one. And _angle, which is
     what his heading reads before he has a trunk (a man aboard: senses.ts), his heading itself not being sent (sentHot). */
  GH.man = GH.man || `id alive x y weaponId squad weapon drillTarget editorRemoved shotAt vehicle activeSlot zombie carried
    angle pw head dead posture noFirearm team _travel mounted draggedBy melee sidearm suppression civilian inAir thrown cqc
    dragging hands mech meleeShield _handsHeld charges police civ pace isOperator onRope onCable exOut harness duelDress
    arming bayonetFixed carriedBy _tv flinchUntil swimmer carryingFor treating lastStand downUntil stunUntil guardDuty
    rallyUntil swimming carry inVehicle aboard lastHit holster flareKit meleeObj meleeSidearm _carryLow laneDummy prisoner
    pinned lessonKind isRow sighted pid officer station dispatcher kind extracted lifted crewDress duelCivilian gunKick vip
    incapacitated radio rkUp weaponUp unmanned nightSight rank ammoState headgear faction charges rounds reloadUntil
    burstRemaining lean _speed fatigue aimTarget coverZ kills reserveRounds medical barrelHeat leanX leanY routine injury
    person blind kit grenadeLoad lessons armour seen wounds path magazines lessonLog z facing staggerUntil lastImpulse primaryWeapon physique intent
    _pr _body _mf vitals mbal _vx _vy _bp _ph _strideHz _stride _mmStep flinchLean commandRole _heart
    body memory fit startle _foot slot
    raise coverDownAt _pw _pq coverDown helm braceBack braceSide strainNow hallKit perchZ hallStaff snowKit climbKit board dumped packOff _angle`
    .trim().split(/\s+/).filter((f        , i        , a          ) => a.indexOf(f) === i);
  /* The battle's members the page reads as plain values. */
  GH.sim = GH.sim || ['time', 'result', 'paused', 'autoplay', 'mode', 'scenario', 'operationLimit', 'tick', 'gridVersion', 'timeScale'];
  /* records nested deeper than this are not sent below it ($deep), and the ghost keeps what it has there: a vehicle's
     chassis reaches 13 levels where it rests on another body (_ch.gnd.pool[i].src ...), 66 KB from depth 10 on in sk360 */
  GH.depth = 12;
  /* How late a record the drawing does not read may be on the page (s), and how large a record may be to be walked at all
     (nodes: each record or list walked one, a typed array one for every 64 of its numbers). */
  GH.restEvery = GH.restEvery || 1;
  GH.budget = GH.budget || 20000;
  /* How late a plain value of a man the drawing does not read may be (s), each man on his own phase. Read every step, the
     516 such values of 183 men were 94,428 lookups a step in sk360: a man carries 718 fields, too many for the engine to
     give him a fixed layout, so each is found by its name. */
  GH.restPlainEvery = GH.restPlainEvery || 0.1;
  /* The fields of a man the page never reads, looked at once a second (GH.restEvery), each man on his own phase: his
     timers, his caches, the workings of his mind and his aim. Measured 9 Dec: none was read in any frame of three views
     of sk360 (the battle from above, close by, through a man's eyes), 4 s in and again 45 s in with the sides in contact,
     and none is named by any of the page's scripts (tests/test-pace-7335.cjs fails when one comes to be: take it off
     here). 415 of them. With them looked at once a second, and what the page draws every step (GH.man's last line), a
     man costs the diff 143 looks a step in sk360, where he cost 193 (906 men, a 30th of a second a step: 289, now 176).
     A look costs the same whether the field changed or not, so this is by what the page
     does with them, not by how often they change: some change every step (his heartbeat's clock, his sway), most never
     in a minute. The flat map was not measured (watched field by field it drew too slowly to finish); it reads nothing
     but what its scripts name, and those go every tenth. */
  GH.unread = GH.unread || `
    _V _Vkey _adapt _adaptAt _adaptLv _adaptLvAt _aimAskAt _aimAt _aimPoint _aimPointAt _aimX _aimY _aimZ _airE _airN
    _amAt _armLockUntil _beat _beatAt _blinkFrom _blinkUntil _bodyLook _bodyNext _bodyNow _bracedUntil _bump
    _burst _burstDone _burstExpectedUntil _carryUpAt _chat _coRoute _coverSeen _cpH _cqbK _crackSeen _cracks _crewAim
    _cry _curK _dangerHurt _dice _earShot _eff _engHeard _eyesDown _fatWas _footStep _gait _grAct _grActN _grArm _grF
    _grN _grNext _grR _grove _hSig _hTg _handsAt _handsBar _hcAt _hlKnow _hold _hx _hy _inN _kDn _kUp _kcrowd _kd
    _khit _lastBurstExpected _lastKind _lastSeenAt _layFrom _lc _lcT _lcapAt _lf _lieAt _lineClear _ll _llT _lmT
    _lockUntil _locoPower _look _lookAt _lookOff _lookRel _ls _lx _ly _mains _masked _maskedSince _mcN _mdc _mfAt
    _mfBent _mfShot _mineLast _mkRec _mmCorn _mmCornT _mmCornV _mmParry _mpic _mqAt _msAimFor _msDice _msWay _muzzle
    _mwAt _mwFirst _mwRelay _mzAt _mzOnAt _oath _obsAt _obsN _opGo _paceTurn _placedAt _prAcc _px _py _radioContact
    _radioPend _radioSaid _rkFace _rkMount _rm _rmT _rmX _rmY _rrAt _scrAt _seek _seizeAt _seizeQ _shotTarget _shoutAt
    _skiR _skiSide _skiSlope _slotV _snowEta _snowFeet _snowWade _stB _stG _stH _stHt _stSide _stX _stXt _startleAt
    _startleMag _stim _surpriseAt _surpriseMag _swing _tickAt _toldAt _trip _tripE _tripN _turnTo _turnUntil
    _turnedCallAt _turnedHow _turnedNet _tw _under _unseenAt _vicPace _was _watch _wayPick _wdFear _wdR _wish _yawV
    _zcrowd _zcrowdS _zfp _zig _zpt _zpx _zpy aaKind aaTubes aed aftermathHold aggression aidPostOverride aimFor
    aimPoint aimReady airDecided airborneReserve ammoReportAt ammoReported ammoSeekAt armingDone armourDefeated
    armourStops attached bangalores bitePart bittenAt bleedUncontrolled bloodDeathAt boardClear bodyCarry bodyCheckAt
    bodyFetchBy boundMoving boundTo boundUntil bpmPeak bpmWhy burstShot campBed campCrew campId campKit careAt
    careNeedless careNeedlessAt careSkip carry2 carryTrail ceaseUntil coastLeave commitUntil cooldownPlan cornerPlan
    corneredDecision couldNot coverCheckAt coverId coverTier cqbControl crackAt crawlCheckAt crewRouteAt crouchAlong
    crowdsT dazedCoverAt deafUntil deviceHold downReason dragRoute dragTo droneKnown drowned drowning earDrum errand
    errandRouteAt escapeFrom everInContact exposedRun facilityWork fellAt fireAt fireBurst fireteam fixationUntil
    flareAt flareFreeze frozenAt goThrough grenadeAt groundBlood gunLive halterHeard haltered heldPath heliborne
    hideSince holdAt holdFace holdSpent infuser injuryCareAt kitRoll know knowDown knows knowsTurned lampTarget
    lampUntil lastBite lastBurstNear lastDamageSource lastPerception lastPosition lastRouteAt lastShotAt lastShotPos
    leanTo lifeState liftCell liftN magsWanted makeWay maskedPosture maskedUntil meleeArm meleeIntent mineTrail
    nextBuild noRouteUntil noShot onTube paceOrder pairJob pairRepathAt partyFill peekSpot personCoverAt personPauseAt
    pinnedAt postCareOn postCareUntil primaryBroken progressAt proneAfterThrow radioDeadUntil raiseAsk raiseV
    rangeFrame rangeNco rangeRole rangeShooter reactAt reactionUntil rejoinRouteAt rejoining repairing reportAt
    resupplyAt rewarded riverJob roeOrder rotorAim rotorLookAt rotorSeen routeAt routeFor selfCare selfCareAt shotAtAt
    shyAt sightHand slotMoved slotPathAt smokeRun sofDrawn sofFrom sofLineKind sofLineTries sofPhase sofTxaNow
    squadType stowedAt strokeBank strokeBurst strokeBy strokeHits strokeSet supplyAt sweat switchUntil teamJob
    throwUntil tradeBlood tradeBloodFor tradeBloodLook tradeBloodRoute tradeCivilian tradeFoe tradeHost tradeMed
    tradeObj tradeOptic tradePost treatTier treatUntil treatWound tripHeld trippedUntil truckLook turnedAt warmer
    wayPost wdBack wdLeg wdStopUntil wentFirm withdrawAt withdrawnOff workAside workParty woundCoverAt zEntered zcrawl
    zhp zhpMax zlegs zrow`.trim().split(/\s+/);
  /* Records the page reads only for a panel (his card, his history) or for a mark that need not move every frame, and that
     change nearly every step: sent at most this often (s), each man on his own phase. A man's person was 85% of the
     diff's bytes sent every step (8,046 times in 30 s of the Stronghold, 2.9 KB each). */
  GH.slow = GH.slow || { person: 1, lessons: 1, lessonLog: 1, civ: 1, wounds: 0.25, injury: 0.25, kit: 0.5, armour: 0.5, grenadeLoad: 0.5,
    magazines: 0.25, routine: 0.25, blind: 0.25, _tv: 0.25, sidearm: 0.25,
    /* what he sees and the way he is going: drawn, but a tenth of a second behind is not seen */
    seen: 0.1, path: 0.1,
    /* what his hands are doing (drawn from the act's own start, hands.ts handsPoseAt, so a tenth late is an act begun a
       tenth late and then at its true phase), his heart, his footing, his breath and what he remembers (panels, the axe's
       one hand, a debug line), and what he has fitted and carries: walked every step for every man; at these the men's
       part of the diff fell from 6.3 to 4.9 ms a step in sk360 */
    hands: 0.1, vitals: 0.1, melee: 0.1, memory: 0.1, _heart: 0.1, _foot: 0.1, slot: 0.25, fit: 0.25 };
  /* Links inside a man's record to another of his own, left out of its diff and kept as the ghost has them: his body
     (physique.js) keeps the person it was worked out from in `_p`, the cache's key, and the person changes every step
     (his combat seconds, his practice), so his whole body went with it every step: 437 of the 660 KB a step in the
     evacuation. The ghost's body points at the ghost's own person, which comes on its own (slow, above). `_chain` is what
     a throw needs of his body (throwing.ts chainBody), worked out from it and kept on it the first time he throws: the
     one field ever written into a body after it is made, and the ghost works out its own. */
  GH.skip = GH.skip || { physique: ['_p', '_chain'] };
  /* A man's records the battle makes whole when they change and never writes into after: the same object as last sent is
     the same record. His body (physique.js bodyOf) is a cache, made again whenever his person, his row or his turning
     changes, and kept as it was made; 60 values a man that did not change, walked every step (0.7 ms in sk360). */
  GH.replaced = GH.replaced || ['physique'];
  /* What each side keeps for itself and is never sent: the battle's pool of sight workers is a worker's own threads. And
     the caches each side makes for itself when asked, from what it has: the sound's field by square (sound-field.ts,
     checked against the world before it is used), the sight's packed boxes (sim-fastpath.ts, made again when the objects
     change) and its guesses at the wall between two men; and the work a step leaves for the next (the sight's batch, the
     reports still to be heard). Sent, they were 41 KB of the 140 a step in sk360. The routes' grids by the ground's
     version (operations.ts) go with the version each was made at and the tiles they keep (keptSync): a version sent and
     its grids not would have the ghost trust grids of another ground. */
  GH.local = GH.local || ['units', 'sight', 'onSound', 'sightPool', 'workers',
    '_sfCache', '_sfLast', '_sfRasters', '_sightField', '_losHints', '_sightNext', '_earsDue',
    '_navGrids', '_navVersion', '_stepGrids', '_stepVersion', '_kept'];
  /* the records found too large to walk (men's fields, the battle's members), each as it was found */
  GH.big = GH.big || {};
  GH.bigMem = GH.bigMem || {};
  GH.stats = { diffs: 0, applied: 0, men: 0, values: 0, records: 0, newMen: 0 };

  /* ---- what each battle keeps for the ghost, off the battle itself ----------------------------------------------- */
  /* (kept beside the battle, not on it: a field hung on the battle would change its layout, and the battle's declared
     shape is another file's) */
  const SENT = new WeakMap          ();     // the battle's side: what was last sent
  const IX = new WeakMap          ();       // the ghost's side: its lists by id
  const BAKE = new WeakMap          ();     // the ghost's side: the serial its own light was baked at
  const ZH = new WeakMap          ();       // the ghost's side: its rows' handles, by zid

  /* ---- the walk's budget ---------------------------------------------------------------------------------------- */
  /* B.n counts down as a record is walked (copied, kept or compared); past zero the walk stops with BIG. Infinite unless a
     walk of a field or member not known to the drawing sets it. A list or map is charged for its length too (a node for
     every 8 entries), or one of plain numbers walks free. */
  const B = { n: Infinity };
  const BIG = { big: 1 };
  const spend = (k        )       => { if ((B.n -= k) < 0) throw BIG; };

  /* ---- copying and comparing data ------------------------------------------------------------------------------- */
  /* A man (or a vehicle, or a row of the infected) inside a record is sent by his id, never copied: exactly the battle's own
     (its man at that id, one of its vehicles, a row's handle). The battle itself inside one of its records is sent as
     {$sim}. A lamp of the power grid has an id, a side and health too, and was taken for a man by a looser test. */
  /* The battle's lists of craft, each a list of plain records with an id of their own (a string: 'tank', 'blue-mule'):
     each sent as its own fields change, kept by its id (GH.members, how 'fleet'), and inside any other record by its id and
     its list. */
  GH.fleets = GH.fleets || ['vehicles', 'transports', 'aircraft', 'boats', 'riverCraft', 'rcHulls', 'airWrecks',
    /* and the battle's other lists of records with ids of their own: a loose thing's object (heave.js) is one of the
       battle's objects, and was copied whole into every thing that held one, 281 MB of text in sk360 */
    'objects', 'buildings', 'trees', 'foliage', 'things'];
  let cur      = null, curFleet                          = null;
  /* the craft are listed afresh at every diff: a list's members can change with its length unchanged */
  const bind = (sim     ) => {
    cur = sim; curFleet = new Map();
    for (const k of GH.fleets) { const a = sim[k]; if (Array.isArray(a)) for (const x of a) if (x && typeof x === 'object') curFleet.set(x, k); }
  };
  /* (asked of every record the diff walks: one without an id is none of these, and is let go before the list of craft is
     looked in, 10,000 records and more where the trees and the loose things are listed) */
  const isEntity = (v     )          => {
    if (!v || typeof v !== 'object' || !cur) return false;
    if (v === cur) return true;
    const id = v.id;
    if (id === undefined || id === null) return false;
    if (typeof id === 'number' && cur.units[id] === v) return true;
    if (v.isRow === true && typeof v.r === 'number' && v.r >= 0) return true;
    return curFleet !== null && curFleet.has(v);
  };
  /* the relay (ghost-relay.ts) copies a call's arguments as they are made, many a step: the lists are made once a step */
  let boundAt = NaN;
  GH.bindStep = (sim     ) => { if (cur !== sim || boundAt !== sim.time) { bind(sim); boundAt = sim.time; } };
  /* a craft's reference names its list, so the ghost looks for it there */
  const refOf = (v     )      => {
    if (v === cur) return { $sim: 1 };
    const f = curFleet !== null ? curFleet.get(v) : undefined; return f ? { $ref: v.id, $f: f } : { $ref: v.id };
  };
  const isRef = (c     )          => c !== null && typeof c === 'object' && (c.$ref !== undefined || c.$sim === 1);
  const sameRef = (v     , c     )          => v === cur ? c.$sim === 1 : c.$ref === v.id;
  /* (a dead row's handle is a frozen record, r -1, of where and how it fell: the drawing reads its body and its last hit,
     so it goes by value) */
  function copy(v     , d        )      {
    if (v === null || typeof v !== 'object') return typeof v === 'function' ? undefined : v;
    if (isEntity(v)) return refOf(v);
    if (d > GH.depth) return { $deep: 1 };
    if (ArrayBuffer.isView(v)) { spend(1 + ((v       ).length >> 6)); return (v       ).slice(); }
    spend(1);
    if (Array.isArray(v)) { spend(v.length >> 3); const a = new Array(v.length); for (let i = 0; i < v.length; i++) a[i] = copy(v[i], d + 1); return a; }
    if (v instanceof Set) { spend(v.size >> 3); return { $set: [...v].map(x => copy(x, d + 1)) }; }
    if (v instanceof Map) { spend(v.size >> 3); return { $map: [...v].map(([k, x]) => [copy(k, d + 1), copy(x, d + 1)]) }; }
    const o      = {};
    for (const k in v) { const x = v[k]; if (typeof x !== 'function') o[k] = copy(x, d + 1); }
    return o;
  }
  /* Whether a live value is still what was last sent (its copy), stopping at the first difference. */
  function same(v     , c     , d        )          {
    if (v === null || typeof v !== 'object') return typeof v === 'function' ? c === undefined : (v === c || (v !== v && c !== c));
    if (c === null || typeof c !== 'object') return false;
    if (isEntity(v)) return sameRef(v, c);
    if (d > GH.depth) return c.$deep === 1;
    if (ArrayBuffer.isView(v)) { const a      = v; spend(1 + (a.length >> 6)); if (!ArrayBuffer.isView(c) || (c       ).length !== a.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== (c       )[i]) return false; return true; }
    spend(1);
    if (Array.isArray(v) || v instanceof Set || v instanceof Map) spend((Array.isArray(v) ? v.length : v.size) >> 3);
    if (Array.isArray(v)) { if (!Array.isArray(c) || c.length !== v.length) return false; for (let i = 0; i < v.length; i++) if (!same(v[i], c[i], d + 1)) return false; return true; }
    if (v instanceof Set) { if (!c.$set || c.$set.length !== v.size) return false; let i = 0; for (const x of v) if (!same(x, c.$set[i++], d + 1)) return false; return true; }
    if (v instanceof Map) { if (!c.$map || c.$map.length !== v.size) return false; let i = 0; for (const [k, x] of v) { const e = c.$map[i++]; if (!same(k, e[0], d + 1) || !same(x, e[1], d + 1)) return false; } return true; }
    if (Array.isArray(c) || isRef(c) || c.$set || c.$map) return false;
    let n = 0;
    for (const k in v) { const x = v[k]; if (typeof x === 'function') continue; n++; if (!(k in c) || !same(x, c[k], d + 1)) return false; }
    let m = 0; for (const k in c) m++;
    return n === m;
  }
  /* A record copied or compared without its links (GH.skip): each left out stands as {$keep: 1}, which the ghost reads
     as "leave yours". A field a craft no longer has: {$del: 1}. */
  const KEEP = { $keep: 1 }, DEL = { $del: 1 };
  /* ---- patches: what changed inside a record, not the record again ----------------------------------------------
     diffv(v, h, k, d, skip): the live value v against what was last sent of it, h[k] (kept as store() keeps it, brought up
     to v here); NOCH when nothing changed, else what to send: a record that is still a record goes as {$p: {field: what
     changed}}, a list of the same kind as {$a: [[index, what changed]], n: its length}, anything else whole as copy()
     makes it. A vehicle's chassis (_ch, 46 KB as text) moves every step in a few of its numbers, and went whole every
     step: 492 KB a step for six vehicles. `skip`: a record's links left as the ghost has them (GH.skip). The ghost must
     lay every diff, in order: a patch is on what the last one left. */
  const NOCH      = { noch: 1 };
  /* ---- what was last sent, kept to be compared quickly ---------------------------------------------------------
     A record is kept as its keys in the order it lists them and their values in a list beside them (RecStore), and is
     compared field by field in that order: each key against the kept key at the same place (one compare of two interned
     strings) and its value against the kept value in that slot. Kept as a plain copy, every field was a property looked
     up by a name in a variable on an object of one of a thousand shapes: 118 ns a value (a man's physique, 60 values
     that never change, 1.3 ms a step for 183 men in sk360). A list is kept as a list of what is kept of each element. */
  class RecStore {                                        constructor(k          , v       ) { this.k = k; this.v = v; } }
  function store(v     , d        )      {
    if (v === null || typeof v !== 'object') return typeof v === 'function' ? undefined : v;
    if (isEntity(v)) return refOf(v);
    if (d > GH.depth) return { $deep: 1 };
    if (ArrayBuffer.isView(v)) { spend(1 + ((v       ).length >> 6)); return (v       ).slice(); }
    spend(1);
    if (Array.isArray(v)) { spend(v.length >> 3); const a = new Array(v.length); for (let i = 0; i < v.length; i++) a[i] = store(v[i], d + 1); return a; }
    if (v instanceof Set || v instanceof Map) return copy(v, d);
    const ks           = [], vs        = [];
    for (const f in v) { const x = v[f]; if (typeof x === 'function') continue; ks.push(f); vs.push(store(x, d + 1)); }
    return new RecStore(ks, vs);
  }
  /* a record kept without its links (GH.skip): each left out kept as KEEP, never compared */
  function storeK(v     , keys          )      {
    if (v === null || typeof v !== 'object' || Array.isArray(v) || isEntity(v) || ArrayBuffer.isView(v) || v instanceof Set || v instanceof Map) return store(v, 0);
    const ks           = [], vs        = [];
    for (const f in v) { const x = v[f]; if (typeof x === 'function') continue; ks.push(f); vs.push(keys.includes(f) ? KEEP : store(x, 1)); }
    return new RecStore(ks, vs);
  }
  /* A record whose keys are no longer those kept (one added, one gone, their order changed): every field against what was
     kept under its name, the patch so far (P, the fields before the first difference of keys) carried on, a key gone
     sent as DEL, and the keys kept anew. */
  function reshape(v     , c          , d        , skip                             , P     )      {
    const at = new Map                (); for (let j = 0; j < c.k.length; j++) at.set(c.k[j], j);
    const k2           = [], v2        = [], one        = [undefined];
    for (const f in v) {
      const x = v[f]; if (typeof x === 'function') continue;
      const j = at.get(f); at.delete(f);
      if (skip && skip.includes(f)) { k2.push(f); v2.push(KEEP); if (j === undefined) (P || (P = {}))[f] = KEEP; continue; }
      one[0] = j === undefined ? undefined : c.v[j];
      const w = diffv(x, one, 0, d + 1, null);
      k2.push(f); v2.push(one[0]);
      if (w !== NOCH) (P || (P = {}))[f] = w;
    }
    for (const f of at.keys()) (P || (P = {}))[f] = DEL;
    c.k = k2; c.v = v2;
    return P ? { $p: P } : NOCH;
  }
  function diffv(v     , h     , k     , d        , skip                  )      {
    const c = h[k];
    if (v === null || typeof v !== 'object') {
      if (typeof v === 'function') v = undefined;
      if (v === c || (v !== v && c !== c)) return NOCH;
      h[k] = v; return v;
    }
    if (isEntity(v)) { if (c !== null && typeof c === 'object' && sameRef(v, c)) return NOCH; const r = refOf(v); h[k] = r; return refOf(v); }
    if (d > GH.depth) { if (c !== null && typeof c === 'object' && c.$deep === 1) return NOCH; h[k] = { $deep: 1 }; return { $deep: 1 }; }
    if (ArrayBuffer.isView(v)) {
      const a      = v;
      spend(1 + (a.length >> 6));
      if (c !== null && typeof c === 'object' && ArrayBuffer.isView(c) && (c       ).length === a.length && c.constructor === a.constructor) {
        const b      = c; let i = 0;
        for (; i < a.length; i++) if (a[i] !== b[i] && !(a[i] !== a[i] && b[i] !== b[i])) break;
        if (i === a.length) return NOCH;
        b.set(a); return a.slice();
      }
      h[k] = a.slice(); return a.slice();
    }
    spend(1);
    if (v instanceof Set || v instanceof Map) { if (c !== null && typeof c === 'object' && same(v, c, d)) return NOCH; h[k] = copy(v, d); return copy(v, d); }
    if (Array.isArray(v)) {
      if (Array.isArray(c)) {
        spend(v.length >> 3);
        let P               = null;
        for (let i = 0; i < v.length; i++) {
          const x = v[i];
          /* a plain value compared here, not by a call (most of what is walked) */
          if (x === null || (typeof x !== 'object' && typeof x !== 'function')) { const y = c[i]; if (x !== y && (x === x || y === y)) { c[i] = x; (P || (P = [])).push([i, x]); } continue; }
          const w = diffv(x, c, i, d + 1, null); if (w !== NOCH) (P || (P = [])).push([i, w]);
        }
        if (c.length !== v.length) { c.length = v.length; if (!P) P = []; }
        return P ? { $a: P, n: v.length } : NOCH;
      }
      h[k] = store(v, d); return copy(v, d);
    }
    if (!(c instanceof RecStore)) { h[k] = skip ? storeK(v, skip) : store(v, d); return skip ? copyK(v, skip) : copy(v, d); }
    /* a record against what was kept of it, in the order both list their keys */
    const ks = c.k, vs = c.v, n = ks.length;
    let P      = null, i = 0;
    for (const f in v) {
      const x = v[f]; if (typeof x === 'function') continue;
      if (i >= n || ks[i] !== f) return reshape(v, c, d, skip, P);
      if (skip && skip.includes(f)) { i++; continue; }
      if (x === null || typeof x !== 'object') { const y = vs[i]; if (x !== y && (x === x || y === y)) { vs[i] = x; (P || (P = {}))[f] = x; } i++; continue; }
      const w = diffv(x, vs, i, d + 1, null);
      if (w !== NOCH) (P || (P = {}))[f] = w;
      i++;
    }
    if (i !== n) return reshape(v, c, d, skip, P);
    return P ? { $p: P } : NOCH;
  }
  /* A record against what was last sent of it in the fields a spec names only (GH.readIn): `1` a field whole (diffv), a
     record a spec of its own, a list of names each element of a list in those fields. Anything not a record of the same
     kind on both sides goes whole, as diffv sends it. The ghost keeps what it has in the fields not named. */
  /* What is kept of a field read in part: a record as an InStore holding what is kept of each name its spec gives (a
     list's elements each so); anything else as store() keeps it. */
  class InStore { }
  const partRec = (x     )          => x !== null && typeof x === 'object' && !Array.isArray(x) && !ArrayBuffer.isView(x) && !(x instanceof Set) && !(x instanceof Map) && !isEntity(x);
  function elemIn(x     , names          , d        )      {
    if (!partRec(x)) return store(x, d);
    const o      = new InStore();
    for (const n of names) { const y = x[n]; o[n] = store(typeof y === 'function' ? undefined : y, d + 1); }
    return o;
  }
  function storeIn(v     , spec     , d        )      {
    if (Array.isArray(spec)) return Array.isArray(v) ? v.map((x     ) => elemIn(x, spec, d + 1)) : store(v, d);
    if (!partRec(v)) return store(v, d);
    const o      = new InStore();
    for (const n in spec) { const y = v[n]; o[n] = spec[n] === 1 ? store(typeof y === 'function' ? undefined : y, d + 1) : storeIn(y, spec[n], d + 1); }
    return o;
  }
  function diffIn(v     , h     , k     , spec     , d        )      {
    const c = h[k];
    if (Array.isArray(spec)) {
      /* a list whose elements are read in these fields */
      if (!Array.isArray(v)) { if (Array.isArray(c)) { h[k] = store(v, d); return copy(v, d); } return diffv(v, h, k, d, null); }
      if (!Array.isArray(c)) { h[k] = storeIn(v, spec, d); return copy(v, d); }
      let P               = null;
      for (let i = 0; i < v.length; i++) {
        const x = v[i], ci = c[i];
        if (!partRec(x)) {
          if (ci instanceof InStore) { c[i] = store(x, d + 1); (P || (P = [])).push([i, copy(x, d + 1)]); continue; }
          const w = diffv(x, c, i, d + 1, null); if (w !== NOCH) (P || (P = [])).push([i, w]); continue;
        }
        /* new, or not read in part before: whole, and kept in part from now on */
        if (!(ci instanceof InStore)) { c[i] = elemIn(x, spec, d + 1); (P || (P = [])).push([i, copy(x, d + 1)]); continue; }
        let f      = null;
        for (let j = 0; j < spec.length; j++) { const n = spec[j], y = x[n]; const w = diffv(typeof y === 'function' ? undefined : y, ci, n, d + 2, null); if (w !== NOCH) (f || (f = {}))[n] = w; }
        if (f) (P || (P = [])).push([i, { $p: f }]);
      }
      if (c.length !== v.length) { c.length = v.length; if (!P) P = []; }
      return P ? { $a: P, n: v.length } : NOCH;
    }
    if (!partRec(v)) { if (c instanceof InStore) { h[k] = store(v, d); return copy(v, d); } return diffv(v, h, k, d, null); }
    if (!(c instanceof InStore)) { h[k] = storeIn(v, spec, d); return copy(v, d); }
    let P      = null;
    for (const n in spec) {
      const s = spec[n], y = v[n];
      const w = s === 1 ? diffv(typeof y === 'function' ? undefined : y, c, n, d + 1, null) : diffIn(y, c, n, s, d + 1);
      if (w !== NOCH) (P || (P = {}))[n] = w;
    }
    return P ? { $p: P } : NOCH;
  }
  /* the same named fields as plain data, for the checks' dumps */
  function copyIn(v     , spec     , d        )      {
    if (v === null || typeof v !== 'object' || ArrayBuffer.isView(v) || isEntity(v)) return copy(v, d);
    if (Array.isArray(spec)) {
      if (!Array.isArray(v)) return copy(v, d);
      return v.map((x     ) => { if (x === null || typeof x !== 'object' || Array.isArray(x) || isEntity(x)) return copy(x, d + 1); const o      = {}; for (const n of spec) { const y = x[n]; o[n] = typeof y === 'function' ? undefined : copy(y, d + 2); } return o; });
    }
    if (Array.isArray(v)) return copy(v, d);
    const o      = {};
    for (const n in spec) { const y = v[n]; o[n] = typeof y === 'function' ? undefined : (spec[n] === 1 ? copy(y, d + 1) : copyIn(y, spec[n], d + 1)); }
    return o;
  }
  /* 'asleep vx wheels:on,N tracks:idx,w' -> {asleep: 1, vx: 1, wheels: ['on', 'N'], tracks: ['idx', 'w']} */
  const specOf = (s     )      => {
    if (typeof s !== 'string') return s;
    const o      = {};
    for (const t of s.trim().split(/\s+/)) { const i = t.indexOf(':'); if (i < 0) o[t] = 1; else o[t.slice(0, i)] = t.slice(i + 1).split(','); }
    return o;
  };
  /* an entity's own fields, itself not taken for a reference to itself */
  function copyOwn(v     )      {
    const o      = {};
    for (const k in v) { const x = v[k]; if (typeof x !== 'function') o[k] = copy(x, 1); }
    return o;
  }
  function copyK(v     , keys          )      {
    if (v === null || typeof v !== 'object' || Array.isArray(v) || isEntity(v)) return copy(v, 0);
    const o      = {};
    for (const k in v) { const x = v[k]; if (typeof x === 'function') continue; o[k] = keys.includes(k) ? KEEP : copy(x, 1); }
    return o;
  }
  /* One of the ghost's listed records by its id: an index of each list, made again when the list is not the one indexed,
     has another length, or the record found no longer has that id (2,620 objects in the evacuation: a look along the
     list for every reference would be a millisecond an apply). */
  function fleetFind(g     , f        , id     )      {
    const a = g[f]; if (!Array.isArray(a)) return undefined;
    let IXg = IX.get(g); if (!IXg) { IXg = {}; IX.set(g, IXg); }
    let ix = IXg[f];
    if (!ix || ix.a !== a || ix.n !== a.length) ix = null;
    else { const o = ix.m.get(id); if (o !== undefined && o.id === id) return o; ix = null; }
    const m = new Map          (); for (const x of a) if (x && typeof x === 'object') m.set(x.id, x);
    IXg[f] = { a, n: a.length, m };
    return m.get(id);
  }
  /* whether a record is one of the ghost's listed craft (GH.fleets) */
  function isCraft(g     , t     )          {
    const id = t.id; if (id === undefined || id === null) return false;
    for (const f of GH.fleets) if (fleetFind(g, f, id) === t) return true;
    return false;
  }
  /* A copy laid back into live data on the ghost: ids back to its own men. */
  function live(g     , c     )      {
    if (c === null || typeof c !== 'object') return c;
    /* its own: in one thread (the page's checks) the one sent may be the battle's last-sent copy, brought up in place */
    if (ArrayBuffer.isView(c)) return (c       ).slice();
    if (Array.isArray(c)) return c.map(x => live(g, x));
    if (c.$sim === 1) return g;
    if (c.$ref !== undefined) {
      if (c.$f) return fleetFind(g, c.$f, c.$ref);
      return g.entity ? g.entity(c.$ref) : g.units[c.$ref];
    }
    if (c.$deep || c.$keep || c.$del) return undefined;
    if (c.$set) return new Set(c.$set.map((x     ) => live(g, x)));
    if (c.$map) return new Map(c.$map.map(([k, x]     ) => [live(g, k), live(g, x)]));
    const o      = {};
    for (const k in c) o[k] = live(g, c[k]);
    return o;
  }

  /* A copy laid INTO what the ghost already holds, keeping its objects and lists (the page caches what it draws by the
     object it was given: a building replaced by a new object every time a window broke would be built again each time). */
  function lay(g     , t     , c     )      {
    if (c !== null && typeof c === 'object') {
      if (c.$keep || c.$deep) return t;
      /* a patch: only what changed, into what the ghost holds */
      if (c.$p) {
        if (t === null || typeof t !== 'object' || Array.isArray(t)) t = {};
        const p = c.$p;
        for (const f in p) { const y = p[f]; if (y !== null && typeof y === 'object' && y.$del) delete t[f]; else t[f] = lay(g, t[f], y); }
        return t;
      }
      if (c.$a) {
        if (!Array.isArray(t)) t = [];
        for (const [i, y] of c.$a) t[i] = lay(g, t[i], y);
        t.length = c.n;
        return t;
      }
    }
    if (c === null || typeof c !== 'object' || ArrayBuffer.isView(c) || isRef(c) || c.$deep || c.$set || c.$map) return live(g, c);
    if (Array.isArray(c)) {
      if (!Array.isArray(t)) return live(g, c);
      for (let i = 0; i < c.length; i++) t[i] = lay(g, t[i], c[i]);
      t.length = c.length;
      return t;
    }
    if (t === null || typeof t !== 'object' || Array.isArray(t) || ArrayBuffer.isView(t) || t instanceof Set || t instanceof Map) return live(g, c);
    /* A record never goes into one of the ghost's own men or rows, nor into the ghost itself: where a field held a living
       row (the ghost's handle) and the row has died since, the battle sends its frozen record by value (r -1), which takes
       the field's place. Nor into one of its craft: a field that held the red armour and then a point was laid as the
       point into the armour itself, which lost its id and every field but x and y (sk360, 5.25 s). */
    if (t === g || t.isRow === true || (typeof t.id === 'number' && g.units && g.units[t.id] === t) || isCraft(g, t)) return live(g, c);
    /* (a field the object's prototype works out, a getter, is not written) */
    for (const k in c) if (!computed(t, k)) t[k] = lay(g, t[k], c[k]);
    for (const k of Object.keys(t)) if (!(k in c) && typeof t[k] !== 'function') delete t[k];
    return t;
  }

  /* the copier and the comparer, for the checks and the probes */
  GH.copy = copy; GH.same = same; GH.live = live; GH.lay = lay; GH.copyK = copyK;
  GH.diffv = diffv; GH.diffIn = diffIn; GH.copyIn = copyIn; GH.NOCH = NOCH; GH.specOf = specOf;
  /* a man's field as the diff copies it: whole, or without its links */
  const copyField = (f        , v     )      => GH.skip[f] ? copyK(v, GH.skip[f]) : copy(v, 0);
  /* and as it is kept */
  const storeField = (f        , v     )      => GH.skip[f] ? storeK(v, GH.skip[f]) : store(v, 0);
  GH.store = store; GH.storeIn = storeIn;

  /* ---- the battle's other members --------------------------------------------------------------------------------- */
  /* What the page reads of the battle besides its men, as each changes:
       whole     sent whole when any part differs from what was last sent (the deep compare)
       elements  a list sent element by element: only those that differ, and its length
       fields    a record whose own fields each go their own way (whole unless named), less those it skips (the power grid:
                 all but its 20 MB raster, its lamps and nodes one by one)
       z         the infected's store: the columns the drawing reads (z-draw.js, drawRow), its count, its dead and gone
     `every`: at most this often (s). */
  GH.members = GH.members || {
    projectiles: { how: 'whole' }, effects: { how: 'whole' }, casings: { how: 'whole' }, birds: { how: 'whole' },
    events: { how: 'whole' }, outbreak: { how: 'whole' }, plans: { how: 'whole' },
    medical: { how: 'whole' }, stats: { how: 'whole' }, coverage: { how: 'whole' }, casualtyStats: { how: 'whole' },
    meleeLog: { how: 'whole' }, commandNet: { how: 'whole', every: 0.25 }, sectionAI: { how: 'whole', every: 0.25 },
    objects: { how: 'fleet', every: 0.1 },
    smokeField: { how: 'whole', every: 0.1 },
    /* every part of the power grid but its light raster (20 MB, never read by the page): its lamps and nodes one by one */
    power: { how: 'fields', skip: ['raster'], fields: { lights: { how: 'elements' }, nodes: { how: 'elements' } } },
    Z: { how: 'z' },
    /* worked out from the buildings and their doors when the battle bakes it (interior-light.js): the ghost bakes its own when
       the battle's serial moves, rather than carrying the light grids across */
    interiorLight: { how: 'rebake', bake: 'interiorBake', flag: '_ilBaked' },
    /* the ground's ruts live in chassis-ground's own table by the battle, not on it (rutCells, rutLay) */
    ruts: { how: 'ruts', every: 0.25 },
  };
  /* What the page reads of each listed record (7.67's read map: every field of every record a counting accessor, the
     battle stepped and the page's drawing counted, sk360 at 40-44 s and the evacuation at 24-34 s). A list not mapped is
     looked at in all its fields. */
  GH.fleetRead = GH.fleetRead || {
    vehicles: `x y crew fire vehicle id vehicleClass chq systems destroyed angle turretAngle _armorOwner _seating occupants
      mounts z knockedOut _ch w d floatZ team h hp swim gunEl watch shotAt repair seatsEmptied _occupantOwner buttonedUntil
      chw gunKick _gun ddScreen droneCage droneEW towing structure weapon maxHp chk cht`,
    objects: 'hp h w z x y fixture material d building _wb id furniture drawnBy thing',
    buildings: 'w x d y id windows doors kind material courtyards ruined roofless rooms',
    trees: 'crownR seed felled kind x y crownZ h inLeaf id d felledAt leaf crown fellAngle',
    foliage: 'density gone x y bush r id z1',
    things: 'px py pz item l w h R qx qy qz qw kind broken',
  };
  /* What the page reads INSIDE a listed record's field, where that is far less than the field (specOf: a name alone that
     field whole, name:a,b each element of a list in those fields). A vehicle's chassis record (_ch) is the physics' own
     working, its contact pools and solver (118,000 values for six vehicles in sk360, 3.8 ms a step to walk), and the page
     reads whether it sleeps, its speed, mass and turn, its engine, its grips and a few things of each wheel and track. */
  GH.readIn = GH.readIn || {
    vehicles: { _ch: 'asleep vx vy m R eng grips wheels:on,N,axle,slip,sa,x,y,g tracks:idx,w,r' },
  };
  /* the craft and the other listed records: each list its own way */
  for (const k of GH.fleets) {
    const r = GH.fleetRead[k], read = typeof r === 'string' ? r.trim().split(/\s+/) : r;
    const pol = GH.members[k] || (GH.members[k] = { how: 'fleet' });
    if (pol.how === 'fleet' && read && !pol.read) pol.read = read;
    if (pol.how === 'fleet' && GH.readIn[k] && !pol.readIn) { pol.readIn = {}; for (const f in GH.readIn[k]) pol.readIn[f] = specOf(GH.readIn[k][f]); }
  }
  /* The members the page was seen to read every frame (7.67's read map), sent whole when they differ from what was last
     sent, if the battle has them; every other member of the battle goes too, at most GH.restEvery late (below). What the
     page writes onto its own battle, its caches, does not exist on a battle fought in a worker, so it is never sent over
     the ghost's own. The map's grids are fixed from the setup and not compared. */
  GH.read = GH.read || `
    map scenario autoplay mode time commandNet buildings biome weather atlas objects trees foliage coldWater season
    outbreak wind vehicles aircraft squads rotors Z sectionAI sectors place fires drill tick birds meleeLog
    operationSeed extraction timeOfDay projectiles aftermath drones effects transports coverage tank boats riverCraft
    smokeField landing town dogs exercise _mmClash timeScale lighting flares heat power suspect incoming airbase
    _tier1 gridVersion foliageLook result standDiscs mapStyle duelGround race prisonerState hunt facilityProjects
    stronghold cuts duelScenery fireMapOn stepSeconds compactLayout zones sites orderMarks scorch decals casings
    groundItems harnessGround things belts minefields lanes mines smokes railWatch medical droneCrews support shore
    airWrecks rcHulls duelGroundSerial jtac tows radar channels _seaShells _splashes aloft grenades thermites flashes
    leaves lifeLit lifeLitSerial blackout life duelCut waterBodies waysOn _runOn _hasMechs campaign atSea sectorScore
    withdrawn stats horizon doctrines dressing casualtyStats capture events battleLedger evacuated supplies
    operationLimit _caArmed dispatch adminUsed modeState siege trench plans vehicleStatus proving hold river
    starCasualty reinsDefault pristanPlace setFireMap
    _gr _mc`.trim().split(/\s+/);
  GH.fixed = GH.fixed || ['map'];
  /* a row's handle: what the page reads of a man (gl-world.js draws a near row with a man's parts), and its body, its
     balance, its posture before and its mind (z-draw.js) */
  GH.row = GH.row || [...GH.man, 'body', 'zb', 'bal', 'wasPosture', 'zs', 'zid', 'z', 'hp', 'zhp', 'zhpMax', 'vitals', 'mode', 'intent', 'stanceOrder',
    'morale', 'reactionUntil', 'role', 'grenades', 'spareMagazines']
    .filter((f        , i        , a          ) => a.indexOf(f) === i);
  GH.zCols = GH.zCols || ['x', 'y', 'px', 'py', 'vx', 'vy', 'hx', 'hy', 'flag', 'kind', 'mode', 'zid', 'partner', 'rad', 'pid', 'cnt', 'ctrl'];
  const NONE = undefined, WHOLE = { how: 'whole' };
  let curStep = 0, curK           = [], curRK = 30, curRP = 3;   // the diff's step and slow periods, for the infected's handles
  function memberDiff(v     , pol     , box     )      {
    switch (pol.how) {
      case 'elements':
        if (Array.isArray(v)) {
          /* each element by its patch against what was kept of it (a lamp whose light flickers sends its light, not itself) */
          const L = box.c || (box.c = []), set        = [];
          for (let i = 0; i < v.length; i++) {
            if (i >= L.length) { L[i] = store(v[i], 0); set.push([i, copy(v[i], 0)]); continue; }
            const w = diffv(v[i], L, i, 0, null); if (w !== NOCH) set.push([i, w]);
          }
          const grew = L.length !== v.length || !box.sent;
          L.length = v.length; box.sent = 1;
          return set.length || grew ? { e: set, n: v.length } : NONE;
        }
        /* not a list now: whole */
        return memberDiff(v, WHOLE, box);
      case 'whole': {
        /* whole the first time, then by its patch */
        if (!box.sent) { box.c = store(v, 0); box.sent = 1; return { w: copy(v, 0) }; }
        const w = diffv(v, box, 'c', 0, null);
        return w === NOCH ? NONE : { w };
      }
      case 'ruts': {
        /* the squares whose count moved, and in them the cells pressed deeper than was last sent (chassis-ground.ts: a
           cell is only ever pressed deeper) */
        if (!v || !v.sq) return NONE;
        const lq                      = box.q || (box.q = new Map()), lc                      = box.c || (box.c = new Map());
        const q                          = [];
        for (const [k, n] of v.sq) if (lq.get(k) !== n) { lq.set(k, n); q.push([k, n]); }
        box.sent = 1;
        if (!q.length) return NONE;
        const c                          = [];
        for (const [k, z] of v.cells) if (lc.get(k) !== z) { lc.set(k, z); c.push([k, z]); }
        return { ruts: 1, c, q };
      }
      case 'fleet': {
        /* a list of craft, each kept by its id: a new one whole, the others field by field, the list's order only when it
           changes */
        if (!Array.isArray(v)) { if (box.sent && box.ids === null && same(v, box.c, 0)) return NONE; box.c = copy(v, 0); box.sent = 1; box.ids = null; box.last = null; return { w: box.c }; }
        const last                = box.last || (box.last = new Map()), out      = {};
        let any = false;
        /* the list's ids, made again only when one of them changed */
        const was = box.ids;
        let moved = !was || was.length !== v.length;
        if (!moved) for (let i = 0; i < v.length; i++) { const x = v[i]; if ((x && typeof x === 'object' ? x.id : null) !== was[i]) { moved = true; break; } }
        if (moved) {
          const ids = v.map((x     ) => (x && typeof x === 'object' ? x.id : null));
          out.ids = ids; box.ids = ids; any = true;
          const now = new Set(ids); for (const id of [...last.keys()]) if (!now.has(id)) last.delete(id);
        }
        /* between the list's slower looks (`every`), only what is new: a reference to it must find it on the ghost. A list
           whose ids are as they were has nothing new (each was kept at the last diff), and is not looked through. */
        const quick = box.quick === true;
        if (quick && !moved) { box.sent = 1; return NONE; }
        const ch        = [];
        /* after its first sight, a record of a list the page's reads were mapped for (GH.fleetRead) is looked at only in the
           fields the page reads, by a compare compiled for those fields (compileList), each read by its own name */
        const RL                       = pol.read, IN      = pol.readIn || null;
        for (const x of v) {
          if (!x || typeof x !== 'object') continue;
          let L = last.get(x.id);
          if (!L) {
            if (RL) {
              /* the compare compiled for this record's shape as first seen (its keys), kept on its store */
              const CL = compileList(RL, IN, Object.keys(x).join(','));
              L = new CL.Last(); L.$fn = CL.diff;
              for (const k of RL) { const y = x[k], s = IN !== null ? IN[k] : undefined, y2 = typeof y === 'function' ? undefined : y; L[k] = s !== undefined ? storeIn(y2, s, 1) : store(y2, 1); }
            } else L = storeOwn(x);
            last.set(x.id, L); ch.push([x.id, 1, copyOwn(x)]); continue;
          }
          if (quick) continue;
          let f      = null;
          if (RL) f = L.$fn(x, L);
          else {
            for (const k in x) { const y = x[k]; if (typeof y === 'function') continue; const w = diffv(y, L, k, 1, null); if (w !== NOCH) (f || (f = {}))[k] = w; }
            for (const k in L) if (!(k in x) || typeof x[k] === 'function') { delete L[k]; (f || (f = {}))[k] = DEL; }
          }
          if (f) ch.push([x.id, 0, f]);
        }
        if (ch.length) { out.ch = ch; any = true; }
        box.sent = 1;
        return any ? { fleet: out } : NONE;
      }
      case 'rebake': {
        const serial = v ? (v.serial == null ? 1 : v.serial) : null;
        if (box.sent && box.c === serial) return NONE;
        box.c = serial; box.sent = 1;
        return { rebake: 1, serial };
      }
      case 'fields': {
        if (!v || typeof v !== 'object') { if (box.sent && box.c === v) return NONE; box.c = v; box.sent = 1; return { w: v }; }
        const out      = {}; let any = false;
        for (const f in v) {
          if ((pol.skip && pol.skip.includes(f)) || typeof v[f] === 'function') continue;
          const b = box[f] || (box[f] = {}); const d = memberDiff(v[f], pol.fields[f] || WHOLE, b); if (d !== NONE) { out[f] = d; any = true; }
        }
        box.c = undefined;
        return any ? { f: out } : NONE;
      }
      case 'z': {
        if (!v || !v.c) return NONE;
        /* every column, each sent when any of its first n differs from what was last sent (the places every report; a row's
           build, its look and its pace rarely: a near row is drawn from its mass and where it looks, not only where it is) */
        const n = v.n | 0, cols      = {}, lc = box.cols || (box.cols = {});
        for (const k in v.c) {
          const a = v.c[k]; if (!a || !ArrayBuffer.isView(a)) continue;
          const m = k === 'ctrl' ? (a       ).length : Math.min(n, (a       ).length), L = lc[k];
          let ch = !L || L.length !== m;
          if (!ch) for (let i = 0; i < m; i++) if ((a       )[i] !== L[i] && !((a       )[i] !== (a       )[i] && L[i] !== L[i])) { ch = true; break; }
          if (ch) { const c = (a       ).slice(0, m); lc[k] = c; cols[k] = c.slice(); }
        }
        const out      = { z: 1, n, cols };
        for (const k of ['dead', 'gone', 'deathT']) { const b = box[k] || (box[k] = {}); const d = memberDiff(v[k], { how: k === 'dead' ? 'elements' : 'whole' }, b); if (d !== NONE) out[k] = d; }
        /* the handles the battle has made for its rows (a near row is drawn from its handle: its body, its last hit): their
           page-read fields as a man's, by the same compiled diff, kept by the row's zid */
        const hs = box.hs || (box.hs = new Map()), C = compile(GH.row, []), rows        = [];
        if (v.H) for (let r = 0; r < n && r < v.H.length; r++) {
          const h = v.H[r]; if (!h) continue;
          const zid = v.c.zid[r]; let L = hs.get(zid);
          if (!L) {
            /* first sight: the whole handle (a turned man's role and kit are drawn on him, and the ghost has no record of
               its own to have them from), then the row's fields as they change */
            L = new C.Last(); hs.set(zid, L); const row      = { zid, whole: 1, f: {} };
            for (const f in h) { if (typeof h[f] === 'function') continue; row.f[f] = copyField(f, h[f]); }
            for (const f of C.F) { L[f] = storeField(f, h[f]); row.f[f] = copyField(f, h[f]); }
            rows.push(row); continue;
          }
          const row = C.man(h, L, zid, curStep, curK, curRK, curRP, GH.stats);
          if (row !== null) { row.zid = zid; rows.push(row); }
        }
        if (rows.length) out.hs = rows;
        return out;
      }
    }
    return NONE;
  }
  function memberApply(g     , holder     , key        , d     , pol     )       {
    /* the ruts first: they come whole, but go into chassis-ground's table, not onto the battle */
    if (pol && pol.how === 'ruts') { if (g.rutLay && d.ruts) g.rutLay(d.c, d.q); return; }
    if (d.fleet) {
      /* the craft were made and put in order before anything was laid (fleetMake); here their fields */
      const a = holder[key]; if (!Array.isArray(a) || !d.fleet.ch) return;
      const byId = new Map          (); for (const x of a) if (x && typeof x === 'object') byId.set(x.id, x);
      for (const [id, whole, c] of d.fleet.ch) {
        const o = byId.get(id); if (!o) continue;
        if (whole) {
          /* a record new to the ghost (made just now by fleetMake) takes every field; one the ghost made at its own setup
             takes only those the page reads, and keeps the rest as it has them: the same from the same setup, and what the
             page has hung on it (a building's drawn walls) not stripped by a copy that never had them */
          if (fresh.has(o)) { fresh.delete(o); for (const k in c) o[k] = lay(g, o[k], c[k]); }
          else if (pol && pol.read) { for (const k of pol.read) if (k in c) o[k] = lay(g, o[k], c[k]); }
          else for (const k in c) o[k] = lay(g, o[k], c[k]);
          continue;
        }
        for (const k in c) { const y = c[k]; if (y && y.$del) delete o[k]; else o[k] = lay(g, o[k], y); }
      }
      return;
    }
    if (d.w !== undefined || ('w' in d)) { holder[key] = lay(g, holder[key], d.w); return; }
    if (d.e) { let a = holder[key]; if (!Array.isArray(a)) a = holder[key] = []; for (const [i, c] of d.e) a[i] = lay(g, a[i], c); a.length = d.n; return; }
    if (d.rebake) {
      /* bake our own, as the battle did, once its serial moves */
      if (d.serial == null) { holder[key] = null; BAKE.delete(holder); return; }
      if (BAKE.get(holder) !== d.serial && typeof holder[pol.bake] === 'function') { BAKE.set(holder, d.serial); if (pol.flag) holder[pol.flag] = true; holder[pol.bake](); }
      return;
    }
    if (d.f) { let o = holder[key]; if (!o || typeof o !== 'object') o = holder[key] = {}; for (const f in d.f) memberApply(g, o, f, d.f[f], pol.fields[f] || WHOLE); return; }
    if (d.z) {
      const Z = holder[key]; if (!Z || !Z.c) return;
      /* its count is read from its control words (a getter), which come with the columns */
      for (const k in d.cols) Z.c[k] = d.cols[k];
      /* One handle for a row on the ghost, whoever made it, kept by the row's zid from one diff to the next: the drawing
         keeps what it remembers of a row (its stride, its blow, its stagger: gl-world.js ZMOTION, ZSTATE) by the handle,
         and a row the page asked about between diffs (a handle of the ghost's own, Z.handle) was thrown away at the next
         and made again, its memory with it. Now the battle's record is laid into the handle the ghost already has, and
         every handle is where Z.H, Z.hz and the drawing look for it. */
      let zh = ZH.get(Z); if (!zh) { zh = { hs: new Map(), own: new Map() }; ZH.set(Z, zh); }
      const GHs                = zh.hs, own                = zh.own;
      if (Z.H) for (const h of Z.H) if (h && h.zid !== undefined && GHs.get(h.zid) !== h) own.set(h.zid, h);
      /* every row where it now is; a handle of the store's own reads its row by its row number and the store's views,
         so both are put right before anything is laid on it (it writes through to its row) */
      const zc = Z.c.zid, rowOf = new Map             ();
      for (let r = 0; r < d.n; r++) rowOf.set(zc[r], r);
      const place = (h     , zid     ) => {
        const r = rowOf.get(zid);
        if (r !== undefined && Object.prototype.hasOwnProperty.call(h, 'r') && h.r !== r) h.r = r;
        if (Object.prototype.hasOwnProperty.call(h, 'c') && h.c !== Z.c) h.c = Z.c;
      };
      for (const [zid, h] of own) { if (rowOf.has(zid)) place(h, zid); else own.delete(zid); }
      for (const k of ['dead', 'gone', 'deathT']) if (d[k]) memberApply(g, Z, k, d[k], { how: k === 'dead' ? 'elements' : 'whole' });
      if (d.hs) for (const row of d.hs) {
        let h = GHs.get(row.zid);
        if (!h) { h = own.get(row.zid) || { isRow: true, zid: row.zid }; own.delete(row.zid); GHs.set(row.zid, h); }
        /* what a store's handle works out from its row (its place, its look: getters and setters on the columns, which
           came with this diff; its id, a getter alone) is right already, and is not written again */
        for (const f in row.f) if (!computed(h, f)) h[f] = lay(g, h[f], row.f[f]);
      }
      if (!Z.H || Z.H.length !== d.n) Z.H = new Array(d.n).fill(null);
      for (let r = 0; r < d.n; r++) {
        const zid = zc[r];
        const h = GHs.get(zid) || own.get(zid) || null;
        if (h) place(h, zid);
        Z.H[r] = h;
        if (h && Z.hz && Z.hz.get(zid) !== h) Z.hz.set(zid, h);
      }
      return;
    }
  }

  /* ---- the battle's side: what changed since the last diff -------------------------------------------------------- */
  /* The field lists compiled into straight-line code, each field read by its own name: a field read through a name in a
     variable is a lookup the engine cannot specialise, and the 105 plain fields of 280 men cost 3.37 ms a step that way
     (115 ns a field). The last-sent store of each man has every field declared in order, so it keeps one layout too.
     `hot`: every step (a slow record at its own pace, GH.slow); `rest`: on the man's own phase, a plain value every
     GH.restPlainEvery and a record every GH.restEvery, walked within GH.budget (one too large is named in GH.big and left
     to the ghost), and the page's unread fields (GH.unread) every GH.restEvery whatever they hold. */
  const compiledBy = new Map             ();
  function bigField(f        )       {
    if (GH.big[f]) return;
    GH.big[f] = 1;
    if (typeof console !== 'undefined') console.info('Cinderline ghost: a man\'s ' + f + ' is too large to walk each second, and is left as the page has it');
  }
  /* the fields the page never reads (GH.unread) as a set and as a key, made again when the list is */
  let unreadOf      = null, unreadSet = new Set        (), unreadKey = '';
  const unread = (f        )          => {
    if (GH.unread !== unreadOf) { unreadOf = GH.unread; unreadSet = new Set(GH.unread || []); unreadKey = [...unreadSet].join(' '); }
    return unreadSet.has(f);
  };
  function compile(hot          , rest          )      {
    unread('');
    const key = hot.join(' ') + '|' + rest.join(' ') + '|' + Object.keys(GH.slow).join(' ') + '|' + JSON.stringify(GH.skip) + '|' + GH.replaced.join(' ') + '|' + unreadKey;
    const had = compiledBy.get(key); if (had) return had;
    const F           = [...hot, ...rest];
    const q = (f        ) => JSON.stringify(f);
    /* a record made whole when it changes (GH.replaced): the object last looked at, beside what was sent of it */
    const REP = hot.filter(f => GH.replaced.includes(f));
    const Last = new Function([...F, ...REP.map(f => '#' + f), '$C'].map(f => 'this[' + q(f) + ']=undefined;').join(''));
    const K           = [];
    let body = 'let row=null,v,c,w;\n';
    for (const f of hot) {
      const sk = GH.skip[f] ? 'SK[' + q(f) + ']' : 'null';
      /* a plain value when it differs; a record or list by its patch (diffv), nothing when nothing in it changed */
      const block = 'v=u[' + q(f) + '];c=L[' + q(f) + '];' +
        'if(v!==c){if(v===null||(typeof v!=="object"&&typeof v!=="function")){if(v===v||c===c){L[' + q(f) + ']=v;if(row===null)row={id:id,f:{}};row.f[' + q(f) + ']=v;S.values++;}}' +
        'else if(typeof v==="object"){w=diffv(v,L,' + q(f) + ',0,' + sk + ');if(w!==NOCH){if(row===null)row={id:id,f:{}};row.f[' + q(f) + ']=w;S.records++;}}}\n';
      const guarded = REP.includes(f) ? 'v=u[' + q(f) + '];if(v!==L[' + q('#' + f) + ']){L[' + q('#' + f) + ']=v;' + block + '}\n' : block;
      if (GH.slow[f]) { K.push(GH.slow[f]); body += 'if((step+id)%K[' + (K.length - 1) + ']===0){' + guarded + '}\n'; }
      else body += guarded;
    }
    /* the rest each GH.restPlainEvery on the man's phase, a record of it every GH.restEvery (RK, a whole number of RP, so
       a man's second always falls on one of his tenths); and what the page never reads (GH.unread) only on his second */
    const restBlock = (f        , onSecond         )         => 'v=u[' + q(f) + '];c=L[' + q(f) + '];' +
      'if(v!==c){if(v===null||(typeof v!=="object"&&typeof v!=="function")){if(v===v||c===c){L[' + q(f) + ']=v;if(row===null)row={id:id,f:{}};row.f[' + q(f) + ']=v;S.values++;}}' +
      'else if(typeof v==="object"' + (onSecond ? '' : '&&(step+id)%RK===0') + '&&BG[' + q(f) + ']!==1){B.n=BUD;try{w=diffv(v,L,' + q(f) + ',0,null);if(w!==NOCH){if(row===null)row={id:id,f:{}};row.f[' + q(f) + ']=w;S.records++;}}' +
      'catch(e){if(e!==BIG)throw e;L[' + q(f) + ']=KEEP;BF(' + q(f) + ');}finally{B.n=1/0;}}}\n';
    const late = rest.filter(unread);
    body += 'if((step+id)%RP===0){\n';
    for (const f of rest) if (!unread(f)) body += restBlock(f, false);
    body += 'if((step+id)%RK===0){\n';
    for (const f of late) body += restBlock(f, true);
    body += '}\n}\nreturn row;';
    const fn = new Function('u', 'L', 'id', 'step', 'K', 'RK', 'RP', 'S', 'diffv', 'NOCH', 'SK', 'B', 'BUD', 'BIG', 'BG', 'BF', 'KEEP', body);
    const skip = GH.skip;
    const compiled = { key, F, hot, rest, late, Last, slowPer: K,
      man: (u     , L     , id        , step        , K2          , RK        , RP        , st     ) => fn(u, L, id, step, K2, RK, RP, st, diffv, NOCH, skip, B, GH.budget, BIG, GH.big, bigField, KEEP) };
    compiledBy.set(key, compiled);
    return compiled;
  }
  /* A listed record's read fields (GH.fleetRead), compiled the same way, each read by its own name: the trees, the
     foliage, the loose things and the objects are thousands of records. One compare is made for each shape a list's
     records come in (their keys as first seen), so each compare reads one shape only; a record whose fields change later
     is still read rightly, only slower. Its store holds the read fields only, and the compare to look at it with ($fn). */
  const listCompiled = new Map             ();
  function compileList(F          , IN     , shape         )      {
    const key = F.join(' ') + '|' + (IN ? JSON.stringify(IN) : '') + '|' + (shape || '');
    const had = listCompiled.get(key); if (had) return had;
    const q = (f        ) => JSON.stringify(f);
    /* (each compare's text its own, by a number: the engine keeps what a function has seen with its text, and two of the
       same text could share it) */
    const tag = '/* shape ' + listCompiled.size + ' */\n';
    const Last = new Function(tag + [...F, '$fn'].map(f => 'this[' + q(f) + ']=undefined;').join(''));
    let body = tag + 'let row=null,v,c,w;\n';
    for (const f of F) {
      const rec = IN && IN[f] !== undefined ? 'diffIn(v,L,' + q(f) + ',IN[' + q(f) + '],1)' : 'diffv(v,L,' + q(f) + ',1,null)';
      body += 'v=x[' + q(f) + '];c=L[' + q(f) + '];if(v!==c){if(v===null||(typeof v!=="object"&&typeof v!=="function")){if(v===v||c===c){L[' + q(f) + ']=v;(row||(row={}))[' + q(f) + ']=v;}}' +
        'else if(typeof v==="object"){w=' + rec + ';if(w!==NOCH)(row||(row={}))[' + q(f) + ']=w;}}\n';
    }
    body += 'return row;';
    const fn = new Function('x', 'L', 'diffv', 'diffIn', 'NOCH', 'IN', body);
    const compiled = { Last, diff: (x     , L     ) => fn(x, L, diffv, diffIn, NOCH, IN) };
    listCompiled.set(key, compiled);
    return compiled;
  }
  /* a listed record of a list not mapped: every field kept, by name */
  function storeOwn(v     )      {
    const o      = {};
    for (const k in v) { const x = v[k]; if (typeof x !== 'function') o[k] = store(x, 1); }
    return o;
  }
  /* Every field the battle's men carry besides the hot list, in the order first met: the men's declared shape (a man is
     made with every field, sim.js soldierShape), and any a man has come to carry since, found when the count of a man's
     own fields grows past the shape's. */
  function restOf(st     , sim     , per        )           {
    const hot = new Set(GH.man), seen              = st.restSet || (st.restSet = new Set        ());
    let grew = false;
    /* every man the first time (or when asked: per 0), then a slice of them a step, so each is looked at once in a period:
       a man's keys are 684 names, and all of them every step would be a third of a million */
    const U = sim.units, n = U.length, take = !st.restList || per <= 0 ? n : Math.min(n, Math.ceil(n / per));
    let at = (st.scanAt | 0) % Math.max(1, n);
    for (let j = 0; j < take; j++, at = at + 1 < n ? at + 1 : 0) {
      const u = U[at]; if (!u) continue;
      for (const k in u) if (!hot.has(k) && !seen.has(k) && Object.prototype.hasOwnProperty.call(u, k) && typeof u[k] !== 'function') { seen.add(k); grew = true; }
    }
    st.scanAt = at;
    if (grew || !st.restList) st.restList = [...seen].filter((k) => !GH.big[k]);
    else if (st.restList.some((k        ) => GH.big[k])) st.restList = st.restList.filter((k        ) => !GH.big[k]);
    return st.restList;
  }
  /* A man's accessors (sim.js soldierShape: posture, angle) are views of fields of his own that go on their own: a read
     gives his body's posture or heading, a write is a wish his body then goes after. Laid on the ghost, a write ran the
     wish there. A man going down to prone passes through a crouch (locomotion.ts), and posture laid as he did set the
     ghost's _pw, the posture he wants, to crouch, where it stayed until his wish changed again (found 9 Dec, 7.335, when
     _pw came to be checked every step; the picture did not show it, his stance being drawn from his body's height). So
     they are not sent; the ghost's own accessors read the fields behind them, sent every step: _pr, and facing or, before
     he has a trunk, _angle. */
  let hotOf      = null, hotSent           = [];
  const sentHot = ()           => {
    if (GH.man !== hotOf) { hotOf = GH.man; const A = S.soldierShape && S.soldierShape.accessors; hotSent = A ? GH.man.filter((f        ) => !A[f]) : GH.man; }
    return hotSent;
  };
  /* every field the battle's men carry, the hot list first (the orders' look at what they changed, ghost-thread.ts) */
  GH.fieldsOf = (sim     )           => [...GH.man, ...restOf({}, sim, 0)];
  /* The battle's own members besides those with a policy (GH.members) and those the page reads every frame (GH.read):
     each sent whole the first time and then by its patch, a plain value every step, a record every GH.restEvery within
     GH.budget. Looked for afresh every GH.restEvery, so a member made later goes too. */
  function restMembers(st     , sim     , step        , RK        )           {
    if (st.restMem && step % RK !== 1) return st.restMem;
    const known = new Set([...Object.keys(GH.members), ...GH.read, ...GH.fixed, ...GH.local, ...GH.sim]);
    st.restMem = Object.keys(sim).filter((k) => !known.has(k) && !GH.bigMem[k] && typeof sim[k] !== 'function');
    return st.restMem;
  }
  const clock = ()         => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  P.ghostDiff = function (         )      {
    if (GH.timing) GH.timing._start = clock();
    bind(this);
    let st = SENT.get(this);
    if (!st) { st = { men: new Map(), sim: {}, n: 0, K: null, dt: 0, mem: {} }; SENT.set(this, st); }
    const step = ++st.n, dt = this.stepSeconds || 1 / 30;
    const RP = Math.max(1, Math.round(GH.restPlainEvery / dt));
    const RK = RP * Math.max(1, Math.round(GH.restEvery / dt / RP));
    const C = compile(sentHot(), restOf(st, this, RK)), F = C.F, out      = { t: this.time, men: [], sim: {}, n: this.units.length };
    curStep = step;
    if (!st.K || st.dt !== dt || st.K.length !== C.slowPer.length) { st.dt = dt; st.K = C.slowPer.map((p        ) => Math.max(1, Math.round(p / dt))); }
    const K = st.K, stats = GH.stats;
    curK = K; curRK = RK; curRP = RP;
    const restSet = new Set(C.rest);
    for (const u of this.units) {
      if (!u) continue;
      let last = st.men.get(u.id);
      if (!last || last.$C !== C.key) {
        /* new since the last diff, or his list grew: sent whole, and noted whole (a record too large to walk left out) */
        const was = last;
        last = new C.Last(); last.$C = C.key; st.men.set(u.id, last);
        const row      = { id: u.id, whole: 1, team: u.team, x: u.x, y: u.y, weapon: u.weapon, squad: u.squad, f: {} };
        for (let i = 0; i < F.length; i++) {
          const f = F[i], v = u[f];
          /* a man already sent whose list only grew keeps what was kept of the fields he had, and sends what changed in
             them this step as any step would (a record of the rest on its own phase): kept and not looked at, every
             change of every man's fields in the step a list grew in came a step late */
          if (was && f in was && was[f] !== undefined) {
            const c = last[f] = was[f];
            if (v === null || typeof v !== 'object') { if (typeof v !== 'function' && v !== c && (v === v || c === c)) { last[f] = v; row.f[f] = v; } }
            else if (!restSet.has(f) && c !== KEEP) { const w = diffv(v, last, f, 0, GH.skip[f] || null); if (w !== NOCH) row.f[f] = w; }
            continue;
          }
          if (!restSet.has(f) || v === null || typeof v !== 'object') { last[f] = storeField(f, v); row.f[f] = copyField(f, v); continue; }
          if (GH.big[f]) { last[f] = KEEP; continue; }
          B.n = GH.budget;
          try { last[f] = storeField(f, v); row.f[f] = copyField(f, v); }
          catch (e) { if (e !== BIG) throw e; last[f] = KEEP; delete row.f[f]; bigField(f); }
          finally { B.n = Infinity; }
        }
        if (!was) stats.newMen++;
        if (!was || Object.keys(row.f).length) out.men.push(row);
        continue;
      }
      const row = C.man(u, last, u.id, step, K, RK, RP, stats);
      if (row !== null) out.men.push(row);
    }
    /* GH.timing, when a check sets it to {}: the milliseconds each part took, summed */
    const TM = GH.timing; let t0 = TM ? clock() : 0;
    if (TM) { TM.men = (TM.men || 0) + t0 - (TM._start || t0); }
    for (const k of GH.sim) { const v = this[k]; if (st.sim[k] === v || (v !== v && st.sim[k] !== st.sim[k])) continue; st.sim[k] = v; out.sim[k] = typeof v === 'object' ? copy(v, 0) : v; }
    /* the other members, each its own way */
    const mem = st.mem; out.mem = {};
    for (const k in GH.members) {
      const pol = GH.members[k], box = mem[k] || (mem[k] = {});
      const between = !!pol.every && box.sent && step % Math.max(1, Math.round(pol.every / dt)) !== 0;
      if (between && pol.how !== 'fleet') continue;
      box.quick = between;
      const d = memberDiff(pol.how === 'ruts' ? (this.rutCells ? this.rutCells() : null) : this[k], pol, box);
      if (d !== NONE) out.mem[k] = d;
      if (TM) { const t1 = clock(); TM[k] = (TM[k] || 0) + t1 - t0; t0 = t1; }
    }
    for (const k of GH.read) {
      if (GH.members[k] || GH.fixed.includes(k) || GH.local.includes(k) || !(k in this)) continue;
      const v = this[k]; if (typeof v === 'function') continue;
      const box = mem[k] || (mem[k] = {});
      const d = memberDiff(v, WHOLE, box);
      if (d !== NONE) out.mem[k] = d;
    }
    if (TM) { const t1 = clock(); TM['(read)'] = (TM['(read)'] || 0) + t1 - t0; t0 = t1; }
    /* every other member: a plain value when it differs, a record at most GH.restEvery late, each on its own phase */
    const RM = restMembers(st, this, step, RK);
    for (let i = 0; i < RM.length; i++) {
      const k = RM[i], v = this[k];
      const box = mem[k] || (mem[k] = {});
      if (v === null || typeof v !== 'object') {
        if (box.sent && (box.c === v || (v !== v && box.c !== box.c))) continue;
        box.c = v; box.sent = 1; out.mem[k] = { w: v }; continue;
      }
      if (box.sent && (step + i) % RK !== 0) continue;
      B.n = GH.budget;
      try { const d = memberDiff(v, WHOLE, box); if (d !== NONE) out.mem[k] = d; }
      catch (e) {
        if (e !== BIG) throw e;
        /* (out of the list now, not when it is next made: its box gone, it would be tried whole every step till then; the
           towers' grid, 210 cells whose records came to some 55,800 nodes, was: 1.9 ms a step on average in sk360) */
        GH.bigMem[k] = 1; delete mem[k]; st.restMem = st.restMem.filter((x        ) => x !== k);
        if (typeof console !== 'undefined') console.info('Cinderline ghost: the battle\'s ' + k + ' is too large to walk each second, and is left as the page has it');
      }
      finally { B.n = Infinity; }
      if (TM) { const t1 = clock(); TM['.' + k] = (TM['.' + k] || 0) + t1 - t0; TM['(rest)'] = (TM['(rest)'] || 0) + t1 - t0; t0 = t1; }
    }
    /* the calls the page's watchers are told of, made since the last diff (ghost-relay.ts) */
    if (this.ghostCalls) { const calls = this.ghostCalls(); if (calls) out.calls = calls; }
    GH.stats.diffs++; GH.stats.men += out.men.length;
    return out;
  };

  /* ---- the ghost's side: laying a diff on its own battle -------------------------------------------------------- */
  /* Before anything is laid, everything new is made, so a reference to it from anywhere in this diff finds it: a man made
     since, as the battle makes them, at his id; a craft as a record holding its id, put in its list's order (and noted as
     new, so it takes every field it comes with). */
  const fresh = new WeakSet     ();
  /* whether a field of an object is worked out by its prototypes (a getter, with or without a setter: a store's handle's
     place and look, read from its row; its id), kept by prototype */
  const compBy = new WeakMap                              ();
  function computed(o     , f        )          {
    const proto = Object.getPrototypeOf(o);
    if (!proto || proto === Object.prototype) return false;
    if (Object.prototype.hasOwnProperty.call(o, f)) return false;
    let m = compBy.get(proto); if (!m) { m = new Map(); compBy.set(proto, m); }
    let ro = m.get(f);
    if (ro === undefined) {
      ro = false;
      for (let p = proto; p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
        const ds = Object.getOwnPropertyDescriptor(p, f); if (ds) { ro = !!(ds.get || ds.set); break; }
      }
      m.set(f, ro);
    }
    return ro;
  }
  function fleetMake(g     , D     )       {
    if (!D.mem) return;
    for (const k in D.mem) {
      const d = D.mem[k]; if (!d || !d.fleet) continue;
      let a = g[k]; if (!Array.isArray(a)) a = g[k] = [];
      const byId = new Map          (); for (const x of a) if (x && typeof x === 'object') byId.set(x.id, x);
      if (d.fleet.ch) for (const [id, whole] of d.fleet.ch) if (whole && !byId.has(id)) { const o = { id }; fresh.add(o); byId.set(id, o); }
      if (d.fleet.ids) { a.length = 0; for (const id of d.fleet.ids) { const o = byId.get(id); if (o) a.push(o); } }
    }
  }
  /* Which man a record laid into on the ghost belongs to. The battle can make one record and hand it to several men (a
     default look point), and later give each his own; the ghost, built by the same code, still has the one, and a man's
     record laid into it in place (its identity kept for the page's holders) was every such man's: men 0 and 39 of sk360
     looked at the same point on the page at 4.5 s and at two in the battle. A record sent whole for a man whose record is
     another man's is laid into a record of his own. */
  const OWNER = new WeakMap             ();
  function layField(g     , u     , f        , c     )      {
    const t = u[f];
    if (t !== null && typeof t === 'object') {
      const o = OWNER.get(t);
      if (o === undefined) OWNER.set(t, u);
      else if (o !== u && c !== null && typeof c === 'object' && !c.$p && !c.$a && !c.$keep && !c.$deep) { const w = lay(g, undefined, c); if (w !== null && typeof w === 'object') OWNER.set(w, u); return w; }
    }
    const w = lay(g, t, c);
    if (w !== t && w !== null && typeof w === 'object' && !OWNER.has(w)) OWNER.set(w, u);
    return w;
  }
  P.ghostApply = function (           D     )       {
    for (const row of D.men) {
      if (this.units[row.id]) continue;
      while (this.units.length < row.id) this.units.push(null);
      this.units[row.id] = this.soldier(row.id, row.team, row.x, row.y, row.weapon, row.squad);
    }
    fleetMake(this, D);
    for (const row of D.men) {
      const u = this.units[row.id];
      for (const f in row.f) u[f] = layField(this, u, f, row.f[f]);
    }
    for (const k in D.sim) this[k] = live(this, D.sim[k]);
    if (D.mem) for (const k in D.mem) memberApply(this, this, k, D.mem[k], GH.members[k] || WHOLE);
    /* then what the page does when the battle does something, on the state it led to */
    if (D.calls && this.ghostReplay) this.ghostReplay(D.calls);
    GH.stats.applied++;
  };
  /* What an order the page ran on its ghost changed there (ghost-thread.ts), forgotten on the battle's side: the next diff
     sends it whole, so the ghost is the battle's again whatever the battle made of the order (refused it, or found the man
     somewhere else by the time it came). {men: ids, sim: names, mem: names, fleet: {list: ids}}; men: true for every man. */
  const FORGOT = {};
  P.ghostForget = function (           t     )       {
    const st = SENT.get(this); if (!st || !t) return;
    if (t.men === true) st.men.clear();
    else if (Array.isArray(t.men)) for (const id of t.men) st.men.delete(id);
    if (t.sim === true) { for (const k of Object.keys(st.sim)) st.sim[k] = FORGOT; }
    else if (Array.isArray(t.sim)) for (const k of t.sim) st.sim[k] = FORGOT;
    if (st.mem && t.mem === true) { for (const k of Object.keys(st.mem)) delete st.mem[k]; }
    else if (st.mem && Array.isArray(t.mem)) for (const k of t.mem) delete st.mem[k];
    if (st.mem && t.fleet) for (const k in t.fleet) { const box = st.mem[k]; if (box && box.last) for (const id of t.fleet[k]) box.last.delete(id); }
  };

  /* ---- for the checks: what the page reads of the battle, as plain data ------------------------------------------ */
  /* level 0: the fields the drawing reads every step (GH.man), the plain members and those with a policy (the setup's
     check); 1: and every plain value of every man; 2: and every other record of every man and every other member,
     whatever GH.restEvery leaves late (after ghostForget({men: true}) has sent every man whole). */
  P.ghostDump = function (           level         )      {
    bind(this);
    const lv = (level || 0) | 0, hot = GH.man, men      = {};
    let rest           = [];
    if (lv > 0) rest = restOf({}, this, 0);
    for (const u of this.units) {
      if (!u) continue;
      const o      = {};
      for (const f of hot) o[f] = copyField(f, u[f]);
      for (const f of rest) { const v = u[f]; if (v === null || typeof v !== 'object') o[f] = v; else if (lv > 1 && !GH.big[f]) o[f] = copyField(f, v); }
      men[u.id] = o;
    }
    const sim      = {}; for (const k of GH.sim) sim[k] = copy(this[k], 0);
    const mem      = {};
    for (const k in GH.members) {
      const pol = GH.members[k], v = this[k];
      if (pol.how === 'z') { mem[k] = v && v.c ? { n: v.n | 0, cols: Object.fromEntries(Object.keys(v.c).filter((c        ) => ArrayBuffer.isView(v.c[c])).map((c        ) => [c, Array.from(v.c[c].slice(0, c === 'ctrl' ? v.c[c].length : Math.min(v.n | 0, v.c[c].length)))])), dead: copy(v.dead, 0), gone: copy(v.gone, 0), deathT: copy(v.deathT, 0) } : null; }
      else if (pol.how === 'fields') { mem[k] = v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).filter((f        ) => !(pol.skip && pol.skip.includes(f)) && typeof v[f] !== 'function').map((f        ) => [f, copy(v[f], 0)])) : copy(v, 0); }
      else if (pol.how === 'fleet' && Array.isArray(v)) {
        /* a list whose reads were mapped: what the page reads of each, as that is all that is kept up after its first sight */
        const RL                       = pol.read, IN      = pol.readIn || null;
        mem[k] = v.map((x     ) => {
          if (!x || typeof x !== 'object') return x;
          if (!RL) return copyOwn(x);
          const o      = { id: x.id };
          for (const f of RL) { const y = x[f], s = IN !== null ? IN[f] : undefined; o[f] = typeof y === 'function' ? undefined : (s !== undefined ? copyIn(y, s, 1) : copy(y, 1)); }
          return o;
        });
      }
      else if (pol.how === 'rebake' || pol.how === 'ruts') continue;
      else mem[k] = copy(v, 0);
    }
    for (const k of GH.read) { if (GH.members[k] || GH.fixed.includes(k) || GH.local.includes(k) || !(k in this) || typeof this[k] === 'function') continue; mem[k] = copy(this[k], 0); }
    if (lv > 1) {
      const known = new Set([...Object.keys(GH.members), ...GH.read, ...GH.fixed, ...GH.local, ...GH.sim]);
      for (const k of Object.keys(this)) {
        if (known.has(k) || GH.bigMem[k] || typeof this[k] === 'function') continue;
        B.n = GH.budget;
        try { mem[k] = copy(this[k], 0); } catch (e) { if (e !== BIG) throw e; } finally { B.n = Infinity; }
      }
    }
    if (this.rutCells) { const R = this.rutCells(); mem.ruts = R ? [...R.cells].sort((a     , b     ) => a[0] - b[0]) : []; }
    return { t: this.time, n: this.units.length, level: lv, men, sim, mem };
  };
  /* Two plain values the same, whatever order their keys were made in (a record laid into the ghost's own keeps its old
     order; the battle's may be a new one). */
  function eq(a     , b     )          {
    if (a === b || (a !== a && b !== b)) return true;
    /* a dump cut at GH.depth on either side ({$deep}) cannot be compared below it, and the diff does not carry it there: the
       record at the cut is the ghost's own (two crewmen's aid records, each naming the other as its patient, go down to it) */
    if ((a && a.$deep === 1) || (b && b.$deep === 1) || cut(a) || cut(b)) return true;
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (!eq(a[i], b[i])) return false; return true; }
    /* a field either side leaves to the ghost ({$keep}, GH.skip) is not compared: the ghost's own may not be there at all */
    const kept = (x     ) => x !== null && typeof x === 'object' && x.$keep === 1;
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = a[k], y = b[k];
      if ((x === undefined && y === undefined) || kept(x) || kept(y)) continue;
      if (!eq(x, y)) return false;
    }
    return true;
  }
  function cut(o     )          {
    if (!o || typeof o !== 'object') return false;
    for (const k in o) { const v = o[k]; if (v && typeof v === 'object' && v.$deep === 1) return true; }
    return false;
  }
  /* The first place two plain values differ: [path, a, b]. */
  function where(a     , b     , p        )        {
    if (a === b) return [p, a, b];
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return [p, JSON.stringify(a)?.slice(0, 120), JSON.stringify(b)?.slice(0, 120)];
    const ks = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of ks) if (!eq(a[k], b[k])) return where(a[k], b[k], p + '.' + k);
    return [p, 'same?', 'same?'];
  }
  /* Where two dumps differ: [id, field, a, b] (at most `max`); the slow records only when `slow` is asked (between their
     sends they are as old as their period allows, by design). Every field either dump holds is compared. */
  S.ghostCompare = function (a     , b     , max        , slow          )        {
    const out        = [];
    const ids = new Set([...Object.keys(a.men), ...Object.keys(b.men)]);
    const norm = (x     ) => JSON.parse(JSON.stringify(x) ?? 'null');
    for (const id of ids) {
      const x = a.men[id], y = b.men[id];
      if (!x || !y) { out.push([id, x ? 'missing on the ghost' : 'missing in the battle']); if (out.length >= max) return out; continue; }
      for (const f of new Set([...Object.keys(x), ...Object.keys(y)])) {
        if (!slow && GH.slow[f]) continue;
        if (!(f in x) || !(f in y)) continue;
        if (!eq(norm(x[f]), norm(y[f]))) { out.push([id, f, x[f], y[f]]); if (out.length >= max) return out; }
      }
    }
    for (const k of GH.sim) if (JSON.stringify(a.sim[k]) !== JSON.stringify(b.sim[k])) { out.push(['sim', k, a.sim[k], b.sim[k]]); if (out.length >= max) return out; }
    if (a.mem && b.mem) for (const k of new Set([...Object.keys(a.mem), ...Object.keys(b.mem)])) {
      if (GH.members[k] && GH.members[k].every && !slow) continue;
      if (!(k in a.mem) || !(k in b.mem)) continue;
      const x = norm(a.mem[k]), y = norm(b.mem[k]);
      if (!eq(x, y)) { const p = where(x, y, k); out.push(['member', p[0], p[1], p[2]]); if (out.length >= max) return out; }
    }
    return out;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
