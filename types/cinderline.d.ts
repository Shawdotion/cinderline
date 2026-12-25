/* The names Cinderline's scripts hand each other through the global object, as far as the TypeScript sources use
   them. Most of the game is still JavaScript, so most of these start loose (`any`) and tighten as the file that
   defines each one becomes TypeScript. A file in src/ is a script, not a module: its top level is shared, so every
   file keeps its own names inside a function, as the JavaScript files do. */

/* CommonJS, as Node gives it when a test loads a game file by name; absent in the page, so always tested first. */
declare var module: { exports: unknown };
declare function require(id: string): any;

/* The deterministic maths kit (dmath.js): the battle's transcendentals, the same bits in every engine. */
interface CinderDMathKit {
  ln(x: number): number; log10(x: number): number; exp(x: number): number; expm1(x: number): number;
  sin(x: number): number; cos(x: number): number; tan(x: number): number; atan(x: number): number;
  atan2(y: number, x: number): number; acos(x: number): number; tanh(x: number): number; cbrt(x: number): number;
  pow(a: number, b: number): number; hypot(...v: number[]): number; sqrt(x: number): number;
  [name: string]: any;
}
declare var CinderDMath: CinderDMathKit;
declare var CinderDSort: any;

/* The battle (sim.js). */
declare var CinderSim: any;

/* The engine (src/engine.ts). */
declare var CinderEngine: any;

/* What materials are (src/materials.ts): one frozen row per material, and the questions rules ask of it. */
interface MaterialRow {
  readonly id: number; readonly name: string; readonly noun: string;
  readonly density: number; readonly strengthMPa: number; readonly faceMPa: number; readonly deflectSin: number;
  readonly tensileMPa: number;   // (Both sides) its strength in tension, the weak way (materials.ts)
  readonly porosity: number; readonly youngGPa: number; readonly lossFactor: number;
  readonly build: string; readonly skin: string | null; readonly sight: string;
  readonly resistPerM: number | null; readonly sheetT: number | null; readonly vehicleT: number | null;
  readonly timber: boolean; readonly oldResist: number | null; readonly color: string;
  readonly fire: { readonly ignite: number; readonly fuel: number; readonly spread: number } | null;
  readonly fireTimber: { readonly ignite: number; readonly fuel: number; readonly spread: number } | null;
  readonly burningNoun: string | null; readonly stopsFrags: boolean; readonly pieceKg: number | null;
  readonly masonry: boolean; readonly voice: string; readonly voiceAlt: string | null; readonly sources: string;
}
interface CinderMaterialsKit {
  rows: readonly MaterialRow[]; DEFAULT: MaterialRow;
  model: { on: boolean; k: number; bulletRho: number; rifleJ: number; tally: null | ((o: any, outcome: string, vn: number, v: number) => void) };
  row(name: string | null | undefined): MaterialRow;
  of(o: { material?: string } | null | undefined): MaterialRow;
  face(o: { material?: string; partition?: boolean }): MaterialRow;
  through(o: any, m: MaterialRow, hit: { axis: string }): number;
  perMetre(m: MaterialRow): number;
  deflects(m: MaterialRow, vn: number, v: number): boolean;
  deflectV(m: MaterialRow): number;
  derivedPerM(m: MaterialRow, v: number): number;
  isTimber(o: any): boolean;
  believedLeft(sim: any, know: number, a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }, E: number): number;
  threatEnergy(sim: any, u: any, threat: any): number;
  coverKnow(sim: any, u: any): number;
  legacyMAT(): Record<string, { resist: number; color: string }>;
}
declare var CinderMaterials: CinderMaterialsKit;

/* Smoke as a field (src/smoke-field.ts), its billows (src/smoke-billows.ts) and the battle's use of it (src/smoke.ts). */
declare var CinderSmokeField: any;
declare var CinderSmokeBillows: any;
declare var CinderSmoke: any;

/* The battle off the main thread (Seed 7.1): the snapshot tables (src/snapshot.ts) and the page's link to a battle
   worker (src/battle-link.ts). */
declare var CinderSnapshot: any;
declare var CinderLink: any;

/* The page's own view (game.js): top-level lets, so names in the global scope but not properties of window. Absent in a
   worker and under Node, so always tested with typeof first. */
declare var W: number;
declare var H: number;
declare var unproject: (x: number, y: number) => { x: number; y: number };
/* What a click is at, on the map or through a man's eyes; null for the sky (battlefield-ui.ts) */
declare var clickPlace: (x: number, y: number) => { x: number; y: number } | null;

/* The rest of the page's own state (game.js: one `let` line of them, and simRate), read by the drawing (src/gl-world.ts)
   and first person (src/pov-control.ts). Top-level lets again, so absent in a worker and under Node. */
declare var sim: any;
declare var ctx: any;
declare var paused: boolean;
declare var debug: boolean;
declare var selected: any;
declare var zoom: number;
declare var rotation: number;
declare var pan: { x: number; y: number };
declare var last: number;
declare var acc: number;
declare var frameMs: number;
declare var simMs: number;
declare var simRate: number;
declare var pointer: any;
declare var drag: any;

/* The page's flat drawing: game.js's top-level functions, which district.js replaces with its own of the same names
   when it loads (so each is a variable that can change, not a fixed function), and the district's own state. */
declare var project: any;
declare var scale: any;
declare var line: any;
declare var plane: any;
declare var label: any;
declare var soldier: any;
declare var visible: any;
/* game.js (Word of command 7.380): ours(team), a side the player holds; seesAll(), watching or holding both. Read by the
   interface's filters: tactical-ui, gl-world, command-ui, operation-controls, ux-sections, pov, pov-control. */
