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
     what his heading reads before he has a trunk (a man aboard: senses.ts), his heading itself not being sent (sentHot).
     (Green light 7.354) And his jump: where his canopy is over him, how full, which way it heads, drawn every frame
     (canopy-fx.ts); nothing for every man who is not on a parachute.
     (Marching order 7.386) And his bag and his lean under it (loads.ts): which pack his dress draws, how far he leans, and
     whether his warm layer is on (his clothes drawn the thicker for it).
     (Gunsmoke 7.405) And his barrel's heat (barrels.ts), which changes only as he fires: the page draws the smoke and the
     shimmer off it.
     (By their own light 7.422) And his lamp: whether it is lit, which it is, whether it is red or held in his hand, and where he turns it
     (lamp-kit.ts lampPlace): the page works out its beam from them, and it moves with him.
     (Over the top 7.394) And what his solid body was moved by while he goes over something (flesh-men.ts u._tvb), which
     the page adds to the pose it draws him in every frame; null for every man not going over something. */
  GH.man = GH.man || `id alive x y weaponId squad weapon drillTarget editorRemoved shotAt vehicle activeSlot zombie carried
    angle pw head dead posture noFirearm team _travel mounted draggedBy melee sidearm suppression civilian inAir thrown cqc
    dragging hands mech meleeShield _handsHeld charges police civ pace isOperator onRope onCable exOut harness duelDress
    arming bayonetFixed carriedBy _tv flinchUntil swimmer carryingFor treating lastStand downUntil stunUntil guardDuty
    rallyUntil swimming carry inVehicle aboard lastHit holster flareKit meleeObj meleeSidearm _carryLow laneDummy prisoner
    pinned lessonKind isRow sighted pid officer station dispatcher kind extracted lifted crewDress duelCivilian gunKick vip
    incapacitated radio rkUp weaponUp unmanned nightSight rank ammoState headgear faction charges rounds reloadUntil
    burstRemaining lean _speed fatigue aimTarget coverZ kills reserveRounds medical barrelHeat leanX leanY stoop routine injury
    person blind kit grenadeLoad lessons armour seen wounds path magazines lessonLog z facing staggerUntil lastImpulse primaryWeapon physique intent
    _pr _body _mf vitals mbal _vx _vy _bp _ph _strideHz _stride _mmStep flinchLean commandRole _heart
    body memory fit startle _foot slot
    raise coverDownAt _pw _pq coverDown helm braceBack braceSide strainNow hallKit perchZ hallStaff snowKit climbKit board dumped packOff _angle
    jump kitPack packLean layerOn _tvb barrelC barrelAt barrelOf barrelOff torch lamp lampRed lampHeld lampFree _lampUp _lampAt plasmaVent`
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
    _V _Vkey _adapt _adaptAt _adaptLv _adaptLvAt _eyN _eyAt _lxE _lxT _lxF _lxX _lxY _lxP _tread _gl _glT _shade _lampT _lampDo _lampNext _aimAskAt _aimAt _aimPoint _aimPointAt _aimX _aimY _aimZ _airE _airN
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
    lampUntil lightsOrder lightsTill lastBite lastBurstNear lastDamageSource lastPerception lastPosition lastRouteAt lastShotAt lastShotPos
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
    '_navGrids', '_navVersion', '_stepGrids', '_stepVersion', '_kept',
    /* (By their own light 7.422) the lamps that are lit, listed each step from the men, the machines and the posts (beams.ts): the ghost lists its own (beamsNow) */
    '_beams', '_beamWho', '_beamLand', '_beamAir', '_beamIr', '_cloudLit', '_lampLine', '_torches', '_lamps', '_rears', '_darkWay',
    /* (Over the top 7.394) the parked cars on their springs as the chassis steps them (parked.ts: each a body with its
       pools and solver); the page draws them from what they have moved by (parkedSprung) */
    '_parked'];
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
    'objects', 'buildings', 'trees', 'foliage', 'things',
    /* (7.352) the helicopters ('rotor-1': rotors.ts), which the field lists again among its craft and its
       helicopters (airbase.ts), each walked by value in all three every step */
    'rotors'];
  /* (7.352) Lists of records inside one of the battle's members, each record kept by a key of its own, and sent
     as a craft is: by its key wherever else it is held. A place's people (places.ts) are held by the place's own list and
     again by the field's rolls by trade (airbase.men), by the marching body each walks in (battalion.ts: a body lists its
     men, and each man's record names his body), by a crash's crew and a bowser's party. Each was walked by value wherever
     it was held, and a man's body with every other man of it in turn, twelve records deep: 82 ms a step for the place's
     people at the base ten seconds in, and as much again for the field's rolls. A station is held by its list and by the
     man at it; a man's new station laid into his old one gave the ghost two stations of the one number. */
  GH.rolls = GH.rolls || { 'place.people': 'pid', 'place.stations': 'id' };
  /* (7.355) A listed record's own roll whose records are held elsewhere too, each [list, field, name] (made from the
     members' policies: a field of a fleet sent as a roll with `held`): a vehicle's crewman is his soldier's person
     (crewmen.ts), the man speaking on its intercom (crew-intercom.ts), a passenger in its occupants (embark.ts) and a
     mate's patient. Named by his id wherever he is held, as a craft is, and sent as himself only in his crew: one record
     on the ghost, as in the battle, and not copied whole into each holder. */
  GH.held = GH.held || [];
  /* a list by its path from the battle ('place.people') */
  const listAt = (o     , path        )      => {
    if (path.indexOf('.') < 0) return o[path];
    let v = o; for (const k of path.split('.')) { if (v === null || typeof v !== 'object') return undefined; v = v[k]; }
    return v;
  };
  /* a listed record's own key: a craft's id, a roll's by GH.rolls */
  const keyOf = (v     , f        )      => { const k = GH.rolls[f]; return k === undefined ? v.id : v[k]; };
  let cur      = null, curFleet                          = null, rollKeys           = [];
  /* The craft are looked at afresh at every diff: a list's members can change with its length unchanged. They are listed
     again only when one has (each list against its records as last listed, record by record; some lists are made anew
     each step with the same craft in them, the transports and the aircraft): listed afresh every step, the base's 8,000
     craft, trees, bushes and loose things, its 458 people and 2,353 stations, cost 0.63 ms a step. */
  let boundRecs                      = [], boundFleets      = null, boundRolls      = null;
  const bind = (sim     ) => {
    const lists        = [];
    for (const k of GH.fleets) lists.push(sim[k]);
    for (const r in GH.rolls) lists.push(listAt(sim, r));
    /* (7.355) and each listed record's own roll whose records are held elsewhere too (GH.held: a vehicle's crew) */
    for (const [L, F] of GH.held) { const a = sim[L]; if (Array.isArray(a)) for (const x of a) lists.push(x && typeof x === 'object' ? x[F] : null); }
    let same = cur === sim && curFleet !== null && boundFleets === GH.fleets && boundRolls === GH.rolls && lists.length === boundRecs.length;
    for (let j = 0; same && j < lists.length; j++) {
      const a = lists[j], was = boundRecs[j];
      if (!Array.isArray(a)) { if (was !== null) same = false; continue; }
      if (was === null || a.length !== was.length) { same = false; break; }
      for (let i = 0; i < a.length; i++) if (a[i] !== was[i]) { same = false; break; }
    }
    cur = sim;
    if (same) return;
    curFleet = new Map();
    for (const k of GH.fleets) { const a = sim[k]; if (Array.isArray(a)) for (const x of a) if (x && typeof x === 'object') curFleet.set(x, k); }
    const keys = new Set        ();
    for (const r in GH.rolls) {
      if (GH.rolls[r] !== 'id') keys.add(GH.rolls[r]);
      const a = listAt(sim, r); if (Array.isArray(a)) for (const x of a) if (x && typeof x === 'object') curFleet.set(x, r);
    }
    for (const [L, F, name] of GH.held) {
      const a = sim[L]; if (!Array.isArray(a)) continue;
      for (const x of a) { const b = x && typeof x === 'object' ? x[F] : null; if (Array.isArray(b)) for (const y of b) if (y && typeof y === 'object' && y.id !== undefined && y.id !== null) curFleet.set(y, name); }
    }
    rollKeys = [...keys];
    boundRecs = lists.map((a     ) => (Array.isArray(a) ? a.slice() : null)); boundFleets = GH.fleets; boundRolls = GH.rolls;
  };
  /* (asked of every record the diff walks: one without an id is none of these, and is let go before the list of craft is
     looked in, 10,000 records and more where the trees and the loose things are listed; unless it has a roll's own key) */
  const isEntity = (v     )          => {
    if (!v || typeof v !== 'object' || !cur) return false;
    if (v === cur) return true;
    const id = v.id;
    if (id === undefined || id === null) {
      for (let i = 0; i < rollKeys.length; i++) if (v[rollKeys[i]] !== undefined) return curFleet !== null && curFleet.has(v);
      return false;
    }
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
    const f = curFleet !== null ? curFleet.get(v) : undefined; return f ? { $ref: keyOf(v, f), $f: f } : { $ref: v.id };
  };
  const isRef = (c     )          => c !== null && typeof c === 'object' && (c.$ref !== undefined || c.$sim === 1);
  /* A reference as it is kept (never as it is sent): with the record it names beside it, so that the same record in the
     same field next step is known for the same reference by one look (diffv), not asked again whether it is a man or a
     craft. (An object's building, its thing, a man's aim and his vehicle: each a question of the list of craft at every
     compare, 0.9 ms a step of the base's diff in that question alone.) */
  const keptRef = (v     )      => { const r = refOf(v); r.$o = v; return r; };
  /* (by its id, or a roll's own key where it has none) */
  const sameRef = (v     , c     )          => {
    if (v === cur) return c.$sim === 1;
    const id = v.id;
    if (id === undefined || id === null) for (let i = 0; i < rollKeys.length; i++) { const r = v[rollKeys[i]]; if (r !== undefined) return c.$ref === r; }
    return c.$ref === id;
  };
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
    if (isEntity(v)) return keptRef(v);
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
  /* (Already fought) Two arrays of numbers of one kind and length, looked at four bytes at a time whatever they hold. Asked number by number, of floats
     here and of bytes there, the one loop met every kind of array and was several times slower: a smoky field's ten megabytes took most of a step.
     (Nought and minus nought are told apart, which sends one that need not have gone, and no harm.) */
  function sameBytes(a     , b     )          {
    const n = a.byteLength, plain = ((a.byteOffset | b.byteOffset) & 3) === 0, w = plain ? n >> 2 : 0;
    if (w) { const x = new Uint32Array(a.buffer, a.byteOffset, w), y = new Uint32Array(b.buffer, b.byteOffset, w); for (let i = 0; i < w; i++) if (x[i] !== y[i]) return false; }
    if (w * 4 < n) { const x = new Uint8Array(a.buffer, a.byteOffset, n), y = new Uint8Array(b.buffer, b.byteOffset, n); for (let i = w * 4; i < n; i++) if (x[i] !== y[i]) return false; }
    return true;
  }
  function diffv(v     , h     , k     , d        , skip                  )      {
    const c = h[k];
    if (v === null || typeof v !== 'object') {
      if (typeof v === 'function') v = undefined;
      if (v === c || (v !== v && c !== c)) return NOCH;
      h[k] = v; return v;
    }
    if (c !== null && typeof c === 'object' && c.$o === v) return NOCH;
    if (isEntity(v)) { if (c !== null && typeof c === 'object' && sameRef(v, c)) { c.$o = v; return NOCH; } h[k] = keptRef(v); return refOf(v); }
    if (d > GH.depth) { if (c !== null && typeof c === 'object' && c.$deep === 1) return NOCH; h[k] = { $deep: 1 }; return { $deep: 1 }; }
    if (ArrayBuffer.isView(v)) {
      const a      = v;
      spend(1 + (a.length >> 6));
      if (c !== null && typeof c === 'object' && ArrayBuffer.isView(c) && (c       ).length === a.length && c.constructor === a.constructor) {
        const b      = c;
        if (sameBytes(a, b)) return NOCH;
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
  /* (7.355) A record whole but for the fields it leaves to the ghost, each sent as {$keep} (the ghost keeps its own, or
     has none and makes it where it is wanted), and its fields with a leave of their own (fp) so too. Not copied first and
     dropped after: a battalion lorry's chassis is 58,000 values of which the page reads under 200. A listed record's
     own fields, as copyOwn takes them (not a reference to it). */
  function copyLeave(v     , leave                    , d        , FP      )      {
    if (v === null || typeof v !== 'object' || Array.isArray(v) || ArrayBuffer.isView(v) || v instanceof Set || v instanceof Map) return copy(v, d);
    spend(1);
    const o      = {};
    for (const k in v) {
      const x = v[k]; if (typeof x === 'function') continue;
      const fp = FP ? FP[k] : undefined;
      o[k] = leave !== null && leave.has(k) ? KEEP : fp !== undefined && fp.leaveSet && partRec(x) ? copyLeave(x, fp.leaveSet, d + 1) : copy(x, d + 1);
    }
    return o;
  }
  function copyK(v     , keys          )      {
    if (v === null || typeof v !== 'object' || Array.isArray(v) || isEntity(v)) return copy(v, 0);
    const o      = {};
    for (const k in v) { const x = v[k]; if (typeof x === 'function') continue; o[k] = keys.includes(k) ? KEEP : copy(x, 1); }
    return o;
  }

  /* ---- (7.355) a listed record's fields with policies of their own (a fleet's `fields`) --------------------------- */
  /* The field's own compare, called by the list's compiled one with the record's store (L) and its phase (L.$ph): NOCH
     when nothing is to be sent, else what to lay. */
  function fieldDiff(v     , L     , f        , fp     )      {
    const t0 = GH.timing ? clock() : 0;
    const w = fp.how === 'roll' ? rollField(v, L, f, fp, L.$ph | 0) : fp.how === 'paced' ? pacedField(v, L, f, fp, L.$ph | 0)
      : diffv(typeof v === 'function' ? undefined : v, L, f, 1, null);
    if (GH.timing) { const k = curName + '>' + f; GH.timing[k] = (GH.timing[k] || 0) + clock() - t0; }
    return w;
  }
  /* A list a roll is made of: records each with a key of its own, no two alike, none of them a man or a craft (each of
     which goes by its reference wherever it is held), nor another roll's (own: this roll's name, GH.held). */
  function rollable(v     , key        , own         )          {
    if (!Array.isArray(v)) return false;
    const seen = new Set     ();
    for (const x of v) {
      if (x === null || typeof x !== 'object' || Array.isArray(x) || ArrayBuffer.isView(x) || x instanceof Set || x instanceof Map || (isEntity(x) && !(own !== undefined && curFleet !== null && curFleet.get(x) === own))) return false;
      const id = x[key]; if (id === undefined || id === null || seen.has(id)) return false;
      seen.add(id);
    }
    return true;
  }
  /* What is kept of a list sent as a roll: its records as last seen (to know at one look that it has not changed), their
     keys in order, and what was sent of each record by its key. A record's fields sit two levels below the record holding
     the list (the list, then the record), as they did when the list went by its patch, so a chain of records cut at
     GH.depth is cut where the checks' dumps cut it. */
  class RollStore {
                                                                     
    constructor(arr       , ids       , m               ) { this.arr = arr; this.ids = ids; this.m = m; }
  }
  /* A record of a roll kept as a record is (RecStore: its keys in order, their values beside them), with which of its
     slots are slow (s, 1 each). Kept by name, each of a crewman's 36 fields was a look by a name in a variable, and a
     look in the set of slow names: 0.28 ms a step for the base's 86 crewmen. */
  class RollRec {
                                                                 
    constructor(k          , v       , s            ) { this.k = k; this.v = v; this.s = s; }
  }
  const slowSlots = (ks          , slow             )             => { const s = new Uint8Array(ks.length); for (let i = 0; i < ks.length; i++) if (slow.has(ks[i])) s[i] = 1; return s; };
  const rollRec = (x     , slow             )          => {
    const ks           = [], vs        = [];
    for (const q in x) { const y = x[q]; if (typeof y === 'function') continue; ks.push(q); vs.push(store(y, 3)); }
    return new RollRec(ks, vs, slowSlots(ks, slow));
  };
  const copyRec = (x     )      => { const o      = {}; for (const q in x) { const y = x[q]; if (typeof y !== 'function') o[q] = copy(y, 3); } return o; };
  /* the list kept as a roll when it is one, as any field when it is not (own: the roll's name, when its records are held
     elsewhere too and so named by their ids: here they are themselves) */
  function rollStore(v     , fp     , own         )      {
    const key         = fp.key || 'id';
    if (!rollable(v, key, own)) return store(v, 1);
    const m = new Map          (); for (const x of v) m.set(x[key], rollRec(x, fp.slowSet));
    return new RollStore(v.slice(), v.map((x     ) => x[key]), m);
  }
  function rollField(v     , h     , k        , fp     , ph        )      {
    const c = h[k], key         = fp.key || 'id';
    let moved = !(c instanceof RollStore) || !Array.isArray(v) || v.length !== c.arr.length;
    if (!moved) for (let i = 0; i < v.length; i++) if (v[i] !== c.arr[i]) { moved = true; break; }
    if (moved && !rollable(v, key, fp.own)) {
      /* not a roll now (none, or two records of one key): as any field, whole the step it stops being one */
      if (c instanceof RollStore) { h[k] = store(v, 1); return copy(v, 1); }
      return diffv(typeof v === 'function' ? undefined : v, h, k, 1, null);
    }
    const ch        = [];
    if (!(c instanceof RollStore)) {
      /* a roll from now on: every record whole, each laid into the ghost's record of the same key */
      const S = h[k] = rollStore(v, fp, fp.own);
      for (const x of v) ch.push([x[key], 1, copyRec(x)]);
      return { $roll: { key, ids: S.ids, ch } };
    }
    const S            = c;
    let ids               = null;
    if (moved) {
      const now = v.map((x     ) => x[key]);
      if (now.length !== S.ids.length || now.some((id     , i        ) => id !== S.ids[i])) ids = now;
      S.ids = now; S.arr = v.slice();
      const keep = new Set(now); for (const id of [...S.m.keys()]) if (!keep.has(id)) S.m.delete(id);
    }
    /* each record on its own phase (the holder's, then its place in the list), its slow fields on its second; a record
       whose keys are no longer those kept (one come, one gone) compared field by field by name, all of it, and kept anew */
    const slow              = fp.slowSet;
    for (let i = 0; i < v.length; i++) {
      const x = v[i], id = x[key], R                      = S.m.get(id);
      if (!R) { S.m.set(id, rollRec(x, slow)); ch.push([id, 1, copyRec(x)]); continue; }
      const sec = (curStep + ph + i) % curRK === 0, ks = R.k, vs = R.v, sl = R.s, n = ks.length;
      let f      = null, j = 0, shaped = true;
      for (const q in x) {
        const y = x[q]; if (typeof y === 'function') continue;
        if (j >= n || ks[j] !== q) { shaped = false; break; }
        if (sl[j] === 1 && !sec) { j++; continue; }
        if (y === null || typeof y !== 'object') { const z = vs[j]; if (y !== z && (y === y || z === z)) { vs[j] = y; (f || (f = {}))[q] = y; } j++; continue; }
        const w = diffv(y, vs, j, 3, null); if (w !== NOCH) (f || (f = {}))[q] = w;
        j++;
      }
      if (!shaped || j !== n) { const w = reshape(x, R       , 2, null, f); f = w === NOCH ? null : w.$p; R.s = slowSlots(R.k, slow); }
      if (f) ch.push([id, 0, f]);
    }
    return ids || ch.length ? { $roll: { key, ids, ch } } : NOCH;
  }
  /* A record read in part (GH.readIn), each part at its pace over the one store; all of it once a second while it says of
     itself that nothing in it moves (fp.still, true now and when last looked at). Not such a record, or not kept in part
     yet: as any record read in part. */
  function pacedField(v     , h     , k        , fp     , ph        )      {
    const c = h[k];
    /* (new: whole, as any record read in part goes the first time, but for what it leaves to the ghost) */
    if (fp.leaveSet && partRec(v) && !(c instanceof InStore)) { h[k] = storeIn(v, fp.all, 1); return copyLeave(v, fp.leaveSet, 1); }
    if (!partRec(v) || !(c instanceof InStore)) return diffIn(typeof v === 'function' ? undefined : v, h, k, fp.all, 1);
    const sec = (curStep + ph) % curRK === 0;
    if (!sec && fp.still && v[fp.still] === true && (c       )[fp.still] === true) return NOCH;
    let P      = null, w = diffIn(v, h, k, fp.stepS, 1);
    if (w !== NOCH) P = w.$p;
    if (sec || (curStep + ph) % Math.max(1, Math.round(0.1 / curDt)) === 0) { w = diffIn(v, h, k, fp.tenthS, 1); if (w !== NOCH) P = P ? Object.assign(P, w.$p) : w.$p; }
    if (sec) { w = diffIn(v, h, k, fp.secondS, 1); if (w !== NOCH) P = P ? Object.assign(P, w.$p) : w.$p; }
    return P ? { $p: P } : NOCH;
  }
  /* (for the checks' dumps: a field with a policy as that policy keeps it up; below level 2, without what goes slower
     than every step) */
  function dumpField(v     , fp     , lv        )      {
    if (fp.how === 'paced') return partRec(v) ? copyIn(v, lv > 1 ? fp.all : fp.stepS, 1) : copy(v, 1);
    if (fp.how === 'roll' && rollable(v, fp.key || 'id', fp.own)) {
      /* (its records themselves, which elsewhere are named by their ids: GH.held) */
      if (lv > 1) return v.map(copyRec);
      const slow              = fp.slowSet;
      return v.map((x     ) => { const o      = {}; for (const q in x) { const y = x[q]; if (typeof y !== 'function' && !slow.has(q)) o[q] = copy(y, 3); } return o; });
    }
    return copy(v, 1);
  }
  /* One of the ghost's listed records by its id: an index of each list, made again when the list is not the one indexed,
     has another length, or the record found no longer has that id (2,620 objects in the evacuation: a look along the
     list for every reference would be a millisecond an apply). */
  function fleetFind(g     , f        , id     )      {
    if (f.indexOf('>') > 0) return heldFind(g, f, id);
    const a = listAt(g, f); if (!Array.isArray(a)) return undefined;
    const key = GH.rolls[f] || 'id';
    let IXg = IX.get(g); if (!IXg) { IXg = {}; IX.set(g, IXg); }
    let ix = IXg[f];
    if (!ix || ix.a !== a || ix.n !== a.length) ix = null;
    else { const o = ix.m.get(id); if (o !== undefined && o[key] === id) return o; ix = null; }
    const m = new Map          (); for (const x of a) if (x && typeof x === 'object') m.set(x[key], x);
    IXg[f] = { a, n: a.length, m, at: applies };
    return m.get(id);
  }
  /* (Already fought) Whether a list has this very record. Most records laid are in none, and have ids of their own (an order
     on the command net, 't10'): each look for one made every list's index again, 0.7 s to lay the net at 880 men. An index
     made since this apply began says so by itself. `applies`: how many there have been. */
  let applies = 0;
  function fleetHas(g     , f        , id     , t     )          {
    if (f.indexOf('>') < 0) {
      const a = listAt(g, f), IXg = IX.get(g), ix = IXg && IXg[f]; if (!Array.isArray(a)) return false;
      if (ix && ix.a === a && ix.n === a.length) { if (ix.m.get(id) === t) return true; if (ix.at === applies) return false; }
    }
    return fleetFind(g, f, id) === t;
  }
  /* (7.355) A record of a listed record's own roll (GH.held, 'vehicles>crew') by its id, across the list: one index of all
     of them, looked through again when an id is not found or is no longer the record's. A record out of every crew stays
     in it: the battle's man who gets out and in again is the one record throughout, held by his soldier as his person all
     the while, and the ghost's must be the one it had (fleetMake), not a new one beside it. */
  function heldFind(g     , f        , id     )      {
    let IXg = IX.get(g); if (!IXg) { IXg = {}; IX.set(g, IXg); }
    let m                            = IXg[f];
    if (m !== undefined) { const o = m.get(id); if (o !== undefined && o.id === id) return o; } else m = IXg[f] = new Map          ();
    const i = f.indexOf('>'), L = f.slice(0, i), F = f.slice(i + 1), a = g[L];
    if (Array.isArray(a)) for (const x of a) { const b = x && typeof x === 'object' ? x[F] : null; if (Array.isArray(b)) for (const y of b) if (y && typeof y === 'object') m.set(y.id, y); }
    const o = m.get(id); return o !== undefined && o.id === id ? o : undefined;
  }
  /* whether a record is one of the ghost's listed craft (GH.fleets) or of its rolls (GH.rolls) */
  function isCraft(g     , t     )          {
    const id = t.id;
    if (id !== undefined && id !== null) for (const f of GH.fleets) if (fleetHas(g, f, id, t)) return true;
    for (const f in GH.rolls) { const k = t[GH.rolls[f]]; if (k !== undefined && k !== null && fleetHas(g, f, k, t)) return true; }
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
      if (c.$roll) return layRoll(g, t, c.$roll);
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
  /* (7.355) A roll inside a record (a vehicle's crew), laid by key into the list the ghost holds: each record into the
     ghost's own of the same key (a new key a record of its own), then the list put in the battle's order when that came.
     The list itself is the ghost's, kept. */
  function layRoll(g     , t     , r     )      {
    const K         = r.key || 'id';
    if (!Array.isArray(t)) t = [];
    const by = new Map          (); for (const o of t) if (o && typeof o === 'object') by.set(o[K], o);
    for (const [id, whole, f] of r.ch) {
      let o = by.get(id);
      if (whole) {
        if (!o) { o = {}; by.set(id, o); }
        for (const k in f) o[k] = lay(g, o[k], f[k]);
        for (const k of Object.keys(o)) if (!(k in f) && typeof o[k] !== 'function') delete o[k];
        continue;
      }
      if (!o) continue;
      for (const k in f) { const y = f[k]; if (y !== null && typeof y === 'object' && y.$del) delete o[k]; else o[k] = lay(g, o[k], y); }
    }
    if (r.ids) { t.length = 0; for (const id of r.ids) { let o = by.get(id); if (!o) { o = {}; o[K] = id; by.set(id, o); } t.push(o); } }
    return t;
  }

  /* the copier and the comparer, for the checks and the probes */
  GH.copy = copy; GH.same = same; GH.live = live; GH.lay = lay; GH.copyK = copyK; GH.copyRec = copyRec; GH.rollable = rollable;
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
       grown     (Already fought 7.407) a list only ever added to: what is new at its end, and no look at the rest; whole when it
                 is another list, or shorter, or when the battle's own count of changes made inside it (`by`) has moved
       fields    a record whose own fields each go their own way (whole unless named, or as `rest` says), less those it
                 skips (the power grid: all but its 20 MB raster, its lamps and nodes one by one); a field that is a
                 record and has an `every` of its own goes at that pace, each field on its own phase
       roll      (7.352) a list of records each kept by its own key (GH.rolls), what the page reads of each at its pace
                 (`every`) and the rest once a second
       z         the infected's store: the columns the drawing reads (z-draw.js, drawRow), its count, its dead and gone
     `every`: at most this often (s).
     (7.355) A fleet's `fields`: a field of each of its records with a policy of its own, in place of its patch every step:
       roll      a list of records each kept by its own key (`key`), inside the record: a new one whole, the list's order
                 when it changes, and of each record every field every step but those named `slow`, which go once a
                 second, each record on its own phase
       calls     the radio's log, each call by its id: a new one whole in the step it is made, and what becomes of an open one
                 (GH.fate) in the step it does; the rest of it once a second, and of one that is over in its turn
       paced     a record read in part (GH.readIn), each of its names at the pace given it: every step but those named
                 `tenth` (each tenth of a second) and `second` (once a second); and all of it once a second while the
                 field it names `still` is true and was true when last looked at (a body that says of itself that
                 nothing in it moves) */
  /* (the paces the policies below share: every step; each tenth of a second; once a second, for a record the page reads
     only when it builds what it draws from it (a place's layout); and once a second for what the page never reads,
     `unread`, which the checks' dumps leave out below level 2 as they do a man's unread fields) */
  const WHOLE_ = { how: 'whole' }, TENTH = { how: 'whole', every: 0.1 }, LAYOUT = { how: 'whole', every: 1 }, UNREAD = { how: 'whole', every: 1, unread: true };
  GH.members = GH.members || {
    projectiles: { how: 'whole' }, effects: { how: 'whole' }, casings: { how: 'whole' }, birds: { how: 'whole' },
    events: { how: 'whole' }, outbreak: { how: 'whole' }, plans: { how: 'whole' },
    medical: { how: 'whole' }, stats: { how: 'whole' }, coverage: { how: 'whole' }, casualtyStats: { how: 'whole' },
    meleeLog: { how: 'whole' }, commandNet: { how: 'whole', every: 0.25 }, sectionAI: { how: 'whole', every: 0.25 },
    objects: { how: 'fleet', every: 0.1 },
    /* (7.352) the smoke field each tenth, and of each of its layers (smoke, dust) what the drawing reads (its
       cells as they are, cur; its ground, its tiles, its counts and box), not the solver's own scratch: its next cells,
       which it swaps with its cells at every step it solves, and its marks of the tiles to clear (smoke-field.ts). Sent,
       its next was as large as its cells, and different from the last sent at every look. */
    smokeField: { how: 'fields', every: 0.1, fields: { smoke: { how: 'fields', skip: ['next', 'dirty'], fields: {} }, dust: { how: 'fields', skip: ['next', 'dirty'], fields: {} } } },
    /* (Already fought 7.407) every part of the power grid but the light it throws: its lamps and nodes one by one. The light on the ground (the
       walls' raster, the ground's heights, the lux and the level, and each lamp's own patch of it) is worked out from the
       lamps and the walls: the ghost works out its own, once what changed has been laid (laid: power.ts lampsLaid). */
    power: { how: 'fields', laid: 'lampsLaid', skip: ['raster', 'heights', 'lux', 'pen', 'mat', 'ops', 'shadow', 'lazy', 'tw', 'th'],
      fields: { lights: { how: 'elements', leave: 'patch applied' }, nodes: { how: 'elements' } } },
    /* (Already fought 7.407) What a burst leaves: its own record, by which the page draws it (blast-fx.ts), its crater, and the
       ground the crater is (some thirty features each). They went with the rest, up to two seconds late: a burst's record was
       looked for as the burst was told and never there, so on a second core none had its fireball or its thrown earth; and
       after some five hundred craters the ground's list was past GH.budget, and none dug since was ever sent. */
    bursts: { how: 'fleet' },
    /* (Every word 7.419) The radio's log, call by call (callsDiff). It went with the rest, once a second, and the page's voice asks
       the log for what is newer than the last call it heard (comms-ui.ts): a call said at once, and told after a later one, was never
       found (2 to 4 in 70). */
    radioLog: { how: 'calls' },
    craters: { how: 'grown' }, relief: { how: 'grown', by: '_reliefVer' },
    Z: { how: 'z' },
    /* worked out from the buildings and their doors when the battle bakes it (interior-light.js): the ghost bakes its own when
       the battle's serial moves, rather than carrying the light grids across */
    interiorLight: { how: 'rebake', bake: 'interiorBake', flag: '_ilBaked' },
    /* the ground's ruts live in chassis-ground's own table by the battle, not on it (rutCells, rutLay) */
    ruts: { how: 'ruts', every: 0.25 },
    /* (The mayfly 7.348) a place (the base, a depot, the wing) field by field, and never its walkers' nav grids
       (places.ts PL.navs: each precinct's free cells as typed arrays, 15.6 MB at the base, read by nothing but the
       walkers' own routing). As one of the members the page reads, the whole place was walked at every step, navs and
       all: 0.44 s a step at the base (559 people), where the step itself is 0.014 s, so a base fought on a core of its
       own came to the page at about two steps a second. Without them 0.057 s (its people 0.021, the airbase 0.017). */
    /* (7.352) Each of its fields at the pace the page uses it. Its layout (its rooms, props and decor, its spots
       and slots, the routes between them, its precincts and the setup's own record) is read when the page builds the
       place's look, made at the setup and changed by nothing since: a second late at most. What the page reads for its
       panels each tenth (its people and stations, below; the lines the range's flags fly from, the field's socks and
       stands). What the page reads every frame every step (the hall's test; a plain value always). */
    place: { how: 'fields', skip: ['navs'], rest: UNREAD, fields: {
      /* its people and its stations each by its own key (GH.rolls), what the page reads of them each tenth and the rest
         once a second. Read of a man: his name, trade and cell, his unit, where he is in his day and what he wants of
         it, his station (the places panel and placeReport; the tower cab's positions, airbaseTowerData), and of his
         battalion's record what battalionReport counts. Of a station: what it is, which position, who has it. */
      people: { how: 'roll', key: 'pid', every: 0.1,
        read: 'pid name kind cell campaignId unit state want wantKey station fatigue hours trade nightDuty index chief bn'.split(' '),
        readIn: { bn: { asleep: 1, guard: 1, meal: 1, strag: 1, body: { kind: 1, state: 1 } } } },
      stations: { how: 'roll', key: 'id', every: 0.1, read: ['id', 'kind', 'pos', 'busy'] },
      lines: TENTH, field: TENTH,
      lab: WHOLE_, props: WHOLE_,
      /* (The Relief Column 7.366) its queue, its rooms' sheets, its day book: the panel and the whiteboards, each tenth */
      column: TENTH,
      spec: LAYOUT, rooms: LAYOUT, decor: LAYOUT, routes: LAYOUT, spots: LAYOUT, slots: LAYOUT, cells: LAYOUT, errands: LAYOUT,
      sleep: LAYOUT, origin: LAYOUT, compound: LAYOUT, precincts: LAYOUT, links: LAYOUT, power: LAYOUT,
    } },
    /* (7.352) The field (airbase.ts), each of its fields at the pace the page uses it. Drawn every frame: its
       cables, its crash (the crash lamp), its runway's way and its lights (airbase-fx.ts). Read by the panels and the
       tower cab a few times a second (airbaseReport, airbaseTowerData): its aircraft, its tower, its sorties, its log and
       counts, its stock, its standby, its drills, its tug, the call on the air, its people by trade. The rest (its
       taxiway graph, its bowsers', tenders', armourers' and hulls' working records, its dice and its talk's workings)
       by nothing on the page: once a second. Its aircraft and its people are the battle's own (the jets in aircraft, the
       helicopters in rotors, its people the place's), sent there and named here by reference. */
    airbase: { how: 'fields', rest: UNREAD, fields: {
      cables: WHOLE_, crash: WHOLE_, runway: WHOLE_, lit: WHOLE_,
      craft: TENTH, jets: TENTH, helos: TENTH, tower: TENTH, sorties: TENTH, events: TENTH, stats: TENTH, stock: TENTH,
      standby: TENTH, drill: TENTH, casevac: TENTH, run: TENTH, tug: TENTH, onAir: TENTH, men: TENTH,
    } },
    /* (7.352) The radars (radar.ts): their sets, drawn every frame (the aerials, airbase-fx.ts) and shown on the
       scopes (radarPicture, aew-scope.ts, the tower cab), each tenth (an aerial's turn is worked out on the page from
       the set and the clock), and the chaff clouds, every step. The rest is the radar's own working (what
       each object was last seen at, each stream's dice, the step's list of targets, its counters), read by nothing on
       the page: once a second. */
    radar: { how: 'fields', rest: UNREAD, fields: { sets: TENTH, chaff: WHOLE_ } },
    /* (Green light 7.354) The airborne element (paratroopers.ts): its aircraft and its loads under their canopies are
       drawn every frame (battle-air.ts, canopy-fx.ts), so every step; the rest (how many are held, who is up, the
       canopies let fall, each commander's call) is read by the control and the drawing of things that lie still: each
       tenth. */
    airborne: { how: 'fields', rest: TENTH, fields: { aircraft: WHOLE_, loads: WHOLE_ } },
    /* (7.355) The battle's vehicles, each by its id (GH.fleets) in the fields the page reads of it (GH.fleetRead), and two
       of those at paces of their own. At the base (43 vehicles, 86 crewmen) the vehicles were 1.8 ms of each step's diff:
       their crews 0.8 and their chassis 0.8, every step whatever the page did with them.
       Its crew, each man by his own id. A crewman's record is two things. His seat: his station, his state, whether he
       is up in his hatch or climbing out, his ride and where he looks (armor.ts, aboard.ts, crew-look.ts, boarding.ts
       crewOutside), which the drawing reads every frame: every step. And his person (people.ts: the record is his
       soldier's person, crewmen.ts): his talent, skills, practice, growth, quirks, traits, journal and the losses he has
       seen, and a passenger's own record that he carries as personRef (embark.ts), read by the panels as a man's own
       person is (GH.slow): once a second. Kept by his id, not by his place in the list: the list is made anew as men get
       in and out (embark.ts, boarding.ts), and compared place by place a man who got out moved every man after him into
       the record of the man before, on the ghost.
       Its chassis (chassis.ts, read in part: GH.readIn). What the drawing reads every frame (whether it sleeps, its speed,
       its turn, each wheel's grip and slip, its tracks) every step while it is awake; its engine (the gear on a driver's
       readout) each tenth; its grips (where a hand may take the hull, fixed when it is made) once a second. And a body
       asleep, and asleep when last looked at, once a second: a sleeping body is not stepped (chassis.ts: woken by its
       controls, a hand, its turret, a load, the ground or anything that places it, before any of it moves), and the
       drawing reads nothing more of it than that it sleeps.
       A crewman is held elsewhere too (GH.held: his soldier's person, the intercom, the occupants) and is named there by
       his id: sent as himself here only.
       Every other field a vehicle carries (rest), once a second on its phase: the read map was counted in two battles
       (sk360 and the evacuation), and a field it did not meet stayed on the ghost as it was first seen (a lorry bogged,
       a hull stalled, a ship sunk). Not what it leaves (leave): the driver's own working (driver.ts _dv) and the eye's
       probes (vision.ts _vp...), 35,000 values for six vehicles in the skirmish, read by nothing on the page and made
       again wherever they are wanted; nor its chassis's ground scratch (chassis-ground.ts gnd: what it met this step,
       58,000 values for a battalion's lorry at the base), not even in its first sight: the ghost keeps its own. */
    vehicles: { how: 'fleet', rest: 1, leave: '_dv _vpRec _vpL _vpList', fields: {
      crew: { how: 'roll', key: 'id', held: true, slow: 'talent skills practice growth quirks traits journal observedLosses personRef' },
      _ch: { how: 'paced', still: 'asleep', tenth: 'eng', second: 'grips', leave: 'gnd' },
    } },
  };
  /* What the page reads of each listed record (7.67's read map: every field of every record a counting accessor, the
     battle stepped and the page's drawing counted, sk360 at 40-44 s and the evacuation at 24-34 s). A list not mapped is
     looked at in all its fields. (7.355) A vehicle's last line, read since or in battles those two did not have: the
     engine's revs and gear (vehicle-voice.ts, the driver's readout: chd), the tracks' clatter and the turret's whine
     (speedNow, turretSlew), the gun laid on its target (gl-world.ts: gunTarget), its doors swinging and its lamps lit
     (gl-vehicles.ts; its spotlight, and how its hull is tilted, which turns its headlamps: beams.ts), the engine stalled, cranking, pushed, bogged or drowned (vehicle-voice.ts), one gone or taken off,
     and men still coming to their seats (gl-world.ts _seatRes). */
  GH.fleetRead = GH.fleetRead || {
    vehicles: `x y crew fire vehicle id vehicleClass chq systems destroyed angle turretAngle _armorOwner _seating occupants
      mounts z knockedOut _ch w d floatZ team h hp swim gunEl watch shotAt repair seatsEmptied _occupantOwner buttonedUntil
      chw gunKick _gun ddScreen droneCage droneEW towing structure weapon maxHp chk cht
      chd speedNow turretSlew gunTarget doors lamps spotLamp pitch roll pushing restartUntil derelict bogged sunk departed editorRemoved alive _seatRes`,
    objects: 'hp h w z x y fixture material d building _wb id furniture drawnBy thing sunk',
    buildings: 'w x d y id windows doors kind material courtyards ruined roofless rooms',
    trees: 'crownR seed felled kind x y crownZ h inLeaf id d felledAt leaf crown fellAngle removed',
    foliage: 'density gone x y bush r id z0 z1',
    things: 'px py pz item l w h R qx qy qz qw kind broken',
  };
  /* What the page reads INSIDE a listed record's field, where that is far less than the field (specOf: a name alone that
     field whole, name:a,b each element of a list in those fields). A vehicle's chassis record (_ch) is the physics' own
     working, its contact pools and solver (118,000 values for six vehicles in sk360, 3.8 ms a step to walk), and the page
     reads whether it sleeps, its speed, mass and turn, its engine, its grips and a few things of each wheel and track
     (7.355: each at its own pace, GH.members.vehicles; and whether it is a bike, gl-world.ts, and where a landing
     craft's keel lies, landing-fx.ts: its height and its centre of gravity). */
  GH.readIn = GH.readIn || {
    vehicles: { _ch: 'asleep vx vy m R eng grips wheels:on,N,axle,slip,sa,x,y,g tracks:idx,w,r bike pz cgx cgy cgz' },
  };
  /* the craft and the other listed records: each list its own way */
  for (const k of GH.fleets) {
    const r = GH.fleetRead[k], read = typeof r === 'string' ? r.trim().split(/\s+/) : r;
    const pol = GH.members[k] || (GH.members[k] = { how: 'fleet' });
    if (pol.how === 'fleet' && read && !pol.read) pol.read = read;
    if (pol.how === 'fleet' && GH.readIn[k] && !pol.readIn) { pol.readIn = {}; for (const f in GH.readIn[k]) pol.readIn[f] = specOf(GH.readIn[k][f]); }
    if (pol.how === 'fleet' && pol.fields) for (const f in pol.fields) fieldPolicy(pol.fields[f], pol.readIn ? pol.readIn[f] : undefined);
    /* (7.355) what a record of it leaves to the ghost, and what its rest is not (what is read of it, and what it leaves) */
    if (pol.how === 'fleet') {
      pol.leaveSet = pol.leave ? new Set(namesOf(pol.leave)) : null;
      if (pol.rest && pol.read) pol.restSkip = new Set([...pol.read, ...namesOf(pol.leave)]);
      if (pol.fields) for (const f in pol.fields) {
        const fp = pol.fields[f]; if (fp.how !== 'roll' || !fp.held) continue;
        fp.own = k + '>' + f;
        if (!GH.held.some((h     ) => h[2] === fp.own)) GH.held.push([k, f, fp.own]);
      }
    }
  }
  function namesOf(s     )           { return typeof s === 'string' ? s.trim().split(/\s+/).filter(Boolean) : s || []; }
  /* what each element of a list leaves to the ghost (its policy's leave, a list of names made once), or null */
  function leftOf(pol     )                  { return pol.leave ? pol.left || (pol.left = namesOf(pol.leave)) : null; }
  GH.leftOf = leftOf;
  /* (7.355) A fleet's field policy made ready: a roll's slow names as a set; a paced record's spec (what the page reads
     of it, GH.readIn) split by pace, each part a spec of its own over the one store, and what it leaves to the ghost. */
  function fieldPolicy(fp     , spec     )       {
    const names = namesOf;
    if (fp.how === 'roll') fp.slowSet = new Set(names(fp.slow));
    if (fp.how === 'paced') {
      const all = spec || {}, tenth = names(fp.tenth), second = names(fp.second);
      const part = (keep                        )      => { const o      = {}; for (const n in all) if (keep(n)) o[n] = all[n]; return o; };
      fp.leaveSet = fp.leave ? new Set(names(fp.leave)) : null;
      fp.all = all;
      fp.stepS = part((n) => !tenth.includes(n) && !second.includes(n));
      fp.tenthS = part((n) => tenth.includes(n));
      fp.secondS = part((n) => second.includes(n));
    }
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
    starCasualty reinsDefault held wordLast pristanPlace setFireMap parkedSprung lampsDown searchlights sinking fallen
    _gr _mc descending strikes _seaBlasts`.trim().split(/\s+/);
  GH.fixed = GH.fixed || ['map'];
  /* a row's handle: what the page reads of a man (gl-world.js draws a near row with a man's parts), and its body, its
     balance, its posture before and its mind (z-draw.js) */
  GH.row = GH.row || [...GH.man, 'body', 'zb', 'bal', 'wasPosture', 'zs', 'zid', 'z', 'hp', 'zhp', 'zhpMax', 'vitals', 'mode', 'intent', 'stanceOrder',
    'morale', 'reactionUntil', 'role', 'grenades', 'spareMagazines']
    .filter((f        , i        , a          ) => a.indexOf(f) === i);
  GH.zCols = GH.zCols || ['x', 'y', 'px', 'py', 'vx', 'vy', 'hx', 'hy', 'flag', 'kind', 'mode', 'zid', 'partner', 'rad', 'pid', 'cnt', 'ctrl'];
  const NONE = undefined, WHOLE = { how: 'whole' };
  let curStep = 0, curK           = [], curRK = 30, curRP = 3, curDt = 1 / 30;   // the diff's step, its length and slow periods (the infected's handles, the rolls)
  let curName = '';   // (the member a fleet's field policies are working for, for GH.timing)
  /* (Every word 7.419) The radio's log (comms.ts), told call by call. A call is open from the step it is made until its last word
     is out, or until it is cut off, dropped or forgotten; some ten of the 240 kept are. Its fate (GH.fate: its time, once it has its
     turn on the net; what stops it) is told in the step it is decided, for the page's voice and its transcript go by the log, and the rest
     of it (the hands' own working) once a second. One that is over changes no more (216 calls watched for three minutes, no field of
     one after its end), so the whole log is only looked through one call every fourth step, in turn. By its id, never by its place: past 240 the
     oldest goes as each new one comes, every other moves up one, and by its place the whole log was sent again, 110 kB. */
  GH.fate = ['time', 'cut', 'dropped', 'forgot', 'stop', '_place'];
  class KeptCall {
                                                                                                                                                                            
    constructor(x     ) { this.x = x; this.id = x.id; this.time = x.time; this.cut = x.cut; this.dropped = x.dropped; this.forgot = x.forgot; this.stop = x.stop; this._place = x._place; this.c = store(x, 1); }
  }
  function callsDiff(v     , pol     , box     )      {
    if (!Array.isArray(v)) { box.src = box.last = box.open = null; return memberDiff(v, WHOLE, box); }
    const ch        = [], out      = {}, m = v.length;
    /* (a call comes at the end, or is taken back from it, and the oldest goes from the front: the list's ends say whether it is as it was) */
    if (box.src !== v || box.m !== m || m && (v[0] !== box.a || v[m - 1] !== box.z)) {
      const last                     = box.last || (box.last = new Map()), ids        = [], here = new Set     ();
      box.src = v; box.m = m; box.a = v[0]; box.z = v[m - 1]; box.c = undefined; box.sent = 0;      // (sent: the whole's own mark, should it cease to be a list)
      const open             = box.open || (box.open = []);
      for (const x of v) {
        if (!x || typeof x !== 'object') continue;
        ids.push(x.id); here.add(x.id);
        const k = last.get(x.id); if (k && k.x === x) continue;
        const n = new KeptCall(x); last.set(x.id, n); open.push(n); ch.push([x.id, 1, copyOwn(x)]);
      }
      for (const id of [...last.keys()]) if (!here.has(id)) last.delete(id);
      box.open = open.filter((k) => last.get(k.id) === k); out.ids = ids;
    }
    const open             = box.open, now         = cur.time, every = curRK <= 1;
    let n = 0;
    for (let i = 0; i < open.length; i++) {
      const k = open[i], x = k.x, time = x.time, cut = x.cut, dropped = x.dropped, forgot = x.forgot;
      /* (each field of its fate by its own name: most calls have not most of them, and one not there, asked for by a name in a
         variable, is a third of a microsecond. How a call was stopped is a record made once and put on it whole) */
      let f      = null;
      if (time !== k.time) (f || (f = {})).time = k.time = time;
      if (cut !== k.cut) (f || (f = {})).cut = k.cut = cut;
      if (dropped !== k.dropped) (f || (f = {})).dropped = k.dropped = dropped;
      if (forgot !== k.forgot) (f || (f = {})).forgot = k.forgot = forgot;
      if (x.stop !== k.stop) { k.stop = x.stop; (f || (f = {})).stop = copy(x.stop, 1); }
      if (x._place !== k._place) (f || (f = {}))._place = k._place = x._place;
      if (f !== null) ch.push([k.id, 0, f]);
      /* over, as it was just told: no more to be asked each step */
      const over = cut || dropped || forgot || time + x.seconds < now;
      if (over || every || (curStep + k.id) % curRK === 0) callRest(k, ch);
      if (!over) open[n++] = k;
    }
    open.length = n;
    if (every) for (const k of box.last.values()) callRest(k, ch);
    else if (m && curStep % 4 === 0) { const x = v[(curStep >> 2) % m], k = x && box.last.get(x.id); if (k) callRest(k, ch); }
    if (ch.length) out.ch = ch;
    return out.ids || out.ch ? { fleet: out } : NONE;
  }
  /* every field of a call that has changed since it was last looked at whole */
  function callRest(k          , ch       )       { const w = diffv(k.x, k, 'c', 1, null); if (w !== NOCH) ch.push(w.$p ? [k.id, 0, w.$p] : [k.id, 1, w]); }
  function memberDiff(v     , pol     , box     , name         )      {
    switch (pol.how) {
      case 'elements':
        if (Array.isArray(v)) {
          /* each element by its patch against what was kept of it (a lamp whose light flickers sends its light, not
             itself), but for what it leaves to the ghost (pol.leave: a lamp's patch of lit ground) */
          const L = box.c || (box.c = []), set        = [], left = leftOf(pol);
          for (let i = 0; i < v.length; i++) {
            if (i >= L.length) { L[i] = left ? storeK(v[i], left) : store(v[i], 0); set.push([i, left ? copyK(v[i], left) : copy(v[i], 0)]); continue; }
            const w = diffv(v[i], L, i, 0, left); if (w !== NOCH) set.push([i, w]);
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
      case 'grown': {
        if (!Array.isArray(v)) { box.src = null; return memberDiff(v, WHOLE, box); }
        const ver = pol.by ? cur[pol.by] : 0, n = v.length, n0 = box.n;
        if (box.src !== v || box.ver !== ver || n < n0) { box.src = v; box.ver = ver; box.n = n; box.sent = 0; return { w: copy(v, 0) }; }
        if (n === n0) return NONE;
        const set        = []; for (let i = n0; i < n; i++) set.push([i, copy(v[i], 0)]);
        box.n = n; return { e: set, n };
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
        const RL                       = pol.read, IN      = pol.readIn || null, FP      = pol.fields || null;
        /* (7.355) every other field (rest) once a second, what it leaves never; each record's phase for the paces of its
           fields, by its place in the list when first seen */
        const RS                     = RL && pol.restSkip ? pol.restSkip : null, LS                     = pol.leaveSet || null;
        const RK = RS !== null ? Math.max(1, Math.round(pol.rest / curDt)) : 0;
        let ix = -1;
        curName = name || '';
        for (const x of v) {
          ix++;
          if (!x || typeof x !== 'object') continue;
          let L = last.get(x.id);
          if (!L) {
            if (RL) {
              /* the compare compiled for this record's shape as first seen (its keys), kept on its store */
              const CL = compileList(RL, IN, Object.keys(x).join(','), FP);
              L = new CL.Last(); L.$fn = CL.diff; L.$ph = ix;
              for (const k of RL) {
                const y = x[k], s = IN !== null ? IN[k] : undefined, y2 = typeof y === 'function' ? undefined : y, fp = FP !== null ? FP[k] : undefined;
                L[k] = fp !== undefined && fp.how === 'roll' ? rollStore(y2, fp, fp.own) : s !== undefined ? storeIn(y2, s, 1) : store(y2, 1);
              }
              if (RS !== null) { const R      = L.$rest = {}; for (const k in x) { const y = x[k]; if (typeof y !== 'function' && !RS.has(k)) R[k] = store(y, 1); } }
            } else L = storeOwn(x);
            /* whole but for what it leaves, and a roll inside it by its keys (laid by key into the ghost's list: a record
               sent whole after an order on the page changed the ghost's crew keeps each man the ghost's same record) */
            const whole = LS !== null || FP !== null ? copyLeave(x, LS, 0, FP) : copyOwn(x);
            if (FP !== null) for (const k in FP) { const S2 = L[k]; if (FP[k].how === 'roll' && S2 instanceof RollStore) { const key = FP[k].key || 'id'; whole[k] = { $roll: { key, ids: S2.ids.slice(), ch: x[k].map((r     ) => [r[key], 1, copyRec(r)]) } }; } }
            last.set(x.id, L); ch.push([x.id, 1, whole]); continue;
          }
          if (quick) continue;
          let f      = null;
          if (RL) {
            f = L.$fn(x, L);
            if (RS !== null && (curStep + L.$ph) % RK === 0) {
              const R = L.$rest;
              for (const k in x) { const y = x[k]; if (typeof y === 'function' || RS.has(k)) continue; const w = diffv(y, R, k, 1, null); if (w !== NOCH) (f || (f = {}))[k] = w; }
              for (const k in R) if (!(k in x) || typeof x[k] === 'function') { delete R[k]; (f || (f = {}))[k] = DEL; }
            }
          } else {
            for (const k in x) { const y = x[k]; if (typeof y === 'function') continue; const w = diffv(y, L, k, 1, null); if (w !== NOCH) (f || (f = {}))[k] = w; }
            for (const k in L) if (!(k in x) || typeof x[k] === 'function') { delete L[k]; (f || (f = {}))[k] = DEL; }
          }
          if (f) ch.push([x.id, 0, f]);
        }
        if (ch.length) { out.ch = ch; any = true; }
        box.sent = 1;
        return any ? { fleet: out } : NONE;
      }
      case 'roll': {
        /* (7.352) a list of records each kept by its own key (GH.rolls: a place's people by pid), sent as a fleet is: a new
           one whole, its order when that changes, and after that what the page reads of each (pol.read, inside a record
           only what pol.readIn names) every pol.every (every step without it), and every other field once a second, each
           record on its own phase, by its place in the list. A man's day (his station, what he wants, what he is doing for
           the battalion) is read by the page's panels and by the battle's own reports run on the ghost (places.ts
           placeReport, battalion.ts battalionReport, airbase-tower.ts airbaseTowerData), a few times a second; the rest of
           him (his route, his tries, his clock) by nothing the page draws or shows, so is a second late at most and never
           wrong. */
        if (!Array.isArray(v)) { if (box.sent && box.ids === null && same(v, box.c, 0)) return NONE; box.c = copy(v, 0); box.sent = 1; box.ids = null; box.last = null; box.arr = null; box.Ls = null; return { w: box.c }; }
        const key         = pol.key || 'id', last                = box.last || (box.last = new Map()), out      = key === 'id' ? {} : { key };
        let any = false;
        /* Whether the list changed, by its records themselves: a record's own key never changes (a man's pid, a station's
           number), so the same records in the same places are the same keys. Asked of each record by its key, the
           base's 2,353 stations cost 0.4 ms a step before one was looked at. */
        const was               = box.arr || null;
        let moved = !was || was.length !== v.length;
        if (!moved) for (let i = 0; i < v.length; i++) if (v[i] !== (was         )[i]) { moved = true; break; }
        if (moved) {
          const ids = v.map((x     ) => (x && typeof x === 'object' ? x[key] : null)), had = box.ids;
          if (!had || had.length !== ids.length || ids.some((id     , i        ) => id !== had[i])) { out.ids = ids; any = true; }
          box.ids = ids; box.arr = v.slice(); box.Ls = null;
          const now = new Set(ids); for (const id of [...last.keys()]) if (!now.has(id)) last.delete(id);
        }
        const RL           = pol.read || [], IN      = pol.readIn || null;
        const RS              = pol.readSet || (pol.readSet = new Set(RL));
        /* each record on its own phase: what is read of it every RP steps, the rest every RK (a whole number of RP, so a
           record's second always falls on one of its looks) */
        const RP = pol.every ? Math.max(1, Math.round(pol.every / curDt)) : 1, RK = RP * Math.max(1, Math.round(curRK / RP));
        const ch        = [];
        /* what is kept of each record, by its place in the list, made again when the list changes: a new record whole */
        let Ls               = box.Ls;
        if (!Ls) {
          Ls = box.Ls = new Array(v.length).fill(null);
          for (let i = 0; i < v.length; i++) {
            const x = v[i]; if (!x || typeof x !== 'object') continue;
            const id = x[key]; let L = last.get(id);
            if (!L) {
              const CL = compileList(RL, IN, Object.keys(x).join(','));
              L = new CL.Last(); L.$fn = CL.diff; L.$rest = {}; L.$id = id;
              for (const k of RL) { const y = x[k], s = IN !== null ? IN[k] : undefined, y2 = typeof y === 'function' ? undefined : y; L[k] = s !== undefined ? storeIn(y2, s, 1) : store(y2, 1); }
              for (const k in x) { const y = x[k]; if (typeof y === 'function' || (RS.has(k) && (IN === null || IN[k] === undefined))) continue; L.$rest[k] = store(y, 1); }
              last.set(id, L); ch.push([id, 1, copyOwn(x)]);
            }
            Ls[i] = L;
          }
        }
        for (let i = ((-curStep % RP) + RP) % RP; i < v.length; i += RP) {
          const x = v[i], L = Ls[i]; if (L === null || L === undefined) continue;
          let f      = L.$fn(x, L);
          if ((curStep + i) % RK === 0) {
            /* the rest of him, and whole what is read of him in part (his battalion's record, of which the page reads
               whether he sleeps, his guard, his meal and his body's kind and state) */
            const R = L.$rest;
            for (const k in x) {
              const y = x[k]; if (typeof y === 'function' || (RS.has(k) && (IN === null || IN[k] === undefined))) continue;
              const w = diffv(y, R, k, 1, null); if (w !== NOCH) (f || (f = {}))[k] = w;
            }
            for (const k in R) if (!(k in x) || typeof x[k] === 'function') { delete R[k]; (f || (f = {}))[k] = DEL; }
          }
          if (f) ch.push([L.$id, 0, f]);
        }
        if (ch.length) { out.ch = ch; any = true; }
        box.sent = 1;
        return any ? { fleet: out } : NONE;
      }
      case 'calls': return callsDiff(v, pol, box);
      case 'rebake': {
        const serial = v ? (v.serial == null ? 1 : v.serial) : null;
        if (box.sent && box.c === serial) return NONE;
        box.c = serial; box.sent = 1;
        return { rebake: 1, serial };
      }
      case 'fields': {
        if (!v || typeof v !== 'object') { if (box.sent && box.c === v) return NONE; box.c = v; box.sent = 1; return { w: v }; }
        const out      = {}; let any = false;
        /* (GH.timing: each field's part, named member>field, when the member's name is given) */
        const TM = name ? GH.timing : null;
        let j = 0;
        for (const f in v) {
          const x = v[f];
          if ((pol.skip && pol.skip.includes(f)) || typeof x === 'function') continue;
          j++;
          /* a field not named goes as pol.rest says (whole, by its patch, unless it says otherwise); a record with a pace of
             its own (`every`) goes at that pace, each on its own phase, and a plain value every step whatever its pace (a
             look at one costs no more than knowing whether to look). A roll keeps its own pace, record by record. */
          const sub = pol.fields[f] || pol.rest || WHOLE, b = box[f] || (box[f] = {});
          if (sub.every && b.sent && sub.how !== 'roll' && x !== null && typeof x === 'object' && (curStep + j) % Math.max(1, Math.round(sub.every / curDt)) !== 0) continue;
          const t0 = TM ? clock() : 0;
          const d = memberDiff(x, sub, b); if (d !== NONE) { out[f] = d; any = true; }
          if (TM) { const k = name + '>' + f; TM[k] = (TM[k] || 0) + clock() - t0; }
        }
        /* (Already fought) and it has been sent: without that its own pace (`every`) never held, and the smoke, meant to be looked at each tenth, was
           looked at every step */
        box.c = NOCH; box.sent = 1;      // (NOCH: the like of nothing the battle holds, so that a member gone altogether is told)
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
  const OWNCALL = new WeakSet     ();      // the calls of the ghosts' logs that nothing else holds
  function memberApply(g     , holder     , key        , d     , pol     )       {
    /* the ruts first: they come whole, but go into chassis-ground's table, not onto the battle */
    if (pol && pol.how === 'ruts') { if (g.rutLay && d.ruts) g.rutLay(d.c, d.q); return; }
    if (d.fleet) {
      /* the craft were made and put in order before anything was laid (fleetMake); here their fields */
      const a = holder[key]; if (!Array.isArray(a) || !d.fleet.ch) return;
      const K         = d.fleet.key || 'id';
      if (pol && pol.how === 'calls') for (let i = 0; i < a.length; i++) {
        /* (Every word 7.419) the log's calls are the log's own: a call made on the ghost, at its setup or by an order run on the page, is
           held by whoever has it on the air too, and as his next call was laid into what he held it was written over the log's (call 0
           of the base became call 38) */
        const x = a[i]; if (!x || typeof x !== 'object' || OWNCALL.has(x)) continue;
        if (!fresh.has(x)) a[i] = { ...x };
        OWNCALL.add(a[i]);
      }
      const byId = new Map          (); for (const x of a) if (x && typeof x === 'object') byId.set(x[K], x);
      for (const [id, whole, c] of d.fleet.ch) {
        const o = byId.get(id); if (!o) continue;
        if (whole) {
          /* a record new to the ghost (made just now by fleetMake) takes every field; one the ghost made at its own setup
             takes only those the page reads, and keeps the rest as it has them: the same from the same setup, and what the
             page has hung on it (a building's drawn walls) not stripped by a copy that never had them. A roll's record
             takes every field: every field of it is kept up, the rest at its slower pace. */
          if (fresh.has(o) || (pol && pol.how === 'roll')) { fresh.delete(o); for (const k in c) o[k] = lay(g, o[k], c[k]); }
          /* (a list whose every field is kept up, the rest at its slower pace: GH.members.vehicles, all of them, what it
             leaves kept as the ghost has it; the rest is sent from here on only as it changes) */
          else if (pol && pol.restSkip) { for (const k in c) o[k] = lay(g, o[k], c[k]); }
          else if (pol && pol.read) { for (const k of pol.read) if (k in c) o[k] = lay(g, o[k], c[k]); }
          else {
            for (const k in c) o[k] = lay(g, o[k], c[k]);
            /* (a call, and nothing else: an order run on the page says its call there too, and the battle's of that id may be another) */
            if (pol && pol.how === 'calls') for (const k of Object.keys(o)) if (!(k in c) && typeof o[k] !== 'function') delete o[k];
          }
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
  /* (a fleet's field policies, GH.members' `fields`, each set by its own number in the compare's key) */
  const fpIds = new WeakMap                ();
  let fpN = 0;
  const fpId = (FP     )         => { if (!FP) return ''; let n = fpIds.get(FP); if (n === undefined) { n = ++fpN; fpIds.set(FP, n); } return 'fp' + n; };
  function compileList(F          , IN     , shape         , FP      )      {
    const key = F.join(' ') + '|' + (IN ? JSON.stringify(IN) : '') + '|' + (shape || '') + '|' + fpId(FP);
    const had = listCompiled.get(key); if (had) return had;
    const q = (f        ) => JSON.stringify(f);
    /* (each compare's text its own, by a number: the engine keeps what a function has seen with its text, and two of the
       same text could share it) */
    const tag = '/* shape ' + listCompiled.size + ' */\n';
    const Last = new Function(tag + [...F, '$fn', '$rest', '$id', '$ph'].map(f => 'this[' + q(f) + ']=undefined;').join(''));
    let body = tag + 'let row=null,v,c,w;\n';
    for (const f of F) {
      /* (7.355) a field with a policy of its own: its own compare, which knows its store, its pace and a plain value */
      if (FP && FP[f]) { body += 'w=FD(x[' + q(f) + '],L,' + q(f) + ',FP[' + q(f) + ']);if(w!==NOCH)(row||(row={}))[' + q(f) + ']=w;\n'; continue; }
      const rec = IN && IN[f] !== undefined ? 'diffIn(v,L,' + q(f) + ',IN[' + q(f) + '],1)' : 'diffv(v,L,' + q(f) + ',1,null)';
      body += 'v=x[' + q(f) + '];c=L[' + q(f) + '];if(v!==c){if(v===null||(typeof v!=="object"&&typeof v!=="function")){if(v===v||c===c){L[' + q(f) + ']=v;(row||(row={}))[' + q(f) + ']=v;}}' +
        'else if(typeof v==="object"){w=' + rec + ';if(w!==NOCH)(row||(row={}))[' + q(f) + ']=w;}}\n';
    }
    body += 'return row;';
    const fn = new Function('x', 'L', 'diffv', 'diffIn', 'NOCH', 'IN', 'FD', 'FP', body);
    const compiled = { Last, diff: (x     , L     ) => fn(x, L, diffv, diffIn, NOCH, IN, fieldDiff, FP || null) };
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
    /* (Already fought) GH.due: everything looked at in this step, whatever its pace, so that what was last sent is what is (a
       file's key is taken then: fought.ts). */
    const step = ++st.n, dt = GH.due ? 1e9 : this.stepSeconds || 1 / 30;
    const RP = Math.max(1, Math.round(GH.restPlainEvery / dt));
    const RK = RP * Math.max(1, Math.round(GH.restEvery / dt / RP));
    const C = compile(sentHot(), restOf(st, this, RK)), F = C.F, out      = { t: this.time, men: [], sim: {}, n: this.units.length };
    curStep = step;
    if (!st.K || st.dt !== dt || st.K.length !== C.slowPer.length) { st.dt = dt; st.K = C.slowPer.map((p        ) => Math.max(1, Math.round(p / dt))); }
    const K = st.K, stats = GH.stats;
    curK = K; curRK = RK; curRP = RP; curDt = dt;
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
          /* (Already fought 7.407) and what he had not and has not now is no news. One man's one new field had every man's every empty
             one sent again, as nothing for nothing: 420,000 values in a step at 1,733 men, a fifth of a second to lay. */
          if (was && v === undefined) continue;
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
      /* (7.352) A man put out of the battle at its setup (unmanned) or parked asleep in his cot (battalion.ts), and sent
         so, is drawn by nothing and moved by nothing: looked at once a second on his own phase, as the fields the page
         never reads are. The step he comes back his return is seen and he is looked at as any man. 121 of the base's
         571 men at 4 s. Not every man off the field: a crewman or a rider is off it too (editorRemoved), and his place
         goes with his hull every step; a skirmish's crews a step behind were 0.3 mm out on the ghost at half a second. */
      if (u.editorRemoved === true && last.editorRemoved === true && (u.unmanned === true || u.asleepInCot === true) && (step + u.id) % RK !== 0) continue;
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
      const d = memberDiff(pol.how === 'ruts' ? (this.rutCells ? this.rutCells() : null) : this[k], pol, box, k);
      if (d !== NONE) out.mem[k] = d;
      if (TM) { const t1 = clock(); TM[k] = (TM[k] || 0) + t1 - t0; t0 = t1; }
    }
    for (const k of GH.read) {
      if (GH.members[k] || GH.fixed.includes(k) || GH.local.includes(k) || !(k in this)) continue;
      const v = this[k]; if (typeof v === 'function') continue;
      const box = mem[k] || (mem[k] = {});
      const d = memberDiff(v, WHOLE, box);
      if (d !== NONE) out.mem[k] = d;
      if (TM) { const t1 = clock(); TM[':' + k] = (TM[':' + k] || 0) + t1 - t0; TM['(read)'] = (TM['(read)'] || 0) + t1 - t0; t0 = t1; }
    }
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
  /* (and a roll's records inside a member laid field by field: a place's people, in its fields) */
  function fleetMake(g     , holder     , mem     )       {
    if (!mem) return;
    for (const k in mem) {
      const d = mem[k]; if (!d) continue;
      if (d.f) { let o = holder[k]; if (!o || typeof o !== 'object') o = holder[k] = {}; fleetMake(g, o, d.f); continue; }
      if (!d.fleet) continue;
      const K         = d.fleet.key || 'id';
      let a = holder[k]; if (!Array.isArray(a)) a = holder[k] = [];
      const byId = new Map          (); for (const x of a) if (x && typeof x === 'object') byId.set(x[K], x);
      if (d.fleet.ch) for (const [id, whole] of d.fleet.ch) if (whole && !byId.has(id)) { const o      = {}; o[K] = id; fresh.add(o); byId.set(id, o); }
      if (d.fleet.ids) { a.length = 0; for (const id of d.fleet.ids) { const o = byId.get(id); if (o) a.push(o); } }
      /* (7.355) and a roll's records new in one of them (a new vehicle's crew, a man come aboard), made and listed before
         anything is laid: a man made this step whose person is one of them (crewmen.ts) names it, and the men are laid
         first. Their fields come with the member (layRoll, by key into these). */
      if (d.fleet.ch) for (const [id, , c] of d.fleet.ch) {
        const o = byId.get(id); if (!o || !c || typeof c !== 'object') continue;
        for (const f in c) {
          const r = c[f] && typeof c[f] === 'object' ? c[f].$roll : undefined; if (!r || !Array.isArray(r.ids)) continue;
          const RK         = r.key || 'id'; let t = o[f]; if (!Array.isArray(t)) t = o[f] = [];
          const have = new Set     (); for (const x of t) if (x && typeof x === 'object') have.add(x[RK]);
          /* (one held elsewhere too: the ghost's record of that id if it has one, wherever it was) */
          const held = GH.held.some((h     ) => h[0] === k && h[1] === f) ? k + '>' + f : null;
          for (const id2 of r.ids) if (!have.has(id2)) { const was = held !== null ? heldFind(g, held, id2) : undefined; const n      = was || {}; n[RK] = id2; t.push(n); }
        }
      }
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
  /* What the ghost works out for itself from what was laid (a member's policy names the battle's own method for it, laid:
     the lamps' light on the ground), told whether any of that member was. Not while steps are laid in passing, on the way
     to another moment of a file (GH.passing: fought.ts): once, when it is there, told that all of that moment is laid. */
  let WORKS                  = null;
  function workOut(g     , mem     , now         )       {
    if (WORKS === null) WORKS = Object.keys(GH.members).filter((k        ) => GH.members[k].laid);
    for (let i = 0; i < WORKS.length; i++) { const k = WORKS[i], f = GH.members[k].laid; if (typeof g[f] === 'function') g[f](mem === true || !!mem && k in mem, now); }
  }
  GH.passing = false;
  P.ghostSettled = function (           now          )       { workOut(this, true, !!now); };
  P.ghostApply = function (           D     )       { applies++;
    for (const row of D.men) {
      if (this.units[row.id]) continue;
      while (this.units.length < row.id) this.units.push(null);
      this.units[row.id] = this.soldier(row.id, row.team, row.x, row.y, row.weapon, row.squad);
    }
    fleetMake(this, this, D.mem);
    for (const row of D.men) {
      const u = this.units[row.id];
      for (const f in row.f) u[f] = layField(this, u, f, row.f[f]);
    }
    for (const k in D.sim) this[k] = live(this, D.sim[k]);
    if (D.mem) for (const k in D.mem) memberApply(this, this, k, D.mem[k], GH.members[k] || WHOLE);
    if (!GH.passing) workOut(this, D.mem, false);
    if (!GH.passing && this.beamsNow) this.beamsNow();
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
    if (t.all) { SENT.delete(this); return; }      // (Already fought) and at what paces it was told: it is told from now on as if never before
    if (t.men === true) st.men.clear();
    else if (Array.isArray(t.men)) for (const id of t.men) st.men.delete(id);
    if (t.sim === true) { for (const k of Object.keys(st.sim)) st.sim[k] = FORGOT; }
    else if (Array.isArray(t.sim)) for (const k of t.sim) st.sim[k] = FORGOT;
    if (st.mem && t.mem === true) { for (const k of Object.keys(st.mem)) delete st.mem[k]; }
    else if (st.mem && Array.isArray(t.mem)) for (const k of t.mem) delete st.mem[k];
    if (st.mem && t.fleet) for (const k in t.fleet) { const box = st.mem[k]; if (box && box.last) { for (const id of t.fleet[k]) box.last.delete(id); box.Ls = null; } }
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
    /* a member as its policy keeps it up (NONE: not dumped) */
    const dumpOf = (v     , pol     )      => {
      if (pol.how === 'z') return v && v.c ? { n: v.n | 0, cols: Object.fromEntries(Object.keys(v.c).filter((c        ) => ArrayBuffer.isView(v.c[c])).map((c        ) => [c, Array.from(v.c[c].slice(0, c === 'ctrl' ? v.c[c].length : Math.min(v.n | 0, v.c[c].length)))])), dead: copy(v.dead, 0), gone: copy(v.gone, 0), deathT: copy(v.deathT, 0) } : null;
      if (pol.how === 'elements' && pol.leave && Array.isArray(v)) return v.map((x     ) => copyK(x, leftOf(pol) ));
      /* (a call's fate, that is told as it is decided; the whole of it at level 2) */
      if (pol.how === 'calls' && lv < 2 && Array.isArray(v)) return v.map((x     ) => ({ id: x.id, text: x.text, ...Object.fromEntries(GH.fate.map((f        ) => [f, copy(x[f], 1)])) }));
      if (pol.how === 'fields') {
        if (!v || typeof v !== 'object') return copy(v, 0);
        const sub = (f        ) => pol.fields[f] || pol.rest || WHOLE;
        return Object.fromEntries(Object.keys(v).filter((f        ) => !(pol.skip && pol.skip.includes(f)) && typeof v[f] !== 'function'
          && !(lv < 2 && sub(f).unread && v[f] !== null && typeof v[f] === 'object')).map((f        ) => [f, dumpOf(v[f], sub(f))]));
      }
      if ((pol.how === 'fleet' || pol.how === 'roll') && Array.isArray(v)) {
        /* a list whose reads were mapped: what the page reads of each, as that is all that is kept up after its first sight
           (a roll's every field, at level 2: the rest is kept up too, a second late at most) */
        const RL                       = pol.read, IN      = pol.readIn || null, key         = pol.key || 'id', FP      = pol.how === 'fleet' ? pol.fields || null : null;
        return v.map((x     ) => {
          if (!x || typeof x !== 'object') return x;
          if (!RL || (pol.how === 'roll' && lv > 1)) return copyOwn(x);
          const o      = {}; o[key] = x[key];
          for (const f of RL) {
            const y = x[f], s = IN !== null ? IN[f] : undefined, fp = FP !== null ? FP[f] : undefined;
            o[f] = typeof y === 'function' ? undefined : fp !== undefined ? dumpField(y, fp, lv) : (s !== undefined ? copyIn(y, s, 1) : copy(y, 1));
          }
          /* (a fleet's rest, at level 2: kept up too, a second late at most; not what it leaves to the ghost) */
          if (lv > 1 && pol.how === 'fleet' && pol.restSkip) for (const f in x) { const y = x[f]; if (typeof y !== 'function' && !pol.restSkip.has(f)) o[f] = copy(y, 1); }
          return o;
        });
      }
      return copy(v, 0);
    };
    for (const k in GH.members) {
      const pol = GH.members[k];
      if (pol.how === 'rebake' || pol.how === 'ruts') continue;
      mem[k] = dumpOf(this[k], pol);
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
