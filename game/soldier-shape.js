/* GENERATED from src/soldier-shape.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Tempo 5.1 — the fields a man comes to carry, declared when he is made (sim.js `soldierShape`).

   sim.js says why: an object that gains its fields piecemeal, or has one redefined, can stop being a fixed layout to
   the JavaScript engine and become a table searched by name on every read. This list is what the battle's files
   hang on a man between his first step and his last — kit, wounds, heart, eyes, his section's plan for him —
   gathered from eight kinds of battle and kept in the order the fields first appear. It is a declaration for the
   engine, not a schema: a field missing from it still works, only stored a little further off, and
   test-tempo-51.cjs names any field men carry that is not on it. Declaring one costs eight bytes a man. */
(function(){
'use strict';
const shape=CinderSim.Simulation.soldierShape;
if(!shape)return;
if(!shape.later)shape.later=[];
shape.fields.push(...`
  role squadType medical charges smokeCharges cooldownPlan vitals wounds dead incapacitated reactionUntil
  stanceOrder brain weaponId reserveRounds burstRemaining aimTarget aimReady reloadUntil spotted magazines
  spareMagazines ammoState person dragging draggedBy treating careAt stabilised carryMethod carryPartner
  carryingFor carried liftUntil activeSlot paceOrder pace impactHistory sidearm commandRole rank radioBattery
  grenadeLoad grenades melee flareKit injury kitIssued faction armour _carrierC headgear nightSight kitRoll manual
  manualUntil commitUntil fireteam slot slotMoved plan reason tacticalRole wasPosture _was _grove _rmT _rmX _rmY
  _rm postCareOn groundSpeed _dangerHurt torch _heart bpm bpmWhy bpmWork bpmPeak injuryCareAt lastPerception
  bodyCheckAt escapeFrom slotPace rush tacticalGoal fireAt conserving _adapt _adaptAt _lookAt _lookRel _look
  _lookOff _bodyLook _lookKind lastPosition progressAt boundTo coverAt crouchAlong slotPathAt reportAt
  coverCheckAt _lcT _lc _stim coverDown cornerPlan _maskedSince _lineClear _aimPoint _aimPointAt _shotTarget aimPoint _turnTo
  _turnUntil braced crackAt shotAtAt _crackSeen blind lean leanX leanY radio lastRouteAt errand peek peekSpot
  everInContact _aimZ _hold _aimX _aimY fouling _masked barrelHeat treatTier treatWound treatUntil grenadeAt
  throwUntil leanTo lastImpulse lastDamageSource lastHit bleedUncontrolled flinchUntil flinchLean pinned pinnedAt
  crawlCheckAt exposedRun primaryWeapon stowedAt trippedUntil tripHeld maskedUntil maskedPosture armourDefeated
  armourLog armourStops corpseKnownTeams body fellAt fallenAngle downAt downReason downAtPlace shyAt stunUntil
  casualtyMove hide hideSince woundCoverAt triage selfCareAt selfCare errandRouteAt dragTo dragRoute fixationUntil
  diedAt downUntil personPauseAt smokeRun rejoining nextBuild deafUntil zombie zhp zhpMax rewarded aggression
  aftermathHold secureAt withdrawing withdrawAt withdrawnOff editorRemoved
  holdFace weaponUp fireMode fireBurst burstShot _fatWas
  _dice physique
`.trim().split(/\s+/));
/* Weight 6.1: the fields the 6.1 streams hang on a man, declared here once, ahead of them (PLAN-61 Appendix A), so
   that no stream edits this file and a man's layout does not change from stage to stage. Declaring a field gives
   it as undefined until it is written, which is what reading a field never written gives, so a battle is the
   same battle to the last bit (sim.js). `body`, `_crackSeen`, `aimReady`, `shotAtAt` and `crackAt` are above. */
shape.fields.push(...`
  _vx _vy _ph _pw _lcap _lcapAt _lx _ly _ax _ay _gait _stride _strideHz _locoPower _V _Vkey _placedAt _slotV _gbId _gbT
  motor
  _tickAt _bodyNow _bodyNext _hTg _hSig _kUp _kDn _cpH _trip _tripE _tripN _airE _airN _prAcc
  ear _startleAt _startleMag
`.trim().split(/\s+/));
/* Reckoning 6.7.2: the raise released (melee-contact.js), what he covers and how he carries (reckon.js), whether an operator
   walks on (extraction.js). */
shape.fields.push(...'_rrAt coverZ _coverSeen rkUp _rkMount _opGo _rkFace'.split(' '));
/* Hands 6.7.2 (hands.js): the act in his hands, where each item is, the weapon he will not use against a kind, his
   eyes on his hands, and when he last chose and saw. */
shape.fields.push(...'hands _handsHeld _handsBar _eyesDown _hcAt _lastSeenAt _lastKind _handsAt'.split(' '));
/* Kit 6.7.3 (kit.js): what the battle did not track before (his knife, spade, first-aid kit and tourniquets, a gun he
   took up or let fall), and a bayonet fixed by an act. */
shape.fields.push(...'kit bayonetFixed'.split(' '));
/* Fixes 6.7.5: what a man who comes to grips carries (melee, grapple, the walk-back, bites and screams). Since 6.7.4 an
   engineer fights with the gun in his hands and comes to grips more; two in the survival battle took on so many of
   these undeclared that the engine stopped treating them as fixed layouts (test-tempo-51). */
shape.fields.push(...`
  _mpic _wdR _llT _ll _mqAt _mdc _zfp meleeIntent _wdFear wdLeg wdBack aimFor lastShotAt lastShotPos _mf _mcN _bp mbal
  _mfBent wdStopUntil cqc _shoutAt _grArm _grF _grNext _grN _grActN _grAct bitePart _inN lastBite exposure _scrAt
  facilityWork switchUntil lastBurstNear _aimAt _msAimFor _msWay _mmStep _mmParry _bladeWet`.trim().split(/\s+/));
/* The Parish 7.0 (F, coast-fights.js and coast-after.js): who a man is in an Old Coast fight, his way out, what he carries
   (u.carry in Remains' shape; listed once whichever lands first), and the route he takes out. */
for(const f of 'coast coastLeave carry _coRoute'.split(' '))if(!shape.fields.includes(f))shape.fields.push(f);
/* Asked once 7.9.1 (reorganisation.js): when a man crossing to his new section may next be given a route to it. */
if(!shape.fields.includes('rejoinRouteAt'))shape.fields.push('rejoinRouteAt');
/* When he last went down behind cover (ai-soldier.ts, read by hands.ts): stamped the first time he does, so a man who
   had not yet done so had a layout of his own (test-layout-7402, found 2026-12-08). */
if(!shape.fields.includes('coverDownAt'))shape.fields.push('coverDownAt');
/* From life 7.336 (locomotion.ts stepPosture): how hurried the change of posture he is making is, 1 at the quickest he
   does it and 0 at a man's own time over it. The drawing reads it (from-life.ts); nothing in the battle does. */
if(!shape.fields.includes('_pq'))shape.fields.push('_pq');
/* From life 7.336 (locomotion.ts roundFallen): which way round a man lying in his way he goes (1 or -1), or that there is
   no way round and he steps over him (2); 0 until weighed. */
if(!shape.fields.includes('_gbWay'))shape.fields.push('_gbWay');
/* By stream, for the test that each new man carries every one of them as a field of his own (test-frame-61.cjs). */
shape.reserved61={
 move:'_vx _vy _ph _pw _lcap _lcapAt _lx _ly _ax _ay _gait _stride _strideHz _locoPower _V _Vkey _placedAt _slotV _gbId _gbT'.split(' '),
 motor:['motor'],
 physio:'_tickAt _bodyNow _bodyNext _hTg _hSig _kUp _kDn _cpH _trip _tripE _tripN _airE _airN _prAcc'.split(' '),
 ears:['ear','_startleAt','_startleMag']
};
/* Speed 7.3, move (sim.js, S.speedMove.layout): what the list above had fallen behind on, declared only with the switch
   on, so that switched off a man is made as 7.2 made him. Gathered from 18 battles (the proof set and a dozen more: the
   landings, the house, the trench, the night, the siege, 1 km), in the order they were first seen: the muzzle's record
   and the wire's (_mf*, _mw*, _mk*), the stoppage and the ammunition run, the drone kit, the plate, the radio, the
   crew's route, the infected's bodies, the craft and the bangalores of a landing, the flares and the lamps, the bodies
   fetched. A name missing here still works; it only costs the speed. */
shape.later.push(...`
  _mfAt _mwAt _mwFirst _mkRec _mfShot stoppage mk _mwRelay weaponOverrideUntil personCoverAt ammoSeekAt ammoReported
  ammoReportAt buildSite thermalPoncho airGuard droneShotgun droneDetector jammer droneGun droneCrew attached
  radioDeadUntil crewRouteAt carryTrail droneKnown pairRepathAt zrow zlegs staggerUntil zcrawl zb bal _khit _zpx _zpy
  _zpt lessons lessonLog meleeAt _grR mounted aboardHost bangalores embarkedUnit landingCraft _mineLast truckLook
  mineTrail heldPath landedAt sand atCcp dazedCoverAt broken formation thrown workAside drowning flareFreeze lampTarget
  lampUntil flareAt bodyFetchBy bodyCarry turnedAt zEntered _burst _burstDone
`.trim().split(/\s+/).filter(f=>!shape.fields.includes(f)));
/* (Contact 7.74) the way the walker lost against a box this step, for contact.ts at the step's end */
shape.later.push(...'_bump goThrough'.split(' ').filter(f=>!shape.fields.includes(f)));
/* (The trial) a mark at a known distance he is told to fire at (sim.ts, weapons.js); his place on the trial's course */
shape.later.push(...'longShot trialMan'.split(' ').filter(f=>!shape.fields.includes(f)));
/* One layout 7.40.2: what the editions since 7.3 hung on a man without declaring it, so that the list had fallen behind
   again: the effort he puts into his going, the fit of his weapon, the muzzle's flash and its record, the radio's word
   (contact, said, pending, told), what he knows of the fallen and the crowds, his cries, a pinned man's lie-up, a frozen
   man, the gunships' watch, the crowd he is in; a civilian's own, a crewman's seat and dress, a machine's frame, the
   trades' roles, kit and blood, the special forces' phases, a jumper in the air, a man swimming. In the evacuation of an
   overrun town at 120 men the soldiers had 22 layouts at two seconds and 46 by two minutes, and the battle stepped half
   as fast for it (UPDATE-LAYOUT-7402.md). Gathered from 18 battles (the proof set, the evacuation, the trades', the
   river and the lift, the landings, 1 km), in the order first seen. */
shape.later.push(...`
  _effortW fit _mzAt _muzzle knowDown _radioContact _unseenAt cries _radioSaid _cry _radioPend _toldAt _lieAt frozen
  frozenAt alert rotorLookAt rotorSeen rotorAim _under _kcrowd _kd _zcrowd _zcrowdS crowds crowdsT know _vicPace
  unmanned civilian vip meleeArm roeOrder civ routine _mmCornT _mmCornV _mmCorn bittenAt turned risen proneAfterThrow encounterHold
  _seek careSkip primaryBroken
  _msDice crewDress kitRole crewOf seat resupplyAt careNeedless careNeedlessAt aidPostOverride airDecided airUntil
  postCareUntil boardClear riverJob rotorSeat isCommander aaKind aaTubes aa mech series form mb liftCell corneredDecision
  liftJob liftN trade tradeRole tradeGuns tradeTube tradeMed tradeBlood tradeJob tradeSurvivor sofDrawn sofPhase sofFrom
  tradeHost infuser warmer tradeFoe tradePost heliborne tradeBloodLook tradeBloodFor tradeBloodRoute sofLineTries
  sofLineKind sofTxaNow suppressor tradeOptic covert _tw _obsAt _obsN reactAt wentFirm routeAt routeFor noRouteUntil
  stuck tradeCivilian noFirearm boundMoving boundUntil tradeObj tradePlatoon airborneReserve inAir jump rallyUntil
  swimming repairing cause drowned
`.trim().split(/\s+/).filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Dig in 7.56) a man of a work party (sandbags.ts: the job he works, the bag he fills for it); (Tailgate 7.58) a man
   working in a lorry's bed (unload.ts: where he stands in it and the floor under his feet); (Heavy things) what his left
   hand holds when each hand has one (handle.ts carry2) */
shape.later.push(...['workParty','partyFill','inBed','carry2','pairJob'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Through the glass 7.345) the binoculars he carries (attach.ts binosOf: a kind's key, null for none) */
shape.later.push(...['binos'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (On sight 7.395) the man he stopped to fight and when (ai-soldier.ts contactThreat) */
shape.later.push(...['contactWith','contactAt'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (On sight 7.395) a wounded enemy held at gunpoint (covered.ts): on the man covering, whom, since when, his last think on
   it and how he holds his weapon; on the man covered, by whom and when, when he was last seen at his wounds, and the call */
shape.later.push(...['coverOn','coverAt','coverSince','coverHold','coveredBy','coveredAt','coverSeenAtWork','coverCall'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (cold.ts) the pace of his clotting in the cold (the lethal triad; trades.ts clotWounds reads it): written the first time
   a man is cold enough, and undeclared it gave that man a layout of his own (the woodland skirmish, about 102 s; found
   2026-12-20). Undefined until then, as cold.ts and trades.ts test for. */
shape.later.push(...['coldClot'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (The halter 7.330) the Foundry's halter on his head (halter.ts): the drone's id while it is on him, and the record of
   what it has done to him */
shape.later.push(...['halter','haltered'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Breaking trail) a man walking in snow (trail.ts): the terrain factor of his last step there, and his steps counted
   (which foot) */
shape.later.push(...['_snowEta','_snowFeet','_snowWade'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Over the snow 7.281) his unit's snow kit and whether it is on (oversnow.ts), what his ski tracks cost him to press
   (trail.ts), and the ski law's price of a slope for his route search, kept for the step (oversnow.ts) */
shape.later.push(...['snowKit','_skiR','_skiSlope','_skiSide','_zig'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Footing 7.282) how he stands on steep ground (walking or with his hands down: steep.ts), his crampons and axe, and his
   steps counted for a slip */
shape.later.push(...['_foot','climbKit','_footStep'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (In and out) a man climbing in at an aircraft's door: by which door, from when, and when he was aboard (rotors.ts
   rotorBoardAtDoor) */
shape.later.push(...['doorIn','board','_wayPick','wayPost'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Raise 7.124) how far up his weapon is, and when a refused shot last asked for it up (raise.ts); the man he has no line to (operations.js shoot) */
shape.later.push(...['raise','raiseV','raiseAsk','noShot'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (The range) the gun in his hands as a thing of its own, on its way between a bench and his hands, the magazine in his
   support hand, the gun he last laid down, live rounds he has thrown out (guns.ts); a man of the range and his part there,
   a frame walking the range's course (firing-range.ts) */
shape.later.push(...['gun','gunMove','gunHand','gunLaid','gunLive','sightHand','rangeShooter','rangeNco','rangeRole','rangeFrame'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Using it 7.233) the empties in his dump pouch, when he found his pouches empty with magazines in his pack, his pack off
   his back (a seat's stow, or the ground: kit-use.ts) */
shape.later.push(...['dumped','magsWanted','packOff'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Found 2026-12-10, measuring the battle on its own core) what a base's men and a man's watch had hung on him undeclared:
   his watch's chime (beeps.ts), the base's life, bed, kit, crew and tubes (camp.ts, life.ts, tubes.ts) and his next
   resupply (ammunition.ts). In the 906-man battle with a base they split the men into 8 layouts by 1.5 s; one side's
   watches alone split the army in two, 408 and 404. */
shape.later.push(...['_watch','lifeState','resting','campId','campBed','campKit','onTube','campCrew','supplyAt'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Found 2026-12-13, measuring the base on its own core) what a place, its battalion and a helicopter hang on a man: his
   pid at the place and his id in the campaign (places.ts), whether he is asleep in his cot and the arms kept for him
   while he lives there (battalion.ts, armoury.ts, life.ts), and the helicopter he crews, his part in it and his seat
   (inseat.ts, ejection.ts). At the base (571 men) they split the men into four layouts by 4 s, the most the engine
   reads by one guess at a field's place before it looks each up by its name. */
shape.later.push(...['placePid','campaignId','asleepInCot','lifeArms','rotorCrewOf','crewRole','rotorSeated'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Green light 7.354) a jumper: the life preserver worn for a drop near deep water (paratroopers.ts), and, since a man
   who comes down in a river is the water's in any battle, the water's own records of him (cold.ts: the swimmer, what
   the cold has done to him, and when his kit went into it) */
shape.later.push(...['lpu','swimmer','cold','ditchedAt'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Long way down) a man high in thin air: his oxygen bottle and the dose the height has given him (thin-air.ts);
   and a dropped vehicle's crewman, the load he is making for (paratroopers.ts) */
shape.later.push(...['oxygen','hypoxia','dropCrewFor'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (The face 7.365) an airman out of his aircraft (ejection.ts): what he flew ('jet-west', 'jet-east', 'rotor'), whose
   flight helmet he still wears (helmets.ts), and the aircraft he left */
shape.later.push(...['airman','ejectedFrom'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Long way down) what getting into a vehicle hangs on a man: the vehicle he makes for and until when he is getting in,
   when his way to its door was last found, the nearest he has come and when, whether he has tried, and the door he
   was given (embark.ts, mounts.ts); the door he is bound for at a helicopter (boarding.ts); and what a dead man's
   blood has still to give the ground (ground-marks.ts). Each was hung on him undeclared, and the men who had got in
   anywhere went to a layout of their own. */
shape.later.push(...['mountTarget','embusUntil','embarkRouteAt','embarkBest','embarkBestAt','embarkTried','embarkDoor','boardDoor','postmortemSeep'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Flesh and bone) whether the battle holds a solid body for him (flesh-men.ts): 1 held to his plan, 2 off his feet
   and free, when his place and his height are his body's. */
shape.later.push(...['_solid'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Each hand) his own two hands, each where it is and what it holds, and the eye they are placed from (grips.ts) */
shape.later.push(...['ownHands'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Over the top 7.394) what his solid body was moved by while he goes over something (flesh-men.ts publishCross) */
shape.later.push(...['_tvb'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Gunsmoke 7.405) his barrel (barrels.ts): how hot it was (C) and when, which gun it is on, the gun he had before it, and a
   machine gun's spare */
shape.later.push(...['barrelC','barrelAt','barrelOf','barrelOff','barrelSpare'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* (Small things in the hand) the throw he is making (throwing.ts throwBegin): hung on him undeclared since The throw 7.205 */
shape.later.push(...['throwing'].filter(f=>!shape.fields.includes(f)&&!shape.later.includes(f)));
/* And the battle's own: the fields the battle gains as it is fought (its caches, its indexes, its counters, the
   systems made at their first use), from the same 18 battles. sim.js declares each the battle has nowhere yet, on
   itself or its prototype, as its making ends. */
CinderSim.Simulation.battleShape=`
  planAt armorManual inStep _bodyBegun _bodyStep _bodyDt _bodyDelta _bodyRings coverage _ilBaked interiorLight
  _sightNext _sightLines _picView _fixtures _ccStamp corpseCheckAt _vehiclesSeated _reliefPack _reliefMax _crushing
  _planForced _flankOptions _perceiver _covertCache _sightPart _sightFrom _sightTo _hullsSeparated _zlist _zlistT _bay
  _aidCache _stanceAt _dangerAt forceRatio _genHum _noise _mishapMinute _birdThink _flagLook _regLook _losHints
  _losHintRow _lastDt _lk _tvS _travAsk _stepGrids _stepVersion _folStamp _groundFields _tails _indoorsIx _kitShotAt
  _menIndex loudAt _caseSeed segmentRing _fosStamp smokeField _plateSaid _danger _cqbCallN _cqbQ _soundAcc _cqbReports
  _mwRelayed _groundSpent _eyeViews _navAvoid _injurySeed _kitAsk _handsBusy _handsAway _bodySeed _groundWeight
  groundItems _giN _arcRanks damageSource _burstPostures foliageLook airWatched crewFireAt _ilTorchAt _airStance _horde
  hordeCap _wdFearK _wdFearT _hordeNear _mmHeldT _mmHeld cqbHouseRun _civRulesAt _civRules _zActive _livingHeap _soundB
  meleeLog _mc _mcNear _bodyActive _mlPend _mmCap _gr _mcNow _mbActive _zBodySeed _woundCtx _exposed _pathCell
  deadCoverCount broken _lvSerial _loadSeed treesFelled tideVersion injuryUse _birdLogged hordeTuning _zRunners
  _zBursts _zRupNear _zRuptures _edits _navGrids _navVersion _kept _emplacements _fireIndex decks motorway _doorsAwake _wayMen _doorNoise
  _sward _coastAt hullCrewStats
  _grewLog _grewFor
  _grippers _itemBodies _jugglers _throwers
  _firePace
  fieldPlots lie lieFields
  grounds rockBeds rock
  arena scenery floors
  airEvents _airEventN _washLee
  firingRange rangeTargets rangeStrikes _gunN _magN
  _kitUse _packCall
  _mateHands
  _parked parkedSprung
`.trim().split(/\s+/);
})();