declare var ours: any;
declare var seesAll: any;
declare var drawTank: any;
declare var drawMini: any;
declare var effects: any;
declare var paths: any;
declare var terrain: any;
declare var render: any;
declare var palette: any;
declare var onScreen: any;
declare var districtKey: string;
declare var districtKeyOf: any;
declare var districtDecor: any;
declare var districtTrees: any;
declare var districtVehicle: any;
declare var districtTexture: any;
declare var rebuildDistrict: any;
declare var sectorShown: any;
declare var biomeColour: any;
declare var appendTacticalEntries: any;
declare var drawTransport: any;
declare var blastShake: any;
declare var drawBlastFX: any;
declare var ring: any;

/* Kits the scripts publish on the global object and these files read by name. */
declare var CinderAir: any;
declare var CinderFlight: any;
declare var CinderKick: any;
declare var CinderOptics: any;
declare var CinderClouds: any;
declare var CinderInspect: any;
declare var CinderRagdoll: any;
declare var CinderKitDraw: any;
declare var CinderDrawLayers: any;
declare var CinderZDraw: any;
declare var CinderBoxGeom: any;
declare var CinderMeleeFigure: any;
declare var CinderPOVControl: any;
declare var CinderParts: any;
declare var CinderBurstPart: any;
declare var CinderVmParts: any;
declare var CinderGLCore: any;
declare var CinderGL: any;
declare var CinderPOV: any;
declare var CinderViewmodels: any;
declare var CinderTween: any;
declare var CinderThread: any;
declare var CinderTape: any;
declare var nextRoundAt: number;   /* operation-controls.ts: when the loop starts the next battle, and which this is */
declare var roundNumber: number;
declare var CinderFought: any;
declare var CinderFoughtUI: any;
declare var CinderPoseCarry: any;
declare var CinderFromLife: any;
declare var CinderFromLifeData: any;
declare var CinderGroundKind: any;
declare var CinderGore: any;
declare var CinderLiving: any;
declare var CinderDisplay: any;
declare var CinderPrecip: any;
declare var CinderActions: any;
declare var CinderHeat: any;
declare var CinderTrailWindow: any;
declare var CinderAtlasTime: any;
declare var CinderCloudLook: any;
declare var CinderSky: any;
declare var CinderSkylight: any;
/* stars.js, stars-fx.js, aurora.js, meteors.js: the sky beyond the air (the stars, planets and moon as bodies; their
   drawing; the aurora; the meteors) */
declare var CinderStars: any;
declare var CinderStarsFx: any;
declare var CinderAurora: any;
declare var CinderMeteors: any;
declare var CinderSkyGlow: any;
declare var CinderHandle: any;
declare var CinderHeadMesh: any;
declare var CinderAloft: any;
declare var CinderBlastFX: any;
declare var CinderFireFX: any;

/* Names the battle's first scripts publish or read through the global object (Typed 2, 7.137): operations.js leaves
   its table of section roles as OperationRoles, and physique.js reads talent.js's kit, which loads after it, when it
   draws a body for a person (S.bodyOfPerson), not when the file loads. */
declare var OperationRoles: any;
declare var CinderTalent: any;

/* names.js's name lists, read by people.js; the driver's kit (src/driver.ts), read by crew.js when a
   driver lets go of his vehicle (letGo). */
declare var CinderNames: any;
declare var CinderDriver: any;

/* Published by the next scripts in load order (7.138): biomes.js's ground colours by biome, read by district.js's
   palette; gunaudio.js's synthesiser, read by game.js and gun-report.js. */
declare var CinderBiomes: any;
declare var CinderGunAudio: any;

/* src/contact.ts's kit, read by blast-throw.js when a man thrown by a blast is carried
   into something (meet, the one law of contact; 7.139). */
declare var CinderContact: any;
declare var CinderCanopies: any;
declare var CinderCanopyFX: any;

/* The campaign's kits (7.140): CinderCampaign (campaign.js, read by every campaign script), CinderAcademy (academy.js),
   CinderCampaignUI (campaign-ui.js) and CinderDB (personnel-db.js); and two a host may lend: cinderStorage, a store
   with getItem, setItem and removeItem where there is no localStorage (campaign.js says why), and CinderProgress, the
   callback a depot worker sets to hear how far a long job has got (academy-range.js reports to it). */
declare var CinderCampaign: any;
declare var CinderAcademy: any;
declare var CinderCampaignUI: any;
declare var CinderDB: any;
declare var cinderStorage: any;
declare var CinderProgress: any;

/* war-world.js's kit, which landform.js adds to: the war's ground, its woods and fields, read by trees.js and country.js
   where a battle stands on that ground (7.141). */
declare var CinderWar: any;

/* Scripts that also run under node (wasm-core.js, hybrid.js, sight-workers.js: a test or a depot worker) ask
   `typeof process` to know where they are; the page's workers load their scripts with importScripts. (7.142) */
declare var process: any;
declare function importScripts(...urls: any[]): void;

/* Kits the fifth floor's scripts (7.142) read through the global object: brains.js's learnt gates (CinderBrains, asked by
   war-command.js before an attack), neat.js's evolving networks (CinderNEAT), names-more.js's longer name lists
   (CinderNamesMore, read by peoples.js), ships.js's classes and fleet (CinderShips), wasm-core.js's loader (CinderWasm,
   read by hybrid.js) and the WebAssembly a wasm/<name>.embed.js script hands it where a page cannot fetch the file
   (CinderWasmEmbedded), captives.js's kit (CinderCaptives) and the roll of captives it keeps on the page (__cinderCage);
   and node's __dirname, where wasm-core.js runs under a test. */
declare var CinderBrains: any;
declare var CinderNEAT: any;
declare var CinderNamesMore: any;
declare var CinderShips: any;
declare var CinderWasm: any;
declare var CinderWasmEmbedded: any;
declare var CinderCaptives: any;
declare var __cinderCage: any;
declare var __dirname: any;

/* Kits the sixth floor's scripts (7.143) read through the global object: the infected's crowd as columns and its twin
   step, which z-schema.js, z-store.js, z-core.js and z-percept.js publish and read of one another (CinderZSchema, read
   also by grapple.js and infected-mind.js; CinderZStore, CinderZCore, CinderZPercept); and bring-in.js's kit, the
   orders that bring men in from off the map (CinderBringIn). */
declare var CinderZSchema: any;
declare var CinderZStore: any;
declare var CinderZCore: any;
declare var CinderZPercept: any;
declare var CinderBringIn: any;

/* (The rig 7.349) the men's skeleton and skin: the bones' layout and the kernel's twin (rig-schema.ts, rig-core.ts), the
   rig that turns a pose into bone matrices (rig.ts), the glTF reader (gltf.ts), the skin read from one (rig-skin.ts) and
   its copy for a page opened as a file (assets/body/man.embed.js). */
declare var CinderRigSchema: any;
declare var CinderRigCore: any;
declare var CinderRig: any;
declare var CinderMoves: any;   // (In step 7.372) the recorded movement and its playback (moves.ts)
declare var CinderMovesDb: any;
declare var CinderGltf: any;
declare var CinderRigSkin: any;
declare var CinderBodyEmbed: any;

/* rotors.js's kit, the helicopters' blades and lift, which mode-trades.js reads for a trade's helicopter (7.144). */
declare var CinderRotors: any;
/* (Through the blades 7.193) how a turning rotor looks, for every drawing of one (rotor-look.ts) */
declare var CinderRotorLook: any;

/* Names the eighth floor (7.145) reads through the global object, by the script that publishes them. */
/* ambience.js: CinderAmbience, the sound of the place: sea, river and bird beds, with synthesis helpers. Read by
   birds-fx, drones-fx, melee-audio. */
declare var CinderAmbience: any;
/* blast-fx.js: drawScorch, draws the scorch marks blasts leave on the ground, with the ground decals; shakeScreen,
   shakes the camera for a blast by size and range; sound-tap wraps it; updateBlastFX, moves the blast effects on by
   frame time, stopping with the battle. Read by winter, district, game, soundscape, sound-tap. */
declare var drawScorch: any;
declare var shakeScreen: any;
declare var updateBlastFX: any;
/* bodies-fx.js: drawSoldierBody, draws a fallen or falling man; false when there is nothing to draw. Read by game,
   winter. */
declare var drawSoldierBody: any;
/* casualty-fx.js: decals, draws the battle's blood decals on the ground, under everything standing on it. Read by
   district, bodies-fx. */
declare var decals: any;
/* colours-ui.js: CinderColours, the armies' colours in the interface: your army, rivals, flags, emblems, chips;
   sideLabel, a side's short name in capitals; BLUE or RED in drills and exercises. Read by play-hub, ui-shell, war-ui,
   factions-ui, campaign-ui. */
declare var CinderColours: any;
declare var sideLabel: any;
/* crack-field.js: CinderCrack, a supersonic round's shock-wave crack, synthesised from the flight the battle gave it.
   Read by test-crack-717, test-engine-60-parity. */
declare var CinderCrack: any;
/* district.js: sync, refreshes the top bar from the battle: clock, live or paused, slow-motion rate. Read by
   command-ui, sandbox-ui, operation-controls, precinct-ui, colours-ui. */
declare var sync: any;
/* fire-fx.js: drawFireFX, draws the fires' flames, glow and smoke plume on the battle canvas each frame; updateFireFX,
   moves the fires' flames and smoke on by a frame's time. Read by game. */
declare var drawFireFX: any;
declare var updateFireFX: any;
/* game.js: $$, game.js's shorthand: every element matching a CSS selector, as an array; audio, the page's sound: {ac,
   player}, its AudioContext and gun-audio player; null until switched on; audioOn, the page's sound switch: true while
   the player has audio on; box, game.js's canvas painter: draws an object as a shaded box in the 2D view; cinderline,
   the page's handle on the battle: live sim, select, setOrder, pause, reset, projection; drawnAngle, a man's or
   vehicle's heading as drawn this frame, between steps (draw-tween); drawnAt, where a man or vehicle is drawn this
   frame, between the battle's last two steps; drawnTime, the battle's clock as drawn this frame, between steps; falls
   back to sim.time; drawnTurret, a vehicle's turret bearing as drawn this frame, between steps (draw-tween);
   enableAudio, starts the page's sound: an AudioContext and the gun-audio player, primed; mc, the minimap canvas's 2D
   drawing context; mini, the minimap's canvas element (#minimap); playSound, plays a battle shot with distance,
   occlusion and pan, plus the passing crack; polygon, fills and strokes a closed polygon of screen points on the battle
   canvas; shade, a hex colour scaled by a factor, returned as an rgb() string; shotKey, picks the gun-audio preset for
   a shot: its own sound key or a default; simKept, share of asked-for battle time the step budget kept, measured each
   half second; speed, the page's chosen battle speed, a multiple of real time; 1 by default; updateVehicleAudio, keeps
   each live vehicle's engine loop, track clatter and turret whine in step; $, shorthand for document.querySelector,
   game.ts's top-level helper. Read by district, soundscape, ambience, vehicle-voice, impact-voice. */
declare var $$: any;
declare var audio: any;
declare var audioOn: any;
declare var box: any;
declare var cinderline: any;
declare var drawnAngle: any;
declare var drawnAt: any;
declare var drawnTime: any;
declare var drawnTurret: any;
declare var enableAudio: any;
declare var mc: any;
declare var mini: any;
declare var playSound: any;
declare var polygon: any;
declare var shade: any;
declare var shotKey: any;
declare var simKept: any;
declare var speed: any;
declare var updateVehicleAudio: any;
declare var $: any;
/* gun-report.js: CinderReport, every gun's report from its load, carried by its level, aimed by its muzzle. Read by
   test-report-716, test-engine-60-parity. */
declare var CinderReport: any;
/* impact-audio.js: CinderImpactAudio, what a round sounds like where it lands, from the strike's physics. Read by
   impact-voice, test-strike-714. */
declare var CinderImpactAudio: any;
/* impact-voice.js: CinderStrike, voices every round's strike from the battle's record; its counts and log. Read by
   test-strike-714, test-engine-60-parity. */
declare var CinderStrike: any;
/* portraits.js: CinderPortraits, a face and a uniform for every soldier, drawn from his stable id. Read by portrait-ui,
   soldier-card, specops-ui, machines-fx, melee-figure. */
declare var CinderPortraits: any;
/* radio.js: CinderRadio, radio.ts's link model (sets, MUF, links); in the page, comms-ui's radio voice queue. Read by
   air-ui, air-view, game, radio-net, coast-radio. */
declare var CinderRadio: any;
/* radio-voice.js: CinderRadioVoice, the formant-synthesised radio voice: speech made from text, then put through the
   set. Read by comms-ui, voices-out, voice-source, voice-bank, air-view. */
declare var CinderRadioVoice: any;
/* rounds.js: CinderRounds, each gun's load (cartridge, projectile, barrel), for its report, crack and kick. Read by
   crack-field, gun-report, impact-voice, kick. */
declare var CinderRounds: any;
/* sound-air.js: CinderSoundAir, aircraft heard through the air: absorption by band, paths, levels and voices. Read by
   support-audio, vehicle-voice, hose-scene, test-sky-738. */
declare var CinderSoundAir: any;
/* sound-tap.js: CinderTap, the ear's tap on the battle: one clock and one ledger of voices. Read by crack-field,
   gun-report, impact-voice, impact-audio, vehicle-voice. */
declare var CinderTap: any;
/* sound-worker.js: CinderSoundWorker, the sound worker: takes rendered off the page's thread, each battle's guns
   readied. Read by sound-tap, voices-out, vehicle-voice, crack-field, gun-report. */
declare var CinderSoundWorker: any;
/* soundscape.js: CinderSoundscape, what the ear receives from the battle: the sound model, listening, levels, steps.
   Read by ambience, impact-voice, vehicle-voice, sound-tap, melee-audio. */
declare var CinderSoundscape: any;
/* support-audio.js: CinderSupportAudio, the sound of supporting fire: the battery, rounds incoming, aircraft and gun
   runs. Read by game, sound-tap, soundscape. */
declare var CinderSupportAudio: any;
/* tactical-ui.js: CinderCardInspect, INSPECT from any card: find a man, go to him, its button and markup. Read by
   inspect, personnel-ui, precinct-ui, soldier-card, trauma-ui. */
declare var CinderCardInspect: any;
/* vehicle-voice.js: CinderVehicleVoice, each vehicle's engine sound from its drivetrain, and each aircraft's own voice.
   Read by test-engines-718, test-engine-60-parity. */
declare var CinderVehicleVoice: any;
/* voice-bank.js: CinderVoiceBank, offline recorded speech clips for radio procedure, with their loading status. Read by
   comms-ui, radio-voice, voices-out, voice-source, aew-scope. */
declare var CinderVoiceBank: any;
/* voice-source.js: CinderVoiceSource, a man's own speaking voice in the world, at the effort he speaks at. Read by
   voices-out. */
declare var CinderVoiceSource: any;
/* Spoken 7.279. voice-g2p.js: CinderVoiceG2P, text to the voice model's phonemes and tokens (misaki's English). Read by
   voice-model.js, in the voice worker and the tests. */
declare var CinderVoiceG2P: any;
/* voice-model.js: CinderVoiceModel, the neural voice (Kokoro-82M) run in three graphs, a man's voice and his moment. Read
   by voice-worker.js. */
declare var CinderVoiceModel: any;
/* voice-live.js: CinderVoiceLive, the live voice in the page: his voice by his name, his moment off the battle, the
   worker. Read by radio-voice.js (Speaker.say), voices-out.js and comms-ui.js. */
declare var CinderVoiceLive: any;
/** Spoken 7.279: the radio chain (radio-chain.js): a line through his mic, the set, the link, the receiver and the earphone. */
declare var CinderRadioChain: any;
/* Spoken 7.279. voice-tongue.js: CinderVoiceTongue, each man's language on the net and his accent in English (his
   people, peoples.js); read by voice-live.js in the page and by voice-g2p.js in the voice worker. */
declare var CinderVoiceTongue: any;
/* voices-out.js: CinderVoicesOut, spoken words heard where they are said, shaped by effort; its source and switches.
   Read by comms-ui. */
declare var CinderVoicesOut: any;
/* water.js: CinderWater, water you can see: the sea's surface drawn for every view. Read by landing-fx, ambience. */
declare var CinderWater: any;
/* winter.js: cachedWinterObject, draws one map object on the 2D canvas from its cached sprite; drawTree, draws one
   tree, by its index, on the 2D canvas map; winterShadow, draws a box's shadow on the ground of the 2D canvas map;
   winterSprites, the 2D canvas's cache of drawn object sprites, keyed by object id. Read by district, bodies-fx,
   tactical-ui, truck-ui, lighting-lab-scene. */
declare var cachedWinterObject: any;
declare var drawTree: any;
declare var winterShadow: any;
declare var winterSprites: any;

/* Names the ninth floor (7.146) reads through the global object, by the script that publishes them. */
/* academy-ui.js: CinderAcademyUI, the depot's screens: open, close, render, unseen news, a candidate's record;
   CinderDepotReel, builds the depot's highlights reel as a section for the campaign's closing page. Read by
   personnel-ui, places-ui, play-hub, specops-ui, ui-shell. */
declare var CinderAcademyUI: any;
declare var CinderDepotReel: any;
/* air-view.js: CinderAirView, the air viewer: a window filming one aircraft of the war, small or full-screen. Read by
   war-ui, air-ui, battle-air, command-ui, operation-controls. */
declare var CinderAirView: any;
/* airbase-fx.js: CinderAirbaseFX, the airfield's moving drawing: windsocks, tower beacon, field lights, the arresting
   cable. Read by test-cable-724. */
declare var CinderAirbaseFX: any;
/* battle-air.js: CinderBattleAir, aircraft in the battle drawn as aircraft: models, passes, films, hooks, wheels. Read
   by sight-view, air-view, airbase-fx, face-cam, aftermath-fx. */
declare var CinderBattleAir: any;
/* birds-fx.js: CinderBirdsFX, the birds drawn in their flocks and heard: makers, voices, drawFlocks. */
declare var CinderBirdsFX: any;
/* blast-fx.js: blastParticleCount, the number of blast particles alive at this moment; nothing reads it yet;
   spawnBlastFX, starts the drawn effects of one detonation; blast-fx calls it from sim.blast. */
declare var blastParticleCount: any;
declare var spawnBlastFX: any;
/* bring-in-ui.js: CinderBringInUI, the BRING HIM IN row for a man's cards, as an element or markup. Read by director,
   soldier-card. */
declare var CinderBringInUI: any;
/* cabin.js: CinderCabin, the Mi-8's cabin as the page draws it and looks out of it. Read by river-fx, cockpit,
   river-cabin, face-cam, pristan-ui. */
declare var CinderCabin: any;
/* cage-ui.js: CinderCageUI, the cage screen: men the hunters have taken, their faces, stories and fates. Read by
   fielded-ui, hunters-ui, play-hub, ui-shell. */
declare var CinderCageUI: any;
/* campaign-map.js: CinderTheatreMap, the campaign theatre's map: its sectors laid on ground made from the seed. Read by
   campaign-ui. */
declare var CinderTheatreMap: any;
/* campaign-saves.js: CinderSaves, campaign saves: slots, backups, a file to carry; campaign-ui defers its own load to
   it. Read by campaign-ui. */
declare var CinderSaves: any;
/* coverage-fx.js: CinderCoverFx, the CQB coverage overlay's drawing, with a show switch set by hand from the console. */
declare var CinderCoverFx: any;
/* craft-fx.js: CinderCraftFX, pristan's river craft as drawn: poses, seats and wakes; read-only. Read by pristan-ui. */
declare var CinderCraftFX: any;
/* director.js: CinderDirectorUI, the Battle Director's panel: the pulse, eyes, pins, camera and follow controls. */
declare var CinderDirectorUI: any;
/* director-stream.js: CinderDirector, the Battle Director's event stream and its eye for where to look. Read by
   director, glass, coverage-fx, test-director. */
declare var CinderDirector: any;
/* dogs-fx.js: CinderDogsFX, draws the garrison's dogs on their chains, and the posts' searchlight beams. */
declare var CinderDogsFX: any;
/* dress-fx.js: CinderDress, pristan dressing: kerbs, gutters, roofs and the horizon country, drawn as static layers. */
declare var CinderDress: any;
/* drill-fx.js: CinderDrillPaper, draws a drill's paper; the drill book in personnel-ui draws the same. Read by
   personnel-ui. */
declare var CinderDrillPaper: any;
/* drive-control.js: CinderDrive, taking a vehicle's wheel: take, let go, whether driving, and which vehicle. Read by
   proving-ui, racing-ui, battlefield-ui. */
declare var CinderDrive: any;
/* edition.js: CINDERLINE_EDITION, the running edition's number, as edition.ts names it. Read by play-hub, notes,
   campaign-saves, battle-link, stats. */
declare var CINDERLINE_EDITION: any;
/* fielded-ui.js: CinderFieldedUI, puts kept men from the cage or Personnel into a fight and brings back results. Read
   by cage-ui, personnel-ui. */
declare var CinderFieldedUI: any;
/* free-cam.js: CinderFreeCam, the free camera that belongs to nobody: enter, exit, into a man's eyes, its state. Read
   by atsea-ui, pristan-ui, cockpit, aew-cabin, world-ui. */
declare var CinderFreeCam: any;
/* game.js: Simulation, the battle's class from CinderSim, unpacked bare by game.js for the page's scripts; canvas, the
   battle view's canvas element, #battlefield; clamp, the battle's clamp(v, a, b), taken from CinderSim into the page's
   top level; dist, flat distance between two points: CinderSim's dist, unpacked at game.ts's top; drawObject, draws a
   field object on the canvas; winter.js redefines it, UI files wrap it; drawnView, A man or vehicle seen through his
   drawn place and heading, for drawing only; drawnZ, A man's or vehicle's height as drawn this frame, between steps
   (draw-tween); select, selects the given men or vehicle by id and marks their unit cards; setOrder, sets the order a
   click gives (move, cover and so on) and its hint line. Read by scenario-ui, soldier-card, tactical-ui, support-ui,
   operation-controls. */
declare var Simulation: any;
declare var canvas: any;
declare var clamp: any;
declare var dist: any;
declare var drawObject: any;
declare var drawnView: any;
declare var drawnZ: any;
declare var select: any;
declare var setOrder: any;
/* headquarters.js: CinderHQ, the base of operations as a place with people in it: rooms, duties, errands. Read by
   headquarters-ui. */
declare var CinderHQ: any;
/* jtac-fx.js: CinderJtacFX, the controllers' infrared strobes and marks, drawn through goggles, and its camera flag.
   Read by pristan-ui. */
declare var CinderJtacFX: any;
/* machines-fx.js: CinderMachinesFX, the Foundry's frames as seen: optics, parts, frame lines and captions; page only.
   Read by unit-info. */
declare var CinderMachinesFX: any;
/* melee-pose.js: CinderMeleePose, melee figures drawn from the simulated body: the last picture's counts, each man's
   figure. */
declare var CinderMeleePose: any;
/* muster-fx.js: CinderMusterFX, the battalion ground's drawing: flags, racks and figures the place's mesh lacks. */
declare var CinderMusterFX: any;
/* operation-controls.js: freshSeed, A fresh random battle seed, 1 to 99,999,999, from the browser's crypto;
   launchOperation, starts a battle from a seed, an autoplay flag and settings overrides; loopBtn, the LOOP button on
   the top bar, which runs one battle into the next; loopRounds, whether LOOP is on: start another battle after each
   result; rebuildRoster, rebuilds the roster cards: every friendly section and every vehicle, each selectable. Read by
   play-hub, random-start, ui-shell, duel-ui, hold-ui. */
declare var freshSeed: any;
declare var launchOperation: any;
declare var loopBtn: any;
declare var loopRounds: any;
declare var rebuildRoster: any;
/* panel-drag.js: CinderPanelDrag, makes floating interface panels draggable by their background, and resets their
   places. Read by panels, ui-shell. */
declare var CinderPanelDrag: any;
/* panels.js: CinderPanels, closable panels: register one, close it, bring it back from the PANELS menu. Read by
   ui-shell, clear-view, extraction-ui, sight-view, panel-drag. */
declare var CinderPanels: any;
/* planes-page.ts (The 172, 7.148): the aeroplanes of Wings in the page: their drawn pose, the camera that follows one,
   the player's hands on its controls; FLY THE 172's way in (open). Read by battle-air.ts and play-hub.ts. */
declare var CinderPlanesPage: any;
/* personnel-db-ui.js: CinderPersonnelDBUI, the Personnel screen's database tab: queries, columns, comparisons, CSV
   export. Read by personnel-ui. */
declare var CinderPersonnelDBUI: any;
/* personnel-ui.js: CinderPersonnelUI, the personnel screen: every man the formation has, and drills; open, close,
   render. Read by fielded-ui, academy-ui, personnel-db-ui, specops-ui, tactical-ui. */
declare var CinderPersonnelUI: any;
/* places-ui.js: CinderPlaces, going to the base, the depot and the Wing, and leaving again. Read by academy-ui,
   specops-ui, ui-shell, ops-room. */
declare var CinderPlaces: any;
/* play-hub.js: CinderPlayHub, the play hub: one place to start every way to play, and its list of ways. Read by
   coast-ui, duel-ui, hold-ui, horde-ui, drill-fx. */
declare var CinderPlayHub: any;
/* portrait-ui.js: CinderPortraitUI, portraits for the interface: card markup, features, render, and the data-URL cache.
   Read by specops-ui, fielded-ui, household-ui, cage-ui, tactical-ui. */
declare var CinderPortraitUI: any;
/* radar.js: CinderRadar, the radar model: sets that see the battle's aircraft, their beams, echoes and transponders.
   Read by airbase-fx, airbase-tower, aew-consoles. */
declare var CinderRadar: any;
/* river-fx.js: CinderRiverFX, over the river drawn: airfield, helicopters, rotors, ropes and fires; read-only. Read by
   battle-air, face-cam. */
declare var CinderRiverFX: any;
/* scenario-ui.js: CinderObjectiveText, what the mission panel says now; each mode's file wraps the one before;
   CinderScenarioOnDistrict, says whether a scenario (VIP or convoy) plays on a generated district map. Read by
   modes-ui, exercise-fx, drill-fx, outbreak-ui, ui-shell. */
declare var CinderObjectiveText: any;
declare var CinderScenarioOnDistrict: any;
/* soldier-card.js: CinderRibbons, draws medal ribbons, one or a bar of them; CinderSoldierCard, one soldier's card,
   opened from any screen that names him. Read by campaign-ui, extraction-ui, headquarters-ui, personnel-ui, ui-shell. */
declare var CinderRibbons: any;
declare var CinderSoldierCard: any;
/* specops-ui.js: CinderSpecOpsUI, the special operations room: open, close, render, isOpen. Read by places-ui,
   academy-ui, ui-shell, play-hub. */
declare var CinderSpecOpsUI: any;
/* surface-lighting.js: CinderLighting, world-space point lights from the battle's effects, sampled for the canvas
   renderer. Read by fire-fx, surface-lighting-ui. */
declare var CinderLighting: any;
/* tactical-ui.js: CinderFieldInspector, says which man the Field Inspector is on (its unit getter). Read by
   bring-in-ui, machines-fx. */
declare var CinderFieldInspector: any;
/* talent-ui.js: CinderTalentUI, draws a man's talent block for his card, personnel file and dossier. Read by
   personnel-ui, soldier-card, specops-ui. */
declare var CinderTalentUI: any;
/* unit-info.js: describePerson, unit-info's HTML account of a man's person: name, traits, experience, buddy. Read by
   experience-ui, portrait-ui. */
declare var describePerson: any;
/* war-ui.js: CinderWarUI, the War's screen, one front map: open, close, fight, hooks, its api. Read by play-hub,
   air-view, world-walk-ui, war-visit-ui, war-home-ui. */
declare var CinderWarUI: any;
/* waves.js: CinderWaves, the battle's sea: wind seas, spectra, the surface and the water under it. Read by atsea-ui,
   water, hull, ships. */
declare var CinderWaves: any;

/* Names the roof (7.147) reads through the global object, by the script that publishes them. */
/* air-models.js: CinderAirModels, the aircraft, carrier, airfield and people on them, as meshes. Read by air-view,
   air-scenes, wings-range, hose-scene, battle-air. */
declare var CinderAirModels: any;
/* airbase-ui.js: CinderAirbaseUI, the airbase board: open it, follow an aircraft, or let the eye choose; console only. */
declare var CinderAirbaseUI: any;
/* airfight.js: CinderAirFight, aircraft fighting one another, and men on the ground fighting them. Read by wings-range,
   test-combat-717, test-silk-718, test-fieldcraft-719. */
declare var CinderAirFight: any;
/* airground.js: CinderAirGround, the farmland under the air fights: folds, hedged fields, woods, for fieldcraft. Read
   by wings-range. */
declare var CinderAirGround: any;
/* airlift.js: CinderAirlift, the transport and tanker model: flight readings, Breguet legs, a freight world's air. Read
   by air-worker, freight, world-ui. */
declare var CinderAirlift: any;
/* airmen.js: CinderAirMen, men leaving a lost aircraft: falling, canopies, on the ground; and the sky's light. Read by
   airfight, ejection, hose-scene, wings-range. */
declare var CinderAirMen: any;
/* atlas.js: CinderAtlas, the world's map as data, in nested frames from battle map to planet. Read by random-start,
   sky, sea, rail, airframe. */
declare var CinderAtlas: any;
/* atsea-ui.js: CinderAtSeaUI, the Open water card and camera: open, look, go, take or leave the helm. Read by play-hub. */
declare var CinderAtSeaUI: any;
/* browser: webkitAudioContext, older Safari's prefixed AudioContext, the fallback where AudioContext is missing. Read
   by air-view. */
declare var webkitAudioContext: any;
/* chassis-ui.js: CinderChassisReadout, the driven vehicle's readout: speed, gear, revs, throttle, brake, a motorcycle's
   lean; CinderHand, the invisible hand: take a vehicle by a corner, lift it, drop it. */
declare var CinderChassisReadout: any;
declare var CinderHand: any;
/* clear-view.js: CinderClear, clear view: which panels dock, the screen's view (clear or full), folding panels. Read by
   glass, horde-ui. */
declare var CinderClear: any;
/* coast-ui.js: CinderCoastUI, the Old Coast's screens: open, close, render, run the weeks, its world record. Read by
   household-ui. */
declare var CinderCoastUI: any;
/* cockpit.js: CinderCockpit, the gunship cockpit: the player takes an attack helicopter's controls. Read by sight-view. */
declare var CinderCockpit: any;
/* drone-view.js: CinderDroneView, the drone's camera picture, as its crew sees it. Read by pov. */
declare var CinderDroneView: any;
/* drones-fx.js: CinderDronesFX, the drones seen and heard; publishes only its drone models (MODELS). */
declare var CinderDronesFX: any;
/* halter-audio.js: CinderHalterAudio, the halter heard by the player (its rotors' worklet, what it does on a head). */
declare var CinderHalterAudio: any;
/* duel-film.js: CinderDuelFilm, the duel as filmed: sparks where steel strikes steel; drawing only. */
declare var CinderDuelFilm: any;
/* duel-ui.js: CinderDuelUI, the melee duel yard's screen: matchups, the fight, replay and highlights. */
declare var CinderDuelUI: any;
/* ejection.js: CinderEject, ejection seats: the seats, their firing, a crewman's state in the seat and after. Read by
   face-cam, sight-view. */
declare var CinderEject: any;
/* extraction-ui.js: CinderRecoveryUI, starring a man for recovery: the star, the panel, refresh and casualties. */
declare var CinderRecoveryUI: any;
/* face-cam.js: CinderFaceCam, the panel camera in each cockpit, looking back at the pilot's face. Read by battle-air,
   sight-view. */
declare var CinderFaceCam: any;
/* camera-lens.js: CinderCameraLens, a camera's lens and sensor: where a ray lands (the lens's law), the pinhole picture a
   lens's is taken from, the sensor's exposure, and the pass that takes a drawn picture through them. Read by gl-world
   (GL.camShot's cam.lens), face-cam and sight-view. */
declare var CinderCameraLens: any;
/* ejection-fx.js: CinderEjectFX, the ejection as it is seen: its switch and what the last frame drew. */
declare var CinderEjectFX: any;
/* factions-ui.js: CinderFactionsUI, the factions screen: the armies and the drones. Read by play-hub. */
declare var CinderFactionsUI: any;
/* game.js: pause, pauses or resumes the battle, from the bar's button or Space; places-ui wraps it. Read by places-ui. */
declare var pause: any;
/* glass.js: CinderGlass, quiet glass: each section's state as rings, words and rises over the battle. Read by
   test-glass-793. */
declare var CinderGlass: any;
/* hdemo-host.js: CinderHDemoHost, A small battle for the demonstration core, run as a host would run one. Read by
   test-hybrid-page. */
declare var CinderHDemoHost: any;
/* hdemo-schema.js: CinderHDemoSchema, the hybrid demo core's column layout and revision; tests only, the page never
   loads it. Read by hdemo-host, hdemo-twin. */
declare var CinderHDemoSchema: any;
/* hdemo-twin.js: CinderHDemo, the hybrid demonstration core's JavaScript twin, for tests only; the game never loads it.
   Read by test-hybrid-page. */
declare var CinderHDemo: any;
/* headquarters-ui.js: CinderHQUI, the base of operations in plan view: open, close and its state. Read by ui-shell,
   places-ui. */
declare var CinderHQUI: any;
/* hold-ui.js: CinderHoldUI, the Hold's screen: stands, bands and their kit, launched as a hold. Read by coast-ui,
   household-ui. */
declare var CinderHoldUI: any;
/* horde-ui.js: CinderHordeUI, the Horde's screen: its battles chosen and launched through launchOperation. */
declare var CinderHordeUI: any;
/* hose.js: CinderHose, A tanker's hose and basket as physics: a probe closing on it, fuel across. Read by hose-scene,
   test-tanker-744. */
declare var CinderHose: any;
/* hose-scene.js: CinderHoseScene, the IN THE AIR, on the hose scene: a tanker refuelling an H-60. Read by play-hub. */
declare var CinderHoseScene: any;
/* household-ui.js: CinderHouseholdUI, the Household's screen: open, close, the household record, weeks, trials. Read by
   coast-ui. */
declare var CinderHouseholdUI: any;
/* hunters-ui.js: CinderHuntersUI, asking for a man to be hunted: hunt, the panel and refresh. */
declare var CinderHuntersUI: any;
/* lab-controller.js: CinderSoldierLab, the inspection range's class: real weapons, ballistics and sound, without AI.
   Read by lighting-lab-scene. */
declare var CinderSoldierLab: any;
/* lift-ui.js: CinderLiftUI, the Lift after lift screen: open, close, launch, and riding along. */
declare var CinderLiftUI: any;
/* lighting-lab-scene.js: lightLab, the lighting lab's controls (configure, fire, live, freeze, zoom), driven from its
   UI frame. Read by lighting-lab-ui. */
declare var lightLab: any;
/* melee-audio.js: CinderMeleeAudio, A fight's sound for the player only: blows, clashes and falls as drawn. */
declare var CinderMeleeAudio: any;
/* muster-ui.js: CinderLinesUI, THE LINES board at the base: the battalion's doings, the armoury's book, the range. */
declare var CinderLinesUI: any;
/* night.js: CinderNight, night's dark interface: recolouring panels for a battle at night, and the setting. Read by
   test-clear-77. */
declare var CinderNight: any;
/* none: flash, A status-message call nobody defines; hold-ui's guarded call never runs. Read by hold-ui. */
declare var flash: any;
/* notes.js: CinderNotes, the in-game edition notes: one entry per edition, newest first, as plain data; CinderNotesFor,
   finds the in-game notes entry for an edition, or null; CinderNotesUI, the in-game notes panel: open, close and
   toggle. Read by test-notes-648. */
declare var CinderNotes: any;
declare var CinderNotesFor: any;
declare var CinderNotesUI: any;
/* nvg.js: CinderNVG, night-vision goggles: the image-tube view, and which men have them down. Read by pristan-ui. */
declare var CinderNVG: any;
/* operation-controls.js: newBtn, the header's NEW OPERATION button, which opens the operation set-up form; setupPanel,
   the operation set-up form overlay (#operationSetup): map, forces and seed. Read by ui-shell. */
declare var newBtn: any;
declare var setupPanel: any;
/* ops-room.js: CinderOpsRoom, the base's operations room as a command centre: map table and air plot. Read by play-hub. */
declare var CinderOpsRoom: any;
/* pilot-look.js: CinderPilotLook, where each pilot is looking, and his head on its way there. Read by face-cam,
   sight-view, crew-look, ejection, heat. */
declare var CinderPilotLook: any;
/* pristan-ui.js: CinderPristanUI, pristan's screen, panel and cameras: open, launch, ride, goggles, the picture. */
declare var CinderPristanUI: any;
/* proving-ui.js: CinderProvingUI, the proving ground's card and board: lorries round a course, one taken. Read by
   play-hub. */
declare var CinderProvingUI: any;
/* racing-ui.js: CinderCircuit, the racing circuit in the page: races, race board, camera on a car. Read by play-hub. */
declare var CinderCircuit: any;
/* random-start.js: CinderRandomSkirmish, the random skirmish the game opens on: roll, place, describe. Read by
   test-random-start, tools/atlas/measure. */
declare var CinderRandomSkirmish: any;
/* river-ui.js: CinderRiverUI, the river raid's screen: raids to start, their details, and the ride. */
declare var CinderRiverUI: any;
/* sight-view.js: CinderSightView, the sight's window: what a gunship or jet crew sees lining up the shot. Read by
   cockpit, battle-air. */
declare var CinderSightView: any;
/* sight-workers.js: CINDER_BASE, the game's folder address, given to a sight worker started from a blob. Read by
   sight-worker. */
declare var CINDER_BASE: any;
/* sights.js: CinderSights, what a gunship's stabilised sight can make out, and where it looks. Read by cockpit,
   sight-view, runs, stick. */
declare var CinderSights: any;
/* stronghold-ui.js: CinderStrongholdUI, the Stronghold's screen: matches to start and every detail of them. */
declare var CinderStrongholdUI: any;
/* trades-ui.js: CinderTradesUI, the Three trades screen: open, close, launch, frame. */
declare var CinderTradesUI: any;
/* ui-shell.js: CinderFoundryForm, the battle setup form's settings, refill and notes, including its Foundry choices. */
declare var CinderFoundryForm: any;
/* ux-sections.js: CinderSections, the section cards as a readout: what each section is doing, and why. Read by glass. */
declare var CinderSections: any;
/* war-city-ui.js: CinderWarCity, the war's towns and headquarters drawn close: layouts, places, time of day. */
declare var CinderWarCity: any;
/* war-visit-ui.js: CinderWarVisit, SEE THEM: the battlefield opened on a war unit's ground, then back. */
declare var CinderWarVisit: any;
/* wings.js: CinderWings, every fixed-wing aircraft as one rigid body, built from its parts. Read by wings-fly,
   airfight, airrounds, flight, hose-scene. */
declare var CinderWings: any;
/* wings-fly.js: CinderWingsFly, A Wings aircraft in the player's hands: stick, throttle, step, gauges, contact. Read by
   wings-range, airfight. */
declare var CinderWingsFly: any;
/* wings-lift.js: CinderWingsLift, wings transports and tankers built from parts, and the figures planners read. Read by
   hose-scene, airlift, aew, aew-consoles, hose. */
declare var CinderWingsLift: any;
/* wings-range.js: CinderWingsRange, A Wings aircraft in the player's hands at the air viewer's airfield, and its
   fights. Read by play-hub. */
declare var CinderWingsRange: any;
/* world-ui.js: CinderWorld, THE WORLD on the atlas: its clock, its trains, their cards and papers. Read by play-hub. */
declare var CinderWorld: any;
/* world-walk-ui.js: CinderWorldWalk, walking the war's ground yourself in first person: go, leave, whether walking. */
declare var CinderWorldWalk: any;
/* you.js: CinderYou, you, walking a place as yourself: walk, rename, record, save, here. Read by places-ui, ops-room,
   world-ui, world-walk. */
declare var CinderYou: any;
