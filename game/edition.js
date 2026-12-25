/* GENERATED from src/edition.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Which edition of the game is on the screen, in the header, so that an old copy of the folder served
   from somewhere else is obvious at a glance rather than a mystery. The folder name comes from the
   server when there is one (serve.cjs answers /__cinderline); opened from disk it is the file path. */
(function(){
'use strict';
/* Living 1, First Night: the first stage of the living town, on top of 6.1 (LIVING-PLAN D29: the living stages ship on
   6.1 and merge forward into 6.2 and 6.3 when those resume). Living 1b: the outbreak's stage, the withdrawal, the body's
   faults, and what the merge was found to need (UPDATE-LIVING-1.md §8). First Night 6.2: Stage 1 and Living 1b
   released as edition 6.2 (UPDATE-FIRST-NIGHT-62.md); 6.2 Ground's pieces come in later editions.
   Stage 2, Neighbourhood, is built in merges numbered 6.2.1 to 6.2.8 (STAGE2-PLAN D-S2-13) and released as 6.3; 6.2.1
   is its M0, the gate and the hybrid's seam, with the simulation's maths on the deterministic kit; 6.2.2 is M1, stream
   W's works under the ground (route grids kept by tile, light baked by tiles where it is read, an indexed indoors, the
   infected's walk raster), every battle the same to the bit; 6.2.3 is M2, the infected out of this.units: rows of a
   packed store with bodies that shoulder and shove, minds on their own timer, drawn from the store (streams Z and V);
   6.2.4 is M3, the first Rust core: the infected's body step compiled to WebAssembly (wasm/zcrowd.wasm, embedded in
   the page), its JavaScript twin's to the bit, so every battle is the same; 6.2.5 is M4, the grown town (stream G):
   a town grown as a plan, and FIRST NIGHT and the army missions fought on a window raised from it when asked for
   (UPDATE-LIVING-2.md); 6.2.6 is M5, the town alive (streams W, Z, V, K, O): sound round corners, eyes by the stage of
   the infected, crowds perceived as crowds, siege herds, the town's word, phones and arrivals, strangers banding, spots,
   rescues and police as groups. 6.3 is Stage 2 released, Neighbourhood (UPDATE-NEIGHBOURHOOD-63.md). 6.3.1 is its
   first fixes from play: the patrol car by the roads and back into it, INSPECT from any card, the field sandbox tools
   (UPDATE-NEIGHBOURHOOD-63.md §9). 6.3.2 brings in three pieces built beside it: real pistols (pistols.js), the
   townspeople's own guns (civ-arms.js) and a body for every person (physique.js), wired together (UPDATE-632.md).
   6.3.3, Traverse: over, through and under — windows, walls, cars, hedges and gaps crossed by the body that crosses
   them (traverse.js, UPDATE-TRAVERSE.md); with FIRST NIGHT's "How it begins", weapons held by every body, first person
   polished (the sights let go, every sight and pistol its own) and the officer on his way (UPDATE-633.md).
   6.3.4, Neighbourhood: the Battle Director (director-stream.js, director.js: the Pulse, NOW, the auto-director, the
   dashboard, helmet cams), Bring him in (bring-in.js: one order to recover, secure, capture, rescue, arrest or bring in
   the body, given from the Director's HUNT too), the personnel database (personnel-db.js: every person the game knows
   as a record, a query bar, window.CinderDB; PERSONNEL-DB.md), magnified optics built as optics (pov-optics.js), the
   infected going down drawn in every picture and counted, and M for the marks while watching (UPDATE-634.md).
   6.4, Hands: melee M1a, Quiet killing: every swing, thrust, grab and fall worked out from the man's own body and the
   object's mass and balance (body.js, men-balance.js), objects, contact, wounds by mechanism, grips and weapon retention
   (melee-arms.js, melee-contact.js, grapple.js), the sound of a fight, going quiet, the log and the duel yard
   (melee-sound.js, melee-mind.js, melee-log.js, duel-yard.js), and the drawn body that is the simulated one
   (melee-figure.js, melee-pose.js) (UPDATE-HANDS-M1A.md).
   6.4.1, the Melee Duel: the gallery's bugs fixed by the model (a punch's coupled mass learned, the fist soft on the body,
   the trunk hurt by how far it is pushed in, no bones under teeth, a heavy thing raised as it comes and a man who stops
   where it strikes), the narrator's grammar, the drawn snap and stick, and a mode of its own: six arenas, a dozen
   matchups, slow motion, slow on blows and replays of the highlights (duel-arenas.js, duel-ui.js; UPDATE-HANDS-641.md).
   6.4.2, Close Quarters 2 Stage 1 "Clear by sight" with its 1.1 fixes: what a man has not seen (room-grid.js, coverage.js,
   coverage-fx.js), one team engine for a pair and a man alone, calls as sounds (cqb-team.js, cqb-door.js, cqb-calls.js),
   what each man knows of rooms (cqb-know.js, cqb-forces.js), grenades judged and reacted to (devices.js); and, by the
   men's reading of the room, the carry (the muzzle off a mate), the first look on the hard corner, and one reaction to
   every grenade he knows of (UPDATE-CQB2-1.md, UPDATE-CQB2-11.md).
   6.4.3, Duel sides: the Melee Duel with one to eight men a side (mode-duel.js, duel-yard.js, duel-arenas.js, duel-ui.js),
   a man with a knife no longer counted out of ammunition (prisoners.js), and the end of every game a notice with the
   field running on beneath it, not a frozen screen behind a card (run-on.js; UPDATE-DUEL-643.md).
   6.4.4, Hands, men against men (melee M1b): the read, the parry as two objects meeting, the guard as a place, the bind,
   footwork and measure, the line chosen for the opening, blows that stop where they land, and melee in first person
   (melee-men.js; body.js, melee-contact.js, melee-figure.js, gl-world.js); the yard's starting spots on a clear line
   (UPDATE-HANDS-644.md).
   6.4.5, the film: a reference sword duel recreated as a test: the film's still camera (gl-world.js 'cinema'),
   four film places, swordsmen in hakama, sparks where steel meets steel (duel-film.js, duel-arenas.js, duel-yard.js,
   melee-figure.js), with a frank verdict on what it does not yet match (UPDATE-FILM-645.md).
   6.4.6, the register: people the game knows by name before any campaign makes them, the film's two swordsmen first,
   with their lore, bodies, skills, where they are and what they can be posted as (notables.js); the personnel database
   lists them (source 'register') and gains the close-combat fields; the duel fights them by name (UPDATE-REGISTER-646.md).
   6.4.7, Trees: leaves from among the men are solid and hide what is behind them (no far trees showing through near
   ones), spruces of branch whorls with snow on them, crowns and bushes of many clumps (gl-world.js, gl-core.js;
   UPDATE-TREES-647.md).
   6.4.8, notes in the game: every edition's notes, for the player, under the edition tag (WHAT'S NEW), and a notice once
   when a new edition is loaded (notes.js; UPDATE-NOTES-648.md). From now on no edition ships without its notes.
   6.4.9, Motion: the body behind the blow (hips, chest, weight and feet from the same plan as the hands, read ahead),
   breathing and sway, the body posed at the moment drawn, the hands carried across a change of plan, blades met where they
   meet, the hakama and sleeves as cloth, the sound of the fight, and no rifle or radio on a swordsman (body.js,
   melee-men.js, melee-figure.js, melee-audio.js; UPDATE-MOTION-649.md).
   6.5, the Duel, beautiful: the duel's own sun, sky, air and shadows, finished like a photograph; the film places built
   with facades, raised ground and a city all round, and a place the seed makes; every head near enough to see a solid
   in the chosen style, Toy Nose (gl-core.js, gl-world.js, duel-arenas.js, head-mesh.js, head-style-toynose.js;
   UPDATE-DUEL-65.md).
   6.5.1, Swinging on a hill: the wind-up's room measured over the ground a man stands on, in battles as in duels; a man on
   a rise higher than his shoulder had no swing at all (melee-contact.js; UPDATE-HILLSIDE-651.md). Battles change where men
   fight hand to hand on raised ground. */
/* 6.6, Steel: the medieval update's first stage (MEDIEVAL.md; UPDATE-STEEL-66.md): swords, polearms, maces and shields as
   objects, the ways of holding them (half-swording, the murder stroke), armour by period and by part with its gaps
   (harness.js), blows that cost breath, and The Hold (hold.js, hold-ui.js): a band against the dead or another band,
   stations nobody orders, the dead finding the living by scent, sound and each other. Battles change where men fight
   hand to hand with no room to swing and where blows tire them (S.meleeRoomModel, S.meleeBreathModel). */
/* 6.7, Household: the medieval update's second stage (MEDIEVAL.md §2; UPDATE-HOUSEHOLD-67.md): fighters you keep, hired
   from a market of real people, whose skill is the practice they have done (melee M1c: the pell, paired drills, sparring
   and wrestling, each from the model, never a roll), whose teachers' habits pass on, who carry their wounds, and who are
   put through the lists, the gauntlet, the mêlée and the gate; death permanent, knighthood earned (household.js,
   household-ui.js). No battle changes. */
/* 6.7.1, Fair yard: two fighters asked for alike in the duel yard have even chances from either corner. Each man looks
   for the other from his own side of the pillar (mode-duel.js nearSide: both had been sent to its east face), and a man
   with no body asked for is one of his yard side's people, not his army's (duel-yard.js). S.duelFairModel; men against
   men only; battles, the Hold against the dead and the yard against the infected are unchanged (UPDATE-FAIR-671.md). */
/* 6.7.2, Hands and ways out: among the infected a raise lasts while its reason does, a section's leader reckons whether
   they are found, whether the people they came for are in danger and whether the job can still be done, from what
   reaches him, and acts on it: weapons up, the quiet dropped, operators moving under cover, pulling back or calling it
   off (reckon.js, S.reckonSwitches; the Hold's break-away). And a change of weapon, a magazine or a sling is an act of
   the body, drawn from its phases (hands.js, S.handlingSwitches). UPDATE-WAYSOUT-672.md. */
/* 6.7.3, Kit: everything a man carries has a site on him and is drawn there (kit.js S.kitOf, kit-draw.js), and every
   draw, pick-up and hand-across is an act of his body timed from the man: grenades, knives, the spade, the bayonet,
   the launcher, first aid, stripping and passing magazines, weapons picked up off the ground (S.kitSwitches). And the
   Hold's prisoners drawn as men, not the map's boxes (prisoners-fx.js, gl-world.js). UPDATE-KIT-673.md. */
/* 6.7.4, The House: why the House lost its wins (6.4's grab as forces, 6.4.2's lone clearing, 6.6's breath) and the three
   defects among them fixed: no clearing alone against his own book (cqb-forces.js S.cqbAloneModel), the gun in his
   hands is what he strikes with (melee-arms.js S.meleeHandsModel), and the quiet rung waits only on one that is coming
   (melee-mind.js S.meleeLetComeModel). Built on 6.6 as 6.6.1, carried onto 6.7.3. UPDATE-HOUSE-674.md. */
/* 6.7.5, Fixes: nineteen review findings in 6.7.2-6.7.4 (the leader's reckoning, grenades as acts and the stack's
   timing, kit acts and their drawing) and the fields of a man at grips declared (test-tempo-51). UPDATE-FIX-675.md. */
/* 6.7.6, Fixed bayonets: the loose ends of 6.7.2 and 6.7.3. The relay reached and held round its mast (reckon.js,
   outbreak.js, withdraw.js), the Hold's leader asks before breaking away, a man yields lying down (S.outFixSwitches);
   the rifle taken back loaded, the fumble from the hands, bayonets fixed, the launcher kept, legs during acts, the reach
   drawn right, a kit act's words given back (hands.js, kit.js; S.handsFixSwitches). UPDATE-BAYONETS-676.md. */
/* 6.8, Harness: armour as pieces with derived mass and effort, the point's angle, damage that stays and fit (harness.js);
   the visor as a choice, down and up, wrestling and the dagger to a gap (harness-body.js, wrestle.js); arming, taking it
   off and taking it from the dead as acts (arming.js). UPDATE-HARNESS-68.md. */
/* 6.9, Mates part 1: the slice of defects behind men who fight alone: the check-fire shift kept by the arbiter, the
   trench's fire steps, the sand's pinned flag, the casualty's two gates read from the way, the Hold's step in and its
   care, the quiet kill that yields to a grabbed mate (mates-fire.js, mates-section.js, mates-close.js; S.matesSwitches).
   UPDATE-MATES-69.md. */
/* 7.0, The Old Coast: The Parish: the Household grown into a roguelike on the lore's own ground, Lower Normandy
   1424-1450: the parish grown from its rules, its register, the window raised, raids that end by men, the field after,
   ransom on real estates, the run and its book (coast-*.js, stands.js; S.coastSwitches). UPDATE-COAST-70.md. */
/* 7.0.1, The Old Coast reviewed: seventeen defects in the first stage (soft-locks, rematches, the record, a hidden
   die, a crash). UPDATE-COAST-701.md. */
/* 7.0.2, The free camera: an eye that belongs to nobody, flown from any view (the map, a man's eyes, the film's camera, a
   replay), its speed its height, on the wall's clock; and the film's light on any battle from it (free-cam.js, gl-world.js
   povFreeCamera). UPDATE-FREECAM-702.md. */
/* 7.0.3, The Stronghold: a squad against a squad in one house, with hostages; doors with leaves and the breach; the light
   and the sound of a fight indoors (house-plan.js, breach.js, mode-stronghold.js, stronghold-ui.js, interior-light.js).
   UPDATE-STRONGHOLD-703.md. */
/* 7.0.4, The way in: a team with an aim in a building goes by the way there and passes the corridor; its leader chooses
   the way in, door or window, from what he knows (way-in.js; S.wayInModel); the Stronghold's charge, escort and quiet
   house fixed. UPDATE-WAYIN-704.md. */
/* 7.0.5, The Horde: a horde of the infected walking in from one side of a generated town, and the time before it gets
   there; the leader reads the ground by what he knows and they get ready (a house barred and posted, a line with wire and
   mines); the city's edge, after Yonkers; a grenade with its pin out never just gone; goggles up at dusk (horde.js,
   horde-ui.js; S.hordeModel, S.liveDropModel, S.gogglesDuskModel). UPDATE-HORDE-705.md. */
/* 7.0.6, Sooner: the horde's time before it one to three minutes, by default and in every battle at a click; the
   tally minimised to a line or closed to a chip (horde.js, horde-ui.js). UPDATE-SOONER-706.md. */
/* 7.0.7, Holding in depth: men taught to hold a house hold it from the inside out, ambushes from the far side of the rooms
   on the ways to its heart, falling back a room as the assault takes rooms, firing through the partition where they were
   taught to; a man taught what stops fragments throws no grenade through an opening with his own beside him (hold-depth.js;
   S.holdDepthModel). UPDATE-DEPTH-707.md. */
/* 7.0.8, Go firm: a man walking while a mate fights stops where he has a line and fires, as far as he was taught the
   contact drill and has drilled it; a recruit walks on or drops flat (mates-firm.js; S.mateFirmModel). UPDATE-FIRM-708.md. */
/* 7.0.9, Smoke and steel: a pistol's slide and a rifle's bolt cycle on each shot and hold open when empty; powder smoke
   off the muzzle, a hot barrel's thread of smoke, steam in the wet and the cold (gl-world.js, pov-control.js).
   UPDATE-ACTION-709.md. */
/* 7.0.10, The call: a man who sees the enemy calls it, a sound his mates hear or miss, carrying the clock, range and
   feature he was taught to give; a mate believes the words, looks there, goes firm on it and passes it on (mates-word.js;
   S.mateWordModel). UPDATE-CALL-710.md. */
/* 7.0.11, At grips: in the Hold a man goes to a mate the enemy has hold of, by what his people teach of it; the trained
   send the two nearest to the holder's open side, the untrained close up as before (mates-close.js; S.mateGripsModel part
   'help'). UPDATE-GRIPS-711.md. */
/* 7.0.12, Metal: a round on metal rings at the metal's own modes, a post's ping, a truck's boom and rattle, armour's long
   tonk, where it was noise through one filter (gunaudio.js renderMetal; ballistics.js vehicleSkin, S.metalSoundModel).
   UPDATE-METAL-712.md. */
/* 7.0.13, Tap: every sound at its own battle moment through one clock, the 44 voices to the loudest on one dB scale,
   stand-ins for six kinds that played as a carbine, takes rendered in a worker and primed per battle (sound-tap.js,
   sound-worker.js, rounds.js). The floor the sound editions after it stand on. UPDATE-TAP-713.md. */
/* 7.0.14, Strike: every round lands somewhere you can hear, voiced from the energy it gave up, how square it came, how
   long the contact lasted and what it struck; a ricochet whines by its own Doppler, a door opened and a door kicked are
   two sounds, far strikes and fragments go to one grain player (impact-audio.js, impact-voice.js). UPDATE-STRIKE-714.md. */
/* 7.0.15, Out loud: spoken words heard where they are said, at the effort they are said with: a voice for the world
   shaped by effort (an LF glottal pulse and six formants), the headset keeping only real radio, WORDS on the screen,
   a soldier's voice a man's (voice-source.js, voices-out.js; comms-ui.js, voice-bank.js). UPDATE-OUTLOUD-715.md. */
/* 7.0.16, Report: every gun's report made from its load (powder, pressure, bore, barrel, action) off the nearest of ten
   anchors, carried by its own level and aimed by its muzzle's pattern; a suppressor its own cough with a cold can's pop,
   a battle priming only the keys it fields and a reload once a kind (gun-report.js). UPDATE-REPORT-716.md. */
/* 7.0.17, Crack: a passing round cracks from where its shock was sent, solved each step from the battle's own flight
   and timed and panned from there, Whitham's length and strength from the flying body; and one rule for the report's
   step, kept by the tap for a round's strikes and its crack alike (crack-field.js; sound-tap.js, impact-voice.js).
   UPDATE-CRACK-717.md. */
/* 7.0.18, Engines: each vehicle's engine driven by its drivetrain (its engine, gears, tracks or tyres, mass and what
   the battle has it do), heard at the state it was in when the sound left it, each aircraft a voice of its own, the
   siren the car's; and the parity battles fought with every reader of the tap at work (vehicle-voice.js;
   test-engine-60-parity.cjs PAGE_READERS); and the wave's integration review: a voice held from when its sound begins,
   a man's crack born at his muzzle and only the heard battle's, one man one line, a word cut only by a flash word
   (sound-tap.js, impact-voice.js, crack-field.js, voices-out.js). UPDATE-ENGINES-718.md. */
/* 7.0.19, Struck: a round's strike is a strike, not an instrument. Struck metal is a dense, damped ring under the splash
   (third-octave bands of noise, each dying at the loss factor the thing has where it stands, radiating from its edges
   under its critical frequency), where 7.0.12 rang a few clean modes for seconds; a container, a lorry's cab and a car
   each their own sheet; a take lands by its first tenth of a second under a strike's ceiling, its top into the ear's
   overload once; a plank, a board and a door crack and knock where 7.0.14 rang a marimba's bar; a helmet on a head is
   damped over the head's thump; the soundscape's own wood, concrete and brick ring as bands (gunaudio.js METAL, STRUCK,
   metalStrike, renderMetal, MATERIALS; impact-audio.js timber, helmet and metal; impact-voice.js materialOf). And the
   world speaks in the old voice again, its phrase bank given the world's words so a shout is one voice's, not the
   bank's and a synthesiser's word by word, rendered in the sound worker and captioned at the rate it is played
   (voices-out.js, voice-source.js, voice-bank.js, make-radio-assets.cjs, assets/radio). UPDATE-STRUCK-719.md. */
/* 7.0.20, The Foundry: a combatant that is not a man — the Foundry's frames, a body by parts with plates, actuators, a
   core and luck by what a round meets (machines.js), a mind with nothing human in it and a killer's sums (the datalink,
   shooters fixed by their reports, fire shared out, the value of a man down: machines-mind.js), plasma, a rotary gun and
   a 12.7 rifle (machines-arms.js), the years of the war and each side's size and make-up (machines-era.js, ui-shell.js),
   the men's answer — AP, the M107, aim where it tells, the dead frames' guns (machines-men.js) — and the pieces that come
   off them (machines-fx.js, gl-world.js). UPDATE-FOUNDRY-720.md. */
/* 7.0.21, Mending: a Hold from its own screen starts again. The page's form writes the landing's coast by name into
   every battle's settings, and coast-fights.js read any coast as an Old Coast fight with sides; it now reads only the
   coast fight S.coastFightSettings makes. UPDATE-MENDING-721.md. */
/* 7.1, The Seed: the first stage of the move to TypeScript (src/*.ts, built to same-lined .js by build-ts.cjs; sim.js
   rewritten as src/sim.ts) and the engine it grows from (src/engine.ts: tables, systems, events), with three models
   seeded on it: smoke as a field the wind carries (smoke-field.js, smoke.js, S.smokeFieldModel), materials as
   properties (materials.js, S.materialsModel: rounds that skip, cover men know), and the battle off the main thread
   (snapshot.js, battle-link.js, battle-worker.js: the Household's unseen trials). UPDATE-SEED-71.md. */
/* 7.2, The ops room: the base's operations room as a command centre. A battle fought in the worker, and the room's
   screens reading it: the company's picture, a drone, a helmet, the radio, strength by SITREP (ops-board.js on the
   battle's side, ops-room.js on the page: one canvas atlas, one texture, one draw call). UPDATE-OPSROOM-72.md. */
/* 7.2.1, Smoke, as it looks: the smoke field drawn as a volume, walked by a ray for every pixel through the same smoke
   the men's sight reads, with billows from a noise that keeps its mean, sunlight through it and its shadow on the ground
   (smoke-look.js; gl-world.js draws the frame into its own picture when there is smoke). UPDATE-SMOKELOOK-721.md. */
/* 7.3, At the double: the same battles for less, every battle the same to the bit as 7.2's. Seven switches: one layout
   for a man and the battle (S.speedMove), the sight batch read first (S.speedPerceive), the trigger's checks asked of
   the men index (S.speedFire), the cheapest question first (S.speedMinds), the bookkeeping round the men
   (S.speedUpkeep), the renderer without its garbage (S.speedDraw), a spare battle worker (S.speedLoad).
   UPDATE-SPEED-73.md. */
/* 7.3.1, Eyes on the door: the stronghold's holders see. Told where to keep their eyes they were given a point where
   every reader takes a bearing, and their heads went to NaN, which sees nobody (mode-stronghold.js now gives the
   bearing); and its hostages can be hurt, where a prisoner's wound was thrown away (battle-integration.js).
   UPDATE-EYES-731.md. */
/* 7.3.2, One master: the house defence (cqc.js buildingDefence) posts only the men free to take a post, as hold-depth.js
   does: not the Stronghold's guard, whose work is the hostages. Posted, he watched a window post's arc from where he
   crouched instead of the hostages' door. UPDATE-GUARD-732.md. */
/* 7.3.3, Carried out: a hostage down past walking leaves the file being led out (the man behind him followed him and
   both stayed in), and a man of the assault goes back and carries him out by medical.js's carry to the team's casualty
   point, now where it formed up, outside (mode-stronghold.js). UPDATE-CARRY-733.md. */
/* 7.4, Over the river: an air assault on a map of 2.2 by 1.5 km (an airfield on the Vir, a mall across the road, the edge
   of a town: airfield.js, mall-plan.js); helicopters as shapes made of parts that the battle's own rounds find (rotors.ts);
   the raid for the post in the mall, its officer's choice and the town's quick reaction force (mode-river.js); the fuel
   fires' black columns (smoke.ts fuelFire, river-fx.js); and the fires' spread read from each fire's own reach, the same
   to the bit (fire.js). UPDATE-RIVER-74.md. */
/* 7.4.1, The plan: the raid's commander reads the mall's doorways off its plan before take-off (river-plan.js): the
   ground each doorway looks onto, by his fieldcraft; ways in by staff doors; landings, forming-up places and a cut-off
   on the back doors in dead ground; each section given its part before take-off; smoke for a crossing an eye looks onto;
   the escorts called onto doorways that fire on the raid; the aircraft relaying the sets, flying on past a waypoint they
   swing wide of, and their door gunners not firing across their own aircraft (rotors.ts). UPDATE-PLAN-741.md. */
/* 7.4.2, Heat: the guard's shoulder-fired heat-seeking missiles and the aircraft's flares, as a general model of the
   mechanism (heat.ts: the hot things, the seeker's cone, the missile as a round steered by proportional navigation, the
   crews' flares, warnings and breaks; manpads.ts: the gunner's act from the untrained to the elite; rotors.ts: the break,
   a burst high in the air on the aircraft alone); the guard's launchers and the crews' flares as river details; and the
   aircraft sent to the case, with the wounded carried to them (mode-river.js). UPDATE-HEAT-742.md. */
/* 7.5, Lift after lift: a large air assault on the same airfield against the Foundry's treaty frames of year one, in
   cells at the tower, the terminal, the mall and the hangars (mode-lift.js); the brigade's lifts of eight transports,
   each read for dead ground by its planners before it flies (lift-plan.js, on river-plan.js's tools); its commander's
   call for the next lift by the frames he believes standing; and the battle's screen and panel (lift-ui.js).
   UPDATE-LIFT-75.md. */
/* 7.6, Three trades: pararescue, SEALs and Rangers, and the line infantry they are measured against, as what each man
   knows, carries and is for (trades.js: skills round each trade's centre, the close-quarters curriculum, the medicine
   levels with their tiers and whole blood, the doctrine on contact); three missions on the airfield, one for each
   (mode-trades.js: a downed crew brought out by HH-60s, a night reconnaissance from a boat with the pump man's dilemma,
   a company's parachute assault on the runway); the H-60 in the helicopter model (rotors.ts, river-fx.js, heat.ts); the
   screen and panel (trades-ui.js). UPDATE-TRADES-76.md. */
/* 7.7, Clear view: the screen in three levels, FULL, CLEAR (the default) and BARE, with the rail behind ☰ and the command
   deck to one row; a fold on every panel; every mission's tally in a frame of its own in the right-hand column, that folds
   to a line and closes to a chip (clear-view.js); and a night interface, by hand-set tokens and a pass that gives every
   file's written-out colours their night twins, on its own at dusk and at night by the battle's light (night.js,
   clear.css). Presentation only. UPDATE-CLEAR-77.md. */
/* 7.7.1, Working parts: every gun's parts move by its own system (actions.js): a slide on its measured stroke, a carrier
   on the gun's own cycle with the handle that rides it, a turn-bolt and a pump worked by the man's hand after each shot,
   hammers cocked and let down as each gun's are, a revolver's drawn back by the pull with its cylinder turning, belts fed
   a link a shot, the RPG-7's hammer, the M107's barrel and a tank gun's recoil; the townsman's pump, the AKM, the Kar 98k
   and the deer rifle drawn as the guns they are (gl-world.js, ragdoll.js, pov-weapons.js, pov-control.js). Presentation
   only. UPDATE-PARTS-771.md. */
/* 7.8, Ways: a route is a reading of the ground (ways.js, WAYS.md). The fields a company or a section keeps of what the
   enemy it knows of can see, standing and crouching, and of where its men have been hit, pinned and shot at, read by
   every man's route at his own weighting (his fieldcraft, his task, his fear) through the search's own layer; the long
   routes planned coarse on the same fields and walked a leg at a time; the section's route and the flank on the same.
   Off, every battle is 7.7's to the bit. UPDATE-WAYS-78.md. */
/* 7.9, Headroom: the static world in squares (gl-world.js, S.worldTiles): built square by square, drawn only where the
   camera looks (nearest first from a man's eyes), a change built again in its own square with the light's occluders and
   the boxes near a body over its ground; nothing a frame does walks the whole world (the minimap's fixed things drawn once,
   district.js; the labels; the crowns' shadows); static layers for other files' fixed things (GL.statics). Presentation
   only. UPDATE-HEADROOM-79.md. */
/* 7.9.1, Asked once: two loops that asked a route every step, fixed where they start. The second man of a two-man carry
   is the nearest who can walk to the casualty and is able to carry, not the nearest over a wall or a man who has broken,
   and one with no way to his place lets go (medical.js); a man crossing to his new section is not sent while he is
   broken, dazed or able only to crawl, and is otherwise given his route once a second at most (reorganisation.js).
   UPDATE-ASKED-791.md. */
/* 7.9.2, Mend: a broken femur, pelvis or shin bleeds inside as it was meant to (its clot time was never where the
   clotting looks, so the bleeding went NaN and stopped), at rates set by what a closed fracture loses (injuries.js,
   medical.js); in JOLLY the crew carry a casualty to the lee of their wreck and then to the landing, not to a collection
   point six hundred metres off (mode-trades.js). UPDATE-MEND-792.md. */
/* 7.9.3, Quiet glass: the first of the Instrument's steps. In CLEAR the sections are rings at the foot of the screen,
   four arcs broken where each is short (men up, ammunition, the pinned, the net) and the drill in the middle; a section's
   new WHAT and WHY stand over the rings for six seconds; an amber dot marks news the camera has not been to; halos at the
   screen's edge for the sections and the Director's moments off it (glass.js, glass.css; ux-sections.js's reading
   shared). Presentation only: the battle is the same to the bit with it on and off. UPDATE-GLASS-793.md. */
/* 7.9.4, The morning: NIGHTWATCH's guard keeps a book of every way it learns of the team (seen, heard firing, told by the
   pump man, or told when he is found), at its own error and in the words the post would use; the pump man walks one
   round, is expected back when it should have ended, stays in under an alarm and carries no set; left tied in the hide,
   the night runs on past the boat, the post's search walks his round, and the battle ends when he is found, comes in or
   at first light (mode-trades.js, S.morningModel; trades-ui.js). UPDATE-MORNING-794.md. */
/* 7.9.5, The next night: HARD LANDING opened from NIGHTWATCH's end with the guard's book (THE NEXT NIGHT on the tally);
   where the book last put men in the woods, the guard sends two more men to a grove's edge to watch that ground and the
   way to it from the water as the guard knows it, one with goggles, and the company's plan does not know of them; the
   tally says what the book left the guard, when the guard, the post and its leader first knew of the jump, when the post
   first fired and at what, when the garrison's commander first heard from it and whether its leader took command
   (mode-trades.js, S.nextNightModel; trades-ui.js). UPDATE-NEXTNIGHT-795.md. */
/* 7.9.6, The command room: the ops room finished as a place to stand in and command from. You walk it as yourself, a man
   of your own whose name and body are kept from visit to visit (you.js; places.js placeYou), in first person or over your
   shoulder at a place (V); a man walked by hand comes up to a wall or a table and goes along it (possess.js). The plot
   table is the post's own screen (ops-room.ts): a section, an order and the ground, and ZERO calls SUNRAY on the
   battalion net, who passes it down his own as his order (post.ts); the company's reins, four wars for the wall, and
   the battalion net in the room's loudspeaker. UPDATE-ROOM-796.md. */
/* 7.10, Pristan: a new place and the special forces' work in it. Nizhnyaya Pristan, a Line town on a backwater of the Vir
   (pristan.js on the building kit, build-kit.js); the other side living its night there, posts, rounds, sleepers woken by
   what reaches their beds, reports, the alarm on evidence, the turn-out, the battery and the reserve (life.js); river
   craft (craft.js), the hover, ropes, hoist, armed H-60s and a ditching by its own fall (rotors.ts), the controllers
   (jtac.js), cold water (cold.js), Delta and SWCC and the trades' medicine (trades.js); a planner that reads the ground
   from what our side believes (sof-plan.js) and three missions on it, THE BOOK, THE BARGE and COLD WATER (mode-pristan.js,
   pristan-ui.js); and a look for every building in the game, the airfield of Over the river retrofitted.
   UPDATE-PRISTAN-710.md. */
/* 7.10.1, Meridian: a sixth army, the Meridian Contract Group, a company and not a country (factions.js, colours.js,
   peoples.js): veteran contractors under one equipment standard, issued through the kit every army already has (plates,
   goggles, a radio each, suppressed rifles, tourniquets, role loads the legs read, locomotion.js), and a commander who
   breaks contact or defends by the SITREPs that reached him, never the truth. An observer's equipment ledger for every
   army in The armies panel, and the soldier's card shows his suppressor, load and radio (factions-ui.js). Brought from
   the v.1795 folder without its grass and foliage. UPDATE-MERIDIAN-7101.md. */
/* 7.11, The draw: the battle the game opens on, drawn. A coin: an even fight between any two armies of the game (the
   Foundry among them, on the same sections) on the old draw of sizes, ground and vehicles, or an uneven one from a table
   of eight (the Foundry against the guns and the drones, a swarm, armour, guns, air or gunships for one side, a night
   raid, veterans against a levy), the side it favours drawn by a second coin (random-start.js). What one side has of its
   own is `settings.sides[team]`, read where the shared settings are (fire-support.js, drones.js, drone-crews.js,
   operations.js, factions.js); gunships over a skirmish (side-gunships.js); the draw at the head of the card of the
   opposing forces, which now opens the first battle too (colours-ui.js). UPDATE-DRAW-711.md. */
/* 7.12, In hot: the attack aircraft flown by the forces on them (flight.ts: a gunship's rotor by momentum and blade-element
   theory, a jet's lift, drag and thrust), their crews' sights (sights.ts), fire control (firecontrol.ts), the gunship's run
   and the jet's pass flown as crews fly them (runs.ts, passes.ts); the crew's own sight or head-up display in a window as
   they line up (sight-view.js, gl-world.js GL.camShot); a player's hands on a gunship (stick.ts, cockpit.js); and aircraft
   drawn at their real attitude and range (battle-air.js, cabin.ts). UPDATE-INHOT-712.md. */
/* 7.11, The draw: the battle the game opens on, drawn. A coin: an even fight between any two armies of the game (the
   Foundry among them, on the same sections) on the old draw of sizes, ground and vehicles, or an uneven one from a table
   of eight (the Foundry against the guns and the drones, a swarm, armour, guns, air or gunships for one side, a night
   raid, veterans against a levy), the side it favours drawn by a second coin (random-start.js). What one side has of its
   own is `settings.sides[team]`, read where the shared settings are (fire-support.js, drones.js, drone-crews.js,
   operations.js, factions.js); gunships over a skirmish (side-gunships.js); the draw at the head of the card of the
   opposing forces, which now opens the first battle too (colours-ui.js). UPDATE-DRAW-711.md. */
/* 7.13, Living ground: every battle has a day of the year that agrees with its biome (season.js); the ground's kinds are
   painted on every map by one painter the battle's grid shares (sward.js S.groundPaint), tinted by the date; grass is
   drawn round the eye in rings of tufts and the battle knows its height cell for cell, a man lying in a July meadow hidden
   from a field's length (sward.js, swardModel); autumn turns the crowns tree by tree, leaves fall and lie, the crowns and
   the grass move in a gusting wind that the smoke and the fires feel too (sward.js S.gustAt, gustModel; smoke-field.ts,
   fire.js; ground-life.js, gl-core.js, gl-world.js). UPDATE-GROUND-713.md. */
/* 7.14, The atlas: every battle placed on the map of its world, dated and kept. The Vir's sheet grown from its lore
   (tools/atlas: the stream-power law under the lore's course and fall; atlas-vir-data.js) and the planet around it
   (atlas-planet-data.js), read by atlas.ts; one clock, the war's own count, the sun and the moon, the climate and the day's
   weather (atlas-time.ts); the war's theatres, a fight placed where its armies met and shaped by the place and the day, the
   record handed to the battle before it sets up (atlas-place.ts, atlas-battle.ts); every battle and every man kept
   (ledger.ts); the map, the world and the ledger in one panel, the day and the place in the title bar (atlas-map.ts); the
   Compact's names the planet's own (colours.js, peoples.js). UPDATE-ATLAS-714.md. */
/* 7.15, The keep: the command room's air wall, the attack jet's targeting pod and its cockpit under the head-up display,
   drawn from the board's aircraft and falling bombs (air-feeds.ts, ops-room.ts, ops-board.ts); the headquarters' guard,
   three reliefs on its doors and round the block; pictures painted from seeds and the atlas, the roll of honour, and turned
   sculptures: Watt's governor, a coal ship, the aviator (hall-art.ts, places-fx.js, places.js). UPDATE-KEEP-715.md. */
/* 7.16, Wings, the first flight: fixed-wing aircraft and airships flown by the forces on them, built from their parts
   (air.ts, wings.ts: the air to 200 km, a wing through 360 degrees, the spin, piston and steam engines, propellers from
   their blades with their swing and slipstream, wheels, gas cells, ballast and the air a hull carries), and two of them in
   the player's hands at the air viewer's airfield (wings-fly.ts, wings-range.js; PLAY, IN THE AIR). UPDATE-WINGS-716.md. */
/* 7.17, Wings, the guns: aircraft armed and fighting, every round flown and every wound its own physics (the gun effect, airrounds.ts,
   the strike volumes and wounds in wings.ts, airfight.ts's pilots, crews and men); four fights in the page (PLAY, IN THE AIR).
   UPDATE-COMBAT-717.md. */
/* 7.19, Wings, fieldcraft: the country under the air fights, the sky's own light and the battle's eye, and a man down
   using the ground and the dark by his skill (airground.ts, airmen.ts).
   7.18, Wings, the silk: men out of lost aircraft, falling, under their canopies and on the ground, taken or brought in
   (airmen.ts; airfight.ts, wings-range.js); a new fight in the page (PLAY, IN THE AIR, Down over their line).
   UPDATE-SILK-718.md. */
/* 7.20, the world: a square of the war's ground is a window onto the world (its ground on the world's lattice, its
   woods, fields and houses the world's own: war-battle.js, trees.js, country.js), and you walk it as yourself, the
   window going with you and the war's clock running (world-walk.ts, world-walk-ui.js). UPDATE-WORLD-720.md. */
/* 7.21, the roll: each people's lists of names three times as long, the common names commoner (names-more.js,
   peoples.js; S.namesModel). UPDATE-ROLL-721.md. */
/* 7.22, the world, the same men: when the window of ground moves the men in it stay where and as they were and so do
   you, a unit on the march keeps up with the war, and a fight of the war's near you is fought in your window
   (world-walk.ts; war-visit.js, war-command.js). UPDATE-WORLD-722.md. */
/* 7.22.1: a man's name is drawn on a run of its own, so the longer lists of 7.21 no longer move what kind of soldier he
   is, nor any battle (factions.js makePerson). UPDATE-NAMES-7221.md. */
/* 7.23, the airbase: the headquarters stands beside its airfield, on one map 2.4 km across (places.js: the compound a
   precinct at its origin; src/airbase.ts: the field, its fleet, the tower, its people). The battle's own jets have
   wheels (flight.ts wingRoll) and its helicopters a cold start (rotors.ts PARKED, STARTING, STOPPING); a base vehicle
   moves when a man of the base is at its wheel. UPDATE-AIRBASE-723.md. */
/* 7.24, the cable: a jet home with no brakes takes the arresting cable (flight.ts: the hook, arrestMake, arrestPull:
   each tape on a reel whose brake's pressure goes as the square of the reel's speed, the reel emptying as she runs),
   the crash crew drive to her, a tug draws her off on a bar (towbar.ts), and the runway is closed till the cable is
   wound in (src/airbase.ts THE EMERGENCY). A practice engagement from the tower's board. An aircraft on her wheels
   at the field is a hull to every driver (vehicle-drive.js hulls). UPDATE-CABLE-724.md. */
/* 7.25, the cab: the control tower is a place a man can walk into (src/airbase-tower.ts: the cab's plan, what its
   screens are given, the stair for a man the player has taken; src/tower-cab.ts: twelve live screens and the lean-in;
   places-fx.js and airbase-fx.js: the console and its fittings). A tower assistant at the third position by day.
   UPDATE-CAB-725.md. */
/* 7.26, the lines: a battalion of 368 lives at the base (src/cantonment.ts: the lines, the armoury, the ammunition
   point, the range, the yard; src/battalion.ts: the roll, its day, its guard and a platoon's range day; src/armoury.ts:
   arms drawn and handed in at the hatch by storemen's legs; src/range.ts: a gallery range conducted as one is; the
   page's drawing in muster-fx.js and THE LINES board in muster-ui.js). The operation is 7.27. UPDATE-LINES-726.md. */
/* 7.26.1, going over: a trip is the ground's (malfunctions.js trip.ground) and a fall that hurts is the ankle, named
   through the wound seam: a graze at most, a break one time in ten. UPDATE-FALLS-7261.md. */
/* 7.27, the chassis: a vehicle on the ground is a body (src/chassis.ts: the hull on its wheels or tracks, tyres, engines,
   gearboxes, brakes and the invisible hand; src/chassis-ground.ts: the soil by the day, ruts, things, hulls and water;
   src/driver.ts: one driver at the pedals and wheel for every vehicle, the AI's and yours; battlefield.js: made roads
   graded; boarding.js: the crew feel the hull; src/racing.ts and racing-ui.js: Cinder Park, a lap race). Switches
   S.chassisModel and S.roadBeds. UPDATE-CHASSIS-727.md. */
/* 7.28, the tracks: the gun as one thing (src/gunlay.ts: the muzzle from the hull, turret and elevation; the gunner's
   own error; recoil into the hull; a bursting round's line clear, operations.js); crews drive off a rocket's line
   (ai-vehicles.js); men and hulls cannot share a place (src/hullmen.ts; the driver stops for his own men,
   vehicle-drive.js); the coxswain looks along his lane (seaborne.js, landing.js); the track's band and the glacis
   (src/chassis.ts); every ground vehicle on Cinder Park from a handicap start (src/racing.ts, racing-ui.js).
   Switches S.tracksSwitches. UPDATE-TRACKS-728.md. */
/* 7.28.1, a clear sky: the race's drones by choice (racing-ui.js THE SKY, S.settings.drones), a player's car held to its
   handicap start and its laps timed from it (src/racing.ts). */
/* 7.29, overhead: the close-support jet (A-10, Su-25) flies its pass low over the site with retarded bombs (src/passes.ts
   LETDOWN, RUNIN, OVER); a bomb falls through the battle's wind and its pipper assumes the wind at the jet (src/flight.ts
   stepRound `air`); the sight window watches the battle's own jet from the ground (sight-view.js EYES), and the staged
   film no longer opens for a flown pass (battle-air.js). Switches S.overheadSwitches. UPDATE-OVERHEAD-729.md. */
/* 7.29.1, from the tube: every mortar and gun round fired from a tube of its battery with firing data the FDC works out
   and flown through the battle's air (src/shells.ts; flight.ts drag by Mach and by height); its spread is the tube's
   wear, the propellant, the layer's hand and bubble, the bedding and the wind; the war's helicopter pass a flown gunship
   (src/passes.ts). Switches S.overheadSwitches. UPDATE-OVERHEAD-729.md. */
/* 7.30, muzzles: every round leaves the end of its barrel. A vehicle's machine guns where they are and drawn (src/gunlay.ts
   mountMuzzle, gl-world.js glMountGuns), a man's rifle from the muzzle of the pose he is drawn in (src/muzzles.ts, ragdoll.js
   in the battle), a blind-fire hold that ends when he is moved off it (corners.js). No proof switch. UPDATE-MUZZLES-730.md. */
/* 7.30.1, the cry: a man's scream is a breath pushed through folds that will not hold one note (gunaudio.js
   renderScream; the LF pulse and resonator moved in from voice-source.js unchanged). The pressure holds while the air
   lasts and drives the folds; each of a man's eight takes draws its share of breaks, the false folds' growl, a yelp and
   a dying fall, the head register, a second breath with sobs, and three recordings' colour (tools/voice). UPDATE-CRY-7301.md. */
/* 7.30.2, the wheat: a cry is the battle's (src/cry.ts): who cries is pain past what he masks, how is his breath and his
   blood, and it is heard by every man its level reaches over the din where he stands (sound-level.js, the country quieter
   than a town); a mate down is known by what a man saw, heard or was told, not felt; the shot gate cannot lay on what
   the corn hides, a shooter told to wound lays on the hips, and the corn's sight wants a clear line from the eye
   (operations.js, stands.js, marksmanship.js); and the mission A man in the wheat (src/wheat.ts). Switches S.crySwitches,
   S.wheatModel. UPDATE-WHEAT-7302.md. */
/* 7.31, the line: say what to put on the field in a sentence (src/spawn-line.ts reads it into parts, plans where every
   body stands and makes them by the battle's own makers; src/spawn-line-ui.ts the bar, chips and ghost with the field
   tools, the ` key); sections graded by their own talent, in any army's kit, given orders over their net; sneaking
   parties covert and quiet (ai-section.js t.quiet, extraction.js concealment against either side); arrivals from an
   edge, the infected as county rows walking in (horde-county.js C.line, zombies.js zs.sent); the field tools' count kept
   by the battle (sandbox.js adminSerial). Setters, scenes and code behind the developer switch. UPDATE-LINE-731.md. */
/* 7.32, windage: every round with drag flies through the battle's wind by one drag rule (src/flight.ts dragThrough,
   ballistics.js), and a shooter aims off by the drift he reckons, by his marksmanship (src/windage.ts). UPDATE-WINDAGE-732.md. */
/* 7.33, the field: the wheat drawn as wheat by its date and its wind, trees, bushes and hedges in their own shapes, the leaf
   over seen men thinned (gl-world.js, gl-core.js, ground-life.js); the wheat map's orchard and one date (src/wheat.ts, trees.js
   fruit); maize and sunflowers as stands (stands.js, country.js); effort as a critical-power balance (effort.js); a heard
   casualty sought where he was heard (cry.js); reverb from the place and the range (gunaudio.js); rockets that turn into
   the wind and a sight for them, the wind read along the line (flight.ts, ordnance.js, windage.ts); the line's describe,
   timers and triggers (spawn-line.ts). UPDATE-FIELD-733.md. */
/* 7.34, the Vir line: THE WORLD begins. The atlas's railway as a working network (src/rail.ts), the train's motion as one
   model at every distance (src/trains.ts, loaded with the battle), the world's trains, the signalmen and every load's
   papers (src/freight.ts), and the world on the atlas: its clock, the trains as they run, a train's waybill and a load's
   papers (src/world-ui.ts, src/atlas-map.ts). UPDATE-VIRLINE-734.md. */
/* 7.35, watch it pass: a window on the line ahead of a train of the world's (src/freight.ts watchSettings); the line laid
   in the battle as a road the beds grade, ballast underfoot (src/railwatch.ts), the rolling stock as the battle's
   vehicles with what they carry riding them, drawn by gl-world.js glRailCar and glRailway, placed each step from the
   world's run. UPDATE-WATCH-735.md. */
/* 7.36, riding: Hitch a ride on a train of the world's: to where it next stands (src/freight.ts nextStand), aboard
   through its doors as the battle boards any vehicle, the window raised again ahead of it with you aboard
   (src/railwatch.ts ride, src/freight.ts rideSettings, src/world-ui.ts), a rider's places in the vehicle view
   (gl-world.js); wagons empty on purpose, not knocked out. UPDATE-RIDE-736.md. */
/* 7.36.1, leaf in its place: through a perspective eye a clump of leaf's depth is its near side's (gl-core.js DISC_VS:
   w moves with z), so a bush or a crown no longer draws over the men, walls and trees in front of it. Drawing only.
   UPDATE-LEAF-7361.md. */
/* 7.36.2, braced: a wounded man screams at pain that is new, not on a clock (src/cry.ts): fear raises a call, never a
   scream; what he holds in rises with the share of his pain he has borne; a voice that has screamed in the last minute
   takes more to scream again. UPDATE-BRACED-7362.md. */
/* 7.37, sea lanes: ships on the Grey Sea in THE WORLD (src/ships.ts: a displacement hull's resistance, frictional,
   wave-making and in a seaway, against its engine, and a master; src/sea.ts: the ports, lanes by A* over a finer sea
   grid kept deep enough, voyages a minute at a time with one ship to a quay); the papers cross the sea both ways.
   UPDATE-SEA-737.md. */
/* 7.37.1, hold on: a wounded man who knows help is coming (a MAN DOWN about him heard, a mate beside him, a mate seen on
   his way) tries his best to keep quiet: he holds a call in as far as his whole mask, and a call of pain held comes out
   as a moan (src/cry.ts cryHelpComing). UPDATE-HOLDON-7371.md. */
/* 7.37.2, nobody came: a wounded man whose calls bring nothing comes to believe, by Bayes' rule on what calls in the
   battle are like, that nobody hears him, and calls less, moaning or silent between; his belief comes back with time
   and any sign of help; every cry spends the voice at its pressure (src/cry.ts cryListen, cryHope). UPDATE-NOBODY-7372.md. */
/* 7.37.3, thick and thin: smoke hides what is in it from the player as from the men (a ray 98% smoke still pays for the
   rest of its way; a pixel no half-size walk fits is walked at full size; on the map the leaf before the smoke); the
   map's grass keeps its tufts in place as the camera zooms, thinning tuft by tuft, and from high up the ground draws
   the sward the battle has: tussocks, gaps, the stems' wall and shadow at an edge (smoke-look.ts, ground-life.js,
   gl-core.js swardLook). UPDATE-THICK-7373.md. */
/* 7.37.4, the kick: the battle tank built as a tank is (gl-world.js glMBTHull, glMBTTurret); its gun's recoil the battle's,
   run out by its recuperator, the hull given every bit of the shot's momentum (src/gunlay.ts gunKick, stroke); the blast
   puts the charge's smoke and the dust the ground gives into the battle's air (gunlay.ts blastOf, src/smoke.ts gunSmoke,
   blastDust, blastSnow), drawn as it forms (glGunBlast); cases leave their own guns' ports at their own length
   (casings.js portOf). UPDATE-KICK-7374.md. */
/* 7.37.5, face on: every pilot of the battle has a camera on his panel looking at his face (face-cam.js, sight-view.js
   FACE), and he looks about as the man he is (src/aircrew.ts: every pilot a person of his army, schooled as aircrew;
   src/pilot-look.ts: his look from his task and his nature, his head by the minimum-jerk curve, slowed by g); a Ka-52 that
   loses its rotor puts its crew out in their seats (src/ejection.ts: the K-37-800, and the jets' seats for when a jet can
   be lost), the camera staying in the aircraft. UPDATE-FACEON-7375.md. */
/* 7.37.6, their fire: a belt-fed gun spits fire round by round, a stab of flame a picture or two long with its hider's
   star or the .50's ball, sized by its cartridge's charge (gl-world.js mgFire, weapons.js charge, belt), and throws a
   link with every case (casings.js); every fighting vehicle is built as what it is, the Kestrel, Merlin, Mule, Jackal,
   Saker, Snapper, Terrapin, Caiman and Otter, each gun drawn so its recoil is seen (gl-vehicles.js, VLOOK).
   UPDATE-FIRE-7376.md. */
/* 7.37.8, take it back: Ctrl+Z takes back the last hand edit, from the field tools or the line, newest first (sandbox.js
   adminMark, adminKeep, adminUndo: what an edit added read off the battle's own lists, a man taken off put back);
   sandbox-ui.js the key. UPDATE-UNDO-7378.md. */
/* 7.37.9, by hand: a man's hands as his body moves them, in the battle and in every view: a reach goes round his body and
   takes the longer way's time; a drilled man's chained strokes run through without stopping; a load slows a stroke by
   what his shoulders can give it (hands.js reachA); the drawn hand misses by the battle's error and comes back onto it;
   first person draws the same strokes (pov-control.js handAt); a call on the radio is his hands' act, its words keyed
   and arriving when said (hands.js, the radio by hand); a door is opened by his hand and swings on its hinges
   (breach.js openByHand). UPDATE-BYHAND-7379.md. */
/* 7.37.11, eyes out: a pilot's look is the battle's eye (src/pilot-look.ts: stepped by the battle, kept on his record; heat.ts's
   crews see a launch only inside a man's useful field round where he looks); a helicopter that loses its rotor falls from
   rest (src/rotors.ts vzFall); a seat's parachute opens on its own clock, the ACES II's from its manual, and a man down
   before it is the battle's thrown body (src/ejection.ts); the jets and the transports built to their own shapes and sizes
   (air-models.js a10, su25, f16, f18, su27, transport). UPDATE-EYES-73711.md. */
/* 7.37.12, round the glass: a telescope with the other eye shut no longer closes the view in until its eyepiece fills the
   screen, black round it; the picture is in its glass, the scope's body round it and the world past it at the sights'
   view (picture in picture: pov-control.js wayOf, gl-world.js the optic's uWay). L goes round the glass, both eyes (up
   to six power) and the eye pressed to it, the old picture. UPDATE-GLASS-73712.md. */
/* 7.37.13, aboard: the men in a hull that moves ride it with their bodies (src/aboard.ts: the trunk on the hips and the
   head on the neck as damped pendulums, a bounce on the seat, moved by what the hull does where each man is and held by
   his muscles, solved exactly each step); every man on a ring, roof or post gun stands or sits behind its grips with his
   hands on them, the gun placed from him outward and kicked back on its cradle by each round (src/gunlay.ts THE GUNNER
   AT HIS GUN, mountGrips); the M2, M240 and Mk 19 built as the guns they are (gl-vehicles.js drawMG); passengers carry
   their rifles and hold on; a man knocked out or killed stays in his seat limp, or goes down into his hatch.
   UPDATE-ABOARD-73713.md. */
/* 7.37.14, built to carry: every load carrier of the battle is built of its parts (lorry.ts, the build sheet: the
   3-tonner, the field transport, the low-loader, the bowser and the crash tender, each part a box or cylinder with its
   mass and make-up); the body the battle drives takes its mass, centre of mass and inertia from them (chassis.ts),
   springs made for the lorry laden; each is drawn from the same sheet (gl-lorries.js); the ring mark drawn flat on the
   side and the recognition panel on the roof (gl-world.js). UPDATE-CARRY-73714.md. */
/* 7.37.15, in good time: the radio by hand keeps the net's own rules: a call his handset cannot get out within the net's
   patience (routine 4 s, priority 9) is not sent, as the net drops it, so an order is never held behind his own reports
   (they waited up to 37 s and his sections sat without a task); a call put down for a magazine gives up its slot; a
   shout is his voice, not his set (hands.js, the radio by hand). UPDATE-INTIME-73715.md. */
/* 7.37.16, aboard (the crew as soldiers): a gun on the move leaves its rounds off by how far it swings in its gunner's
   reaction (aboard.ts AB.swayOf, gunlay.ts); every crewman and passenger aboard is a soldier of the battle (crewmen.ts:
   seated as embark.js seats a man, getting out as himself, a dead man staying in his seat), in his army's crew kit
   (coveralls, crewman's or padded tank helmet, 1944 and Cold War crews their own; what protects him) or field kit;
   a hit aboard a wound on him that bleeds, dressed by himself or a mate aboard out of a fight; a seated gunner turns at
   the waist; men seen through a cab's glass (gl-world.js B.glass); the first person's eye rides with his head.
   UPDATE-ABOARD-73716.md. */
/* 7.37.17, the proving ground: the battle's lorries at work on every kind of road (proving.ts, proving-ui.js: one loop
   of 7.8 km laid by racing.ts in sections, the highway, a town, a country road, a gravel pass in widened hairpins and a
   rough track; each lorry driven by the battle's own driver along its lane, to the lorry ahead and the limits); every
   driver's bends kept within his share of what keeps the vehicle on its wheels, from its body, and his braking for
   what is ahead planned on the slope (driver.ts); the race planner reads the body (racing.ts); a chosen day not
   overruled by the atlas. UPDATE-PROVING-73717.md. */
/* 7.37.18, on the benches: a lorry's passengers sit on its troop seats (aboard.ts benchSeat, from the lorry's own sheet:
   lorry.ts bench.L and bench.R), facing in across the bed, their feet on it; the battle lists them there (boarding.js
   crewOutside), so they are drawn under the tilt, feel the ride where they sit and are thrown out if it rolls; a seated
   man's legs solved from his hip to his foot for the seat's height (gl-world.js aboardMan). Before, a 3-tonner's men were
   held under its bed's floor, its back four behind its tailgate, and none was drawn. UPDATE-BENCHES-73718.md. */
/* 7.37.19, on the rail: a weapon's sight and kit are the man's own, issued by his army by its means and its leaders and
   carried by his own habits within the room they give him (attach.ts, factions.js kit.fit); the battle's eye looks through
   his glass, his aim takes his sight's error, goggles cannot get behind a day scope, his bipod is his weapon's; the first
   person draws the sight he has and nothing his weapon cannot take. UPDATE-RAIL-73719.md. */
/* 7.37.20, on the grade: the battle's lorries on a narrow mountain road and a slippery grade. On the proving ground each
   lorry keeps its own lane by its width, its outer wheels inside the edge (proving.ts); a lorry's brakes are laid out for
   a lorry's half-g stop, not a car's 0.8 g (chassis.ts run.brakeG); the driver eases his pedal for a locking wheel only
   if it carries weight, keeps his foot off the floor on a slick surface and lifts it before reverse (driver.ts); stalled
   climbing a grade he holds where it beats him instead of rocking or backing down it (reinforcements.js); the field
   transport's tilt raised for men on its benches (lorry.ts). UPDATE-GRADE-73720.md. */
/* 7.37.21, clear sight: the fast line of sight (sim-fastpath.js, Engine 6.0) answers again. Every layer of
   collisionCandidates added after it (rotors.ts's aircraft parts, life.js's dogs, craft.js's river craft) had stood it
   aside in every battle since 7.4; each now says when it adds nothing to a stretch (.inner, .quiet), and while all are
   quiet the fast walk gives the chain's answer. The same battles, to the bit, sooner. UPDATE-CLEARSIGHT-73721.md. */
/* 7.37.22, alive aboard: every man aboard looks about as his station and the battle ask (crew-look.ts, the pilots' look:
   pilot-look.ts styleFor, the same style, choice, dwell and head turn), a hit or a contact first; a rider checks his rifle
   by hand (hands.js act 'check', able in his seat: crewmen.ts S.aboardAble, stepCrewChecks) with his eyes on it; his
   rifle rides on the spring of his arms (aboard.ts AB.held, heldAt); a man under a roof too low bows (aboard.ts stoop).
   UPDATE-ALIVE-73722.md. */
/* 7.37.23, articulated: tractor units drawing semi-trailers (a flatbed, a box van, a fuel tanker, a low-bed), each a
   vehicle of the battle, coupled by the battle's own joints, now a pin and a plate as well as a rope and a bar (chassis.ts
   hitchTrailer); a trailer's brakes down its tractor's air line; the driver knows what he draws and never backs it; diff
   locks and a held gear for a lorry spinning a lifted wheel at a crawl (chassis.ts, driver.ts); the proving ground's
   articulated fleets. UPDATE-ARTIC-73723.md. */
/* 7.37.24, faces in the crowd: the infected a man's look has asked about in the last second (sight-lines.js wantRow) are bodies
   in the end-of-step batch of lines of sight, as men are (sight-lines.js), and so worked out on the sight workers while
   the page draws (sight-worker.js keeps their stand-ins apart from the men's); his look takes their lines from the batch
   and passes over at once those it says are hidden. One step of latency for them, as for men since Cores 5.4.
   UPDATE-CROWD-73724.md. */
/* 7.37.25, hot metal: a jet is a body of parts the battle's rounds, bursts and fragments strike (airframe.ts: the pilot
   and the armour round him, engines by stage, fuel cells that leak by Torricelli and seal, hydraulics, control runs, spars
   that fail under the load he pulls, the gun's drum, stores), what each hit does by what it is, its effect on the flying
   (flight.ts reads af.fly), the loss, the seat and the wreck; men on the ground fire at a low jet (rotors.ts); a jet is
   a heat source by its nozzles and throttle, with each type's aspect, its own flares, warners, eyes and wingmen, the
   break; the MANPADS gunner takes on jets; a proximity fuze and a fragmenting warhead (heat.ts, manpads.ts, passes.ts).
   UPDATE-HOTMETAL-73725.md. */
/* 7.38.1, those that count: a man's fire plan against the infected (fire-modes.js zFirePlan) and his reading of what is
   coming at his hands (melee-mind.js threatsOf) visit only the rows that can pass their test (made out, fired at, within
   10 m) instead of every row in a 120 m box; his armed mates are counted asking first where each man stands; the sight
   batch keeps the rows its looks asked about by zid (sight-lines.js). Every plan the same, every battle the same to the
   bit. UPDATE-COUNT-7381.md. */
/* 7.39, open water: the sea is the battle's sea. Waves from the wind, its fetch and how long it has blown, and a swell from
   far off (waves.ts: JONSWAP and Mitsuyasu, deep water's dispersion, the choppy Lagrangian surface), the one law of a wind sea
   for the world's ships too; every chassis hull afloat rides it (chassis-ground.ts); the page draws the same waves on the
   battle's clock to the horizon (water.js); a beach landing's chosen sea is a real swell. Ships are bodies on it, from their
   lines (hull.ts: buoyancy and Froude-Krylov by section, strip theory's damping and added mass, ships.ts's resistance, screw,
   rudder, helmsman); AT SEA, a window on the open sea with ships on it (atsea.ts, atsea-ui.js). UPDATE-OPENWATER-739.md. */
/* 7.40, Heave: every loose thing a body (things.ts: crates, ammunition boxes, jerrycans, sandbags, drums, cartons,
   furniture, a man's dropped rifle and magazines fall, tumble, slide and come to rest, ride a lorry's bed and press on its
   springs); hands on things (handle.ts: lift, carry as his load, put down, throw; the haul); what rides in a vehicle (stow.ts:
   a load as pallets lashed and stores loose, a mounted gun's spare belts in a rack the gunner reaches into); things that
   strike men (a blow through his balance and a blunt wound where it lands); sandbag works laid a bag at a time, and props
   made bodies when moved (sandbags.ts). UPDATE-HEAVE-740.md. */
/* 7.40.1, hands full: a man carrying a thing between acts (handle.ts's carry pose) is drawn with his hands on it; in 7.40
   the pose named no hand and kit-draw.js looked for one in an act that was not there, and every frame threw while anyone
   carried. UPDATE-HEAVE-7401.md. */
/* 7.40.2, one layout: every man, every handle on a row of the infected, every row's mind and every person is made with
   the fields the battle's files come to hang on it (soldier-shape.js, z-store.js SIDE_LATER and S.zMindState, people.js),
   so that each kind keeps one layout to the JavaScript engine and its reads stay quick; since 7.3 the list had fallen
   behind and the soldiers of an overrun town split into 46 layouts. The same battle to the bit, about twice as fast late
   in the evacuation. test-layout-7402.cjs guards it. UPDATE-LAYOUT-7402.md. */
/* 7.40.3, vehicles too: every vehicle is made with the fields the battle's files come to hang on it (vehicles.js
   makeVehicle, S.vehicleShape), so the vehicles of a battle keep one layout as men do since 7.40.2 (big480's 6 had 6);
   and a man's scanning drift (experience.js) weighs the certainties that grew in a look from a note of what each was
   (weapons.js, trucks.js, z-percept.js) instead of copying all he holds. Both exact. test-vehicles-7403.cjs.
   UPDATE-VEHICLES-7403.md. */
/* 7.42, afloat: a ship in your hands. Her bridge and her chase boom for the camera (gl-world.js povVehicleEye), her
   helm and telegraph in your hands (atsea-ui.js), the engine room answering it through stop before astern (hull.ts); the
   wind on her side and the short waves her bow throws back as forces on her (hull.ts, ships.ts reflectRes, one law with the
   world's); a ship's orders her helm's, not the vehicles' AI's; a man swimming rides the waves (gl-world.js poseLiving).
   UPDATE-AFLOAT-742.md. */
/* 7.43, the fleet: a fleet carrier and an attack transport from their lines (hull.ts: her hangar and flight deck, her
   island; the transport's landing craft in davits), drawn in gl-world.js glShip; each ship's watch the battle's soldiers at
   their stations (crewmen.ts makes them, hull.ts crewOutside stands them in her frame, aboard.ts sways them); the wheel a
   man's: with the helmsman down it is left until the next man reaches it. UPDATE-FLEET-743.md. */
/* 7.43.1, on the scope: the airfield's radar (src/radar.ts): a surveillance set and a precision approach set that see the
   battle's own aircraft, birds, vehicles and ground through its own air and rain, plots and tracks with the transponders'
   codes, and the tower's screens drawn from them; a field aircraft in an emergency squawks 7700. The aerials turn in 3D;
   Hot metal's fireball, flares in jet battles, the A-10's gun side and the pilots' eyes. test-scope-7431.cjs.
   UPDATE-SCOPE-7431.md. */
/* 7.43.2, take hold: the player's own hands on things (handle.ts lookHit, playerTake, playerPut, playerThrowThing,
   playerLetFall; pov-control.js E, G, a click): what his eye's ray meets within his reach is taken up by the battle's own
   lift, put down where he looks (flush on the face it goes on), thrown to land where he looks at no more than his arms'
   speed and straying by the grenade's own rule (grenades.js S.throwSigma); his rifle out of his view while he carries.
   Two 7.40 faults found by measuring it: the throw act let go from inside his chest (now at the end of the swing), and a
   thing added at rest stood level on a slope until woken (now flush with it; things.ts seatFlush). The 11 battles the
   same to the bit. test-takehold-7432.cjs. UPDATE-TAKEHOLD-7432.md. */
/* 7.43.4, lying low: a man lying down lies on the ground and looks from his head. Drawn, each joint keeps its height over
   the ground under it (gl-world.js drapeOnGround), so on a bank or in snow his face and boots no longer sink into it; the
   dead laid out in the row the same. The battle's one eye (operations.js P.eyeAt, S.proneHead): a lying man's eye 0.58 m
   ahead along his facing, 0.4 m over the ground under his head, asked by sight, sight-lines.js, smoke.ts and the grass,
   leaf and corn lines; ragdoll.js draws the head at the same number. test-lyinglow-7434.cjs. UPDATE-LYINGLOW-7434.md. */
/* 7.43.5, Flares: an aircraft's flares are lights, their smoke stays, and they look as bright as they are. A flare's
   candela is its band light through Planck's curve at its flame's 2200 K (heat.ts decoyCandela, flameColour: an MJU-7
   687,000 cd, orange), pushed as a light (gl-world.js lights). Its smoke is laid as the battle's smoke aloft (new
   aloft.ts: puffs carried by windAt, widened by Richardson's 4/3 law, dimming by tau = kappa m / 2 pi sigma^2, merged
   keeping mass and spread), which parachute candles lay too (flares.js); drawn by gl-world.js glAloft. Glare by Stiles-
   Holladay against the battle's own light (gl-world.js flareGlare). Candles drawn at their height through a camera,
   drifting with windAt at their height (the one change to a battle: night240 DIFF, the other ten the same).
   test-flares-7435.cjs. UPDATE-FLARES-7435.md. */
/* 7.43.6, fill and lay: the player's own sandbag work (sandbags.ts playerGroundAct, playerMarkWall, playerFill, fillStep,
   playerSlot, playerLayBag; pov-control.js E, the line, drawWorks): the engineers' wall marked where he looks from the
   same stores, a bag filled where he kneels at the soil's own rate, laid in the free place nearest his look that the
   bags under it can take. A bag laid into a wall (anyone's) goes over its place and down into it, and a sack being laid
   does not press its wall's laid sacks (things.ts layInto). The 11 battles the same to the bit. test-fillandlay-7436.cjs.
   UPDATE-FILLANDLAY-7436.md. */
/* 7.43.7, at his knees: the thing the player's man means is the one his eye's ray meets, or, where his look meets the
   ground, the one he could lift ahead of him nearest there (handle.ts thingLookedAt; pov-control.js takeable): a sandbag he
   had just filled lay below the lowest he can look kneeling, and E filled another. test-atknees-7437.cjs.
   UPDATE-ATKNEES-7437.md. */
/* 7.45, big guns: a warship's guns laid by her own men on a deck that moves (gunnery.ts: each turret driven after the
   order taken back through her attitude, fired as it comes on), her director's plot (rangefinder R^2/b, a least-squares
   track) and her spotter's bracket, her shells flown in the battle's air, her armour by De Marre's law from the
   battle's 7.62 mm figure; the air's and the smoke's ground over water its surface (air.ts, smoke.ts). UPDATE-BIGGUNS-745.md. */
/* 7.46, holed: the sea into a ship through her holes, compartment by compartment, from her own lines (holed.ts: each
   hole an orifice, the water inside level in the world and cut against her sections, its weight at its middle; list,
   trim and the free surface from that; her damage control's plugs, pumps and counter-flooding; ABANDON SHIP; she
   capsizes or founders by her own stability). UPDATE-HOLED-746.md. */
/* 7.47, quick: a second fire plan beside the battle's own, FIRE PLAN in the setup and the officer's panel (fire-pace.ts:
   the aim by Fitts' law from the mark's angular width and the swing, the turn in the aim, a rifle's pull as fire-modes.js
   chose it and the look back by the same law, laid fire at a place at the classic pace; no opening ripple, the rifle
   before the grenade at men he can see, the handset down for a close enemy, the nearest armed man first, the plan against
   the infected made at his think). The classic plan the battle as it was. UPDATE-QUICK-747.md. */
/* 7.47.1, one eye: every place a man looks from asks the battle's one eye (operations.js eyeAt, its heights S.eyeHeight;
   a spot he might take, eyeAtSpot, lying at his head facing what he would watch; a place asked as if a man stood there is
   of standard build): a thing or a flash he might see, a mast on the skyline, an aircraft, a lamp to shoot out, a
   grenade's burst, the camera through a watcher's eyes, the grass, leaf and corn lines. Eighteen sites had their own sums
   (standing 1.55 to 1.65 m, lying 0.3 to 0.4 m at his middle); now one. test-oneeye-7471.cjs. UPDATE-ONEEYE-7471.md. */
/* 7.48, on deck: a carrier's flight deck as ground the battle's jets stand and roll on (flight.ts wingRoll on a moving
   frame, deck.ts her deck's plane and its motion, the jets' weight on her), her catapults (the officer's setting from the
   wind over her deck), and the battle's jets flying in the battle's moving air (wingStep: airspeed, the crab); in a
   calm a shell meets the sea at its still level, not its bed (gunnery.ts seaTop). UPDATE-ONDECK-748.md. */
/* 7.49, recovery: a carrier's jets come back aboard. Her angled deck and its four wires, each on an arresting engine
   whose officer sets it for the jet's weight (a constant run-out cam over an accumulator's standing pull); the pattern in
   her own frame down to the groove, flown at her airspeed through the wind's triangle solved exactly (flight.ts); her
   landing signal officer, one of her crew, talking each jet down on the paddles net and waving off. UPDATE-RECOVERY-749.md. */
/* 7.50, broadside: a ship's guns shown as they fire, from the battle's own numbers. Each barrel recoils and runs out
   by the battle's one recoil model (gunlay.ts kickOf, the tank gun's), and the kick on her lasts its stroke; each salvo's
   power kept (each shell's m v^2 / 2, each gun's kick) and shown on AT SEA's GUNS line; her shells drawn in flight;
   the blast on the water under her muzzles, out to where it still reaches. UPDATE-BROADSIDE-750.md. */
/* 7.51, ship to shore: a landing's bombardment and its destroyers after the lift are real ships of the battle off the
   beach, their own guns, shells and gunnery officers where landing.js rolled dice; the sea floor runs on down past the
   map's edge; their danger to our own men is where their short shells would burst on the ground itself.
   UPDATE-SHORE-751.md. */
/* 7.52, boats away: a landing's craft are boats of the battle, afloat on its sea by their own lines, pushed by their
   own screws and conned by their coxswains onto the beach where their keels take the ground and off it again, where
   they were boxes slid along their lanes at a figure's speed. UPDATE-BOATS-752.md. */
/* 7.53, one light: one model of the sun, the sky and the air lights every picture seen through an eye, by day and
   through dusk (skylight.ts: the beam as e^(-tau) through the molecules, the haze and the ozone; the sky as what the air
   scatters out of it, by direction; what both put on a face; the eye's exposure). The sun stands where the atlas has it
   for the cloud, the shadows and the sky alike; a face's value is taken once, after the sun, the sky, the ground's bounce
   and the lamps are summed as light (gl-core.js LIGHT_GLSL, gl-world.js oneResolve); the cloud, the smoke and the grass
   are lit by the same; glare is the eye's own scatter in the light's colour; smoke aloft is drawn as smoke. REAL LIGHT
   among the view tools puts it off. Drawing only. test-onelight-753.cjs. UPDATE-ONELIGHT-753.md. */
/* 7.53.1, crowns: one tree. The battle's crown is its own shape (trees.js crownSpan: a spheroid, a conifer's cone, a
   bush's dome) standing on its own ground, and carries the day's share of its leaves (the atlas's season.leaf); the drawn
   crown is that crown: its clumps read it (gl-world.js crownsTex), the eye sees through it e^(-sigma L) of its lines, each
   pixel is the first leaf the eye meets in it, lit by e^(-sigma Ls) of the beam, reflecting and passing it on as leaves
   turned every way do (gl-core.js DISC_FS), and its shade on the ground, the grass and the men is the leaf map's
   (leafMapDraw, leafT). test-crowns-7531.cjs. UPDATE-CROWNS-7531.md. */
/* 7.54, cloud shape: the cloud reads as cloud from the ground by its shape, in the one density the men's sight and the
   drawing share (sky.ts): a deck's edge ragged at every scale (its pattern warped and carried into two finer octaves),
   sheets thinning away and heaps ending in lumps, altocumulus as cloudlets, stratocumulus in cells; cirrus wherever the
   upper air is near saturation over ice, its ice trailing under its heads along the shear; under a deck the sky's light
   through the column over the point; far towers listed to 160 km; the first picture waits for the cloud's program.
   test-cloudshape-754.cjs. UPDATE-CLOUDSHAPE-754.md. */
/* 7.55, surf: the sea comes ashore as a sea does, its waves slower, shorter and higher over the shallows until they
   break by depth (McCowan's 0.78, then a bore's 0.4), in the battle and the drawn sea alike, and a boat in it feels the
   water's own flow. UPDATE-SURF-755.md. */
/* 7.56, dig in: a section's work party at its engineer's works in bags and at the player's own wall (sandbags.ts PARTY,
   recruit, partyStep, nextPlace with places claimed, canLay; the system's run): men of the section while it is quiet and
   holding, one rule for every man (carry a ready bag to the next place, else fill one), back to their posts at contact.
   The hand fill rate from two sources: 220 s x soil + 15 s (20 bags an hour in sand). test-digin-756.cjs.
   UPDATE-DIGIN-756.md. */
/* 7.57, room: a step costs by what happens on the ground, not how much ground there is. The fixtures registry keeps the
   aid posts, built aid posts, emplacements and the economy's facilities; grids for buildingAt (grenades.js) and the
   crowns over a man (drones.js droneCover); the sight batch reads hit points as its lines meet them (sim-fastpath.js
   standingIn) and leaves out pairs beyond each man's reach by day (weapons.js sightReach, sight-lines.js). Exact.
   test-room-757.cjs. UPDATE-ROOM-757.md. */
/* 7.58, tailgate: a convoy's stores come off its lorry by hand (unload.ts): its order as crates on its bed (stow.ts
   itemsAboard), the tailgate let down (things.ts partsOf), the work party's men taking the rearmost from behind the tail and
   one in the back passing the deeper ones (an aboard man standing in the bed, his hands his own: handle.ts footOf; drawn
   by gl-world.js glAboard), each crate the side's stores at the dump. test-tailgate-758.cjs. UPDATE-TAILGATE-758.md. */
/* 7.59, the far view: on ground with more than 40,000 structures each 64 m square of what does not move is built in full
   only while it is big on the screen (gl-world.js S.worldTiles.far, sqTiers, sqFull), else drawn from its far tier
   (sqFar: a building the shell of its look with its roof pitched, big things as boxes, crowns without limbs); the sun's
   map draws far squares by their tier; the light's occluder map held to 64 MB (OCC_MAX). test-farview-759.cjs.
   UPDATE-FARVIEW-759.md. */
/* 7.60, heavy things: a sack in each hand (handle.ts lift2, carry2; the engineer's pairs where his soil is 4 m off,
   sandbags.ts), two men to a thing too heavy for one (the heavy crate, or any box between one man's lift and two men's:
   pairable, the pair job, pairHold: his arms give within his reach, the mate steps the way his end pulls him), and a
   full drum walked on its rim (rim, rimHold: tipped to near its balance, rolled by his hands at his pace without slip,
   his pace no faster than his hands roll it: locomotion.js carry.legV). test-heavy-760.cjs. UPDATE-HEAVY-760.md. */
/* 7.61, lie of the land: the ground at a man's scale from its causes, in the one ground. A made road is drained (its bed's
   verge and side ditch, battlefield.js S.roadBeds.drain, piped under junctions and frontages); the country's fall
   (lie.ts: priority flood, D8, catchments) leads a road's low points and each network of field ditches out down it; a
   hedge's bank has the ditch it was dug from; the steppe's fields have their furrows by crop and date (lands and dead
   furrows, roots in ridges: heightAt and groundHit, the sight workers' copy); the chance ditch lines are gone; the
   drawing draws a square holding any of it from a grid of its own (gl-world.js fineTerrain). test-lie-761.cjs.
   UPDATE-LIE-761.md. */
/* 7.62, the meadow: the grass from a man's eyes denser and further. Past 5 m the ground under long grass is drawn where
   the eye meets the grass (gl-core.js TERRAIN_VS: H - sin(slant)/k down into grass H tall, k the battle's own, sward.js),
   coloured and lit as its blades are; only what of a blade stands out of it is drawn, and a fourth ring of tips stands out
   of it to 120 m; the rings nearer denser at what the grass cost before; only the cells in view listed for the card (and a
   switched-off whole-number attribute given whole numbers: WebGL 2 drops the whole draw otherwise). test-meadow-762.cjs.
   UPDATE-MEADOW-762.md. */
/* 7.63, the roads: roads as their traffic, weather and years leave them. The drawing knows where on its road a point
   of the ground lies (gl-world.js roadFrame: the battle's roads as pieces, each metre near a road its two nearest), and
   draws each lane's wheel tracks worn smooth, the oil between them, patches, the edge broken into the verge in the verge's
   own colour, the lines of the battle's year, water where the crown sheds it; a made carriageway is crowned 1 in 40 in the
   battle's ground (battlefield.js S.roadCrownModel), eased level in a junction; a track is two bare ruts with grass on
   the hump, in the drawing and the battle's grass alike. test-roads-763.cjs. UPDATE-ROADS-763.md. */
/* 7.64, the wind: the wind heard, by the men and the player alike. One law for its noise at an ear (senses.js
   S.windNoise, 18 + 26 log10(1 + v) dB against the place's quiet): a man hears through the battle's own wind at his ear,
   gusts and all (soundCarry(u)); the player's ear the same, its wind bed driven by the gust at the listener and carrying
   none of its own; and what the wind moves is heard where it is, as loud as the gust there: leaves, pines, bare twigs,
   long grass (gunaudio.js renderRustle, soundscape.js rustle). test-wind-764.cjs. UPDATE-WIND-764.md. */
/* 7.64.1, the last step: the walk that draws the ground smoke counts the step that reaches what its ray stops at only as
   far as the surface (smoke-look.ts walk: dl = min(dt, t1 - t), its sample inside that part); it was counted whole, so
   smoke over open ground near the eye came out in bands, one for each whole step. Drawing only. test-laststep-7641.cjs.
   UPDATE-LASTSTEP-7641.md. */
/* 7.65, boxes that turn (part one): a box of the battle can be turned (an object's yaw; sim.ts segmentTurned, the line
   turned into the box's own frame; boxHalfX/Y, the grid's square round it; boxNear, a man's circle in its frame), kept
   with its world box and its rules (battlefield.js, seat.js, sim-fastpath.js turnedEdges/hitK, sight-workers.js), in the
   grid's records (operations.js) and the walking tests and their mirrors (walk-raster.js, z-store.js); a turned face's
   own normal for rounds, ricochets, bounces and belief (ballistics.js, materials.ts, grenades.js, ai-soldier.js,
   devices.js); a loose thing lying on a face its own box (things.ts tell, S.turnedBoxModel); contacts and the chassis
   ground take the turn. test-boxes-765.cjs. UPDATE-BOXES-765.md. */
/* 7.66, the country at scale: a skirmish of a kilometre and more is a window of a world of its own (country-scale.ts:
   W.skirmishWorld, W.skirmishWindow, LAYOUTS.country; objectives its places by name, start lines its sides); the world's
   woods by their own outline (war-battle.js W.woodAt; trees.js worldWood, S.inGrove), fields as fields (W.fieldModel,
   country.js), towns as places (W.townPlan: streets, lots, buildings planned by the district's planner), roads as they
   run (W.roadLine). MAP SIZE 1 to 3 km (5 km kept hidden until it sets up faster). test-country-766.cjs.
   UPDATE-COUNTRY-766.md. */
/* 7.67, walls at any angle (Boxes that turn, part two): the lab turns what it places by any multiple of 15 degrees
   (sandbox.js: a quarter turn as before, any other angle a turned box; a building by quarter turns), and a turned
   structure is drawn as it lies (gl-world.js mvert turned about its middle as it is built; its shadow, the light's
   occluders under it, the caches), on the map (game.js), by a body (ragdoll.js) and by a round's mark (gore-fx.js);
   cover spots round it (ai-section.js, battlefield.js safeCover), its crossings (traverse.js) and the coverage rooms
   (room-grid.js) in its own frame. test-walls-767.cjs. UPDATE-WALLS-767.md. */
/* 7.68, room to set up: the relief index grows by what was added (battlefield.js growIndex, growView: each cell's list
   the same list in the same order, so the same sums to the bit; S.reliefGrowModel), the Lie's meeting ditches found
   through a 64 m grid (lie.ts), a tree asks only the roads near it (trees.js roadRuns). 5 km back in MAP SIZE.
   test-setup-768.cjs. UPDATE-SETUP-768.md. */
/* 7.69, square: three things that changed with how they were told, not with what happened. A fill from a box moves what
   the box has or the man has room for, and the box loses exactly that (ammunition.js fillFrom, S.stockModel; kit.js
   no longer takes a whole load off as well); a hand-across checks the round. A man's hit boxes turn with him (wounds.js
   bodyVolumes: his own length and width and his facing as their yaw, met by sim.js segmentTurned; S.turnedBodyModel). A
   round cracks past a man once, by the closest it came (ballistics.js crackOn, S.crackOnceModel). test-square-69.cjs.
   UPDATE-SQUARE-769.md. */
/* 7.70, green: the grass as leaves, dense and far, with seed heads and flowers, lit as thin leaves (ground-life.js GRASS_VS,
   RINGS); the fields used (country.js, W.fieldUseModel: pastures grazed in the battle's own sward), hedgerow standards and
   meadow bushes (W.hedgeTreeModel), far hedges as lumps (gl-world.js farBox0); the open ground's field read at each reader's own size (sward.js fieldRow, S.groundFieldAt; the drawing's
   per pixel, gl-core.js OPEN_GLSL), the grass's colour at its size in the world (gl-core.js swardTone, the blades the
   same), the picture's tint one colour a kind (ground-life.js), speckles only where they are grit (district.js), and a
   world's window keeping its meadows for the battle (sward.js authoredForBattle). test-green-770.cjs. UPDATE-GREEN-770.md. */
/* 7.71, roads that go somewhere: the world's roads as one network laid once, junctions meeting square (war-battle.js
   W.roadNet); a town's streets ending at a T or going on as a track, crossing a world road (W.townPlan,
   W.townStreetModel); kerbed streets with pavements, unmade country roads and village streets, the war's tracks as
   tracks; tar and flags in their own colours, no lines across a junction's mouth or along a kerbed street (gl-core.js
   roadLook, gJunction). test-roads-771.cjs. UPDATE-ROADS-771.md. */
/* 7.72, iron: a frame of the Foundry is the body it was built as (physique.js S.bodyBuilt, P.bodyOf; machines.js
   P.frameBody, MB.series strength and legs, MB.body): its mass, strength and legs read by everything that reads a body;
   its legs' own force-velocity line (locomotion.js capsFor), its run and sprint from its legs and its walk from its
   height (machines.js movementFactor; heart.js and talent.js stand aside for it), its load its gun and its rounds. One
   law for every throw (handle.ts S.throwSpeed, HB.over): grenades take their speed and reach from the thrower's arm
   (grenades.js grenadeArc, P.throwReach; kit.js). test-iron-772.cjs. UPDATE-IRON-772.md. */
/* 7.73, in the flash: the night drawn in the one light (gl-world.js oneResolve; skylight.ts moonFor: off the atlas a moon
   whose phase gives the battle's own night light), exposed for the eye where it stands (oneEye; skylight.ts eyeStep: the
   battle's own light there and the flashes round it, the battle's own eye's times, the rods' floor), seen by rods where it
   is too dim for cones (FINAL_FS rods); a man lit by the side he turns to each light (gl-core.js bodyLuxN, pointLuxW); a
   room handing a flash round off its walls (lightFill, fillLux); the men's weapon lights drawn as the battle's beam
   (pushBeam, lightBeam); the brightest flash near the eye throwing its own shadows (FLASHMAP, flashShadow).
   test-flash-773.cjs. UPDATE-FLASH-773.md. */
/* 7.74, contact: a body meets a body and both feel it (src/contact.ts: one law, J = (1 + e) mu v, the other body woken and
   pushed (things.ts thingImpulse), a hull's push through the chassis's force hook, a sandbag wall given as its bags, the
   man's answer through men-balance.js and his part's share of the energy by give as a blunt wound); the walker's lost way
   (locomotion.js) and a stagger a wall stopped (men-balance.js) are the meetings, a man into a hull in hullmen.ts (his own
   mass, not 78 kg), men into men faster than a jostle; a man who sees his way stops short (S.contactBlind); the push held
   to the braced grip. test-contact-774.cjs. UPDATE-CONTACT-774.md. */
/* 7.75, lived in: a town's plots (war-battle.js W.townPlan: each lot's frontage, a front garden where the house stands
   back from its pavement, a garden behind as deep as its place in the town gives, no two sharing ground; W.townLifeModel)
   and what they hold (dressTowns): a front wall, pickets or privet on the pavement open at the gate, the sides and back
   walled, fenced or hedged, a shed with its door to the house (box-geom.js shed), a woodpile, a fruit tree in a long
   garden, cars at the kerb (parkCar), the square's benches, bins, kiosk and monument or a village's well; every house's
   roof and stacks as the battle has them (stacksOf, drawn where it laid them: box-geom.js plant), and a lit fire's smoke
   out of the pot as the battle's smoke aloft (aloft.ts chimney, S.chimneyModel; a puff kept while a line through it, its
   neighbours too, is dark enough to see). test-towns-775.cjs. UPDATE-TOWNS-775.md. */
/* 7.76, high ground: a placed battle's world is grown round its place from the atlas's heights (src/landform.ts: the
   stream-power steady state, S = min(sc, q/sqrt(A)), q fitted to the atlas; the river at its atlas level, the streams
   burnt in, rock's erodibility and threshold slope varied), its window centred on the place (country-scale.ts), its
   settlements the atlas's own (war-world.js), its ground's key the place too (district.js, battlefield-ui.js); the
   buildings' pads cut and filled level in the road beds (battlefield.js layPads, S.padModel; seat-seal.js lays them);
   a man's pace on a slope Tobler's (battlefield.js S.slopeWalk, S.slopeWalkModel); vehicles set down on ground they can
   hold (country-scale.ts); the skirt the world's ground out to 25 km, no flat far skirt on it (gl-world.js buildSkirt,
   buildFarSkirt); a landing's ground not levelled. test-highground-776.cjs.
   UPDATE-HIGHGROUND-776.md. */
/* 7.77, snow: the snow as the wind laid it (src/snow.ts: the winds since it began to lie from the atlas's sky, weighed by
   (U - 5)^3; Winstral's Sx upwind 100 m over the ground and what stands on it; D = Dm e^(kT(Sx - Sx0)) to the mean that
   fell; the evergreens' crowns, the steep, open water, made carriageways (banks beside them) and footprints), laid on the
   ground for everyone (battlefield.js P.groundLayer: a world's bake or a bake of the layer alone; seat-seal.js after
   the seal); its own surface in the ground's shader (gl-core.js: snow's white, sastrugi and ripples by the wind and
   exposure, the ground through thin snow, the sun's glints; a made road's packed snow and glazed wheel tracks;
   pavements by their depth), its field on unit 19 (gl-world.js snowBind), the skirt carrying its mean on. test-snow-777.cjs.
   UPDATE-SNOW-777.md. */
/* 7.77.1, set down: a vehicle set down on the snow, not across a drift's face or a plough's bank. The country's last
   pass of setup (country-scale.ts P.standAgain: every vehicle, man and objective moved to the nearest place he can
   stand) asked again by the snow once it is laid (snow.ts), of the ground as it then is. test-setdown-7771.cjs.
   UPDATE-SETDOWN-7771.md. */
/* 7.78, off his feet: one flight for every body that leaves the ground (blast-throw.js P.launchBody, handHold,
   handRelease, stepThrownBodies: gravity, a turn from his caught feet, meetings by contact.ts's law, the landing by the
   part his turn brings down under the battle's one fall law, rotors.ts S.fallModel, now shared and read for walls and
   vehicles' faces too; the run-out of a feet landing by his legs' own top speed); the lab's hand and sweep (sandbox-ui.js
   THE HAND; contact.ts P.sweepLegs); a hull's strike by the contact law (contact.ts struckBy, hullmen.ts) for the part it
   drew by lot; a man bowled by a frame flies; a thing to the head knocks out by the melee's law and counts the melee's
   300 J (things.ts); a living man in flight drawn as a body (ragdoll.js flung, gl-world.js glFlung).
   test-off-778.cjs. UPDATE-OFF-778.md. */
/* 7.78.1, out of the way: the test only. test-conduct-19's ride (a section in the Mule, ordered 60 m at seed 4242) holds
   the rest of its own side out of the Mule's way as it holds the enemy: since High ground 7.76 a man of the other section
   walks a gentle descent at his own pace (Tobler), reached his cover in a ditch on the Mule's way as it did, and it
   stopped short of him on the ditch's bank, which it could not climb from a standstill; the player's order after it
   (45 m on the same bench) the same. UPDATE-WAY-7781.md. */
/* 7.79, breath of the town: a fire's flue gas and its water (aloft.ts chimney, S.breathModel), the town's air (airOf: the
   sky's where the battle stands in it, else its date's), the mist where the mixing line holds more water than saturation
   allows (mist, steamOf: a table per kind of stove made when the air is read again), a plume's rise by the plume laws in
   still air and in a wind and its top in stable air, the plume from the pot at the flue's own width with wood smoke's
   own extinction, a chimney's neighbouring puffs made one a little sooner; the fires lit by the air (war-battle.js
   dressTowns); drawn white by its share of the light (gl-world.js glAloft). test-breath-779.cjs. UPDATE-BREATH-779.md. */
/* 7.80, blows: a frame's arms at its actuators' speed and held at contact in the planner that throws a blow and the
   judge that weighs it (body.js manOf, melee-arms.js meleeDerive: limbs.k from physique.js S.bodyBuilt); a frame struck
   as its own parts (melee-contact.js meleeStruckMass, meleeWound: a plate, a lens, the striker's give in series with the
   plate; machines.js mechStruck: it keeps F^2/2k_plate; no scream); a frame's fist is its plate; the fist takes the blow
   back whatever it lands on (meleeFistBack: a man's knuckles past 4.8 kN); a fist's give on the crown as everywhere.
   test-blows-780.cjs. UPDATE-BLOWS-780.md. */
/* 7.81, the trial: men and Foundry frames on one course through the battle's own systems (src/trial.ts: a lab battle,
   S.trialSettings; the pistol at a range.ts figure at 100 m, u.longShot; the empty pistol thrown, things.ts kind pistol,
   handle.ts gunThrow at the angle that carries furthest; the sprint; the sandbag and the crate carried; the run told to go
   through, contact.ts lowMeet, thingMat from the kind, traverse.js no vault; the charge on a body's own mass and size,
   blast-throw.js windBody; the ring in the duel yard, duel-yard.js frames and carried men, machines.js S.makeFrame,
   machines-arms.js no gun for a frame the yard left bare; no aid tent in the yard, field-medicine.js; a man's own army's
   people and name, physique.js, factions.js; a strike's energy at its first touch, things.ts). test-trial-781.cjs.
   UPDATE-TRIAL-781.md. */
/* 7.82, breaking trail: a man in snow presses it at each footfall by the wheels' law (Bekker's plate, chassis-ground.ts
   GM.footIn) into the battle's record of pressed ground (P.rutAt), in the deepest print within his reach; a step costs
   Pandolf's with Richmond et al. 2019's terrain factor by what it pressed, his pace keeps its power (V/sqrt(eta)), routes
   price snow by its time, wheels sink by the snow where they are (src/trail.ts); last year's grass stands out of thin snow
   as the battle's own (sward.js S.stalkModel); the prints and the stalks drawn (gl-core.js, gl-world.js trailBind,
   ground-life.js). UPDATE-TRAIL-782.md. */
/* 7.86, the ride: one click to the motorway's window with no war on it (src/ride.ts, battlefield-ui.js), the machine ridden
   in the traffic by its own rider until the player takes the bars and taken back from where he leaves it (traffic.ts adopt,
   retake); a rider steady at a crawl, steering under the fall (bikes.ts slow), and in his lane, leaning for its bend
   (driver.ts bikeLane); a man on the carriageway seen by drivers by the battle's eye (traffic.ts seeMen), a still man on a
   road's surface plainer than in grass (weapons.js S.bareGroundModel); civilians' dipped beams as the battle's light and
   drawn (traffic.ts lamps, gl-world.js, gl-vehicles.js); drivers taking the road as it is (traffic.ts caution).
   UPDATE-RIDE-786.md. */
/* 7.87, the evacuation: a skirmish fought from a base (THE BASE on the setup), its vehicles kept beside its road on hard
   standing; when its commander reads the base as lost (his break-off, or the enemy inside it), or the player calls it
   (EVACUATE), every man runs for the nearest vehicle with room, the first to an empty one at its wheel, and each vehicle
   goes when it is full, when nobody else is coming or the enemy is on it, by the road to the company's own edge, counted
   out with the withdrawal (src/evacuate.ts, evacuate-ui.js); cars, vans and motorcycles have seats, a pillion included
   (traffic.ts, bikes.ts, occupants.js, aboard.ts); a rider paddles tight bends and rough ground with his feet down,
   keeps them down till he is rolling, and leads his bars at a crawl (bikes.ts, driver.ts); a man at the wheel drives with
   his own training (places.js); civilians' cars are nobody's to withdraw (aftermath.js, campaign-retreat.js,
   ai-company.js). UPDATE-EVAC-787.md. */
/* 7.88, bring them out (src/evacuate.ts): in the evacuation the wounded are carried to the nearest vehicle still waiting
   with room and lifted in at its door (the drag's destination; boarding.js's casualty seconds); a driver goes when his own
   stress, built in his cab by people.js's law from the fire on his vehicle and the enemy he sees, passes the point at which
   he would seek cover, held a little by mates near his door; a man inside takes the wheel of a driver killed at it; a vehicle
   on its way with room stops for a man of ours on foot near it while its driver has the nerve. UPDATE-OUT-788.md. */
/* 7.89, the ring (src/ring.ts; the road network, piece 1): each city the motorway passes has a ring motorway round it, the
   world's own, of the motorway's design, its route the cheapest closed way round the city (Bellman round the ring), its
   line a Fourier series cut where it would bend tighter than the design speed allows; a window lays it whole as a loop
   (motorway.ts, several motorways into one); its traffic held at the stream's density and, with a rider on it, kept in a
   bubble round him, coming in at its edges as the stream crosses them (traffic.ts); RIDE THE RING; a ride is no longer
   ended by the company's break-off (ride.ts). UPDATE-RING-789.md. */
/* 7.90, the statues (src/statues.ts): the country's public art, the world's own. Each city the motorway passes has its great
   statue, a bronze figure 26 m to the head on a 7 m plinth of stone, standing where its head sees the most of the city's
   ring and the motorway (lines of sight over the world's heights); every town's square a figure of its own where the plain
   obelisk stood; the subjects the country's history (the Founder, the aviators, the airshipmen, the engine-wrights, the
   sentry); in the battle stone and bronze boxes (bronze a cast shell, materials.ts), drawn as their subjects inside them
   (box-geom.js 'statue'). UPDATE-STATUES-790.md. */
/* 7.91, the race (src/race.ts; the road network, piece 3): RACE THE RING, the rider and his rivals on a rolling grid round
   the ring through its traffic, each a battle vehicle driven by a man of the battle's own by the traffic's law with a
   racer's figures; the race's book (distance, laps, places, gaps where the leader passed the same mark, the finish). The
   rider who holds his line at a race's speeds: read against his lane where he is, not a chord of the route ahead
   (driver.ts bikeLane), the share more lean he finds his bike needs, a spring no quicker than his lean, his push on the
   bars growing with his speed to 70 m/s (bikes.ts vCap); moving across, he is held by the one ahead in the lane he is
   leaving only if he would reach it before he is clear of it (traffic.ts heldBy). UPDATE-RACE-791.md. */
/* 7.92, the base (src/camp.ts, camp-fx.js; life.js lifted): a forward base laid on any skirmish ground for its side, the
   battle's own objects with the headquarters' kinds (a wall of HESCO with a gate in a side wall at the end of the park's
   lane, sangars, canvas tents with bed spaces, a CP, an ammunition point, a generator and floods on power.js), staffed by
   life.js lifted to any side (the guard in reliefs, the company asleep as men on the tents' floors, the alarm, the duty
   officer's camp plan), the rush (a man woken with the danger on him leaves his plates), the trail carry (hands.js,
   ragdoll.js), and the evacuation out through its gate. UPDATE-BASE-792.md. */
/* 7.92.1, down to earth (gl-world.js farBox0): drawing only. The far tier's walls, hedges, banks, cars and containers
   laid level from the foot of the battle's seated box, not by the draped box, which added the ground under them a
   second time (a band of slabs 20 to 40 m over the far roofs of RIDE THE RING's city). UPDATE-EARTH-7921.md. */
/* 7.93, the mortar line (src/tubes.ts, src/camp.ts, camp-fx.js): a side's tubes standing on the ground, worked by its own
   men: the camp's mortar pits behind its CP, a round only from a tube with its crew at it, the bombs at the tubes and the
   stock at the ammunition point counted and carried up by hand, the final protective fire registered beyond the wall, the
   crews holding in the fall and burning the tubes with thermite; the camp's CP calls its side's fire. UPDATE-MORTAR-793.md. */
/* 7.94, in strength (sim-fastpath.js, operations.js, sight-lines.js, src/smoke.ts, machines-era.js, the setup): a line to
   a vehicle that passes over it answered the fast way (the same answer; a base battle 1.4 times faster), an eye looks at a
   car or a motorbike on the vehicle and not 1.7 m over it (S.hullLook), and a side raised to 64 sections (a base of 94
   against 408). UPDATE-STRENGTH-794.md. */
/* 7.95, the logbook (src/logbook.ts, tactical-ui.js, battlefield.js, seat.js, armor.js, trucks.js): a vehicle's card read
   from the vehicle the battle has, in its own terms (its plan to scale, its running gear, engine, top speed, plate, who is
   aboard, its parts by what it has, its hits where they struck); and where a round meets a hull (S.hitPlaceModel): its box
   where it stands, not as high again as the ground, its band from its own datum, a right-side hit on its right track.
   UPDATE-LOGBOOK-795.md. */
/* 7.96, on station (src/aew.ts, src/aew-scope.ts, src/radar.ts, src/wings-lift.ts, the setup, the drawing): a radar
   aircraft over the battle, the Stork AEW.3 flown by its forces in the battle's air, its crew flying their racetrack, and
   its radar looking down: Doppler from a moving aerial, three high rates and the ground folded into every gate, the dome
   tilting in a turn; its scope on F9. UPDATE-STATION-796.md. */
/* 7.97, as it stands (battlefield.js, seat.js, sim-fastpath.js, mounts.js, sight-workers.js, room-grid.js, src/hull-plan.ts,
   ballistics.js, armor.js, impact-voice.js, src/logbook.ts, src/chassis.ts): a round meets a hull on the chassis as it
   stands. Its box turns with its heading (S.turnedHullModel: S.boxYaw, S.inHullXY, and every copy of the kept-box rule),
   so a round square to a turned hull's side meets its side square and one beside it flies on; the plate's face and angle
   are the hull's own. Inside the box a round meets the hull's solids (S.hullPlanModel: the runs or wheels, the tub, the
   hull over the runs, the turret, its mantlet, gun and sights) and passes on where it meets none; what it breaks is the
   first bay on its line in from where it struck (the stations, the engine and drive, the fuel, the rounds, the ring, the
   passengers' seats), not a part drawn from a table by the dice; a run or a wheel breaks on its own side. The card draws
   the bays and each hit's line in. UPDATE-HULLS-797.md. */
/* 7.98, eye level (battlefield.js zBase, trees.js, sward.js, stands.js): a hull's eye over the grass, the corn and the
   leaves is its own roof, not the ground counted twice (its z is already the world's height), and a hull looked at
   through leaves is looked at where it stands (S.hullEyeModel). UPDATE-EYELEVEL-798.md. */
/* 7.99, vision points (src/vision.ts; operations.js eyeAt and sight, senses.js vehicleEye, sight-lines.js, trees.js,
   sward.js, stands.js, gl-world.js povVehicleEye, src/aboard.ts, src/crew-look.ts, src/gunlay.ts): a vehicle sees from the
   places its seeing is done, the commander's head or cupola, the gunner's sight head, the driver's periscope or windscreen,
   a ring gunner's eyes, each with its own field and glass and the man at it looking his way, carried with the hull's pitch
   and roll (S.visionModel). UPDATE-VISION-799.md. */
/* 7.100, by name (withdraw.js): its wrap of the shot calls its own wdShoot by name, not this.wdShoot, so a script loaded
   twice doubles the chain of wraps and no longer ties it in a loop that ran the page out of stack; the page names each
   script once (test-byname-7100.cjs). UPDATE-BYNAME-7100.md. */
/* 7.101, hush (soundscape.js windBed, rustle; gunaudio.js renderWind, renderWhistle, Player.weather and loop): the wind
   bed heard by the battle's own law for the wind's noise at an ear over the rest of the place's noise, its gain by its
   decibels, where it was 0.22 whatever the wind; its texture broad and smooth, no longer a rough roar under 150 Hz; a
   bed's band kept on its edge and the old bed played until the new one is ready; the street's whistle its own bed; loops
   from their own places in their buffers; no cut of the leaves at 1 m/s. UPDATE-HUSH-7101.md. */
/* 7.102, the crew (src/aew-crew.ts, src/radar.ts, src/aew-scope.ts): inside the radar
   aircraft. Its IFF (our side's coded challenge, answered by our own aircraft), its mission computer's track file, its
   thirteen men as soldiers and persons at their consoles, watching, tiring, reporting and naming tracks by the day's rules,
   one intercom loop in their own voices, heard through HEADSET on the scope. UPDATE-CREW-7102.md. */
/* 7.103, autoplay (operation-controls.js launchOperation, ui-shell.js, play-hub.js, random-start.js): every battle
   starts in autoplay, running, both sides commanding themselves, and LOOP on, by one rule in launchOperation; AUTOPLAY
   ALWAYS in the operation form turns it off (kept in this browser), and P still takes command. UPDATE-AUTOPLAY-7103.md. */
/* 7.104, aboard the Stork (src/aew-cabin.ts, gl-world.js, places-fx.js, head-style-toynose.js, battle-air.js,
   src/aew-crew.ts, src/aew-scope.ts): inside the radar aircraft on station, on your own feet. A moving body's inside drawn
   in its own frame (GL.craft, craftPass), its crew the battle's own soldiers sat at their consoles, a rider who walks the
   cabin and uses its screens, jacks, windows and steps; a Foundry aircraft unmanned. UPDATE-ABOARD-7104.md. */
/* 7.105, the drone (soundscape.js, gunaudio.js, src/aew-cabin.ts): aboard the radar aircraft the ear is the eye, shut in
   its hull (GL.craft's ear): the battle 150 km off and the storm outside fall away by the soundscape's own laws, the four
   propellers drone at their blade pass from the engines' own numbers, a headset's cups muffle the cabin while plugged
   in, and ESC gives the battle's sound back. UPDATE-DRONE-7105.md. */
/* 7.106, at the consoles (src/aew-consoles.ts, src/headset.ts, src/aew-crew.ts, src/aew-cabin.ts, src/wings.ts,
   src/aboard.ts, src/crewmen.ts, hands.js): each console in the radar aircraft as its man sets it for his work; the crew's
   hands at their work by the battle's hands (the press-to-talk, the trackball by Fitts's law, keys, the panel, the headset
   and its boom), a controller warning his friendly on the control net; and their bodies riding the aircraft's motion
   (wings.ts feltAt: what an accelerometer at a seat reads; aboard.ts's ride). UPDATE-CONSOLES-7106.md. */
/* 7.107, flown in (src/rotor-pilot.ts, src/flight.ts, src/rotors.ts, src/stick.ts, src/cabin.ts): every helicopter of
   parts flown by its forces through the whole of its flight; ground effect under the disc; its wheels on the ground; its
   pilot's collective a hand; his approach, landing, take-off and hover by his skill and the light; one touchdown rule for
   every crew and the player; timing ahead on a copy flown by the same forces. UPDATE-FLOWN-7107.md. */
/* 7.107.1, lean in at once (src/aew-cabin.ts): leaning in over a console in the radar aircraft shows that console's own
   pictures from the first one; the card's first picture had been skipped and the console leaned over before stayed on it
   until the card's timer came round. UPDATE-LEANIN-71071.md. */
/* 7.108, one rotor (src/rotors.ts rotorSend and rotorSendTime; aftermath.js, landing-fires.js, seaborne.js, outbreak.js,
   extraction.js, medical.js): the casualty helicopter, the beach's lifts, the outbreak's aircraft and the recovery
   aircraft are aircraft of parts, flown in and down by their pilots and hit by the battle's own rounds; casualties carried
   to their doors; the old readers skip their records. UPDATE-ONEROTOR-7108.md. */
/* 7.109, every man aboard (src/rotors.ts rotorDoorFor, rotorBoardAtDoor, rotorDoorPoint; the missions' pickups): a man
   gets into a helicopter at the nearer of its doors in his own time, one at a time, a casualty lifted in by the men with
   him; a wreck's crew are men on the field in every battle. UPDATE-EVERYMAN-7109.md. */
/* 7.110, downwash (src/downwash.ts; smoke-field.ts flows; rotor-pilot.ts groundSeen and sense): a rotor's wash as a wall
   jet in the battle's one air and its smoke field, the dust it lifts from loose ground, the pilot blind in it and his
   dust landing. UPDATE-DOWNWASH-7110.md. */
/* 7.111, in the seat (src/inseat.ts; rotors.ts rotorStrike, rotorCrewCheck, rotorCrewOut; rotor-pilot.ts; flight.ts): a
   helicopter's crew are soldiers seated in it, wounded where a round reaches them, the pilot flying by what his wounds
   leave him, the other taking the controls, an aircraft nobody flies flown by nobody. UPDATE-SEAT-7111.md. */
/* 7.112, head count (ai-company.js commanderStrength, crewSquad; mode-escort.js checkBreakOff): a company commander
   reckons his strength over his rifles alone, every crew out of his establishment and his count alike.
   UPDATE-HEADCOUNT-7112.md. */
/* 7.113, riders (rotors.ts rotorFelt, riderSite, ridersStep, systems rotors.felt and rotors.ride; aboard.ts P.feltAt;
   cabin.ts): the men in a helicopter's seats ride it on aboard.ts's one body, driven by what each seat feels of the
   aircraft's own motion; the cabin's page spring retired. UPDATE-RIDERS-7113.md. */
/* 7.114, rough air aloft (src/sky.ts shearUn, the free wave's growth and breaking, the cells' turbCol; air.ts readNode and
   its levels every 500 m aloft; world-ui.ts the card's cause): the sky's turbulence above the boundary layer from its
   causes, the shear the large-scale wind does not resolve (a named stand-in), a mountain wave breaking aloft and the
   cumulus's own convection, so aircraft at height meet rough air when the weather makes it. UPDATE-ROUGH-7114.md. */
/* 7.115, on the rope (src/rope.ts; rotors.ts rotorRope, onTheRope, slideStep; river-fx.js drawRopes, drawHung; sof-plan.js):
   a rope out of a helicopter is a body in the battle's air, a man goes down it by his friction against his weight, and
   where a fast rope does not reach the men rappel. UPDATE-ONROPE-7115.md. */
/* 7.116, keyed (src/crew-intercom.ts; src/headset.ts THE MEN AT SETS, keyHold, pressedAt, the sites on a drawn man;
   src/airbase.ts BY HAND; weapons.js; vehicle-drive.js; gl-world.js aboardMan; places-fx.js routinePose): the headset
   acts of 7.106 everywhere a man wears a headset or works a set: a tank's intercom, the tower, the sets of a place. UPDATE-KEYED-7116.md. */
/* 7.117, seen aboard (rotors.ts H60_CABIN, seatHalf, floorOf, crewPlace; src/cabin.ts seatOf's frame, frameOfSeat, the
   second gun; river-fx.js loftCut, holesOf, skinPanel, nearEye; river-cabin.js drawCabin outside): the men in a helicopter
   seen from outside, sat where the battle sits them; the H-60's own cabin. UPDATE-SEEN-7117.md. */
/* 7.118, from every seat (src/cabin.ts seats, seatNear, crewEye 'gun2', engineerAt by kneel; river-cabin.js goSeat,
   cycleSeat, the crew's four seats; pov.js cycle; free-cam.js intoEyes; river-fx.js the glazing's frames by panes): the
   view from any seat of a helicopter with a cabin, in any battle. UPDATE-SEATS-7118.md. */
/* 7.119, in and out (rotors.ts nextOut, climbOf, seatFor; src/cabin.ts exitPlan by the nearer door, sillOf, pathOf,
   walked, walkInAt; river-cabin.js jumpOf, climbPose, drawClimbers; gl-world.js; river-fx.js; soldier-shape.js doorIn): the
   H-60's men out by both its doors and every man climbing in, drawn as the battle has them. UPDATE-INOUT-7119.md. */
/* 7.120, touchdown (rotors.ts rotorsStep hands a state on in the same step; rotor-pilot.ts flightTime, sit; flight.ts
   onWheels, rotorSettle, each type's legs; wings.ts oleo): a helicopter flies on through the end of its route, its
   take-off and a go-around, and comes down onto its legs, which take its sink over their stroke.
   UPDATE-TOUCHDOWN-7120.md. */
/* 7.121, wheels (flight.ts legReach; draw-tween.js the aircraft's tenth field, leg; src/cabin.ts pose; river-fx.js the
   wheels' legs, legX): a helicopter's drawn wheels hang on its legs and ride up them by the battle's own stroke, so a
   hard landing sinks its hull over its wheels and not its wheels into the ground. UPDATE-WHEELS-7121.md. */
/* 7.122, jet legs (flight.ts legsStep, GEAR legs and sink, wingRoll on its legs, wingTouch, wingDown; the helicopters'
   onWheels on the same legsStep): a jet comes down onto her legs, which take her sink over their stroke, on a runway and
   on a carrier's heaving deck. UPDATE-JETLEGS-7122.md. */
/* 7.123, go round (rotor-pilot.ts goRound ends in what the approach was for; rotors.ts rotorArrive back to the hover,
   the HOVER step hands a go-around on in the same step, the ropes and the hoist wait round the circuit, S.goRoundModel):
   a helicopter's hover approach that goes round comes back to its hover. UPDATE-GOROUND-7123.md. */
/* 7.124, raise (raise.ts the weapon's raise as a damped spring, weapons.js raiseGate, the trunk's turn as a body with
   its own acceleration, hands.js the neck kept, cqc.js a sliver of an enemy he cannot get a line to, S.raiseModel and
   S.turnBodyModel): a weapon comes up before it fires, a man turns as a body. UPDATE-RAISE-7124.md. */
/* 7.125, kick and port (src/kick.ts: a round's push from the gun's own round, weight and muzzle device, into the man as
   he holds it, on his own springs, for the drawn man and first person alike; hands.js S.carryOf 'port' and ragdoll.js
   handsHold: down behind cover with nothing to shoot (ai-soldier.js stamps coverDownAt), the weapon held in close and
   upright; S.kickModel, S.portModel,
   the drawing only): every long gun kicks by its own figures, and men waiting under cover hold their weapons as filmed.
   UPDATE-KICKPORT-7125.md. */
/* 7.126, weight and flinch (ragdoll.js gunWeight: the gun a body in his hands on his hold's springs, its muzzle dipping
   with his hips at every step and lagging a quick turn; src/startle.ts: a burst or a round's crack startles a man by
   its loudness at him, used to it or not, from when the noise reaches him: eyes shut, head turned and ducked, aim held,
   stride faltering, an arm across his face against a close burst's dirt; ragdoll.js reflexPose draws it; S.reflexModel,
   a living switch): men move under fire as filmed. UPDATE-FLINCH-7126.md. */
/* 7.127, clearance (gl-core.js SEG_FS_DEPTH: the men, their weapons and their kit drawn at the depth of the round things
   they are; ragdoll.js TRUNK_SHAPE, a trunk and a vest wider than deep; gunFrame, a weapon held steep framed by his own
   facing; clearPose, the gun, the hands on it and the elbows out of his body; plantFeet, each foot on its own ground):
   nothing drawn through anything, and his feet on the ground under them. UPDATE-CLEARANCE-7127.md. */
/* 7.128, typed (src/ballistics.ts, hands.ts, ai-soldier.ts, pov-control.ts, ragdoll.ts, gl-core.ts, gl-world.ts: the
   shot, the hands, the soldiers' fire and grenades, first person, the poses and the 3D drawing are TypeScript, checked
   strict, each .js built from its .ts): the game runs the same JavaScript, spaces apart. UPDATE-TYPED-7128.md. */
/* 7.129, round (river-fx.js wheelLeg, the wheels round on their struts, gearOf/gearP; flight.ts wheelRolled, F.rolled kept
   in onWheels; draw-tween.js the eleventh field, rolled; src/cabin.ts pose.rolled): a helicopter's wheels are round,
   each on a strut that slides by the battle's stroke, and turn by how far it has rolled on them. UPDATE-ROUND-7129.md. */
/* 7.130, carry home (extraction.js extractionHomeward, extractionHomewardStep; extractionOwnDown sees an injury's care
   through before the drag): a recovery task that ends with one of the team down on the field stays open until his own have
   carried him out to their vehicle or their edge, then ends as it was going to. UPDATE-CARRYHOME-7130.md. */
/* 7.131, gunners (ragdoll.js GUNS hold, gunnerHand, swingAt; reflexPose's launcher; gl-world.js the M240B's handle): a
   machine-gunner's support hand where his gun's weight is borne, a launcher turned where it lies on his shoulder, and
   nothing drawn through either. UPDATE-GUNNERS-7131.md. */
/* 7.132, rush (locomotion.js: down onto a knee at 0.83 a second, up from the ground with a push of its own; raise.ts:
   the weapon held at the carry while the body goes down or comes up below the kneel, at the high ready above it;
   ai-soldier.ts: a rush's time down counted from the ground; ragdoll.ts handDown and gl-world.ts: the drawn body as far
   down as the battle has it, a hand to the ground): rush, drop, fire and rise as long as the footage. UPDATE-RUSH-7132.md. */
/* 7.133, suite trust (dispatch.js a held lesson call put on the clock; decks.ts no setup wrap after the seal; landing.js
   menMoved; five files read postureWant; selection.js decorations kept; trades.js the Union's book; battlefield.js
   streets kerbed, not ditched; battlefield-ui.js no traffic by default):
   why 25 long-failing tests failed, each mended or traced; 43 more listed for 7.137. UPDATE-SUITETRUST-7133.md. */
/* 7.134, crack and thump (src/ears.ts: a man places a shooter by what reaches his ears, the round's crack from beside
   him on its line, then the gun's report from the gun, the gap between them for the range; which he goes by, his
   training and the cracks he has heard; ai-picture.js crackHeard and hearShot hand over to it; S.earModel): men under
   fire look where they think the fire came from, as a man would. UPDATE-CRACKTHUMP-7134.md. */
/* 7.135, drawn (ragdoll.js MODELS, from gl-world.js; gripOf and gripHand: the firing hand on the gun's own drawn grip; the
   gun's weight swung about the fist; capsOf, gunCaps and gunDeep: the clearance clears each drawn part; gl-world.js
   clearLiving gives it the model and the pose's own aiming): each gun drawn, held and cleared as one model, and nothing of
   it drawn through the man. UPDATE-DRAWN-7135.md. */
/* 7.136, on time (src/ears.ts earReport and the ears.report system: a shot heard without its crack reaches a man d/c
   after it was fired, from where the gun was, unless he has seen the shooter on the way or it is the report of a
   round whose crack he heard; his ear's errors drawn at the shot; S.reportTimeModel): men hear a distant shot when its
   sound gets to them. UPDATE-ONTIME-7136.md. */
/* 7.137, ground floor (src/dmath.ts to src/bodies.ts: the battle's first 27 plain scripts in load order, the maths,
   the ground, the grid, the men's index, wounds, bodies, weapons, vehicles, crews and medics, made TypeScript by
   harness/tsify.mjs; the names they hand each other declared in types/cinderline.d.ts): nothing changes in play, the
   JavaScript is 7.135's with spaces and a few brackets. UPDATE-GROUNDFLOOR-7137.md. */
/* 7.138, first floor (src/environment.ts to src/marksmanship.ts: the next 26 plain scripts in load order, the district,
   the gun sounds, the command net, a man's picture, the section, company and vehicle AI, orders, driving, routes,
   digging, reinforcements, lorries, experience, talent, the radio, fire support, ammunition and marksmanship;
   CinderBiomes and CinderGunAudio declared; ai-section.js runTask's fall through and vehicle-drive.js's empty if
   written as the checker accepts, the same in play): nothing changes in play. UPDATE-FIRSTFLOOR-7138.md. */
/* 7.139, second floor (src/ordnance.ts to src/mode-hq.ts: the next 20 plain scripts in load order, shells, blast,
   explosions, paratroopers, melee, casings, fire, storms, reorganisation, grenades, flares, power, the compact maps
   and the battle modes; CinderContact declared): nothing changes in play. UPDATE-SECONDFLOOR-7139.md. */
/* 7.140, third floor (src/cqc.ts to src/academy-range.ts: the next 30 plain scripts in load order, room clearing, the
   aftermath, mines, the fire map and the campaign above the battle, its academy, staff and personnel; the six names
   the campaign hands round declared; Object.entries<any> and Object.values<any> where their values were unknown):
   nothing changes in play. UPDATE-THIRDFLOOR-7140.md. */
/* 7.141, fourth floor (src/highlights.ts to src/field-repair.ts: the next 25 plain scripts in load order, the course
   and selection, prisoners, extraction and the hunters, boarding, breaking, a man's senses and his fighting body,
   stealth, strongpoints, drills, corners, the trees and the country, the town's rise, field medicine and field repair;
   the war's ground (CinderWar) declared; a class's left-out arguments named optional at its constructor): nothing
   changes in play. More than half the game's code is now TypeScript. UPDATE-FOURTHFLOOR-7141.md. */
/* 7.142, fifth floor (src/ai-nextgen.ts to src/neat.ts: the next 69 plain scripts in load order, a man's heart, devices,
   injuries, mishaps, body clock and effort, the living town and what its people know, say and need, the sound field,
   the war above the battles, landings, captives, drones and the rest; nine kits and node's names declared; one object
   literal with a key given twice written once, the same object): nothing changes in play. UPDATE-FIFTHFLOOR-7142.md. */
/* 7.143, sixth floor (src/brains.ts to src/harness.ts: the next 48 plain scripts in load order, the infected and
   their crowd, the outbreak, places, a man's balance, hearing and mind, groups and their plans, the police, melee and the
   harness; five kits declared; police-ai.js's commented fall through written as one clause with a guard, the same
   switch): nothing changes in play. UPDATE-SIXTHFLOOR-7143.md. */
/* 7.144, seventh floor (src/harness-body.ts to src/craft.ts: the next 44 plain scripts in load order, wrestling and
   the duel yard, the coast and its seasons, the household, sight lines, landings from the sea, close quarters, the
   modes from the stronghold to the trades, life, the cold and craft; rotors.js's kit declared): nothing changes in play.
   UPDATE-SEVENTHFLOOR-7144.md. */
/* 7.145, eighth floor (src/jtac.ts to src/box-geom.ts: the next 59 plain scripts in load order, the forward air
   controller, Pristan, the horde, the machines, the mates, the coast, the page's drawing core and the sound of the
   battle; game.ts, winter.ts and district.ts are modules to the checker (an erased export type {}), because the later
   two declare game.js's drawing functions again and the page keeps the last; 56 names declared): nothing changes in
   play. UPDATE-EIGHTHFLOOR-7145.md. */
/* 7.146, ninth floor (src/gl-vehicles.ts to src/personnel-ui.ts: the next 77 plain scripts in load order, the
   page's 3D drawing of vehicles, things and heads, its effects, the battle's interface and the campaign's; tactical-ui,
   unit-info, operation-controls and casualty-fx are modules to the checker, being the functions others wrap; unproject
   declared as a variable holding a function; 63 names declared): nothing changes in play. UPDATE-NINTHFLOOR-7146.md. */
/* 7.147, the roof (src/personnel-db-ui.ts to src/edition.ts, the last 68 plain scripts in load order, and the 10
   scripts outside the page: the workers, the lighting lab, the hybrid demo and the old autoplay.js): every top-level
   script is now built from TypeScript, bar two generated atlas data files. This file and notes.js among them: an
   edition's bump and its notes now go in src/edition.ts and src/notes.ts, then `node build-ts.cjs`. Nothing changes in
   play. UPDATE-ROOF-7147.md. */
/* 7.147.1, night eyes (src/war-combat.ts): a unit on the war map sees 220 m in full dark, as the file's header says,
   not 0.65 m. Its sight table named `night` twice and an object keeps the later of two, so from ten at night to four
   nobody saw anybody unless they stood on the same spot. Changes the war at night; the battles are untouched.
   UPDATE-NIGHTEYES-71471.md. */
/* 7.147.2, flags (src/gl-world.ts glFlags): a flag is a sheet of cloth with its army's emblem on both faces. Every part
   of a flag had been a segment, which is drawn round, as a tube as thick as it is wide, so the field was a log a metre
   thick with the whole emblem inside it and every flag showed its field colour alone. Drawing only; the battles are
   untouched. UPDATE-FLAGS-71472.md. */
/* 7.147.3, still (src/senses.ts bodyWant): a man standing still turns his trunk only as far as his neck needs to look
   at what holds his attention, measured from the way he was asked to face. Measured from his trunk, the rule switched
   itself off as he turned, and he turned back: two engineers filling sandbags wriggled on the spot, and every man standing
   still reversed his turn about a hundred times a minute. Changes every battle. UPDATE-STILL-71473.md. */
/* 7.147.4, still air (src/soundscape.ts updateWorld, placeFloor): the wind bed is the noise of the wind's eddies at an
   ear, a man's head (looking through his eyes) or a hull's skin. The free camera is neither, and was given the wind at
   its own height: at a map's opening, 1,246 m up, a 12.9 m/s wind and the loudest bed there is, a roar that stood for
   nothing. It now hears what the wind moves (leaves, grass, the streets' whistle) and the wind adds nothing to its
   floor. Sound only; the battles are untouched. UPDATE-STILLAIR-71474.md. */
/* 7.147.5, your sound (src/sound-settings.ts, src/soundscape.ts PREFS): a SOUND panel by the header's level, the
   player's own settings kept in the browser: master, a level for the battle and world, the wind and the rain (0 to 2,
   multiplying the laws' own), and whether the free camera is a microphone standing in the wind (it hears the wind at
   its height, as before 7.147.4) or sheltered (the default). Sound only. UPDATE-YOURSOUND-71475.md. */
/* 7.147.6, tight shots (src/line-of-fire.ts shoot, src/sim.ts friendlyInLine, src/men-index.ts): a man's shot past his own
   men is decided once, by line-of-fire.js ownInLine (heights, a body and his weapon's spread), which stamps the shot it
   clears; sim.ts's flat cone (a body and a fixed 40 mrad for every weapon, no heights) stands back for that shot, where
   it had cancelled 2,143 shots in six skirmishes, over men lying under the line and past men well off it. The player's
   own man is never held. Changes every battle. UPDATE-TIGHT-71476.md. */
/* 7.147.7, on the glass (src/gl-world.ts lens mode 5, src/pov-control.ts scopeEye): a telescope's magnified picture is
   drawn on its own eyepiece, each point of the glass by the ray from the eye through it, the scope's body solid round it
   and the world past it. It had been a disk laid over the screen where the bore points, apart from the drawn scope (with
   both eyes open the body was not drawn at all), so it floated like a glass ball. The weld, the head lagging and his
   breathing now move the eye against the drawn weapon, so the shadow is the drawn glass's. Both eyes open is retired.
   Drawing only; the battles are untouched. UPDATE-ONGLASS-71477.md. */
/* 7.147.8, verges (src/battlefield.ts RB.drain, drainShape; src/lie.ts): a made road's ditch is dug to the road's class,
   as its verge is: a lane's (under 5 m) 1 in 1.5 each side and 0.3 m across, a road's 1 in 2 each side and 0.45 m, a
   main road's 1 in 3 to the road, 1 in 2 up the field and 0.6 m. Every road's had been 1 in 1 to the road, steeper than
   any wheeled vehicle climbs. Same depth, same water, same cover. Changes every battle's ground beside its roads.
   UPDATE-VERGES-71478.md. */
/* 7.147.9, standing maize (src/ground-life.ts drawPlants, src/gl-core.ts MESH_FS uCropRing, src/gl-world.ts): maize and
   sunflowers are drawn as plants wherever they can be seen as plants, round the eye or over the map pulled close, every
   plant of the battle's stand with its stalk, leaves arched as a cantilever bends, tassel and cob (or a sunflower's
   head), lit through the crop by the battle's own leaf a metre; the field's sheet and walls step aside there, are never
   a ceiling seen from below, and past the ring the wall is the plants' ragged outline. Drawing only; the battles are
   untouched. UPDATE-MAIZE-71479.md. */
/* 7.147.10, out of the ditch (src/vehicle-drive.ts ditchOut, escapeFrom; src/driver.ts route `run`, pedals' want.run):
   a driver lying along a ditch, his way up its bank, backs out of it, wheel hard over toward the bank and his own foot
   on the pedal (driverHands), until both ends of the hull stand on top; before, his three-point turn went to and fro in
   it for as long as he had. Changes how vehicles in ditches drive. UPDATE-DITCHOUT-714710.md. */
/* 7.148, the 172 (src/c172.ts, src/c172-model.ts, src/planes.ts, src/planes-pilot.ts, src/airstrip.ts,
   src/planes-page.ts; src/battle-air.ts, src/battlefield.ts r.camber, src/wings.ts deflectionOf): a Cessna 172RG, a
   civil aeroplane built from its handbook's figures and three-view and flown by its own physics, its handbook the
   referee; drawn from the same figures, its surfaces, legs and blades moving as its body's; flown in the battle's world
   from a country field laid in a window of it (I69's runway made the game's own) by its pilot, a man of the battle who
   walks out, round it and in, and flies circuits by its controls alone; F takes the controls. FLY THE 172 (PLAY, IN THE
   AIR). The proof battles are untouched. UPDATE-C172-7148.md. */
/* 7.149, the panel (src/planes-instruments.ts, src/c172-cockpit.ts; src/c172.ts loft and sensors, src/c172-model.ts
   cabin parts, src/planes.ts hands, src/planes-pilot.ts by the indicator, src/planes-page.ts, src/battle-air.ts sides,
   glass last, posed parts): the 172's panel from its handbook's figure 7-2, every instrument reading through its own
   machine (the static ports' air from the shape by a panel method, the wing's vortices and the slipstream; the pitot;
   the vacuum gyros erecting; the VSI's leak; the engine's pumps and heat; the alternator and battery); its pilot flies
   by his airspeed indicator. Changes the 172's flights only; the proof battles are untouched. UPDATE-PANEL-7149.md. */
/* 7.150, Mount up (src/doors.ts, src/doorway.ts; src/gl-world.ts poseWay and glCarCabin, src/gl-vehicles.ts the leaves and
   the Mule's cab, src/impact-audio.ts and src/impact-voice.ts the doors' voices, src/embark.ts, src/boarding.ts,
   src/rotors.ts, src/cabin.ts, src/river-fx.ts, src/aboard.ts, src/vehicles.ts, src/traffic.ts, src/police-cars.ts,
   src/traverse.ts, src/operations.ts): every door of a vehicle a body on its hinge, its ramp on its ram, its sliding door
   on its rails, swung by its weight, the hull's motion and a man's arm, latched by the energy it shuts with, heard as its
   own material struck; and every man through it by his own body, beat by beat (reach, latch, swing, step up under the
   roof, sit, legs in, door shut; and out), timed by his arm, his legs, his load and his schooling and drawn from it; his
   army's drill and his own training for what he does at the door and after it (the ring, the line, the rush, behind the
   doors), the quiet kept at night; a slammed door heard by the enemy by the battle's own law of sound. Changes every
   battle with men getting into or out of a Mule, a car, a carrier or a helicopter. UPDATE-MOUNTUP-7150.md. */
/* 7.151, operation (src/planes-engine.ts; src/wings.ts b.starterQ and a governor on a channel, src/c172.ts the propeller
   lever, src/planes.ts the hands and the engine's hook, src/planes-pilot.ts the checklists, src/planes-instruments.ts,
   src/c172-cockpit.ts, src/planes-page.ts keys and the warning tones): the 172 worked as its handbook works it: the
   throttle plate against the cylinders' draw (one manifold), the mixture and the fuel burnt from the tanks by the
   selector, the key and the starter, one magneto's loss, carb heat and ice, the gear's power pack, squat switch, lights and
   horn, the stall vane; its pilot starts it, runs it up and secures it. Changes the 172's flights only; the proof battles
   are untouched. UPDATE-OPERATION-7151.md. */
/* 7.153, To scale (src/vehicles.ts MULE_CAB and a cab on each class men sit in: the saloon's and the van's in src/traffic.ts,
   the patrol car's in src/police-cars.ts, the carriers' troop bays in src/amphibians.ts; src/aboard.ts crownOf and
   bowUnder, the seats and the benches by them; src/doors.ts each door from its cab, a ramp from its bay's floor;
   src/gl-vehicles.ts the Mule drawn from its cab; src/gl-world.ts the cars' cabins from theirs; src/rotors.ts the riders
   under their cabin's ceiling): every cab measured once, in the battle, and everything that uses it reading it. The Mule
   up to its own box (its roof's top 1.88 m, its doorways 1.16 m high: a seated man's helmet had gone 6 cm through a roof
   drawn at 1.5 m), the patrol car's men up on their seats, the carriers' men on benches over their bay's floor (their
   hips had been under it), and a man too tall for his roof bowing as far as his own body needs. Changes battles with
   those vehicles in them: their men's eyes are where their seats now are. UPDATE-TOSCALE-7153.md. */
/* 7.157, No clipping (src/doorway.ts the ways in and out: a doorway's crouch no higher than its head lets a man's helmet
   under at his bow, his feet over sills and round seats, the man for the far seat in first and the man by the door out
   first, a door left open for the next man, his rifle upright at the door and muzzle down under a roof, a van's back
   doors left to the older boarding; src/gl-world.ts the drawn men: his bow under a cab's roof between keyframes (wayBow),
   his elbows and knees turned round the parts of the vehicle in their way (wayLimbs), a seated man's elbows in and his
   turn at the waist kept small, boots with soles, heels, toe caps and shafts, and the cars' cabins: cushions 0.1 m under
   the hips, front seats on pedestals over the feet behind, a footwell, the dash's face, the old underbody slab out of the
   cabin; src/aboard.ts three across a back seat, the middle man forward; src/doors.ts handles in front of the trim, the
   Mule's doors to 80 degrees; src/gl-vehicles.ts the Mule's cab rebuilt round its men; src/kit.ts a man's pack, and his
   seat forward by it; src/police-cars.ts the patrol car's three cage seats, not five; src/vehicles.ts the Mule's seats
   and deck): men go into and out of the Mule, the saloon and the patrol car without going through them or each other,
   measured by the gallery's clip measure (tools/gallery/page/marks/clip7155.js): 3,625, 3,581 and 3,221 clips counted in
   the same scenes before, 67, 396 and 357 after, the deepest 17 to 21 cm before and 8 to 10 after. The van and the ramp
   carriers still seat their men inside solid bodies (their interiors are their remodel's). Changes battles with cars and
   Mules in them: men take longer at shared doors and sit where their packs put them. UPDATE-NOCLIP-7157.md. */
/* 7.159, Hands (src/planes-hands.ts, page only: a yoke, rudder pedals with toe brakes and a throttle quadrant through the
   Gamepad API, bound and calibrated on the CONTROLS page, whatever moved last having each control; the mouse as the hand on
   the yoke, holding the elevator where it puts it while the trim takes the load off the hand, let go back to the trim's
   rest; the cockpit worked by hand in the seat, its places projected by the seat camera's own arithmetic: switches, the key
   held to START, the push-pull knobs dragged, the flap lever, the trim wheel, the altimeter's and the gyro's knobs, the
   radios' frequencies and the transponder's figures; the toe brakes each side and the parking brake's valve, which keeps
   what the toes press in, its T-handle drawn; src/planes-page.ts the seat's look a drag, the strip the hand's load): no
   battle changes; the page writes rec.hands as the keys did. UPDATE-HANDS-7159.md. */
/* 7.160, The constellation (src/orbits.ts the motion of the world's satellites: GPS time, the J2000 frame the GPS
   Performance Standard gives, the mean orbit as two vectors integrated a day a step under J2, J2 squared and J4 and the
   Moon's and the Sun's averaged tide, the fast part in closed form (J2's short-period terms, the tide twice a turn by
   Hill's equations), kept orbits on their ground tracks, look angles and light time; src/gps.ts the Standard's slots,
   32 satellites and 6 spares by SVN, PRN, block and launch, each launched into its slot and flown since, their signals
   and powers by block, the shaped beam, the C/A Gold codes; src/satellites.ts the world's one list of satellites, the sky
   over any place, the engine system space.sky; src/radio.ts spaceLink, a satellite's signal through the battle's own
   hills, walls, leaves and ground echo to a GNSS patch, the gnss set, airDelay from the sky's own column; src/ionosphere.ts
   the electrons along a line, NeQuick's shape on this ionosphere's own peaks; src/atlas-time.ts the Sun and the Moon as
   places in space; src/sky-card.ts F7, the sky over the battle; src/planes-radios.ts the radio model by S.radio, as the
   page's comms panel holds the global name): the 24 slots cross the equator within 0.005 degrees of the Standard's, the
   planes regress 0.0403 degrees a day (its 0.0402), 12 satellites up over the Vir. No battle changes: the sky is kept
   beside it. UPDATE-CONSTELLATION-7160.md. */
/* 7.161, Ears (src/sound-air.ts Gutin's law for a propeller's tones from its blades' thrust and torque, the 'gutin' spectrum with
   a piston engine's exhaust under it; src/vehicle-voice.ts the aeroplanes of Wings as voices of the battle, the O-360 and
   the Merlin 66 made from idle to full revs, their revs, firing, cranking and level the battle's own; src/planes-sound.ts
   the left seat an ear inside a hull, its walls by the mass law (17 dB at 500 Hz, 1 dB at the blades' 80 Hz), the rush by
   the airspeed to the fifth, the headset's cups, and the cabin's own voices: the dual warning unit's two tones, the gear
   pump and the flap motor, the master's relay, the tyres and their chirp, the radio's squelch on the headset's speakers;
   src/planes-page.ts the beeper gone, the seat's ear put where the aeroplane is before each sound update): no battle
   changes; the page hears what the battle does. UPDATE-EARS-7161.md. */
/* 7.162, The message (src/gps-control.ts: each GPS satellite's clock, a rubidium oscillator wandering by its own white and
   random-walk frequency noise and ageing, reset every 180 days, with its relativity from its own state, -2 r.v / c^2; the
   control segment's daily upload; IS-GPS-200's ephemeris fitted every two hours to the orbit, the user's algorithm to turn
   it back; the broadcast clock forecast from the upload; Klobuchar's coefficients fitted each day to the day before's
   ionosphere; the LNAV frame's timing): the broadcast clock's error grows from 0.02 m to 0.21 m over a day's age, the
   ephemeris fits to centimetres, relativity swings as F e sqrt(a). No battle changes. UPDATE-MESSAGE-7162.md. */
/* 7.163, The receiver (src/gnss-receiver.ts: one receiver for every one the world has, the 172's nav/com's first: a TCXO
   clock, twelve channels searching and tracking by C/N0 through the battle's radio, the message read subframe by
   subframe at its bit error rate, pseudoranges from the truth's geometry, clocks and the world's own ionosphere and air,
   the fix from the message alone with Klobuchar once page 18 is read, DOPs, RAIM, the velocity from the Dopplers, the
   antenna on the roof turned with the airframe; system planes.gps; src/c172-cockpit.ts the fix under NAV 1): a warm start
   fixes in 29 s from 11 satellites, the height 10.6 m high until the ionosphere's coefficients come and 0.1 m after. Only
   placed battles have a sky: the 172's own are not yet placed. UPDATE-RECEIVER-7163.md. */
/* 7.164, The field (src/airstrip.ts I69's lights and furniture from its airport record: MIRL with split lenses, 04's displaced
   threshold painted and lit, a two-light PAPI on each end's left (4.00 deg to 04, 3.00 to 22) where the path crosses the
   threshold at 40 ft, REIL, the beacon, a wind cone, hold-short signs; pilot-controlled lighting on CTAF 122.975 from the
   rising edges of the mic key, three, five, seven clicks low, medium, high for fifteen minutes; the field's own pilot's
   clicks and lights by night; src/airstrip-fx.ts the lamps by the eye that sees them, the PAPI by the eye's angle, the
   airbase's own sock and beacon; src/planes-lights.ts the 172's landing and taxi lights as the battle's beams, nav lights,
   beacon and strobes, the panel's flood light on its dimmer; src/gl-world.ts GL.lightAdders; src/planes-hands.ts the mic key
   and the PANEL LT knob): FLY THE 172 only; the proof battles
   are untouched. UPDATE-FIELD-7164.md. */
/* 7.165, Room aboard (aboard.ts room on a bench: seatFits, seatsFor, AB.room; seats that recline: AB.seatRecline; kit.ts
   S.packOn: a seated man's pack off on his lap or before his boots; doorway.ts the 'pack' beat, planBay (a van's sliding and
   back doors), planRamp on the ramp's own face; embark.ts as many as fit; traffic.ts the van round its men; amphibians.ts the
   carriers' benches and bays; doors.ts the van's cab doors behind its front wheel, ramps flush; vehicles.ts the Mule's deck
   and rack; stow.ts, things.ts the belts on its deck; gl-world.ts glVan, aboardMan's kit, glAboard; gl-vehicles.ts
   bayWalls): the van 325 clips to 142, deepest 64 cm to 8.9; the carriers' bays measured, 7.5 cm at most; the Mule's belts
   27.8 cm over its deck to on it. UPDATE-ROOM-7165.md. */
/* 7.166, Toe brakes (src/wings.ts a body's toe, left and right, and a wheel's toe figure: its brake the harder of the lever's
   rudder-shared share and its own toe's; src/c172.ts the mains take their toes and keep the lever; src/planes.ts the toes
   from hands.brakeL and brakeR and the parking brake's valve, rec.parkHeld; src/planes-hands.ts the page's hands to them):
   a body without the figure brakes as before, so the proof battles are untouched. UPDATE-TOE-7166.md. */
/* 7.168, I69 placed (src/atlas-place.ts fixedPlace: a 172 battle stands at Clermont County's reference point (the FAA's
   record, 39.0784 N 84.2102 W, 257 m), on Eastern time with the United States' daylight saving, on a day of the setup's
   month in a year of the war's whose weather is the setup's, at an hour of its light; the County's climate (EST);
   src/airstrip.ts c172Settings asks to be placed): the 172's battles have a date, the sky's own air and the satellites
   over Ohio, so its GPS fixes in its own battle; the ground stays the window's own, the same to the metre. The proof
   battles are untouched. UPDATE-I69-7168.md. */
/* 7.170, Clear of it (doorway.ts: a man pulling a door open steps back with it, withDoor, and goes round its edge; off and
   onto a bench by its door's end; in a roofed bay lower in the knees and short of its front; the near seat waits for the
   deep one; gl-world.ts: rampFace from the leaf's own angle, each boot on its own heel and toe, wayFeet, wayHands,
   wayRifle against this frame's parts and leaves, wayBoxes; a back opening's head part by part; a cupola turned with its
   gun; doors.ts the van's sliding door's stand-off and cab grab handles; aboard.ts a seat's legroom, the van's 0.3 m; the
   clip measure reads each man's own joints): the carriers from 213, 110 and 86 clips over 3 cm to none, the van 117 to
   45, the Mule 60 to 3, the saloon 46 to 4, the patrol car 32 to 8. UPDATE-CLEAR-7170.md. */
/* 7.171, Lessons (src/airstrip.ts the starts: settings.c172.start cold, hold, circuit, final, the aeroplane made where it
   flies, headed into the wind's drift and trimmed on its own forces in its own wind tunnel while its engine and
   instruments run warm, the battle's clock not moved; the field's book of landings from each aeroplane's trail, system
   airstrip.book; src/planes-lesson.ts the LESSON tab, AGAIN on the same seed, the debrief card and the replay;
   src/planes-page.ts the replay's pose, the camera beside the runway, open's seed): only the field's battles change, so
   the proof battles are untouched. UPDATE-LESSONS-7171.md. */
/* 7.172, The paint (src/airstrip-fx.ts the field's markings laid on the ground's decal pass, which lies on the ground by
   a depth offset, where the dressing's strips 2 cm up were lost in the depth buffer's grain and never showed;
   src/airstrip.ts paintPieces, each marking cut into pieces of no more than 2 m, and the runway numbers' strokes flagged
   as the field's): drawing only, so the proof battles are untouched. UPDATE-PAINT-7172.md. */
/* 7.173, Checklists and loading (src/planes-checklist.ts the 172RG handbook's normal checklists, each line ticked from
   the aeroplane's own state and gauges, a check once done; src/airstrip.ts the loading: passengers as the battle's own
   men at their own bodies' weights, bags, fuel, and the load sheet at the handbook's arms on its envelope; every man
   weighed by his own body; src/planes-lesson.ts the Loading rows, the load sheet card, the CHECKLIST panel;
   src/planes-page.ts every seat's man drawn): only the field's battles change, so the proof battles are untouched. UPDATE-CHECKLISTS-7173.md. */
/* 7.174, Clear air (src/operations.ts the record of falls: which structures stopped standing, said where the battle
   strikes one down (sim.ts, ballistics.ts, fire.ts, chassis-ground.ts, trees.ts, crew.ts, grenades.ts, breach.ts,
   holdout.ts) and found by a sweep of a sixtieth of them a step for everything else; its readers gore-fx.ts, trees.ts,
   the sixty-step check, district.ts's minimap and ways.ts's ground no longer walk every structure): the 172's field of
   148,786-373,172 structures from 31 to 84 pictures a second in the chase camera, 55 to 137 in the seat. Battles where
   structures fall change a little (a trunk lowered by nobody's blow is felled when the sweep reaches it, within sixty
   steps). The opening: hedges against every bank of earth (gl-world.ts hedgeBank), ditches against every road (lie.ts),
   the fields against every road and house (country.ts) asked of what is near, the relief index's cells and bake carried
   over when only roads, bridges or pads changed (battlefield.ts), the grass's programs begun at idle (gl-core.ts
   programBegin, ground-life.ts): the field laid to the bit as before; the GPU squares within 600 m of the eye built in the
   first picture and the rest nearest first, 6 ms a picture (gl-world.ts sqWhole, Slots.place). UPDATE-CLEARAIR-7174.md. */
/* 7.175, Dressed (physique.ts BS.limbs: a man's flesh by ANSUR II, by his girth; kit.ts KM.clothes and S.limbsOf: what he
   wears over it; gl-core.ts: a tapered segment, its far width in its flags, cut in the battle's, the sun's and the flash's
   shaders, and bodyShade, a man's cloth lit by the map's sun where the one light is not on; gl-world.ts drawSkeleton: thigh,
   shin, arms and neck at his own widths tapered joint to joint, a seat bar, his hands and knee pads things of their own,
   tape, armband and holster on the dressed surface, his dress's clothes and limbs; the clearance, the vehicle way, his
   seated hands and lap, the ragdoll's contact, the close-combat figure, the far infected, the townsfolk and his own lap all
   at the same widths): the standard man's thigh .13 even to .185 at the hip and .158 at the knee, his sleeve .10 to .135
   and .114; an upright limb on the map lit .79 to 1.10 by the sun's side where it had been .72 and .88 at its edges by the
   way it was drawn. The clip measure the same (Mule 4 getting in and out, none loaded; saloon 39). UPDATE-DRESSED-7175.md. */
/* 7.176, Side on (physique.ts BS.trunk: a man's trunk by ANSUR II, by his box's depth and breadth; kit.ts KM.carrier and
   S.trunkOf: his coat over it and his plate carrier, a plate before and behind and a cummerbund round him; S.carrierOn, who
   has one on, read by his dress; the pouches on a placard on the plate, the pack against his back plate and what rides on it
   with it; gl-world.ts trunk3 and drawKit draw them, a man down drawn on the same trunk; ragdoll.ts TRUNK_SHAPE the standard
   man's, the clearance his own, a body lying on his plates; aboard.ts a man in plates sat farther forward, the cushions and
   the Mule's deck seats lowered and raised to his round seat): the standard man's chest 0.22 to 0.26 m through and his
   carrier 0.25 to 0.33, its front 13.9 to 16.5 cm before his trunk's line; his pouches on its face where they had stood 4 to
   9 cm off it. The clip measure: Mule 7 to 6, loaded 0 and 0, saloon 55 to 36, the deepest the same. UPDATE-SIDEON-7176.md. */
/* 7.177, One copy (sight-workers.ts packRecords and S.unpackRecords: the structures' boxes, their kept boxes in them, and
   the relief written once into memory the threads share, each record's keys once in a table of shapes and its values as
   numbers with a byte for what each is; packRelief and S.relinkRelief: the bake's list, the road bed's and the bed's graded
   features pointed at the worker's own relief again; sight-worker.ts world builds its copy from them on its own core;
   S.sightPackModel.on false sends every box as an object, as before): the copy of the 172's field to four sight workers
   2,243 to 319 ms on the battle's thread, its picture 2,382 to 472 ms (median of 3, the machine loaded), the worker's copy
   the same to the bit; sight-workers.ts answered:
   a worker that never answers is stood down after POOL.waitMs (10 s) and the battle answers its lines itself, where it had
   waited for ever. UPDATE-ONECOPY-7177.md. */
/* 7.178, On the beam (navaids.ts: the beacons round I69 at their published places as the world's transmitters on radio.ts,
   Falmouth and Midwest VOR/DME, Sporty's NDB, Lunken's localizer, glide slope and DME, each VOR counting its radials from
   its own 4 deg W (1990); the 172's two nav receivers, its glide slope receiver and its ADF hearing them by radio.ts's link
   over the planet's ground, with any other station on the frequency as interference; the VOR's radial by the station's
   bearing and the course deviation from the OBS alone, TO and FROM, the NAV flag below 18 dB and in the cone over the
   station; the localizer's DDM from its array's two-element equal, 0.155 at 350 ft either side at the threshold, its back
   course reversed; the null-reference glide slope over its ground's own reflection, its false path at 9 deg; the ADF's
   crossed loops in the airframe's own floor, dip error banked; Morse idents keyed on each station's clock; system
   planes.navs; radio.ts sets vor, loc, gs, ndb, dme, airNav, airGs, airAdf, airDme; planes.ts the stack tuned to FLM and
   MXQ and the ADF to PWF; c172-cockpit.ts the VOR head's card, needles and flags and the ADF's needle as parts;
   planes-hands.ts the OBS and ADF knobs and the idents; planes-sound.ts the ident's 1020 Hz): I69 on FLM's 014.3 at 26.2 nm
   and MXQ's 226.2 at 28.4 (AirNav r014/26.2, r226/28.4); both VORs below the horizon on the ground, heard from some
   270-285 ft in the climb; PWF's ADF to 6 dB at some 17 nm by night (AirNav: unusable beyond 15 nm).
   UPDATE-BEAM-7178.md. */
/* 7.179, Carriers (body-armour.ts S.carrierOf: a man's carrier made from his armour record and his army's issue: its plates, by
   his stature in size and by their rating ceramic, polyethylene or steel, side plates, soft inserts, how far it stands off him
   and what it weighs; u.armour.carrier written at issue (factions.ts) and taken off by arming and the water; kit.ts S.trunkOf,
   S.carrierOn and S.carrierWorn from it; locomotion.ts his own armour in the load table's place; carrier-mesh.ts the carrier
   drawn near to as a solid (panels cut to the plate, rigid and standing off him with it in, lying on him as cloth without; the
   cummerbund, side plate pockets, straps, handle, placard; a soft vest), his kit and his assault pack as rounded solids, the
   webbing in gl-core.ts MESH_FS; body-armour.ts layerAt: a round meets the plate, the soft armour or nothing by where it came
   into his chest box): chest hits meeting a plate 72 and 64 in a hundred to 12 and 32 (Compact, Zarechye), belly hits 29 to
   none; a carrier's face 3.5, 1.3 or 0.5 cm off him by what is in it; a Compact rifleman's load 24 to 26.3 kg, a Whistle
   fighter's without armour 15.1. UPDATE-CARRIERS-7177.md. */
/* 7.182, Last man (extraction.ts extractionLoadFallen: a man already being lifted in is always finished; the team's wait for a
   fallen teammate being carried runs from the last half metre the carry gained toward the door, ownDown[id].nearestDoor,
   not from the first wait): on test-factions-43's grenade scene (seed 3132) operator 62, left half in at the door when the
   aircraft lifted at 165.8 s, is aboard, the aircraft lifting at 174.0 s with five; seeds 3130 to 3137 otherwise unchanged.
   UPDATE-LASTMAN-7182.md. */
/* 7.183, Wait your turn (traverse.ts, the wait at a crossing): a man who finds a mate in the place ahead of him sees it from
   as far as he looks ahead (2.4 m) and stops on his legs at a point 0.3 m short of it (one-point route, locomotion.ts's
   braking envelope), keeping the place he waits for and using up his route as he closes up; before, his velocity was set to
   nought, a stop from a run in one step. test-move-61's battle: stops from a run in one step 1 to 0 (man 74, 2.51 m/s, 75
   m/s² to 5.3 on his legs); a running man at a taken window stops in 0.69 m from 2.88 m/s (v²/2a 0.73). UPDATE-WAITTURN-7183.md. */
/* 7.184, Failures (planes-failures.ts CinderPlaneFailures: ten failures, each a state of its own part, set and cleared by
   an instructor and booked; planes-instruments.ts the gyros' rotors by their rigidity H / c (an axis answering a push at
   (T + r g x T) / (1 + r^2)), their stops, the vacuum pump's capacity; the pitot and static lines with their own air, the
   drain hole, the alternate static source on the cabin's pressure (its openings balanced on the shape's own air), the door
   by the balance of its face and the cabin; the battery's cells, the alternator's belt and control unit; planes-engine.ts
   four cylinders and eight plugs on the handbook's wiring, the fuel's vent, screen and water; wings.ts the door effect;
   planes-pilot.ts the run-up's check made with the throttle still, judged by the handbook's limits): a sheared pump leaves
   the attitude gyro within 3.2 deg for five minutes and 28 deg off by twenty-five; the alternator's belt gone, the radios
   drop out at 26 minutes and the bus at 37.5; a pitot blocked in the climb reads 139 kt at 74 true. UPDATE-FAILURES-7184.md. */
/* 7.185, The compass (wmm.ts CinderMagnetic: NOAA's World Magnetic Model 2025 as a layer of the world, its WMM.COF kept as
   published, synthesised to degree 12 with its secular variation and turned to the WGS 84 ellipsoid; at(lat, lon, h, year)
   and fieldOf(sim, x, y, z, t) from a battle's atlas place and date, kept per kilometre and day; planes-instruments.ts the
   172's wet compass, a pendulous magnet card in fluid hanging along the felt force (wings.ts feltAt), damped and swirled
   by the case, stopped at 18 deg; setDG to it; c172-cockpit.ts the drawn card by it): NOAA's twelve test values to 0.049
   nT and 0.005 deg; I69 in July 2026 6.30 W, dip 65.97, 51,096 nT; turning right from north at 15 deg of bank the card
   swings 27 deg the wrong way and lags 36, from south leads 23; full throttle on east it swings 13 deg north.
   UPDATE-COMPASS-7185.md. */
/* 7.186, The instructor (src/planes-instructor.ts the instructor's plan of failures, each set by planes-failures.ts at a
   moment read off the aeroplane; src/planes-checklist.ts the handbook's emergency lists, brought up by what the pilot can
   see; src/planes-lesson.ts the INSTRUCTOR station; src/planes-page.ts the ALT side and the alternate static keys): only
   the field's battles change, so the proof battles are untouched; and the checklist's gyro line set by the compass. UPDATE-INSTRUCTOR-7186.md. */
/* 7.187, Underfoot (src/footing.ts the battle's footfall: P.footingAt what a boot lands on from the ground the battle has
   there, P.stepOf his step, S.footfallLevel its level at a metre; src/step-voice.ts each footfall's voice rendered from the
   step's own force and the ground's mechanism, in the sound worker; src/soundscape.ts the boots heard when the stride puts
   the foot down, through the tap's clock): a step on any ground was a 20-70 ms blip with a swept-sine thud on a clock of
   its own; now as long as what makes it (gravel 254 ms, snow 468, mud 661 with its suck), on the man's own stride (on the
   road 0.551 s apart at 1.81 steps a second), cold snow squeaking. Only reads in the battle: the proof battles untouched.
   UPDATE-UNDERFOOT-7187.md. */
/* 7.188, Heard underfoot (senses.ts hearMovement: the men's ears hear a walker's footfall by the battle's own level of it,
   footing.ts P.footfallLoud, 10^((L - 66) / 20) on the old 22 m of a walk on a road, kept for a man half a second; the
   level's logarithms the battle's dmath): a sentry who listens, at night, first places a man walking up behind him at a
   median 19.7 m on a road (13.8 before), 4.3 m on short green grass (13.7) and 4.6 on dry sand (14.0), much as before
   through dry meadow and cold snow. UPDATE-HEARD-7188.md. */
/* 7.189, The arena (src/arena.ts the floors, the problems, the sides at their grades, the orders, the end of a round and its
   record; src/arena-ui.ts the arena's screen and its board; src/gl-core.ts the training hall's surfaces, material 7 kinds 4
   to 9, and the terrain's sealed floor and pad; src/gl-world.ts their looks and a battle's drawing-only scenery as
   sim.scenery; src/ground-kind.ts kinds 18 and 19; src/ground-life.ts and src/sward.ts no grass past the table's kinds;
   src/chassis-ground.ts a laid floor hard underfoot; src/wounds.ts a wound remembers its owner; src/cqc.ts and
   src/hold-depth.ts two sections holding one building take different posts; src/cqb-door.ts the man handed an entry's
   control may leave his slot; src/aftermath.ts, src/reorganisation.ts and src/field-medicine.ts stand aside for a round;
   src/operation-controls.ts the loop repeats a round; src/district.ts a round's result; src/play-hub.ts THE ARENA first):
   a new mode, and the battle's room defence and entry fixed where the arena found them wrong. UPDATE-ARENA-7189.md. */
/* 7.190, Towers (src/towers.ts the world's masts: placed by the world's own grid out to 20 km, kept and of their kind by
   the world's ground, held under and lit for the world's runways by the place's rules, switched by photocells on the
   battle's one reading of its sky, airmen.ts battleLight, fed by its mains, solid in the window and to every aircraft,
   their guys sagging as one model for the battle and the drawing, seen and kept clear of by the helicopters' and the
   low jets' pilots; src/light-seen.ts a light seen through the battle's own air, Allard's law against the eye's
   threshold, the pilot's PAPI by it; src/towers-fx.ts the towers drawn, their lights in a pass of their own): 134 masts
   round I69 in 11.2 ms, one struck in the air by a 172 no longer hangs there (down 19.7 s later), the ADLS off as a test
   bed no player sees. UPDATE-TOWERS-7190.md. */
/* 7.191, The G90 (src/radio.ts the Xiegu G90 and five kin worked by their modes, SSB, AM, FM, Morse by the man's ear, FT8
   and JS8, and as impedances: Schelkunoff's wire, its transformer, 5 m of coax, the set's L-network tuner, the transmitter's
   fold-back, the battery by mode, the operator's mode by his skill; src/spectrum.ts what is on the air in a battle and what
   a receiver hears of it, by the link; src/waterfall-ui.ts the selected man's waterfall; radio-net.ts the company's HF set
   by the setup's HF SET): noise grows as the band, so through 500 Hz Morse reads 7.3 dB more than voice and FT8 27.3 dB more
   margin (20 W of it as 10.8 kW of voice); the random wire 84 + j204 ohm on 7.074 MHz, SWR 6.5, matched at 1 dB from set
   to antenna; no net works on HF yet, so the proof battles are the same to the bit. UPDATE-G90-7191.md. */
/* 7.192, The hall (src/stroke.ts the laser-guided discharge: the hall carbine and the custody stunner, the channel and its
   striking distance, the pulse, its light in luxAt, its sferics on the radio's local noise list, smoke against the laser,
   FLASH, strokeIntercept; src/current.ts the current through a man: his earth contacts by his stride, the training
   harness's head-to-collar circuit and its divider, the seizure, the lock, fibrillation by his own beat, sweat;
   src/rhythm.ts the beat's phase, fibrillation's clock, CPR and the defibrillator as care tiers; src/observatory.ts the
   gallery's staff, the alarm and the cease fire, the physician, the intern's G90, the coffee, the arena's 'plasma' arms;
   src/stroke-voice.ts the crack, the rip, the rasp and the charger's whine; src/gl-world.ts and src/gl-core.ts the stroke
   drawn and lit, the harness dressed, metal's shine; src/heart.ts, src/injuries.ts, src/radio.ts, src/sound-worker.ts
   their hooks) */
/* 7.193, Through the blades (src/rotor-look.ts how a turning rotor looks, for every rotor in the game: each blade smeared
   over the angle it turns in the time a picture stands for, dark by c / (r dth), its area kept, seen whole under a chord a
   picture, a ring of N c / (2 pi r) once the fans meet; src/gl-world.ts the veil, drawn after the cloud and the leaves and
   writing no depth, and the picture's exposure; src/rotors.ts each type's hand (the H-60 anticlockwise) for the drawing and
   the strikes alike, the tail rotors' chord; src/river-fx.ts, src/battle-air.ts, src/landing-fx.ts, src/drones-fx.ts,
   src/air-view.ts, src/hose-scene.ts, src/wings-range.ts, src/c172-cockpit.ts, src/aew-cabin.ts the drawers moved onto
   it; src/air-models.ts and src/c172-model.ts their rotors' facts, the transports' baked disc and the 172's disc part
   retired). UPDATE-BLADES-7193.md. */
/* 7.194, One fleet (src/rotors.ts the tilt-rotor, v22: two proprotors at its wing tips, hubOf and sweepOf, the blade
   strikes about each hub, its cabin of 24 crash seats with the crew door and the ramp, the cross-shaft and a proprotor's
   gearbox lost; src/flight.ts its two discs' forces; src/downwash.ts a column under each hub; src/rotor-look.ts each hub
   from its type; src/river-fx.ts its hull, wing, nacelles and H tail; src/landing-fires.ts and src/seaborne.ts the present
   day's lifts as tilt-rotors. The missions' own aircraft of 7.107 and the switch that kept them, S.oneRotorModel, are
   gone: src/extraction.ts, src/aftermath.ts, src/outbreak.ts and src/landing-fires.ts send only the battle's aircraft, and
   src/battle-air.ts, src/landing-fx.ts, src/draw-tween.ts, src/snapshot.ts, src/radar.ts, src/soundscape.ts,
   src/vehicle-voice.ts, src/extraction-fx.ts and src/aftermath-fx.ts no longer draw, track or hear a second one).
   UPDATE-ONEFLEET-7194.md. */
/* 7.195, Lighter air (src/smoke-field.ts each busy tile its own sweeps, a face between a faster tile and a slower one
   the faster's and handed across; a tile's stirred air worked out once a step for both grids and kept by the field; the
   faces' arrays kept by slot; injectSquare; src/downwash.ts each column's jet tabled once a step against the distance,
   flowTile, a square of ground's dust put evenly over it; src/smoke.ts putKindSquare). UPDATE-LIGHTER-7195.md. */
/* 7.196, The conversion (src/flight.ts the tilt-rotor's nacelles, its thrust along its discs' axis, its wing flown
   through the air it meets and its discs' wash, the download out of the same sum, its drag by its nacelles, tiltTrim, its
   corridor from that airframe with the blades' stall edgewise, its crew's way through it, stopSpeed, the profile power's
   rise split edgewise and along the axis; src/rotors.ts hubOf and axisOf by the nacelles, the blade strikes on a tilted
   disc, the nacelle's parts swinging with it, its cruise as an aeroplane, rotorRunIn and a start already slowing;
   src/rotor-pilot.ts its crew slowing by their corridor and within it; src/river-fx.ts and src/battle-air.ts the nacelles
   drawn as they stand and each disc on its tilted axis; src/downwash.ts its wash along its axis; src/seaborne.ts and
   src/landing-fires.ts the present day's lifts set out from over the horizon). UPDATE-CONVERSION-7196.md. */
/* 7.197, The proving air (src/air-events.ts gusts put into the battle's one air: the codes' 1 - cos front, a ball or a box
   of moving air, carried with the air, read through windAt, air.ts wind and the smoke field's flows; src/wings.ts load and
   unload, a force at a point of an airframe added as a part's own; src/planes-instructor.ts the instructor's plan takes a
   gust put where the aeroplane will meet it and a push on a part; src/planes-lesson.ts the station's rows and what the
   aeroplane feels now; src/soldier-shape.ts the battle's airEvents). UPDATE-PROVINGAIR-7197.md. */
/* 7.198, Breaking point (src/strength.ts each lifting structure of a wings body, its stations from root to tip, the load
   it carries and the strength the design rules give it, bent past limit and broken past ultimate; src/wings.ts each part's
   force kept (pf), a part broken off making nothing of the air, breakOff moving the centre of gravity and the inertia,
   isGone; src/c172-model.ts the tailplane's halves as parts of their own; src/planes-lesson.ts each structure's share of
   its limit). UPDATE-BREAKING-7198.md. */
/* 7.199, In the lee (src/downwash.ts each column's lee: what stands in its outwash's way cast along 360 rays in the diamond
   angle, each layer's share behind it 1 - k exp(-d / 8 min(h, b)), read by windAt, the field's air and the dust it lifts;
   src/smoke.ts solidsIn and solidity handed out; src/soldier-shape.ts the battle's _washLee). UPDATE-LEE-7199.md. */
/* 7.200, Rigid rotors (src/flight.ts rigidTurn: a helicopter's attitude from the moments on it through its inertia, the
   disc's tilt following the cyclic by the flapping's lag, M = (K_beta + T h) beta, the pilot's loop on the cyclic and the
   pedals, the stabiliser and fin in their own air, a gust over part of the disc precessed a quarter turn by the rotor's
   hand, pushes at points (h.loads); S.rigidRotorModel; src/strength.ts every wings body and type). UPDATE-RIGID-7200.md. */
/* 7.201, The hall floor (src/arena.ts galleryOf: the gallery's deck, booth, stair and door, one plan for the walls, the staff and
   the drawing; a round whose arms row asks for it (the Lab's) has its gallery staffed and its strip in the map; the
   courts' floor laid over the Lab's bonded grid (sim.floors earth); the problem Steel; a structure of a material of its
   own; src/observatory.ts the staff from the round's spare men, their legs, eyes and bodies at the height they stand on,
   the physician down the stair by its steps and through the door on the battle's routes, nobody's contact, no armour;
   src/stroke.ts earthAt (the grid, soil), the ground's current across a man lying by a root, rec.oid, the laser flash's
   event; src/current.ts the harness and the boot on the floor they stand on, a suit against steel; src/gl-world.ts a man
   drawn at his height, the staff in their own clothes, the hall's steel in its look; src/gl-core.ts the grid's copper,
   steel's plate and shine, the harness's helmet and plates in metal, four decal shapes; src/carrier-mesh.ts a pattern;
   src/gore-fx.ts what a stroke leaves (arc spots, Lichtenberg burns, floor burns, ablation spots, wisps, spatter) and a
   burst's soot on the walls by it). UPDATE-HALLFLOOR-7201.md. */
/* 7.202, Hall colours (src/arena.ts S.arenaKit: the hall's issue to each side, a training shirt in the side's colour over
   dark trousers, the side's colour in bands, no field pack, on the man as u.teamKit; src/gl-world.ts the drawing dresses
   him from it, the bands round both arms, both thighs and his helmet (drawTape takes both legs), and keeps them on the Lab's
   suit; src/kit.ts S.packOf: no pack in the hall). UPDATE-HALLCOLOURS-7202.md. */
/* 7.203, The range (src/guns.ts a gun as one thing: its magazine, its chamber, its bolt held open, its safety, each sight's
   lie on its bore and its turrets' clicks; the shot fires the chamber and the action feeds or holds open; the acts of his
   hands: a gun taken off a bench and laid down, a magazine out and in, the handle worked, made safe, a sight or kit fitted;
   src/firing-range.ts the range: the shed and its benches of guns, the optics bench, the ammunition point and its NCO, a
   range house of six bays, ten lanes outdoors, the Foundry's treaty frames walking courses; src/range-targets.ts paper,
   steel on its chains, pop-ups, the mover, the house's carriers, met by the battle's rounds as objects; src/things.ts a
   prop another file draws holds things up; src/gl-range.ts, src/range-ui.ts, src/gl-world.ts drawGunModel, armIK and the
   gun's state drawn; src/pov-control.ts keys, hints and the weapon's frame lent to another piece). UPDATE-RANGE-7203.md. */
/* 7.204, The rotor's own speed (src/flight.ts: the rotor a flywheel, I Omega dOmega/dt = eta (P_engines - P_rotor),
   spinStep, its blades' inertia (BLADE.kg), bladeThrust and powerFor at the rotor's speed, the air's help in a descent
   counted in full; a crew's route holds it at its rated speed, a drill and a man's own collective spend it; the pilot's
   trim on the cyclic and his loop on the rate he wants, never more than his crew's rates; src/rotor-pilot.ts both engines
   gone: the autorotation flown, knowing, entry, glide at the bottom of its power curve, flare, level, cushion, judged at
   the touch; src/rotors.ts rotorFail hands it to the drill, the rotor's drawn and heard speed its own). UPDATE-ROTORSPEED-7204.md. */
/* 7.205, The throw (src/throwing.ts: a throw is the man's body, a chain of his parts by de Leva's shares, his hips carried and
   turned, his trunk turned, bent and leaned, his arm across, raised and turned in, his elbow and wrist, moved by Lagrange's
   M q'' = tau - b, each joint by muscle on Hill's law at his strength; six ways of throwing (overarm, underarm, two hands swung,
   pushed, overhead, round from the hip), called from the ground up; let go at the angle he means, by his own timing; his
   belief of his own throw and his effort for a mark; the whole throw recorded once and read by the hold, the release and the
   drawing; src/handle.ts the throw act on it, the hold on the hand's path, the release at the chain's velocity and turn, G
   and S.throwSpeed on it; src/gl-world.ts his body drawn from it; src/gl-things.ts things drawn between the steps;
   src/things.ts the substep's time; src/hands.ts his legs in the throw). UPDATE-THROW-7205.md. */
/* 7.206, In both hands (src/throwing.ts the grips of every kind, a sack's ears, a crate's end handles, a can's handle, a
   rifle's grip and handguard, S.thingGripAt; the overarm thrown flat only when a lob will not reach, a one-hand thing
   meant to land at a place tossed underarm to 10 m, the underarm's wrist at its own time; src/gl-world.ts his hands drawn
   on the grips; src/kit.ts kitLetGoLong; src/handle.ts weaponThrow, playerThrowWeapon; src/pov-control.ts Shift+G).
   UPDATE-HANDS-7206.md. */
/* 7.207, The torque (src/flight.ts: the engines' torque on the main rotor felt by the body the other way round,
   -hand eta P / (S.tail Omega); the tail rotor's own authority from its blades, (C_T/sigma)max sigma rho A (Omega R)^2
   at its arm, at the rotor's speed squared, behind the pedals' lag; gone (h.tailLost), nothing; the boom's broadside
   drag; a fin shot away takes its push; a drill may close the throttles (h.throttle); src/rotor-pilot.ts the tail
   rotor gone: the torque turns it until he knows, then the throttles off and the autorotation; the hovering
   autorotation lets it settle before the cushion; src/rotors.ts rotorFail hands it to rotorTailGone). UPDATE-TORQUE-7207.md. */
/* 7.208, Where it hangs (src/outfit.ts: the outfit's places, from his own body: a belt round his waist on the hull of his
   trunk, his carrier's placard, face, back panel, cummerbund and straps, his pack's lid, face and sides; each thing he carries
   set on what it hangs on, its back on the surface, facing out from it, lying on a plate's curve, a belt pouch tilted where
   his hip pushes its foot out; with no pack his radio and charges in pouches on his back panel, with one inside it;
   src/kit-draw.ts each thing drawn there in its own frame, a handset hung toward plumb from its clip, a radio's whip and its
   handset's cord; src/gl-world.ts his belt drawn, his places kept on his dress; src/carrier-mesh.ts the belt, a
   general-purpose pouch, a pistol magazine's pouch). UPDATE-HANGS-7208.md. */
/* 7.209, The load (src/outfit.ts, the outfit's piece two: the record, every thing a man has with its mass and its place,
   from the battle's own counts and tables (his gun by S.gunKg and its fit by attach.ts, each round and magazine by its
   calibre, his grenades by kind, his armour by S.armourKg) and what nothing weighed before (his clothes and boots, his belt
   and pouches, a monocular, his canteen's litre, his pack and what is always in it); S.outfitKg kept against what it is
   made of; src/locomotion.ts loadOf: a man of an army's kit carries his outfit's mass, the role table and his army's
   estimate no longer; tests move-61, heave-740, carriers-7179 and meridian-7101 read it). UPDATE-LOAD-7209.md. */
/* 7.210, His outfit (src/outfit-ui.ts, the outfit's piece four: the man you are with on the screen, a panel of the PANELS
   menu folded with a click or Tab in his eyes: him front and back with each thing where his outfit puts it, the list of
   what he has by where it is with its mass and the rounds in his magazines, his load over his own mass and what it leaves
   of his push off the ground; src/outfit.ts a magazine more than his pouches hold is in his pocket when he has no pack).
   UPDATE-OUTFIT-7210.md. */
/* 7.211, Loose (src/kit-draw.ts whipSwing, the outfit's piece five: a radio's tape whip is a springy rod, its tip's
   angle a damped oscillator driven by its foot's acceleration, theta'' = -w^2 theta - 2 zeta w theta' - a/Lc, w 2 pi 1.8 /s,
   zeta 0.12, Lc two thirds of its half metre; laid back as he speeds up, thrown forward as he stops, ringing down; drawing
   only, kept by the man, on the frame's clock). UPDATE-LOOSE-7211.md. */
/* 7.212, Lit inside (src/interior-light.ts: the page's picture of a building's inside light laid over a window round the
   buildings on the map's half-metre lines, at most 2048 texels a side, not over the whole map (a map over about 510 m
   square had none); each texel a room (A 255), a wall (128) or out (0), a wall's and the ring's carrying the nearest
   room's light; the lamps kept as a square root over 2000 lux; inside under each building's own ceiling (b.ceiling) from
   the ground it stands on, in the battle and the picture; a building's own lamps (b.lampCd, a room's r.lamps) hung 0.4 m
   under a ceiling higher than a house's, their light through an open door to the next room as the day's comes;
   src/gl-core.ts inside read from A unfiltered, a wall's face by a 0.3 m step along its normal, the light filtered;
   src/gl-world.ts the eye's share of the open light in the film light's own measure, a lamp over the real day and not the
   battle's 2000 lux; src/firing-range.ts the range house roofed and lit by its lamps, its hall to the firing line, its
   last lane third to the end wall). UPDATE-LIT-7212.md. */
/* 7.213, Lightning strikes (src/lightning.ts storm lightning as a discharge: the flash's peak current, strokes and continuing current
   on the storm's stream, the leader under the whole cell, the electrogeometric model's striking distance r = 10 I^0.65 over
   the ground, the battle's things, masts, the power line and men; its current by the five paths, direct, side flash,
   contact, the ground's, upward streamers; trees split, wood lit by the coulombs; src/storm.ts where it comes down;
   src/current.ts and src/rhythm.ts the heart held still and breathing stopped, rescue breaths, a long current's window;
   src/stroke.ts the ground's current out to where it stops a heart, wet boots, each record's own rise; src/power.ts a line
   struck and Rusck's induced voltage; src/gl-world.ts and src/gl-core.ts the channel at its own luminance, its glare, the
   sky's flicker; src/gore-fx.ts its marks). UPDATE-LIGHTNING-7213.md. */
/* 7.214, Crisp strikes (src/strike-marks.ts CinderStrikeMarks: a strike's own mark from the round and the face it meets, the
   round's diameter from its weapon's calibre; a sheet punched at 0.95 of it with its wipe and tears, a pane, timber, fill
   and board holed by their own rules, masonry cratered by the round's square-on energy over the face's crater resistance
   (materials.ts faceMPa, V = E cos^2 / R_s, a cone twice as wide as deep), ball on steel flattened into a smear of its own
   volume half a millimetre thick and sprayed by its energy, a round through a hole of its size; drawn out 1 / cos along
   the round's line; its grain a hash of where and when; src/gl-core.ts DECAL_FS kind 9 drawing each with edges a pixel
   wide; src/gore-fx.ts the walls' and the ground's marks from it, not one masonry pock spun at random, a sheet's and a
   pane's own debris, every round that ends read off the battle's own step (one into the ground a few metres off was never
   marked); src/gl-world.ts faceDecal and its batch drawn after what it lies on; src/range-targets.ts each struck target's
   marks kept in its face's own terms and cut at its edge, a steel perforation one mark; src/gl-range.ts the marks laid on
   the face where it is, and a face's boxes set from their middle (a swung plate was drawn 8 cm off the plate the rounds
   strike, its turned pieces skewed); src/range-ui.ts the target camera's holes at their size). UPDATE-STRIKES-7214.md. */
/* 7.215, Probes (src/probes.ts the TASER as a discharge: two probes flown on the officer's aim as a pair, met by the man's
   body boxes, his clothes, his coat and his carrier; air gaps crossed under 5 cm, never a plate; 19 pulses a second of
   100 uC between them through current.ts's man, the long muscles by the spread, one arm, the heart by its distance;
   src/police-arms.ts taserFire flies them; src/bring-in.ts the recycle a real second cycle; src/current.ts an arm's lock;
   src/gl-world.ts the wires and the arcs). UPDATE-PROBES-7215.md. */
/* 7.216, Arc flash (src/lightning.ts arcFlash: a failing transformer's arc, its energy from the fault current, the arc's voltage and the fuse's clearing, its light by its own visible share, dazzle against the eye's adaptation, heat by IEEE 1584's spread, its bang; src/power.ts killTransformer calls it; src/stroke.ts strokeLux a record's own visible share; src/gl-world.ts the arc's light, a hot glow and its glare in copper's blue-green). UPDATE-ARCFLASH-7216.md. */
/* 7.217, Full (src/stroke.ts FULL: a heavy pulse from its own bank and a follow current held for longer than a beat, its heat at the roots; the lance as the 9 kJ bank, a follow current and a 40 J laser of its own reaching 400 m; a frame struck as earthed steel; per-arm reach and laser; src/machines-arms.ts p9lance on it, the old bolt behind a switch). UPDATE-FULL-7217.md. */
/* 7.218, The listener (src/listener.ts: a loop's bearing on each burst a set hears (stroke.ts strokeIntercept), its error by the signal and by steel near the loop sending the wave on, the range by strength, the section's memory given the place, a fix from two loops; each side's radio man in the arena's plasma rounds, the headquarters' men in any battle). UPDATE-LISTENER-7218.md. */
/* 7.219, Under a roof (src/hall-roof.ts: the arena's cell and hall roofed as the floor's own, not a building; the hall a grid of its own in the battle's interior light (the roof lights' 2%, a grid of high-bay lamps when lit); indoors under it; a screen hook for stroke.ts's sferics and intercept, 30 dB across its skin; src/gl-world.ts the roof drawn while the eye is under it). UPDATE-ROOF-7219.md. */
/* 7.220, How to carry anything (src/grasp.ts: a man looks a thing of any shape over and plans its carry: the places a hand takes it on its parts (wrap, pinch, edge, under, hug, each with a hand's strength), one hand, his arms or his shoulder, or a team of two to six at its ends or along its sides, each man's share by the lever and within his strength, the fewest men who can and a hand kept free where there is strength to spare; the team hold, each man's hands a spring at his own place bearing his own share, up on the call, the pace of the slowest, level across them and sloped with the ground, turned lengthwise to the way, round what stands in it, a snag felt; the sandbox's carry yard and a shape made at random; src/things.ts any shape as a thing (its parts' mass, middle and turn) and shapeRandom; src/handle.ts the one-man hold's turn spring on the thing's own axes (a thin pole no longer spun) and a thing let go not driven out through the hands that set it down; src/gl-things.ts a shape drawn part by part; Loading the line: drums by their weight and missiles as things two men carry to a place). UPDATE-GRASP-7220.md. */
/* 7.221, The Lab's sheet (src/observatory.ts the Lab's sheet (hallSheets.lab rows from the carbines', harnesses' and monitors' telemetry: bursts, pulses, head charge against his own threshold, seizures, jolts, locks, the heart, CPR, shocks, a beat back), the incident log, the medical stop (a heart held still alarms too; nobody wins; the result after the man is settled); src/arena-ui.ts the sheet on the board). UPDATE-LABSHEET-7221.md. */
/* 7.222, Weather and the laser (src/stroke.ts laserReach: the laser's path pays the battle's own air for light (light-seen.ts depth: clear air, rain or snow, fog, smoke and dust), so fog takes the channel as smoke does). UPDATE-WEATHERLASER-7222.md. */
/* 7.223, On the screens (src/gl-world.ts glBoothECG: the booth's ECG monitors draw each harness's own heart from rhythm.ts (the beat's phase at his rate, QT by Fridericia, fibrillation, asystole)). UPDATE-SCREENS-7223.md. */
/* 7.224, The remodel (src/river-fx.ts the H-60 lofted as a Black Hawk round its cabin (ringOf, secAt, skinAt, loftCut's posts, bar, hullOf; a distant level of detail beyond 250 m); src/rotors.ts its tail rotor up at 3.58 m and canted 20 degrees, struck on its leaning plane, its engines' and fin's parts where they are drawn, its cabin's panel, glazing and gunners' seats; src/cabin.ts gunSeatOf and a sat gunner's eye; src/river-cabin.ts troop seats of tube and webbing, four-point harnesses, the pilots' armoured seats, the gunners sat at their guns, men on their feet kept inside the skin, out over the sill before the drop, the pilots' feet on their pedals). UPDATE-REMODEL-7224.md. */
/* 7.225, Clean edges (src/strike-marks.ts faceOf, clip: a strike's mark cut where its face ends, the struck thing's own box
   (battlefield.ts worldBox) giving the face's two axes and the strike's distance to each of its edges, the battle's grid
   (collisionCandidates) asked whether a thing stands flush past an edge (a seam between two boxes of one wall is no edge);
   src/gl-core.ts DECAL_VS/FS iClip, the drawing keeping what lies within; src/gl-world.ts the walls' and the strikes'
   batches five floats more; exitOf, exitMark: a round through a thing leaves by its far face on its own line, where it
   leaves the thing's box, and that face shows it: a sheet its hole without the wipe, steel its lip and the paint flaked
   off, board (a stud wall, a brick skin's frame) its paper torn out, timber and masonry the plug the round pushes off the
   back, R = a sqrt(1 + R_s / f_t) (the nose's push R_s pi a^2 against a cone's hold f_t pi (R^2 - a^2)), f_t = 0.30 fc^(2/3)
   (Eurocode 2), timber's a third of its face's crater pressure, the cone cut short by a thin wall; masonry a round goes
   through craters going in as one that stops does; src/gore-fx.ts the cut and the way out laid, the spall's dust and chips
   flying on with the round (faceDebris), a stud wall's board gypsum, a brick skin brick, each strike's line kept from the
   strike). UPDATE-EDGES-7225.md. */
/* 7.226, Marks on the suit (src/gore-fx.ts suitMark: a root on a man leaves the mark it leaves on anything (arc spots in the Lab's suit, the burn and its figure on cloth or from lightning), kept by the part and the side; src/gl-world.ts suitMarks: laid each frame as face decals on his drawn body, his trunk as kit.ts draws it). UPDATE-SUITMARKS-7226.md. */
/* 7.227, Make way (src/grasp.ts: a load on the move sweeps a corridor four seconds ahead; a man in it who sees it coming (his eye's sweep, the battle's ray) steps out to the nearer side and waits till it has gone by, one who does not hears the carriers call COMING THROUGH (cqb-calls.ts) and does the same; the player's man at a load for more than one calls as many mates as its plan wants and leads it where he walks, E to set it down together, and the two men's carry of before is a team of two; two hands on one handle; a stretcher's three; src/handle.ts a load turns with a man no faster than his body turns). UPDATE-MAKEWAY-7227.md. */
/* 7.228, Both sides (src/materials.ts tensileMPa: each row's strength in tension, the weak way, Eurocode 2's 0.30 fc^(2/3) for
   the brittle family and timber's across its grain, 2.5 MPa, so the plug a round pushes off timber's back is held in tension
   (2.65 a, not 7.225's 2 a); src/range-targets.ts, src/gl-range.ts: a sheet target's strike through it by the battle's own
   rule, and its way out drawn on the target's back as it swings, folds and runs; src/sim.ts segmentParts: a thing of
   parts (src/firing-range.ts furnitureParts: a bench's and a table's top, four legs and shelf) met by its parts in every
   line the battle asks (segmentBox), so a round under a table's top passes between its legs, the struck part with the
   hit; src/battlefield.ts and src/seat.ts carry the parts in a thing's box; src/gl-range.ts draws the battle's parts;
   src/strike-marks.ts a mark on the part's own face, cut at its edges; src/district-gen.ts an outside wall knows its
   outside (o.out), and strike-marks.ts faceMaterial: a stud wall's boards out and board in, a brick skin's brick out, a
   partition board both sides, marked and thrown as what they are (src/gore-fx.ts); src/gore-fx.ts armourMark: a round's
   mark on a hull, worked out as on any steel, kept in the hull's own frame (the turret's on the turret) and cut at the
   edges of the solid it struck (hull-plan.ts), src/gl-world.ts drawArmourMarks laying it each frame where the hull is
   drawn (bodyTilt, dTurret); src/sim-fastpath.ts and src/sight-workers.ts meeting a thing's parts as the ray does).
   UPDATE-SIDES-7228.md. */
/* 7.229, Solid on the ground (src/rotors.ts: an aircraft on the ground stands in a man's way, its parts below his head turned with its heading, a link in blockedByVehicle's chain with its boxes; a turning tail rotor's disc, a pace round it and the strip behind its tail no way for a man on foot; the H-60's stabilator a part). UPDATE-SOLID-7229.md. */
/* 7.230, The review (src/arena.ts the review (each man every half second with the enemy in his eyes, each burst fired, each hit, each down with its place and the battle's words, the discharge bursts copied as they come), a stroke's down credited to its man; src/arena-ui.ts THE REVIEW, the round from above with a slider, play and the list; src/gl-world.ts suit marks laid on his drawn surface). UPDATE-REVIEW-7230.md. */
/* 7.231, Glass (src/district-gen.ts: every raised window holds its pane, 6 mm of float glass sill to head across the opening,
   clear; src/battlefield.ts and src/mounts.ts the ray, a line of sight, through a clear thing, and meeting it asked for
   what stops a thing in flight (solid); src/sim-fastpath.ts and src/sight-workers.ts the same for the packed walk and the
   workers' copy; src/materials.ts glass at 20,000 J a metre (EST: 120 J of a rifle round), a man's belief of a pane its
   truth; src/ballistics.ts breakPanes: a burst's wave breaks a pane where Ps (1 + cos) passes its plate's
   sigma t^2 / (beta a^2) (Timoshenko; 3.2 kPa for 6 mm, 1.1 by 1.3 m); src/grenades.ts a grenade into a pane breaks it and
   goes on; src/operations.ts a falling pane heard; src/gore-fx.ts its pieces; src/interior-light.ts 0.85 of a glazed
   window's sky; src/gl-world.ts the panes drawn as glass each frame, gone once fallen). UPDATE-GLASS-7231.md. */
/* 7.232, Lying on it (src/ragdoll.ts Ragdoll.lieTrunk: the trunk held on the ground as it is drawn (trunk3 and the carrier's parts, each part's lowest point as the section lies), the least lift of its line shared between pelvis and chest; src/gl-world.ts a flung man's trunk record). UPDATE-LIE-7232.md. */
/* 7.233, Using it (the outfit, piece three. src/outfit.ts S.outfitGeomOf, S.outfitSites: his own places put into the hands'
   frame, s = 0.47 / tl; S.outfitReach: his back panel above half his trunk and his pack's inside and face not his own to
   reach; S.dumpOf, the dump pouch on his support-side hip, his aid pouch behind that hip under a pack, the flares' pouch
   at his firing side; the record's empties and its magazines by where they are. src/hands.ts motor and every way on his
   own table, the drawn arm given it (S.handsPoseAt sites); a change's pouch and index phases by his own pouch over the
   drill's chest pouch; keepEmpty: the empty into his dump pouch when the quiet so far is as long as the keeping takes,
   let fall with an enemy in sight or rounds about him, frightened, untrained, or the pouch full. src/kit-use.ts (new):
   a magazine more than his pouches hold in his pack (m.inPack), reached only by his hands; topping up in a lull, his pack
   off and on, an act; "PACKS OFF!" in the last cover before an assault, his pack a thing on the ground (things.ts 'pack')
   and fetched once that attack is over; his kept empties filled first at the boxes. src/ammunition.ts a change reaches
   into his pouches only. src/kit.ts, carrier-mesh.ts, kit-draw.ts, gl-things.ts, gl-world.ts, ragdoll.ts, pov-control.ts
   the dump pouch and the pack drawn, his hand on his own places, a pack on the ground not on his back).
   UPDATE-USINGIT-7233.md. */
/* 7.234, Right-handed (every man had been drawn, and had fought, as his own mirror image: the battle's ground is x east,
   y south, z up, a left-handed frame, and src/ragdoll.ts livingPoseTrunk sent his own frame's left to (-sin f, cos f),
   which is his right. Now his left is (sin f, -cos f) there, in its fast twin, stoopPose, zombiePose and traversePose; the
   world's cross products of his axes turned over (his front is up x left: trunkFrame, the dead body's hinge, casualtyDrive,
   settleDrive, Lying on it 7.232's lieTrunk (his carrier's front on his front); gl-world.ts drawKit, suitMarks (as The review 7.230 lays them on his surface: at forward cos + right sin, his trunk's section asked at the negative angle, the arm and leg by the angle, which grows to his right), the
   falling eye; kit-draw.ts frameOf, placeFrame, handFrame, drawPov; machines-fx.ts; melee-figure.ts); gunFrame takes the frame's handedness (his own for the holds, the world's for the clearance and the
   drawing: the belt boxes and the SVD's scope on their own sides); gunY, a turn in the world, the other way in his frame;
   the swaps that had made men look right-handed in the mirror undone (gl-world.ts the doorways' ways, aboardMan's seats
   and their rifles, gripsOf; places-fx.ts the desks; river-cabin.ts and cabin.ts the pilots, door gunners and benches;
   river-fx.ts the rope; pristan-ui.ts the swimmers; craft-fx.ts the boats); zbody.ts hitPart's side; the hand-to-hand
   family's maps between his frame and the world (body.ts, melee-contact.ts, melee-men.ts, melee-steel.ts the shield,
   melee-figure.ts, grapple.ts, wrestle.ts, harness.ts; the shield's cover and the step aside, fitted to the mirrored hands);
   outfit-ui.ts's figure the right way round. test-righthand-7234.cjs; test-clearance-7127.cjs's level gun frame,
   test-drawn-7135.cjs's SVD swing, test-gunners-7131.cjs's and test-kick-7125.cjs's "left" and test-raise-7124.cjs's eye, written for the mirror, put the right way round (the
   mirrored swing gives the old numbers to the hundredth); test-hands-644.cjs's swordsmen over twenty seeds, not five.
   UPDATE-RIGHTHAND-7234.md. */
/* 7.235, On the call (src/grasp.ts: a team lifts on UP and sets down on DOWN, called by the one who leads (sim.cqbCall), each man moving as he hears it after his own reaction, or when he feels it go; a man holding but not yet lifting lets his end go with the others; lifting or setting down he strains rather than losing his grip; men at work make way (an act of his hands stopped, the sandbag work waits for him: src/sandbags.ts)). UPDATE-ONCALL-7235.md. */
/* 7.236, The struggle (src/grasp.ts: a load past what its men carry without straining is tried, not refused: the fewest men under seven tenths of their best where there are hands enough, else every hand to it, else they try what might just go; the lift's speed falls with the share of his best it asks (the load-velocity line), the pace with how hard it is now, a hold kept up spends itself by Rohmert's curve and gives way under its load when spent, and they set it down to rest their hands before it does and take it up again; spent men try a log they would lift fresh and cannot get it up. Their voices are cry.ts's: an effort past a man's own line is heard, a grunt as a lift goes, a groan held through a grind or a hold going, breath blown hard under it and let go when it is down, a cry as a hold is torn from him (gunaudio.ts grunt, strain, breath; soundscape.ts levels; the tap's effort budget); heart.ts works a man by the hold, body.ts's breath law is one for his drawing and his voice) */
/* 7.237, The Mi-8, rebuilt (src/rotors.ts mi8: 18.42 m, the mast 5.5 m behind the nose and the tail rotor 12.75 m
   behind the mast, clear of the main rotor's disc (it was inside it); its parts, cabin, doors, seats, gun, ropes and hoist
   moved with it; a sliding door each side and the clamshell, its men out by the nearest (exits 'nearest'), out of a side
   door away on its own side; src/river-fx.ts its hull lofted from 22 rings of 32 points, the glazed nose, the round
   windows as panes on the skin (roundPane), the dust separators and exhaust ducts, the tanks, the gear on its struts, the
   pylon; the clamshell's leaves its own skin, taken out of the hull by their place round the ring (loftCut's tag,
   leafCut) and swung each frame as far as they stand open (leavesOpen); src/river-cabin.ts fold-down seats of tube and
   webbing, the console and the posts from the cabin's record, each way out by its own name; src/cabin.ts the order out
   read ahead over every way out; src/pilot-look.ts, face-cam.ts, heat.ts and flight.ts its eyes, glazing, dispensers,
   stabiliser and fin where the hull has them; src/rotor-pilot.ts flightTime's plan and src/rotors.ts rotorFlightTime, a
   plan's copy flight flown in on its approach and never round again: with the new tail one copy over the river went
   round, a circuit the aircraft never flew, and the raid, timed by it, sent its last assault first). UPDATE-MI8-7237.md. */
/* 7.238, Which side (the lateral questions Right-handed 7.234 left: src/wounds.ts sideOn, the side of a man a world point is
   on, and applyProjectileHit naming a round's arm or leg wound its side through seam 1 (it had been a coin in
   src/injuries.ts readWound); src/gore-fx.ts the flesh event's side, a heavy round's limb on it, a burst's hand or foot
   the battle took off or the nearest; src/ragdoll.ts Reaction twists away from the hurt side about his up (its kicks were
   along the shoulders' line, which their brace undoes) and takes the wound's side from src/gl-world.ts; src/arena-ui.ts
   the review map north at the top (it had drawn y up the page); src/wrestle.ts startThrow's direction checked and left;
   every vehicle's, boat's and aircraft's frame checked against the world (all +y to its right): src/battle-air.ts turns
   every model of air-models.js over, not the jets alone (the helicopters, transports and the Stork had been mirrored, its
   dome against its radar's beam), its hinges with it; src/air-models.ts each helicopter's tail rotor side and rotor sense;
   src/aew-cabin.ts reads the model's z as starboard; src/boarding.ts the loader down his own side (and its doors' y to the
   right); src/traffic.ts a van boarded on its left; src/gl-vehicles.ts the Merlin's louvres over its engine).
   test-whichside-7238.cjs. UPDATE-WHICHSIDE-7238.md. */
/* 7.239, Real sides (every driver on his real vehicle's side: src/boarding.ts driveSide, the one rule (a class's `drive`,
   else its left, as the traffic keeps to the right) read by seatAt, the doors (src/doors.ts sided, the van's sliding door
   away from its driver), the lorries' sheets (src/lorry.ts seats and steering box), src/places.ts placeDoor, src/aboard.ts,
   src/gl-world.ts (the drawn seats, the van, the tug) and src/gl-vehicles.ts (the Mule's seat back); src/vehicles.ts the
   Mule driven from the left, the Jackal (and src/places.ts the 3-tonner) from the right; src/traffic.ts the saloon and the
   van, its bench, load seats and boarding points; src/police-cars.ts; src/lorry.ts and src/airbase.ts the copies of the
   3-tonner's class each their own side; src/boarding.ts hatchOf and the driver's hatch at the left of the front (the
   Basilisk's on its middle line), read by src/hull-plan.ts and src/vision.ts, the carriers' engines on the right and
   src/gl-vehicles.ts their exhausts and louvres with them). test-realsides-7239.cjs. UPDATE-REALSIDES-7239.md. */
/* 7.240, The blast: guns as an ear with nothing in it hears them, inside and out (src/gunaudio.ts EAR, earCut, expose:
   the place's answer lifted by what the ear's knee takes off the bang, as the ear lets go; the stun, the raised threshold,
   the reflex and the blow from the level that reaches the ear; a ring by the square of the blow; taps with their cutoff,
   after the muzzle's pattern, late as their path and kept alive until they have arrived; renderReload by the gun's own
   action and receiver; src/soundscape.ts: a man's ears in a house are in it, his head out of the wind there; the ground's
   image (groundTaps) and the faces and woods round a shot (echoTaps, hidden by buildings and big objects); the old slap
   and stun radii gone; src/gun-report.ts: each gun's reload facts on its preset, its own reload). Reference recordings
   and their measure in showcase/sound-reference and tools/soundref. test-blast-7240.cjs. UPDATE-BLAST-7240.md. */
/* 7.241, On camera: the player may hear the battle as a camera at his place records it (src/gunaudio.ts CAM, the
   capsule's tanh over its overload point, CameraLevel: a recording chip's automatic level at fixed rates in decibels, after
   the WM8960's defaults; the converter; Player.listenAs and every voice, loop and bed at its own decibels at the ear;
   src/soundscape.ts PREFS.hearAs and the beds' decibels; src/crack-field.ts a crack's peak; src/sound-settings.ts the
   switch; src/sound-tap.ts the worklet for offline takes). test-camera-7241.cjs. UPDATE-ONCAMERA-7241.md. */
/* 7.242, Watched (test-engine-60-parity.cjs, the test that the page never changes the battle: on 7.233 to 7.241 it stopped
   at its own inventory before any battle was compared. Its reviewed lists brought up to the page and the battle as they
   are, each with its review: voices-out.js's cryCall and cryTell, soundscape.js's boots reader, the logbook's and the
   trial's cards, a sight worker's address. The boots reader exercised at last: the page runs call the page's frame update
   (updateVehicleAudio) once a frame, as game.js does, without which it was loaded and never heard a foot. The cry check
   held to the cry as it is since The wheat 7.30.2, the battle's (cry.js), with the page's dice standing down while it
   runs; the battle was right and the check was a version behind. No battle file changed. test-watched-7242.cjs.
   UPDATE-WATCHED-7242.md. */
/* 7.243, In the shoulder (src/ragdoll.ts: the gun's own weight as he moves (Weight and flinch 7.126's gunY and gunP, its
   yaw and pitch against his trunk's) turned every gun about his hand on the grip, so a gun with its stock in his shoulder
   had its butt go round the other way, the grip's distance times the turn: a rifle at the high ready off 0.12 rad toward
   his gun's side and up 0.06 put its stock up to 1.9 cm into the top of his front plate, and the clearance turned it up
   to 13.7 degrees off its line (15 of 40 poses; as the gun is drawn, 18.6), never seen because test-sideon-7176.cjs
   sampled one diagonal of the aim's square. Turned about its butt instead, the stock's fore end went into the plate it
   rests on the other way (11.9 degrees as drawn). Now a stock in his shoulder (on the sights, at the high ready, at the
   low ready: inPocket, the butt where the hold put it in the pocket) goes with his shoulder: its yaw is his upper body's,
   his shoulders, arms, hands and gun turned together about his spine, a turret (turnUpper, after either pose path), and
   its pitch turns it about its butt (swingAt), as the shot's climb, the wander on his sights and the clearance turn it;
   on his sights his head goes with it, his cheek on the stock (turnUpper; dipRound, then neckHold for the dip). The
   test's stick: 0 of 200 high-ready poses turned at every corner; the drawn parts 4 of 160 (26 before), where the muzzle
   dips onto a stock already resting on his plate. test-inshoulder-7243.cjs; test-sideon-7176.cjs samples every corner of
   the square; test-drawn-7135.cjs's and test-gunners-7131.cjs's shouldered swings measured against his shoulders.
   UPDATE-INSHOULDER-7243.md. */
/* 7.244, First seat (a helicopter's first seat on one side everywhere, each type by its own practice: src/rotors.ts the
   H-60's (the DAP's, the HH-60's) and the MV-22's aircraft commander in the right seat (their cabins' crewEye), the Ka-52's
   pilots' eyes where its cockpit is drawn (COCKPIT_EYE), crewPlace the one place a type's two pilots sit (RT.crewPlace), and a
   round through the cockpit meeting the man in the seat on its side, not the first of the crew for a round on the left;
   src/pilot-look.ts seatEye, the look's eye and side from the battle's seat (its own table, ROTOR_EYE, is gone: it had the
   H-60's pilot in command on the right while the battle had him on the left, and gave the HH-60 and the MV-22 the Mi-8's
   eye); src/face-cam.ts, src/ejection.ts and src/cockpit.ts read it; src/heat.ts a pilot's field by his seat's side, not his
   name; src/river-cabin.ts each pilot drawn at his own seat's eye, the seat labels' side by type; src/cabin.ts's comment).
   test-firstseat-7244.cjs; test-seen-7117.cjs's Ka-52 seat. UPDATE-FIRSTSEAT-7244.md. */
/* 7.245, Low pass: aircraft heard as a man with nothing in his ears hears them (src/gunaudio.ts earAmp, the one law the
   shots are heard by, an aircraft's voice put on it by its own unweighted decibels at the ear, or at its true pressure for
   a camera; Steepener, a loud sound's own nonlinearity on its way, the jet's crackle, a worklet in each aircraft's voice;
   exposeSteady, the ear's dose of a loud sound that goes on; src/sound-air.ts LZ and LZ1, thickness, thicknessPower and
   propTones, the propeller's thickness noise with Gutin's loading; src/vehicle-voice.ts the law, the steepening and the
   dose in an aircraft's voice, a propeller's tones by its physics in its loop, the propellers' diameters, an aircraft flown
   by hand in another battle forgotten in a new one). test-lowpass-7245.cjs. UPDATE-LOWPASS-7245.md. */
/* 7.246, Clicks: a change of magazine heard move by move as the hands make it (src/soundscape.ts readHands, handsHeard,
   movesActs: each change the battle makes in its hands' moves, hands.ts, listened for from the moment it is raised and its
   moves' acts played at their own times, the tap's reader tying the page's copy of the sound to its man; src/gunaudio.ts
   PHASE_ACTS, ACT_DEF, actOf, renderAct, Player.handAct, a pouch's flap and a palm on the base). test-clicks-7246.cjs.
   UPDATE-CLICKS-7246.md. */
/* 7.247, One way (src/outlet.ts, the battle's outlet: the page watches the battle there, before and after a call at the
   points the battle lists, and puts nothing on it; the first watcher of a point puts the outlet's one wrap on it,
   outermost, so a battle nobody watches carries none; a watcher is handed what the battle was handed and what it gave
   back, cannot change either or keep the battle from running, and one that throws is warned of and the battle goes on.
   The seven page files that had put thirty-five methods on the battle watch there instead: sound-tap.js, gore-fx.js,
   impact-voice.js, voices-out.js, machines-fx.js, blast-fx.js, and casualty-fx.js, which now only draws. src/ground-marks.ts:
   the blood a wounded man leaves and the scorch a burst leaves are the battle's, in every battle, headless too, by the
   rules the page had (casualty-fx.js, blast-fx.js), the blood's deposit an engine system at the step's start and end.
   The page's own dice for a man's cry are gone (cry.js's since The wheat 7.30.2: one cry, the battle's; P.voiceRate is
   the battle's). test-engine-60-parity.cjs: no page file may put a method on the battle; its readers listed with the
   points they watch, and its scan of the page follows every name for the battle (three page files it had never seen: the
   atlas's place, the Director's stream, the run-on; listed and fought). src/camp.ts: the camp's hour from the battle's own
   placing, not the page's ledger record (a coupling found that way). test-oneway-7247.cjs. UPDATE-ONEWAY-7247.md. */
/* 7.248, Relief: a shot answered by the hills (src/soundscape.ts reliefTaps, reliefFrom: the slopes that face both the gun
   and the ear and that both can see, scattered back by Lambert's law, summed into a few late echoes darkened by the air;
   the ear's view of the ground built a slice at a time). test-relief-7248.cjs. UPDATE-RELIEF-7248.md. */
/* 7.249, One ear: every continuous sound at its own decibels on the one law (src/gunaudio.ts lawGain, rmsAOf: a loop or a
   bed brought to the battle's A-weighted level by its own buffer's A-weighted running level, the A curve IEC 61672's;
   Player.loop and Player.weather; src/vehicle-voice.ts: each engine, its tracks, turret drive, starter and siren at its
   own level; src/soundscape.ts: the fire, hum, lamp, generator, leaves, wind, whistle and rain given theirs), and the
   ear's range (gunaudio.js RANGE, rangeK, Player.range, ranged, rangedGain: every voice the ear hears at A^k of the
   bus, k = B / (EAR_FS - floor), the place's noise at the foot of a screen's range B, the SOUND panel's; the far
   listener's lift retired into it; impact-voice.js grains and support-audio.js on it too). test-oneear-7249.cjs.
   UPDATE-ONEEAR-7249.md. */
/* 7.250, In the wind: the wind at a camera's microphone port (src/gunaudio.ts PORT, WindPort, portWind: the stagnation
   pressure's swing c rho U u' of the surface layer's turbulence, its strength 1/ln(z/z0) of the wind and its size from
   EN 1991-1-4, von Karman's -5/3 spectrum, the body round the port averaging the eddies smaller than itself; the AudioWorklet
   'cinder-windport' into the camera's capsule, so a gale overloads it and the camera's level pumps with the gusts;
   Player.camWind; src/soundscape.ts: the wind at the camera's place and height, the head's wind bed not a camera's;
   src/sward.ts S.groundRoughness). test-micwind-7250.cjs. UPDATE-MICWIND-7250.md. */
/* 7.251, A mate's hands (the outfit, piece four. src/mate-hands.ts, new: what a man cannot reach on himself, a mate gets
   for him. A two-man act made as a pass is: the mate's ('mateGet': his rifle onto its sling, his hands to the place on the
   other man, the lid or flap opened, a hand in, the thing out and into the man's hand at his side, shut, his rifle up)
   and the man's ('mateTake': his support hand off his gun for each, into a pouch, or held for a door), both standing
   still; the mate's reach timed to the place where it is on that man (placeIn: that man's outfit place, size and stance,
   brought into the mate's own frame; hands.ts motorTo, a reach to a point off his body). Who: a mate of his section beside
   him, free, nothing of the enemy in sight, a quiet as long as the act, not too frightened for fine work, trained; the
   nearest; one a few steps off comes over first (an errand, the act on arrival). Three uses: a top-up with his pack on
   (kit-use.ts: the mate's way when one is free and it is the quicker; no top-up or pack off or on mid-care or mid-drag);
   a door's charge out of where it rides before it goes on (breach.ts 'out': a mate in the stack, or his own pack off and
   on; on his back panel with no mate, after 8 s, the next way through; mode-stronghold.ts: a charge breacher's charges are
   u.charges, his outfit's, and way-in.ts and cold.ts read them there); a medic's wound packing from his bag (kit.ts's
   care: his pack off beside the casualty, lying there for the next, taken up when he is done or moves on; off his back
   panel with no pack; medical.ts, bring-in.ts, crewmen.ts: the medic's tier only with his bag with him). operations.ts's
   wall charge (unreachable under aiThink) takes its charge out first too. outfit.ts: the bag's place by a name of its
   own (aidBag, the same record), S.outfitReach by kind. test-mateshands-7251.cjs; UPDATE-MATESHANDS-7251.md. */
/* 7.252, Crickets: the insects (src/insects.ts: crickets, grasshoppers and cicadas in the battle, where the ground grows
   what they live in (sward.js) and the trees, in their months, hours and air (footing.ts airTempC, now the battle's one
   temperature at a man's height), Dolbear's law for the chirps; hushed by the battle's reports and bursts by its one
   hearing law and round a man's feet; nothing drawn from the battle's stream); the page's voice (src/soundscape.ts
   insectsHeard: the callers round the listener summed by sector, each a chorus loop at its level; src/gunaudio.ts
   renderChorus). test-crickets-7252.cjs. UPDATE-CRICKETS-7252.md. */
/* 7.253, Lined: the range house lined as indoor ranges are (src/firing-range.ts: its walls and ceiling with sound-absorbing
   panels, its baffles faced with them); a building that says what it is lined with is heard as one room
   (src/sound-level.ts SND.absorb, P.roomAcoustics: the surfaces' mean absorption, the room constant, Eyring's time, each
   face's reflection; src/gunaudio.ts placeOfSound and linedEnv; src/soundscape.ts envAt, place, roomTaps).
   test-lined-7253.cjs. UPDATE-LINED-7253.md. */
/* 7.254, Under load: one man under a load struggles as a team does (src/handle.ts: the hold's endurance and the work's
   voice, one law alone or in a team, moved from grasp.ts; his lift on the load-velocity line, src/hands.ts finish lineK;
   a lift that never comes up given up; the haul's rest); men lean away from what they hold, by its moment about their
   feet (handle.ts leanStep, braceBack/braceSide; grasp.ts teamHold; ragdoll.ts bracePose; gl-world.ts braceOf); the
   soldiers hear effort voices by the ear cries are heard by, over the wind at it (src/cry.ts), and the sound field
   answers by the level function past its reach (src/sound-field.ts); the airfield's armourers load by hand, three to a
   Sidewinder, a parked jet met by things as her shape (src/airbase.ts, src/things.ts; grasp.ts clearAt, blocked time,
   the walk to a place past something). test-underload-7254.cjs. UPDATE-UNDERLOAD-7254.md. */
/* 7.255, Ridge: the ear's view of the hills built as it arrives, a slice a frame and nearest first (src/soundscape.ts
   reliefRing, reliefFrom called from updateWorld; RELIEF.on), so the hills answer the first shot at a new place; Relief
   7.248 measured on the battle's own hilly ground (the RIDGE country). test-ridge-7255.cjs. UPDATE-RIDGE-7255.md. */
/* 7.256, On the plate: a stock in his shoulder rests on his carrier, not in it (src/ragdoll.ts restOnCarrier, REST: on his
   sights or at the high ready, his shoulders, arms and gun, and his head when his cheek is on the stock, go together the
   least way out of his trunk and carrier, by as far as the drawn stock lies in them, so the clearance no longer turns
   the rifle off his aim to take it out; src/gl-world.ts poseLiving hands the pose his own trunk and carrier).
   test-onplate-7256.cjs. UPDATE-ONPLATE-7256.md. */
/* 7.257, The Ka-52, rebuilt: the Ka-52 to its own size and layout from Kamov's two lengths (the mast 4.78 m behind
   the nose, the tail 8.75 m behind the mast, so its fin stands clear of its lower blades; src/rotors.ts ka52), its own hull
   (src/river-fx.ts: the radar's nose, the cockpit for two under its glazing, the nacelles, the stub wings and pods, the swept
   fin), its two pilots drawn in their cockpit behind the glazing cut near the eye (rotors.ts cockpits, src/river-cabin.ts),
   each climbing in at his own door (src/airbase.ts); its tail in the air, flares, sight, guns and sound where its hull has
   them; every aircraft's first pilot given his seat (river-cabin.ts drawPilotSeat). test-ka52-7257.cjs. UPDATE-KA52-7257.md. */
/* 7.258, Strapped: a drop-leg holster drawn down his thigh's own line, out along his right made square to it (src/gl-world.ts
   holsterOn: it had hung plumb from his hip joint, and stood off a striding thigh by up to 9.7 cm); a radio's whip and its
   handset's cord drawn at least a pixel across (src/kit-draw.ts whipAndCord, gl-world.ts KIT_PUT.seg's fifth: under a
   pixel they came out in dashes). test-strapped-7258.cjs. UPDATE-STRAPPED-7258.md. */
/* 7.259, The stack: men waiting their turn at a window wait in a stack along the wall beside it, each in a place of his
   own, the first nearest (src/traverse.ts stackPlace, wayToPlace, S.traverseModel.stack: they had all stopped a hand short
   of it on their own routes, which share their last metres, and stood inside one another). test-stack-7259.cjs.
   UPDATE-STACK-7259.md. */
/* 7.260, Beeps: every beeper in the battle a thing of the battle (src/beeps.ts, an engine system): its transducer (a
   piezo bender in its housing, a magnetic buzzer, a horn's driver, a speaker, an earpiece: f0, Q, the cavity, the
   swing's harmonics, the plate's next mode), its device's level and pattern by its standard, and what sets it off read
   from the world: a building's smoke alarms by the smoke a fire puts in its air (soot yield, obscuration, a photoelectric
   detector's mark, the ceiling jet and the chamber's lags), a low battery's chirp, a reversing alarm on the lorry and an
   airfield's vehicles, a watch on its own hour, a secure set's sync tone on each call of the net, an aid post's patient
   monitor on the casualty's own heartbeat pitched by his saturation with IEC 60601-1-8's alarms, a light aeroplane's ELT
   by its G-switch. Heard by the men by the tone's own law (over the din in the ear's filter at its pitch, ISO 389-7, the
   ear's summing time), a pure tone placed worse; an alarm is din to a voice near it. Voiced by the page as the device
   makes it (src/gunaudio.ts renderBeep, Player.beep; src/soundscape.ts beepsHeard: the one law, the air's absorption at
   its pitch, a building's diffraction, the harmonics' loss); the 172's warning unit on the same model and its ELT on
   121.5 (src/planes-sound.ts). Each unit its own pitch, pace and level; a house's detectors one to a room over the
   interconnect; a self-driven horn's onset, a battery's sag; out of doors the ground's image and the air's eddies.
   test-beeps-7260.cjs. UPDATE-BEEPS-7260.md. */
/* 7.261, The V-22, rebuilt: the MV-22 to its own layout and shape from its three-view (the hull 1.55 m aft under its wing
   and rotors, the radome 6.8 m ahead of the hubs; src/rotors.ts v22 and its cabin), lofted from the drawing's profile
   (src/river-fx.ts: the radome, the cockpit glazed to its roof, the cabin, the sponsons, the fairing, the forward-swept
   wing, the H tail, the round nacelles and their spinners), its ramp and upper door its tail's own underside turned on
   their hinges (river-fx.ts meshOf ramp, drawRotor), its tail in the air where its hull has it (src/flight.ts); a forced
   landing on its wheels stops where it is, and every forced landing stays (src/rotors.ts rotorForceDown, rotorLift).
   test-v22-7261.cjs. UPDATE-V22-7261.md. */
/* 7.262, Alarms: beepers not carried by a vehicle, on Beeps' model (src/beeps.ts): a shut building's intruder alarm
   (a shop's, an office's, a school's, a works', a warehouse's or a station's, set from 19:00 to 07:00 by the battle's clock:
   a man coming in after the battle began is seen by its movement detectors, its keypad beeps through the 30 s entry time,
   then its sounder inside and its bell box outside sound for EN 50131's 15 minutes; a door forced into it, at once; news
   of men to the enemy who hear it, din, and the infected's); a fire alarm system's sounders, all at once after its panel
   answers and in step (NFPA 72), horns in public buildings and works, 520 Hz square-wave sounders in blocks of flats; an
   engineer's mine detector in his headphones, its tone rising with a metal detector's sixth-power signal as its head
   sweeps over a mine. Each unit's pitch snapped to half a per cent for the page's buffers. test-alarms-7262.cjs.
   UPDATE-ALARMS-7262.md. */
/* 7.263, Every voice: no sound cut for another unless a louder one masks it (src/sound-tap.ts Ledger: the count 44 to
   128, gunaudio.ts VOICE_COUNT; the cries', effort's and grains' budgets three times, engines' loops 12 to 36; past the
   count or a budget a sound comes in over it, up to one and a half times, before anything heard is cut, and a masked one
   fades in 30 ms; words keep their budgets); every echo a source of its own, the same take started later, the late ones made
   as they near, not a delay line held for seconds (gunaudio.ts play, dueNow); the speakers' limiter a look-ahead limiter at 1 dB under full scale (Limiter,
   'cinder-limiter', useLimiter) in place of a compressor that ducked the battle under every close shot; every bend at four
   times the rate (bendOS: saturate, a blast's front, a scream's clip, a near thunder); the stun glides (glide); a blast's
   fall eight times as many pieces, sized by a Pareto law, in six takes, on the one law (soundscape.ts blast).
   test-everyvoice-7263.cjs. UPDATE-EVERYVOICE-7263.md. */
/* 7.264, Incoming: a round coming in drawn on its own path (src/support-ui.ts drawIncoming: the marker along its descent,
   its dot the round; src/ordnance-fx.ts: the streak along its velocity, at its height over the ground), on its arc
   (src/ordnance.ts shellPosition, shellArc), with a descent for every round (giveDescent: the landing's from their gun or
   side) and the fallback bearing the way back to its guns; heard from that flight (src/rush.ts: a fast body's wake by
   crack-field.js's v^6 d^2 law, laid at its retarded times, Doppler and the air and the crack where it folds) for every
   round, falling bomb, rocket (its motor's roar too) and drone grenade, the old whistle refused at the tap; bullets' zips
   to 40 m (src/crack-field.ts); a burst digs a crater in the relief (src/craters.ts: D = 0.85 K W^(1/3), H = 0.3 D, lip
   heaped downrange, explosions.js dugIn), drawn at its own size over the ground (src/gl-world.ts CRATERS: patches, the
   ground under them sunk, its earth painted) and its earth thrown and its dust the ground's colour (src/blast-fx.ts); a
   jet's bomb its own 103 kg of TNT (src/passes.ts bombScale). test-incoming-7264.cjs. UPDATE-INCOMING-7264.md. */
/* 7.265, Helmets: a man's helmet a thing of the battle (src/helmets.ts S.helmetOf): its type (seven shells, each a row of
   numbers: the dome over its pads, the skirt's flare, the rim round his head), the size that fits his head's girth, his
   army's issue on it and his own share of that, and its weight; drawn as it is (src/helmet-mesh.ts, on src/head-style-
   toynose.ts's head, now a man's size with his ears: S.headShape); a round to his head meets it where it strikes over its
   rim, not on a share (src/body-armour.ts helmetAt); his head room in a cab, a doorway or a cabin his own helmet's crown
   (src/aboard.ts crownOf, src/doorway.ts, src/rotors.ts, src/gl-world.ts wayBow); his goggles on its mount, down in the
   dark and up at dusk. test-helmets-7265.cjs. UPDATE-HELMETS-7265.md. */
/* 7.266, At the ear: the wind's noise at an ear by the camera port's law with an ear's opening (src/senses.ts
   S.windNoise.portSpec, spec, at: p' = c rho U u', EN 1991-1-4 turbulence, -5/3 then -8/3 past U/(pi D); the concha's
   D 2 cm, the tragus's shelter c 0.25, EST), one law for the men, the player and the camera; hearing by pitch, one for
   every ear (S.earPitch: ERB filters, shapes, drop): the men's footsteps (windMasking), their voices (cry.ts
   cryThreshold) and the beeps (beeps.ts toneThreshold) by the wind's own shape; the player's floor band by band
   (soundscape.ts floorBands, byBand, loopAt; gunaudio.ts bandsOf, profileOf, densProfile); a camera's windshield, foam
   or a furred basket (gunaudio.ts SHIELD, the SOUND panel). test-attheear-7266.cjs. UPDATE-ATTHEEAR-7266.md. */
/* 7.267, Muffs: what is in or over a man's ears a thing of the battle (src/ear-defence.ts S.earDefenceModel, S.earsOf): his
   army's issue (foam and flanged plugs, level-dependent plugs, ear defenders, electronic muffs where his helmet is cut away
   above his ears and an in-ear set where it is not, a crewman's and an aircrew's cups), each by what it takes off every
   octave from 125 Hz to 8 kHz and plugs by how well he puts them in; in when the battle has him put them in (an electronic
   set in the fight, plugs for a loud task from a set place, out on the move or on watch, every shooter's on the range); his
   hearing's quiet end raised by them and by the shift his own and his mates' fire leaves (every report's peak at his ear,
   src/weapons.ts P.sound to P.earDose; the player's ear's law) and every rule that hears reading it (P.hearFloor, P.hearQuiet:
   src/ai-picture.ts, senses.ts, doorway.ts, cry.ts, beeps.ts, machines-mind.ts, air-guard.ts); a blast's stun from a blast's
   peak; the player hearing through the man he looks through (src/gunaudio.ts Player.protect: seven filters fitted to the
   octaves, the electronic set's band, lift, hold at 82 dB and hiss; src/soundscape.ts); drawn on his ears (src/head-style-
   toynose.ts earpro). test-muffs-7267.cjs. UPDATE-MUFFS-7267.md. */
/* 7.268, Sounders aboard: every vehicle's warning sounds on the battle's one model of a beeper (src/sounders.ts and its
   families: src/sounders-road.ts horns by UN R28 sounded by drivers held up, the town's car alarms by UN R116, cab chimes,
   flasher relays (the drawn hazard lamps in step, src/gl-world.ts), parking sensors, the air brakes' reservoir by Boyle's law
   and its low-air buzzer (FMVSS 121), the crash tender's siren; src/sounders-sea.ts COLREGs whistles by Annex III and Rules
   34 and 35, SOLAS's alarm, a warship's action-stations gong; src/sounders-rail.ts the Vir line's tyfon by its 1,520 mm rules
   and a K5LA by 49 CFR 222.21; src/sounders-air.ts the crews' headset tones from the battle's own state, radar warning
   receivers by the radar equation, the AEW consoles' alerts; src/sounders-drones.ts BLHeli tones through the motors, buzzers,
   a remote, beacons, the battery in last, src/drone-crews.ts), the police car's siren off its engine voice and onto the model;
   src/beeps.ts hosts that move, the families' readers, a cab's and a crew's outs, a horn's facing, a horn heard by the
   better of its band and its note, each beep heard once as it starts, the ages read by name (a landing's 'present' was no
   'modern'); src/soundscape.ts a vehicle's sounders where it is drawn, at their Doppler, through its cab or in the crew's
   headsets (aboard, crewEar), held sounders as loops; src/gunaudio.ts the voices as the devices make them (renderSounder:
   disc horns, valve strokes through a bell, a band-limited square through a driver and a waveguide horn, a jet and a bell
   for steam, a gong, a struck bar, a relay, motors driven as speakers, an intercom's tone generator, a receiver's pulses).
   test-sounders-7268.cjs and test-sounders-{road,sea,air,drones}-7268.cjs. UPDATE-SOUNDERS-7268.md. */
/* 7.269, On her rails: a jet's Sidewinder rails one record (src/flight.ts GEAR rails: forward, left, up from her datum),
   which her drawing hangs its rounds at (src/air-models.ts railRounds: a part of its own on each rail, no longer built into
   her body) and the airfield's armourers carry them to (src/airbase.ts armStep: her empty rails, the round laid 4.4 m ahead
   of its own; railOn, railsOff); her base record's `rails` says which have one, home from a sortie none, cold on her stand
   all, and her drawing shows those (src/battle-air.ts). Until now the round put up was taken away at a point under her wing
   a metre inboard of her tip rails, where she was already drawn with both. A rail over the shortest hand's grip reach
   (1.24 of his stature) is the lift truck's (the Su-27's tips, 2.25 m). And each jet stands on her wheels: GEAR h the height
   her drawing stands her datum (the F-16 and F/A-18 had been drawn 0.40 m off the ground, the Su-25 0.32, the Su-27 0.10).
   test-onrails-7269.cjs. UPDATE-ONRAILS-7269.md. */
/* 7.270, Bursts: what a burst puts into the air and the ground, the battle's own. src/burst.ts: each burst's fireball (1.3
   W^(1/3) m), soot (0.12 g a gramme of charge), skirt (lifted to Rg, where Kinney and Graham's overpressure passes 10 kPa:
   17.6 m for a 122 mm shell), thrown earth (the crater's volume, its fines) and thermal (B = g E / rho cp T); laid into the
   smoke field when each part gets there (the skirt by r = Rg (1 - e^(-t/tau0)), the fines as the earth falls back; the
   engine's 'burst.feed') and aloft as a thermal (src/aloft.ts: z = (B / pi alpha^3)^(1/4) t^(1/2), radius alpha z).
   src/fuzes.ts: QUICK, DELAY (Young's penetration, the delay's run, ricochet under 18 degrees on firm ground) and VT (7 m by
   the ground's echo); the FDC fuzes its fire for effect by what its observer sees (fire-support.js scheduleShell), a bomb
   by its mission; a buried burst keeps exp(-lambda/0.25) of its blast and exp(-dob/0.25) of its fragments. src/craters.ts:
   crater by depth of burst (2.6 times a surface burst's radius at a metre a kg^(1/3), none at two), a torn lip of 14
   heaps, rays and fallback; the sward bared where it tore the ground (footing reads it), poles whose foot is dug out
   brought down. Drawn: src/blast-fx.ts spawnBurst (flash, fireball, soot billows, skirt, streamers laying dust, a buried
   burst's column, an airburst's fragment kicks), the shake by the overpressure at the listener arriving at d / 343 s;
   src/gl-world.ts the cloud as a vortex ring and dome of lumps, depth-sorted, kind 5.5 (src/gl-core.ts: a thick puff's edge
   its lumps); the crater's walls in bands, streaks of thrown earth, its kind earth on ground-kind.js; src/ground-life.ts
   the grass struck by the blast wind (Ps / rho c). test-bursts-7270.cjs. UPDATE-BURSTS-7270.md. */
/* 7.271, Real mountains: a battle on the atlas stands on its country made again over its window every 10 m (src/landform.ts
   W.landformFine: the same fall, receivers and slope law S = q k / sqrt(A), capped at the angle its rock rests at, 31 to 40
   degrees, and what stands steeper comes down; its edges and river fixed at the coarse country's, q matched to it over
   200 m in six rounds, then eight passes of creep; kept off the grid by the water shared down its own way (D-infinity),
   the outside's water brought in where it crosses, the first round's water run on the atlas blurred over 150 m and the
   rock's small unevenness in the water's way; fast marching tried and left off, a layer), laid as itself (src/battlefield.ts P.reliefBake with a
   height function, a raster with no bumps' ripple; src/war-battle.ts ground and worldGround); trees root where soil lies
   (src/trees.ts P.treeTooSteep: none over 40 degrees, thinned by place between 30 and 40). test-mountains-7271.cjs;
   test-setdown-7771 and test-trail-782 measure what they meant on steeper ground. UPDATE-MOUNTAINS-7271.md. */
/* 7.272, The timer: a shot timer on every bench of the range (shot-timer.ts). Pressed, it stands by a random 1 to 4 s
   (NROI) and beeps, a device of the beep model (beeps.ts: a piezo at 2.5 kHz, 100 dB at a metre, 0.4 s), and times what
   its microphone hears from then: of each of the battle's reports (P.sound, P.blast, its peak by the gun) the direct sound,
   each surface's echo as from the report mirrored in it (in a lined room its box, sound-level.ts roomAcoustics; outside
   the faces of the battle's things, both legs clear of everything else), and in a room its tail, SEL + 10 log(16 pi / A')
   + 10 log(13.82 / T) - 60 t / T. A shot is the first sound over its threshold (eight settings, 136 to 108 dB, the fourth
   the factory's); it is then deaf for its echo time (0.02 to 0.13 s, 0.10). So it is fooled as a real one is: a
   neighbour's round counts, and in the range house a high setting or a short echo time counts the tail and the end wall.
   First person: E on it, the arrows set it, its string on the range's panel. test-timer-7272.cjs. UPDATE-TIMER-7272.md. */
/* 7.273, On battery: what beeps in a building when its supply goes (mains-beeps.ts), on power.ts's network (each
   building's own service, live as the tree is: its fuse, its transformer, the feeder tripping, reclosing and locking out)
   and Beeps' model. The UPS units in a building (an office's three, a school's two, a works' two, a shop's till's one, one
   house in six's; EST) go onto their batteries and beep four times every 30 s (APC's alarm), 10 to 40 minutes each (EST),
   the last 2 minutes without a pause (the maker's low-battery signal), then die; back on the mains they recharge (8 h, EST).
   A fire alarm panel (beeps.ts fireSystemOf, now the one rule for the smoke reader too) signals its lost mains by its fault
   buzzer 60 s after (EST; EN 54-4 within 30 min), on its standby battery until the mains returns. A blink of the feeder
   gives every UPS on it its four. Only buildings on the mains at the battle's start; gone with a building ruined or long
   alight. Each unit its own by a well-mixed hash of its key. test-onbattery-7273.cjs. UPDATE-ONBATTERY-7273.md. */
/* 7.274, Switchbacks: roads that climb as roads do. The world prices a road's step by what it takes to build (war-world.ts
   routeCost, W.roadGradeModel: dh / the class's grade where the hill is steeper, a share more for the bends, a face over
   1 in 1 four times; as before on gentler ground); each road laid again over the battle's country at 10 m (war-battle.ts
   W.roadFineNet, W.roadFineModel: the stretches through towns, over bridges and at junctions kept, any free stretch steeper
   than its grade laid again, least cost within 300 m, 16 ways, cost 1 + (grade / class grade)^4, heading in the state and
   45 degrees a step at most, so a hairpin is a loop of 13 m), carrying its own levels (fineLevels: smoothed along its own
   length, held to its grade by the mean of the two envelopes, within 6 m of the country) laid by the designed beds with
   its own cuttings and embankments (battlefield.ts designOf, designAt: r.cut, r.fill; a track with levels laid too).
   test-switchbacks-7274.cjs. UPDATE-SWITCHBACKS-7274.md. */
/* 7.275, Answering hills: the hills' echoes found past the map's edge on its world's ground (src/soundscape.ts reliefGround:
   sim.worldGround past the edge, RELIEF.beyond; the view out to 3 km), kept as a valley's rolling answer (a patch kept for
   the sum at -130 dB alone, a bin heard at -110 together; the first 6 answers, then the strongest 2 in each doubling of
   the delay), crags in the country (src/landform.ts FINE.crag: beds of strong rock standing at 60 to 70 degrees in bands
   tilted across the slopes, where they come out; rock does not creep), and rock answering as rock (a patch's crag face,
   its steepest 20 m past 54 degrees, giving back 90 % to soil's 35). test-answering-7275.cjs. UPDATE-ANSWERING-7275.md. */
/* 7.276, Bare rock: rock a kind of ground (src/ground-kind.ts KIND.rock 20; src/sward.ts K.rock), laid by the sward's
   painter (groundPaint, S.rockModel) where the country as baked stands past 50 degrees over 4 m, over the snow too; a boot
   meets stone on it (src/footing.ts), a wheel hard ground (src/chassis-ground.ts), no grass stands on it; drawn as rock,
   its beds' grey, joints and lichen (src/gl-core.ts groundKind). test-rock-7276.cjs. UPDATE-ROCK-7276.md. */
/* 7.277, Head out: a tracked hull's driver up in his hatch sits there on his own floor, his lid swung clear (src/boarding.ts
   crewOutside 'head', BOARD.lidOf); the gun is held over his head by a deck clearance from his hatch's geometry, 29.6
   degrees on the Kestrel (src/gunlay.ts clearElevation), and the Basilisk's bustle rack, which nothing lifts, is not
   brought round over his hatch while he is up: he is ordered in and the turret waits (turretBarred, slewTurret); the
   turrets' sights stand where a ring gun's swing leaves room (src/hull-plan.ts turretSights), the commander's hands on his
   rim. test-headout-7277.cjs. UPDATE-HEADOUT-7277.md. */
/* 7.278, Zoom true: the ground under a point on the screen (src/battlefield-ui.ts unproject, which the wheel zooms about,
   a click sends men or a fire mission to) is where that point's line of sight first meets the battle's ground: the line
   walked from over the highest ground to under the lowest by the battle's own groundHit (groundSpan, sightHit), where it
   had been guessed and corrected eight times, which settles only on ground under 30 degrees and on the mountains swung
   the view off what was pointed at; the battle says where its ground ends (src/battlefield.ts P.groundExtent: the
   relief's 8 m cells). test-zoomtrue-7278.cjs. UPDATE-ZOOMTRUE-7278.md. */
/* 7.280, Plume: smoke drawn as billows of the field's own smoke (src/smoke-look.ts): the field's mean times a lognormal
   fluctuation of mean one, measured on its own noise, strong in young smoke and at a cloud's edge and weak in a veil, so
   the puffs' 4.5 m lattice and its rows of white popcorn are gone and the men's Beer-Lambert mean is kept; the walk read
   at each step's middle with the whole run shifted by the pixel's jitter (no dither over a cloud's edge), each step held
   to 0.35 of an optical depth of the smoke it meets, more as the light left falls; a footprint of smoke laid by its
   weights in one pass (src/smoke-field.ts injectWeights, src/smoke.ts footOf), the ground's kinds sent to the card by the
   rows painted (src/ground-kind.ts, src/gl-world.ts), a crater's patch reading the ground once a vertex.
   test-plume-7280.cjs. UPDATE-PLUME-7280.md. */
/* 7.281, Over the snow: skis and snowshoes (src/oversnow.ts), issued to an army's squads by its own shares where the
   ground carries snow, put on where they save a man more than putting them on takes and nobody is shooting, each an act
   of his hands (src/hands.ts); each a plate in the one snow law (src/trail.ts, src/chassis-ground.ts), a kilogram on the
   feet as five on the back, skis priced by the ski law (src/effort.ts), skiing a craft drawn from his army's people
   (src/experience.ts, src/factions.ts); up a slope steeper than his skins hold he lays a skin track at nine tenths of
   what they hold, toward the furthest point of his way that still climbs, turning by a kick turn 8 m off his line, and
   side-steps only where no way across goes toward it; his route and his section's way priced by his gait
   (src/battlefield.ts, src/ai-section.ts); a man wading slower than a stride is counted still treads, a footfall each
   0.35 m, so his pace reads the snow under him again (src/trail.ts); the kit drawn lying on the snow and whole, his boot
   on its binding, slung on the back of a man with no pack (src/gl-world.ts), a skier's stride slid (src/ragdoll.ts).
   test-oversnow-7281.cjs. UPDATE-OVERSNOW-7281.md. */
/* 7.282, Footing: how a man keeps his feet on steep ground (src/steep.ts): his sole's grip on what is under it (Coulomb's
   shear in what gives, rubber on what does not), the step his foot makes, what his gait needs by his speed, his hands down
   on the holds, each step's grip drawn about its mean by his reading of the ground and his mountain craft
   (src/experience.ts); his pace the one that keeps three sigmas of margin, scrambling on hands and feet where his feet
   alone would not, held where even his hands would not; a slip a body on the slope (src/blast-throw.ts: the slope's push,
   its hold, the rut ploughed, a lip that throws him again, an arrest by his hands or his axe torn out past its speed);
   crampons and an ice axe issued by squad, put on and taken out by his own reckoning, each an act of his hands
   (src/hands.ts, src/outfit.ts, src/effort.ts, src/trail.ts), on his feet weighing as five on his back; his way priced by
   his footing and his section's by its least able climber, drill places off crags (src/country-scale.ts); the scramble,
   the crampons and the axe drawn (src/ragdoll.ts, src/gl-world.ts). test-footing-7282.cjs. UPDATE-FOOTING-7282.md. */
/* 7.283, Spoken: the battle's men speak on the radio in voices of their own, made live (Kokoro-82M as three ONNX graphs in
   a worker, src/voice-model.ts, src/voice-live.ts, src/voice-g2p.ts and its letter network; vendor/onnxruntime-web), each
   man's voice drawn from his name and body (pitch, pace, pauses, range, breath, rasp, and his vocal tract's length from his
   stature, the base voices' own tracts measured against Peterson and Barney's men), through the set he is on
   (src/radio-chain.ts: microphone, place noise, transmitter, link, receiver, earphone); each net in its army's language and
   each man in his own accent (src/voice-tongue.ts: Russian on kokoro-ru's throat, Ukrainian mixed in by the man, English
   American, British, Scots or north-east, Danish, Dutch and others by rule); his fear in his voice (pitch, pace, effort,
   breath), oaths by his tongue as his drive passes his rung (src/oaths.ts), shouted at a stoppage under fire, peppered
   through a frightened man's net calls; a mate called by name before a call (src/voices-out.ts); the startle used to it
   (src/startle.ts: how used to it he is moves the threshold, from the short memory, this fight's and his training; his own
   sensitivity from his name); one graph at a time in the worker (WebGPU's one session at once). test-spoken-7283.cjs.
   UPDATE-SPOKEN-7283.md. */
/* 7.284, Ear kit: ear protection as a thing in a man's hands (src/ear-kit.ts): where each pair is (on his ears, kept round
   his neck or in his pouch, in his hand, in his pack, lying on the ground or a bench as one of the battle's ground items),
   and every move between those places as a hands act timed by his hands (hands.ts's motor law: each reach's time and the
   corrections its tolerance asks for; a grasp, seat, roll and hold for each kind): off to the neck, on, put down, taken up, into and out of his pack (the
   pack off first). The player has 3, SHIFT+3 and E, and a row in the outfit panel (src/ears-ui.ts); an AI man's wants come
   from Muffs 7.267's worn rule, carried out by his hands. The range lays a pair at each firing point for a man who brought
   none, the rule his army's own (muffs or plugs by his helmet's cups), and he takes it up off the ground. Drawn: muffs,
   electronic cups, foam, flanged, level-dependent and in-ear pairs (src/carrier-mesh.ts, src/kit-draw.ts) in hand and lying,
   cups round his neck (src/head-style-toynose.ts). A man in a routine (the range's shooter) is drawn at any act of his
   hands, with what is in them (src/places-fx.ts, src/gl-world.ts). test-earkit-7284.cjs. UPDATE-EARKIT-7284.md. */
/* 7.285, In the hold: a line on a set is made as one thing, apart from its playing (src/voice-live.ts lineOf: the man
   behind it, his voice and tongue, his moment, his set, mic and place, his effort), and the man is found as his voice in
   the world finds him (VL.who: the name his dice were dealt under), so a man his army renamed is one voice on the net and
   in the world. The airborne radar's headset (src/aew-scope.ts) asks the live voice with the man and the line's priority:
   each crewman in his own voice and tongue, at the boom at his lips in the hold, his voice raised over the propellers'
   drone by what reaches his ear under his headset. test-hold-7285.cjs. UPDATE-HOLD-7285.md. */
/* 7.286, In the hull: a fighting vehicle's crew heard on their intercom in the seat the view is in (src/seat-intercom.ts:
   the commander's hatch, the gunner's sight, the driver's seat; nothing from behind it), each line in the voice of the man
   who said it; each crewman on his own microphone (src/radio-chain.ts: a padded tank helmet's throat microphone, a
   crewman's helmet's boom; src/voice-live.ts radioOf), in his own hull's noise (src/vehicle-voice.ts inside: its engine's
   firing rate at the revs it runs at and three harmonics, its track links striking at its speed and ringing the hull, the
   rush), his voice raised over what reaches his ear under his helmet; the fire command's calls go as priority traffic
   (src/crew-intercom.ts). test-hull-7286.cjs. UPDATE-HULL-7286.md. */
/* 7.287, The way: men find their way over a mountain (src/way.ts, src/steep.ts, src/operations.ts, src/ways.ts,
   src/ai-section.ts, src/ground-sense.ts). A step on steep ground is priced by the way it goes: the time a metre of way
   takes him in that direction by his footing's paces at sixteen headings, straight on or by legs either side of it, over
   the walk (operations.ts THE CONTRACT: a layer's `.edge`). The long route's coarse plan prices each step by the man's own
   route layers read along it, and guesses the rest at the going rate of the country between; a section whose legs cannot
   be walked follows the plan's turning points, not a straight line over everything. A man held by his footing marks the
   place and the ways his feet refuse there (the engine's 'way.held'), and he and his section ask their way again.
   test-way-7287.cjs. UPDATE-WAY-7287.md. */
/* 7.288, Carried: the smoke's walk carried from frame to frame (src/smoke-look.ts). The march walks half the rays a frame,
   a checkerboard drawn compact into a picture half as wide that changes places every frame, its jitter turned on by the
   golden ratio each frame; every walk pixel's length is worked from the depth (ZLEN_FS); CARRY_FS shares this frame's
   samples on their own surface and mixes a fifth of that with four fifths of last frame's answer, looked for through last
   frame's camera at the smoke's middle along the ray (not put back by the wind: measured worse), weighed by how near last
   frame's walk length there is, and held within this frame's samples' spread. The saving pays for steps of 1.5 m in
   place of 2. test-carried-7288.cjs. UPDATE-CARRIED-7288.md. */
/* 7.289, His set: in a vehicle's seat the net is heard as the vehicle's own set hears it (src/comms-ui.ts): the crew's
   headsets are wired to its Harrier as well as to the intercom, and the man in the seat has his own personal radio where
   the battle gives him one, while he is in the vehicle with it. What a set hears of a transmission is the battle's own emission (the net and the end it went
   out from) received at the listener's end over the battle's ground, worked fresh and written nowhere, so a listener
   changes nothing (src/radio-net.ts radioNetHears); its carrier over the noise there goes to the radio chain
   (src/voice-live.ts lineOf: cn), whose squelch, fades and clicks follow from it. test-hisset-7289.cjs.
   UPDATE-HISSET-7289.md. */
/* 7.290, Through the gaps: the men see through the billows the smoke is drawn with. The billows are the battle's own
   (src/smoke-billows.ts): the column's shape over its ground, the noise (the same bytes for the battle and the card), the
   tables that make F = exp(s z)/M(s) average one, measured now between the noise's texels where it is read (F's mean had
   been 0.97 to 0.90), their strength, and a phase the field steps with itself (src/smoke-field.ts), its travel kept whole
   and wrapped in the texture's own coordinates (the page's wrap at 36 m and 18 m made them jump). The sight's walk
   (CinderSmokeField.depth) steps a line through the billows at most a metre at a time, a thin column through its plain
   mean; a pair's line is kept for the field's step and walked only as deep as a man's question can turn on (src/smoke.ts
   lineDepth, DEEPEST); the drawing reads the same module (src/smoke-look.ts). Ray for ray, drawn and seen now differ
   by 0.025 of the light through, from 0.291 at a man's eye. test-gaps-7290.cjs. UPDATE-GAPS-7290.md. */
/* 7.291, Off his ears: a crewman's helmet off his head and on again, by his hands (src/headset.ts doff and don: both hands
   to it, lifted, down into his lap; taken up and seated; S.headsetOff: off from the end of the lift, on from the end of
   the seating). Off, he is off his crew's intercom both ways (src/crew-intercom.ts man: the gunner fires and the driver
   drives on their own, as with no commander), and its cups leave his ears (cupsOf: the battle's wear rule passes a man
   held in his seat by; src/ear-defence.ts earProtectorSpec reads the helmet itself, exact at the lift, and wants for a
   man who is out). His own call is to wear it; the player's word
   (playerHelmet, 3 in the seat) keeps it off until the view leaves him. In a seat the world is heard under the cups of
   the man there (src/soundscape.ts seatMan: before, the seat's ears were the vehicle's, which has none), and his
   earphones from his lap (src/seat-intercom.ts SI.earIn, leakNodes: k^2 V / 4 pi r as an IIR filter, the pair, the
   hull's diffuse field; src/headset.ts HS.leakOf). His head drawn bare (src/gl-world.ts dressParts, in his crew dress
   too: it had put his headgear back on him). test-offear-7291.cjs.
   UPDATE-OFFEAR-7291.md. */
/* 7.292, Off the page's back: the page goes on while the 3D view's shaders compile. Every program is begun at once
   and handed back before it is built (src/gl-core.ts program, by KHR_parallel_shader_compile; its uniforms looked up
   the first time they are read, the answer kept on the begun program, so two asking share one program). The renderer
   comes up preparing and puts the view on when the browser says none is left, asked without waiting every tenth of a
   second (src/gl-world.ts whenReady, programsFinish); meanwhile a card and the minimap are drawn, not the 2D map,
   whose raster queued behind the compiler in the browser's GPU process. setActive marks the view wanted instead of
   waiting (the director's cut to a man's eye had made the page wait), GL.on3D says whether it is on or coming, an eye
   keeps the panels until there is a view (src/pov.ts) and the free camera says so (src/free-cam.ts). Direct3D 11,
   first loads, seed 101: the battle on screen at 16.2 s from 36.1 s, the page answering from 15.6 s from 55.5 s,
   frozen 12.6 s from 50.3 s (what is left is the map's build), waiting on the compiler 0.8 s from 36.2 s. The
   motorway's easing asks only the points that moved (src/motorway.ts relax): the same line to the bit, 3.4 s of the
   opening battle's build to 0.84 s. test-offback-7292.cjs. UPDATE-OFFBACK-7292.md. */
/* 7.293, The short way: the range's layer of collisionCandidates (src/range-targets.ts) says what it wraps and when it
   adds nothing (.inner, .quiet), as Clear sight 7.37.21 asks of every layer loaded after sim-fastpath.ts. Since The range
   7.203 it said nothing, and the fast line of sight stood aside in every battle: every man's every line went the long
   way. The base battle (14 squads against 60, seed 2, woodland 1 km, headless): 8,753 ms of work a battle second over
   the first 30 s to 877, the same battle to the bit (one digest at 9, 20, 30 and 59 s). test-clearsight-73721.cjs, which
   had failed since 7.203, passes again (its helicopter stand-in given the hubs rotors.ts has read since 7.194).
   test-shortway-7293.cjs. UPDATE-SHORTWAY-7293.md. */
/* 7.294, The flat map: the page opens in the 3D view wherever the browser can draw one (src/gl-world.ts). The view had
   been kept in the browser (cinderline.renderer), written by the 2D/GL button and by a lost WebGL context alike, and a
   kept '2d' put every later load on the 2D map with nothing on the screen to say so. His browser held one, and his 1.5
   km skirmish (seed 89122471) crawled at 0.13-0.33 of real time, frozen for seconds at a time, its ground looking
   unmade: the 2D map takes 300-600 ms a picture, and a picture moves the battle on at most 80 ms (game.ts frame). Now
   nothing is kept: a switch is the page's alone, an earlier '2d' is let go, a lost context says at the top of the screen
   that a reload brings the view back (src/director.ts lends its toast), a browser with no WebGL2 is told so too, and
   ?renderer= in the address still asks for a view. test-flatmap-7294.cjs. UPDATE-FLATMAP-7294.md. */
/* 7.295, Same keys: one set of keys wherever the player is in somebody's place, and one look for saying them
   (src/keys.ts). F takes over and gives back: a man, a vehicle's wheel, a ship's helm (a button until now: F only let
   go, and F with the eye on a ship had given her to the land's wheel, drive.ts taking any vehicle), and the air viewer's
   helicopter and fighter (P until now, which still works; the viewer asks each film through AV.onTake). E uses what he
   looks at within his reach: at the range the line had offered E on any top his look met within 2.6 m, and E acted only
   within 1.15 m (rangeSpot); between, the E is grey with 'a step closer', and E says why. Prompts are key caps, the
   state in grey, the other keys in a row, centred in the stretch no panel covers; a strip of help wraps there, or
   stands above a board that leaves too narrow a gap. Fifteen canvas fonts in four files, given as var(--ui-font), had
   never applied: a canvas cannot read a CSS variable, and kept '10px sans-serif'. While the air viewer fills the screen
   its keys are its own (CinderKeys.covered). A ship's views are named as hers. test-samekeys-7295.cjs.
   UPDATE-SAMEKEYS-7295.md. */
/* 7.296, On air: the Pulse says what each side has in hand and who is talking. The blue and red lights were each
   squad's fire light (and each lone man's); beside each side's row now stands a lamp for each kind of thing the side
   has: its radio, its aircraft, its drones by kind, its mortars and guns, its vehicles, read from the battle's own
   records (sim.drones, droneCrews, support, incoming, aircraft, vehicles). Dim when none is up, lit while one is,
   flashing when one acts, ringed red when one is lost, struck through when none is left; a click looks through the
   crew or the vehicle. Under the Pulse, one tag a side for who is on the air: on from the transmission's time for its
   length (comms.ts: 0.38 s a word and 0.55 s, between 0.8 and 9), the light of the squad keyed capped green, a count
   for the others talking at once (13 stations at once in seed 4242's first two seconds), the one the player's radio
   is playing marked with a speaker (CinderRadio.saying, from voice-live's line timing). Hearing through a camera is
   the default, with an icon on the top bar that swaps it for an ear; settings kept from before a choice was made
   take the camera. test-onair-7296.cjs. UPDATE-ONAIR-7296.md. (The tags came down before it shipped, in 7.300: they
   covered the top bar's buttons. Who is on the air is in the radio lamp's tip.) */
/* 7.298, The brief: the commander's brief is read from the battle it is opened on, and given as orders at the ground.
   The top bar's ? had opened, over every battle since, a brief written for the first street map: two fireteams, one
   carrier, a relay to the east, keys that had moved, and "procedural placeholder sound". brief.ts reads it as it opens,
   in the order of a British orders group: ground (the map, the light, the weather, the wind named from where it blows),
   situation (the front; the enemy as the company commander's picture holds him, never as the other side's records do;
   our own force), mission (the card's objective and terms, the objectives by name), execution (the stance, the reins,
   each section's callsign, task and plan), service support (fire missions left, by the support table's names and calls;
   drones; aircraft; vehicles by the battle's own names, and their seats), command and signals (the company commander,
   the callsigns, the net); then the keys, from the order catalogue and keys.ts. It stands as a column at the left, a
   headline a paragraph and the battle beside it: → or Space steps on, the battle's own camera flies to each paragraph's
   ground on van Wijk and Nuij's path (rising as it travels), and a draw layer ('brief') marks what the paragraph says:
   the map's edge and the wind's lines, the reports as wide as their error, the sectors, the routes and forming-up
   points, the vehicles, the net. Opened again in the same battle, what has changed leads (contact, men down, sectors,
   tasks, fire missions, vehicles lost). On from the last paragraph, or Esc, the camera goes back where it was and a
   battle the brief stopped carries on. The mission card's length line is the battle's own limit (it had said 9 minutes
   over a 20 minute skirmish, and a card left from the last battle had the brief saying 40 over 9); the number keys
   pick the cards in their places (3 had looked for the first map's KESTREL and thrown); the controls sheet says 1 to
   9, F and E; a section card no longer says "Moving — moving". Two objectives of one name are told apart by where
   they lie (country-scale.ts): a hill takes its spot height to the metre, and in 17 of 160 seeded battles at 1000 m
   the two hills fought for stood in the same metre, so the brief read "PRÉERN, HILL 30 and HILL 30"; now N. HILL 30
   and S. HILL 30, or W. and E., whichever way they are spread the more (a river's two bridges as well, which had been
   N. and S. by y alone). The brief names ground laid as country as the country round its place, not by the district
   style the old plan drew before it. 7.297 is kept for In touch. test-brief-7298.cjs. UPDATE-BRIEF-7298.md. */
/* 7.299, Edge to edge: the grass reaches the sides of the picture, and building waits to be asked. The meadow's cells
   were listed against the picture's sides taken as upright planes through the eye, and its shader dropped a tuft
   against the sides at one height for the whole ring, the eye's ground. A side tilted by a look down or a lean cuts
   ground lower than his feet short of the edge, and the more the farther out: so a field falling away from him lost its
   edges, most of them 50-300 m off. Both now use the camera's own planes and the ground's own heights: a ring's cells
   are kept for the highest and lowest ground drawn under it (the 3 m nodes out to 64 m, the 64 m squares' boxes
   beyond, GL.internal.groundBoxes), a tuft by its own root and top, with 1.2 m outside the edge allowed for its lean.
   On a 25 degree slope looking down 25 degrees the tufts in the picture left out fell from 4.6% (8.6% leaning right, 21%
   looking down 40 degrees) to none in any look measured; the vertex work went from 5.70 to 4.88 million on the flat and
   from 16.3 to 8.3 looking down, and up from 6.40 to 7.34 on the slope. E no longer offers a wall or a bag whenever his
   look meets the ground within 2.2 m: TAB opens a build menu (a sandbag wall, a hasty wall, a fighting position, a gun
   position, a bag to fill: the battle's own fixtures, laid in bags), its number keys or the wheel choose, and E builds
   what is chosen; a work marked, the menu goes on to filling. / keeps the keys at the bottom up, remembered, and takes
   them down. test-edgetoedge-7299.cjs. UPDATE-EDGETOEDGE-7299.md. */
/* 7.300, Both ears: the two sides' nets in two halves of the head, each station where it stands. The radio had played
   our own net only, one line at a time, in both ears alike. Now blue's net is in the left half and red's in the right
   (Honest keeps to ours), one line of each at once on a speaker a side, and each line is placed by radio-ears.ts: its
   bearing over the ground from the middle of the view (or from the man whose eyes these are) folded into its side's
   half, 15 degrees off the middle for one ahead or behind to 90 at the ear for one abeam; its level 6 dB down for ten
   times the distance from 25 m, never more than 12; a station with no place on the field at the half's edge. Each ear
   gets the pan the world's own sounds are put with (sin phi, power kept), a spherical head's time (Woodworth, to 0.66
   ms) and its shade (Brown and Duda's shelf), moved live as men move and the view turns. The head alone gave half a
   decibel between the ears for stations 25 and 40 degrees off, since a voice's strength lies below 1 kHz; with the pan
   live lines 27 and 50 degrees off were 9 and 16 dB apart in the page. Seed 4242, 120 s: 94 lines, none in the
   wrong half, blue from 25 to 79 degrees left and red from 24 to 80 right. The SOUND panel sets it: the halves on or
   off, whose half is the left, where a station is (where he stands, its half's middle, or its one earphone only), dB
   per tenfold (0 to 12), and the radio's level, kept. The on-air tags under the top bar came down (they covered FULL,
   CLEAR and BARE); the radio lamp's tip names who is on the air, one line each. test-bothears-7300.cjs.
   UPDATE-BOTHEARS-7300.md. */
/* 7.301, Bare slopes: what lies on a mountain has a reason to be there (src/mountain-stones.ts, new; country.ts,
   box-geom.ts). A rough square of the war's country was strewn with six concrete boulders wherever it lay: the atlas
   pass (-45, -427) had 1,673, a tenth of them on ground over 57 degrees, and 3,474 hedge pieces with their banks, two
   thirds of them on ground over 30 degrees. Rough ground over 12 degrees at its middle, or with crag in it, is hill or
   mountain and is no longer strewn (a moor keeps its stones). What lies there fell: a block is let go only from crag
   (over 50 degrees, Bare rock's) and comes down the fall line on the energy line (Heim's Fahrboeschung at 32 degrees:
   the height it keeps is what it has fallen less 0.62 of its run), resting where it has none left on ground no steeper
   than talus's 35 degrees (stopped on steeper, up a gully's far side, it sets off again from rest); its long side
   across its way, its size by a talus's d^-2.5, in stone, drawn as a block of rock. No hedge, bank or belt is laid
   where the ground falls more than 25 degrees. On a mountain window, the one cover men made: the sangars of the War of
   the Passes, dry stone, open at the back, two or three on the brow whose fan of view (rifle range, down its own fall,
   woods ending it) sees the most of the way up, gentle over the whole footing (22 degrees), at most two positions 700
   m apart, each wall a little or a half down after twenty-three winters, drawn in courses. The pass: 49 blocks (at rest
   on 4.6/16.7/26.7 degrees p10/p50/p90, none over 35; drops of 2 to 214 m over runs of 5 to 343 m), 712 hedge pieces
   (0.6% over 30 degrees), one position of two sangars seeing 121 of the 333 points of its fan; 12,583 objects to
   4,975; setup 5.6 to 5.7 s. S.mountainStonesModel.on false is 7.300. test-bareslopes-7301.cjs.
   UPDATE-BARESLOPES-7301.md. */
/* 7.302, The country's name: a skirmish of a kilometre and more is laid as country (country-scale.ts) and is now called
   what it is, THE COUNTRY ROUND PRÉERN after the window's chief place (OPEN COUNTRY with none), on the battle's card,
   in its ledger, in its first log line and wherever the battle's ground is named, as the sea, the proving ground and the
   grown town name theirs. It had kept the district style operations.ts drew for its 120 x 88 m plan, a plan never laid:
   seed 6 at 1000 m said FACTORY BELT over open country. That draw is still made, so the battle's random stream is as
   it was. The power grid on such ground is laid for its own places (power.ts powerSettings): the window's buildings
   each count once at their place's size (a village 1, a town 2, a city 3) and the mean, rounded, is the density; the
   share of them ruined picks the table its state is drawn from, from the same stream. Twelve battles (1000, 1500 and
   3000 m, seeds 6, 11, 23 and 42): eight had been a FACTORY BELT's grid and four a SHATTERED VILLAGE's; now seven are a
   city's (27 m poles, a lamp on each), five a town's, and all drawn intact, since no war has touched the skirmish's
   world. A city window's poles rose by 22 to 24 per cent; its state moved more. A patchy grid starts with 6% of its
   spans cut, and the network is a tree fed from one or two points, dark past every cut: seed 6's city had 36 of its 551
   street lamps burning at night and 32 rooms lit; intact, 650 of 680 and 885. The brief keeps "The country round Préern" from
   the country's own record, since the battle's name is upper case and the place's own spelling is not.
   test-countryname-7302.cjs. UPDATE-COUNTRYNAME-7302.md. */
/* The grid 7.303 — the power network as one is built, its hardware, and a line brought down (power-grid.ts, grid-fx.ts;
   power.ts, current.ts, gl-world.ts, birds.ts, jtac.ts).
   THE NETWORK. Senses 2.7 strung a line of poles down one side of every street, road and field track, with a
   transformer can on every third or fourth pole, all of it fed from the map's edge, and a fault anywhere tripped the
   whole feeder. It is laid now as a network is built: the primary (11 kV) along the window's streets and roads and never
   its field tracks; each transformer at its load's centre (the least load moment, the sum of P d over what it takes) and
   rated for it to the next standard size (kVA = kW / pf); the secondary (400 V) from each to its houses; and the
   protection where it is fitted, so that a fault is cleared by the nearest protection above it: a fuse on each
   low-voltage circuit, drop-out fuses at each transformer, a fuse at the head of each branch of the primary, and the
   feeder's recloser, which trips fast, closes again, lets a branch's fuse clear a fault that is still there, and locks out
   after its third try. The network is drawn on its own stream; the battle's dice do not move.
   THE HARDWARE. Each pole has its role (line, angle, end, tee, riser), its taper and its stays: anchored 0.6 of the height
   they hold out (at least 3 m) against the line's pull, or a strut where that ground is taken. A transformer to 100 kVA
   hangs on its pole and a bigger one stands on a deck between two. Each span's conductors hang where they are fixed, with
   the sag d = L^2 / 8C and swung by the wind square to them (tan phi = q Cd D / m g). The drawing (grid-fx.ts) is made
   from these records, a line thinner than a pixel drawn as its coverage; the birds' perches and the JTAC's wire hazards
   read the same conductors.
   A LINE ON THE GROUND. A span of the primary brought down lies where it fell, and its pieces draw the current their
   contact with the ground allows (staged faults: nothing on dry asphalt and sand, 15 to 75 A on wet sand, sod, grass and
   concrete). The protection above sees the fault only if that is enough: a branch's fuse at twice its 40 A link, the
   feeder's earth-fault element at 20 A. The old 70 per cent chance that a dropped span shorts (POWER.shortChance) is that
   mechanism now. A live piece arcs now and then and can light dry grass; the ground round it stands at
   rho I / (2 pi l) [asinh((l - x) / d) + asinh(x / d)], and a man touching it at two places takes the difference through
   his own resistances (current.ts mainsDose): his legs lock above the let-go current, and his heart fibrillates above his
   own line (Dalziel's k / sqrt t). Men who see it note it as a danger their routes keep off (ground-sense.ts noteDanger).
   test-grid-7303.cjs. UPDATE-GRID-7303.md. */
/* Rock bands 7.304 — the strong beds stand as cliffs, drawn as rock by their height (landform.ts, war-battle.ts,
   gl-world.ts, gl-core.ts, ground-life.ts, country.ts).
   THE GROUND. Answering hills 7.275 laid a strong bed `thick` of every `period` metres of height across the mountains,
   but the fine ground is 10 m cells, and the curve between them drew each band's 28 m of rise as one even ramp of 45 to
   65 degrees. Inside a band, where its rock is strong and the ground round it steep, the ground now follows a profile
   over the band's run, t from 0 at its foot to 1 at its top by height: P(t) = ledge t + (rf - ledge)(t - J(t)), the
   bottom fifth rising rf = 4.4 times as steep as the ramp (75 to 80 degrees), the rest a ledge at 0.15 of it, the two
   joined by a smoothstep's integral J. The band's foot and top stay where the fall put them. With the cliff the rock
   creeps as the soil does: kept from creeping, each of its 10 m cells kept its own height and the cliff beaded round
   them. On the pass (2 km, bare, August): ground past 70 degrees 0.28% -> 3.2%, under 10 degrees 2.2% -> 10%, 50 to 70
   degrees 17.1% -> 4.0%; faces a median 23.9 m high over a 6 m run, the ledge over them 10 degrees.
   THE DRAWING. The ground drawn is a 3 m mesh, and rock decided by its slope stepped cell by cell along every brow (snow
   teeth). The battle tells the drawing where each point lies up through its beds (sim.rockBeds: z + dipX x + dipY y +
   c, a band's height and its brow's, 23.3 m, the middle of the face's turn into its ledge), and in the cliff zone
   (texels within 4 m of ground steeper than 68 degrees: bit 128 of the ground-kind texture, the ground's shader already
   holding 15 of WebGL2's 16 textures) a pixel is face from a band's foot to its brow, ledge above, and broken rock for
   2.5 to 6 m under its foot. The face is drawn in its sets and joints (master joints some 6.5 m apart, lesser between),
   buttresses and tiers, rust, lichen and streaks, a line of snow on each set's top in winter. Elsewhere the rock texels'
   share is read between texels with metre-scale noise, and drawn as scree where there is no snow.
   ON THE LEDGES. Trees took the new gentle ground (2,952 -> 4,091 on the pass). A hedge piece asks for gentle ground 3 m
   past each of its ends as well, so none reaches over a brow (the pass's hedge over 30 degrees 2.0% -> 0.0%). Crags
   shed blocks by their plan area: 49 -> 21.
   test-rockbands-7304.cjs. UPDATE-ROCKBANDS-7304.md. */
/* Live wires 7.305 — a wire hanging from its pole is a touch, an arc lights and deafens, a 400 V bundle cut by a burst
   blows its fuse or lies live, and a seed lays one network (power-grid.ts, current.ts, lightning.ts, power.ts,
   country-scale.ts, grid-fx.ts, gl-world.ts).
   A HANGING WIRE. A primary conductor cut with its fed end still on its pole hangs from it while it is shorter than the
   pole is high, and swings in the wind as the standing wires do (tan phi = q Cd D / m g). A man whose body comes within
   2 cm of it touches it with every part it meets, each a path to his feet in parallel; the current is
   I = V / (Zb(V) + Re): his body's impedance by the voltage across it (IEC 60479-1's ratios to the 1 kV value, and the
   skin gone above 700 V), and the earth's under him (a boot's sole and rho / 4b under each foot, a knee's, or his whole
   lying length). A boot's sole holds until the voltage across it reaches its flashover (some 10 kV dry, 1 kV wet). Dry,
   standing at a 6.35 kV phase, 15 mA: his legs lock and he falls clear; in rain the soles flash and it is 16 A. The
   same law answers a man on a line lying on the ground (gridAcross's boots) and a man at a 230 V bundle's bare end.
   AN ARC. A live piece's arc is a strike (arcFlash) with its own current, voltage and time: Ayrton's
   V = a + b l + (c + d l) / I over its 15 cm, the energy E = V I t, the eye's share of it over the first 0.1 s, its
   light in strokeLux (what men see by and are dazzled by) and its bang L1 = 150 + 10 log10(E / E_tx) dB at a metre, the
   deafening a man takes by its distance. A rain arc of 4 A: 748 V, 1340 J; 127 lux at 2 m, 1.8 at 20 m, against 0.05
   of the night.
   A 400 V BUNDLE. Cut by a burst, its cores meet in an arc of I = (U0 - Varc) / (uk U^2 / S + z d), the transformer's
   share and the bundle's loop d metres back to it, and the circuit's gG fuse (the standard size over 1.25 times the
   circuit's peak) melts in t = 5 (5 In / I)^4.47 s: inside the arc's half second it clears the street; past it the cut
   ends lie live, drawn and touched as their bare ends. A pole brought down pulls its bundle down whole, still carrying
   its circuit. Seed 6's 638 spans: 186 blow (all within 184 m of their transformer), 452 lie live (from 38 m out).
   ONE NETWORK. The condition's draw is made whether the battle names one or not, so the page and the headless runs lay
   the same network for a seed (seed 6 at 1000 m: 798 spans both ways, before 808 with the grid named). A fight of the
   war's on its own ground lays its network for the war's towns and villages in the window.
   test-livewires-7305.cjs. UPDATE-LIVEWIRES-7305.md. */
/* Fine cliffs 7.306 — the cliffs drawn on the fine ground, streamed near the eye (gl-world.ts).
   THE CLASSES. The ground drawn is a 3 m mesh with fine squares (64 m) where it is dug. A square that holds cliff (the
   cliff zone's own rule on the 1 m bake: a node steeper than 68 degrees, and 4 m round it) is fine too, at a metre a
   cell; dug ground keeps half a metre, and a square that holds both is dug. On the pass: 573 cliff squares and 344 dug
   of 1,024. Laid whole they would be 3.7 M vertices, three times the 1.2 M budget, so they are not laid whole.
   THE POOL. The budget is a pool of equal units (the smaller block and its four seams: 4,757 vertices, 252 units on the
   pass); a square's block takes one unit or several. The frame asks which squares are big enough on the screen (160 px
   for a block of metre cells, twice that for half-metre cells, so a block never has more triangles than pixels), lays
   the biggest first a few milliseconds a frame, and makes room by dropping the block least lately wanted.
   THE SEAMS. Two blocks of a class side by side share their border's heights. Every other side of a block lies on the
   coarse edge, z = za + (zb - za) t, so a block meets a coarse square, or one of the other class, with no crack. The
   ground's height picture (the grass, the rain, the sway) is laid at the finer step, 0.5 m, and each block writes its
   own surface into it, so the grass stands on the cliff as drawn.
   On the pass headless, close along a cliff: 35 blocks laid (26 cliff), 62 of 252 units; the borders within 0.008 mm;
   the ground laid in 566 ms (the dug blocks were laid at load before, the first frame 1,023 ms).
   test-finecliffs-7306.cjs. UPDATE-FINECLIFFS-7306.md. */
/* On the line 7.307 — a tank's coaxial gun fires only along the turret's line (mounts.ts).
   It was laid by `v.turretOff`, the turret's error against what the MAIN gun wants, and chose its own soft target
   anywhere round the vehicle: with the turret settled it fired at a man beside or behind, the round leaving the mantlet
   sideways (gunlay.ts sends it at the target from the muzzle). Now it takes only what lies within 0.055 rad of the
   turret's bearing, fires when that line is on it, and may take the soft target the turret is laid on. A Basilisk laid
   on a tank ahead, riflemen beside, behind and ahead, 20 s: before 22 of 25 rounds more than 5 deg off the turret's
   line (92 deg, at the man on its right); after 0 of 28, the worst 1.4 deg. The roof and cupola guns turn by
   themselves and still cover the rest. test-online-7307.cjs. UPDATE-ONLINE-7307.md. */
/* Glass and windows 7.308 — a window is a pane of clear glass in a hole, with the room behind it lit as the battle
   lights it, storey by storey.
   THE PANE was baked into the walls' static mesh: a box of tinted glass drawn on both faces, 0.079 of the light through
   it square on, a bricked-up look from the street and a blank one from inside; a broken pane left rubble and rebuilt
   the town's squares; panes cast sun shadows and were not cut with the lift. Now panes are drawn on their own, after
   the trees and the grass, one face, by Fresnel for 6 mm float glass (n 1.52, both faces, each polarisation): 0.887
   through square on, 0.814 at 60 deg, a mirror at a graze (0.74 back at 85 deg), the frame behind it copied and
   composited in linear light; the mirror shows the sky, the ground, a house across the way (a march over the
   occluders' tops), the room when the eye is in one, and the sun's and the lamps' glints (gl-core.ts GLASS_FS).
   THE STOREYS were lit as the open street: the daylight bake (interior-light.ts) covered the ground floor only. Each
   storey now bakes its own (district-gen.ts and town-raise.ts keep each upper floor's rooms, windows and doors as
   b.upper), a layer each in the page's picture (11.2 to 33.7 MB for a grown town, four layers at most): a room
   upstairs 2 m in from its window, 0.031 of the sky's light (it was 1).
   THE BULBS lit their rooms on the street's map of the light, one height for the whole map, so a lit room lit every
   floor over it (58.5 / 58.6 / 58.6 lux on three floors over one bulb), and no storey over a ground floor had any
   (3,221 bulbs in First Night's grown town; now 5,742, 1,071 lit at night). The network's bulbs now light their own
   floor through the indoor bake (power.ts dress, interior-light.ts lampsOf): 84.4 under one, 13.1 over it (a lit
   neighbour's, through a door), 85.9 on the top floor under its own; the street's map keeps what a bulb throws outside
   its building. The warm card over a lit window, a stand-in from the dark glass, is gone.
   A SWITCH OR A DOOR lights its own building again (2.4 ms for the largest), and the page sends that piece of its
   picture (texSubImage2D, about 31 KB), the same to the byte as the whole packed again; a door had baked the town again
   (83 ms) and sent the whole picture (11.2 MB). Night setup 411 to 479 ms (the storeys and the bulbs).
   Not yet: light out of a window onto the street and in from a street lamp (the lamp raster takes a pane for wall,
   and its two bands a cell cannot hold a storeyed wall's windows). test-windows-7308.cjs. UPDATE-WINDOWS-7308.md. */
/* In the smoke 7.309 — smoke and dust are lit by the lamps and the flashes in the one light (smoke-look.ts).
   Live wires 7.305's arc on a line down in a lit street at night (seed 1, rain) barely showed in the page: the kerb 26.0
   to 27.5 of 255. Measured, it was neither the eye's exposure nor the occluders' march: the burst that cut the span 2 s
   before had left its dust between the camera and the street, and in the one light the smoke's walk was lit by the sun,
   the sky and the ground's light only, so at night it was a black veil over a street the battle lights at 40 lux and an
   arc of 759 cd behind it (taken away, the same frame shows the street at 128 and the arc's pavement at 248). The battle's
   own light (finish with bodyLux) had always lit it; the one light lost that when the night became its in In the flash
   7.73. Now each step of the walk takes the flashes' light where it is (pointLux, 1.2 as the battle's light lights
   smoke), as light falls, the square of the distance, and the walk ends with the lamps' light at its mean point on the
   smoke's own colour. The dusty frame: no arc 8 to 143, the arc 31 to 176; a muzzle flash 2 m off in the dust 5 to 158
   (the eye took the flash and the dust stayed black). Surfaces, the eye and the battle are as they were.
   test-insmoke-7309.cjs. UPDATE-INSMOKE-7309.md. */
/* Their wits 7.310 — the enemy quicker at close quarters, steady in a rush, its attacks holding together, and a man out
   of his vehicle's armour a man to its riflemen (fire-pace.ts, ai-soldier.ts, ai-section.ts, ai-picture.ts,
   ai-company.ts, engineering.ts, hatch-shot.ts, crewmen.ts, marksmanship.ts, operations.ts).
   CLOSE QUARTERS: the quick fire plan (7.47) is the battle's own. From making out an enemy to the first round (medians,
   the arena, regulars, the classic plan and now): in a house 1.50 s and 0.63, in the maze 1.96 and 0.80, in the open at
   44 m 4.73 and 2.17.
   A RUSH: an armed enemy he can see within 20 m stops a man in a rush, a bound or an assault, and an aim all but done is
   finished before he moves; a team on its own goes down and fires between its legs. A man up and sprinting with an
   armed enemy within 20 m: 6 to 9.8 s of the drill before, 0 to 0.3 s now.
   ATTACKS: a round's crack is no place where anyone was heard: its guess is weighed .15, counted as nobody and never an
   attack's aim (seed 5: all 29 such reports on one side's picture lay more than 150 m from any enemy, each nearer its
   own men). An attack under way keeps its aim and the company's main effort (seed 8: the weight had gone from one
   objective to another and back in three minutes), and an engineer leaves his work as it stands to go with his
   section. Attacks fallen back to an advance to contact, seed 8 at 900 s: 2 and 1 before, none now.
   VEHICLES: a rifleman takes a vehicle his rifle cannot hurt for his mark only while one of its crew is out of its
   armour where he can see him, aims at that man, and a round meets him where he stands (a box from the hatch's rim to
   the top of his head, tested with the hull's own parts) and wounds him by the battle's rule for a round in a man; a
   man sees a vehicle by its crew's heads as well as by its hull. Before, a man who saw such a vehicle chose it, and
   every pull of the trigger was refused unheard: 233 on one side of a carriers skirmish (seed 3, ten minutes).
   Not yet: a vehicle's engine heard (a man facing away from a carrier 150 m off never turned to it). Seed 8's attack
   stood to 230 m short at 668 s because the skirmish was over: its sector clock (a point a second for a sector held,
   the first to 360 wins) gave red the battle for holding HILL 1 from 330 s. test-wits-7310.cjs. UPDATE-WITS-7310.md. */
/* On the boom 7.311 — the view from behind a vehicle is a camera on a boom from a point over its roof, and looking about
   swings the boom round it (chase-boom.ts, gl-world.ts povChaseBoom, pov.ts, drive-control.ts). The view had been a
   point 11 m behind and 4.6 m up whose head the drag turned: the vehicle was in the picture over a quarter of a full
   turn of the drag (25 % of 37,824 places and drags on three towns' roads), and now from every side (100 %). The boom
   is 3 m and 2.4 times the vehicle's bounding radius (a sportbike 6.0 m, a saloon 9.2, a Basilisk 13.5, a rig about 27;
   each had 11.2), the wheel a third to twice it; it trails the hull's heading by a 0.35 s lag and goes back behind
   only on the move. Its line is asked of the battle's own ray, and the camera stands 0.35 m short of the first thing on
   it: in no building, as the fixed point never was; stopped short in 3.3 %. Cars on the circuit and the proving ground,
   bikes, rigs, trains and ships the same. test-onboom-7311.cjs. UPDATE-ONBOOM-7311.md. */
/* Engines heard 7.312 — a man hears a running engine as he hears a sounder's tone (ears.ts, S.engineEarModel): its
   firing note from its revs (sound-level.ts engineNow; chassis.ts its idle and governed revs) and three harmonics over
   it, each 4 dB under the last, at the level the battle's one way carries it to him, against the din and the wind in
   his ear's band at that pitch, the threshold of hearing, what is over his ears and his deafness. Heard, it is placed
   as a report is (its bearing spread half as much again, its range give or take 45 %), turns his eyes to it and goes
   into his section's picture as a vehicle heard. The levels at a metre are one table (sound-level.ts engines) that the
   page's voice of a vehicle reads too (vehicle-voice.ts). At night an idling carrier 120 m behind a man is heard in
   0.5 s and turned to in 0.9 s; off, never. By day in the 1 km skirmishes no engine was heard at all (38,933 to 68,217
   pairs asked): why is open. Held ground (operations.ts S.sectorHoldModel): in a skirmish a held sector scores only
   while no able man and no crewed gun of the other side has it within his weapon's reach and a clear line to it, and
   no total ends the battle (a force gone, a force broken, or the time limit, where the points decide). The old count
   ended three 1 km skirmishes at 634 to 668 s, before either side had attacked; two of them now ended when a side broke
   (849 and 1012 s). Off, each as before. test-engines-7312.cjs. UPDATE-ENGINES-7312.md. */
/* Frame of mind 7.313 — every man reads, four times a second, the time he feels he has before what is in front of him
   can hurt him (frame-of-mind.ts, the engine system 'mind.frame'): rounds coming in; each of the four nearest armed men
   he knows of, by how soon and how likely that man could put a round on him (the quick plan's Fitts aim from where the
   man faces, a fight's spread against his own body's box, less behind cover, less again if the man has not fired); one
   he has just lost; the infected coming at him. A pulse past 115 overstates it, three times at 175. His record says it:
   unhurried (8 s and more), steady, quick, hasty, frantic. With it he presses when the picture stops improving faster
   than his time runs out (ln P(t) - lambda t greatest: the calm model's settle and the swing dying away, against the
   time he feels, his own impatience 1.5 (1-k)^2 and a moving man going 0.2-0.8/s), and a man nobody has found, with
   time and no order to fire, waits for a shot worth giving his place away for (0.3 times his discipline; the patient
   quirk's die is gone). A lying man's first round at a standing one, the median share of its spread on him: a
   rifleman at 150 m 64 to 91 %, a marksman at 300 m 18 to 45 %, at 450 m 8 to 23 %, half a second to a second later
   (450 m: 1.67 to 2.57 s); at 10 and 44 m and in a house's rooms (0.47 s) nothing changes. Off, it fights the old
   battle to the bit (a 420 s skirmish, cb3386b2). 7.312 is left to the engines heard, not finished.
   test-mind-7313.cjs. UPDATE-MIND-7313.md. */
/* What he expects 7.314 — what a man has seen, heard and been told of an enemy he can no longer see is kept as beliefs
   (his own sightings and sounds, a mate's call, his section's contact, his brief), each a place, how sure the word was
   and when it was true, where before it was forgotten in 10 to 20 s: since then the enemy may have gone anywhere within
   1.4 m/s of it, the odds he is still there halve every 120 s and the word itself every 300 s. How soon each could reach
   him is the frame of mind's own rate, averaged over where the enemy may be (twenty rings in ln x), and it joins the
   time he feels he has, sets his carry (under 6 s the high ready, under 90 s the low) and, when nothing else claims
   them, sends his eyes to the place, with a glance over his shoulder at one behind him. Told of a rifleman 30 m behind
   who stands up again 20 or 60 s later, men made him out within 10 s 16 times in 20 against 8. Off, it fights 7.313's
   battle to the bit (a 420 s skirmish, db40dda5). test-expect-7314.cjs. UPDATE-EXPECT-7314.md. */
/* Pace 7.315 — how a section moves and how fast, and a vehicle's speed, from the danger its leader believes is on the
   ground ahead (What he expects 7.314) and how long its task can wait (pace.ts). A section had walked in a wedge until
   an enemy seen in the last 30 s came within 170 m and then bounded, whatever it had been told and however much its
   task mattered, and a vehicle drove at its class's pace. Now, over the next minute's ground on its route, its leader
   weighs each way (a wedge, travelling overwatch with one fire team 30 m behind, bounds; the first two at a walk or,
   with the breath, at a run) by the harm it risks, e x sum(lambda dt), over his boldness, against the time it takes
   over the time the task can wait (the mission's clock, a race for the place, mates under fire, else an hour) and the
   breath a run costs. He decides when something tells him to, keeps a way until another is better by a twentieth,
   answers worse news at once and better news after a minute, and bounds in contact until a minute has passed with no
   enemy within 170 m: on a 1 km skirmish the first build changed ways 22 times and undid 13 within 30 s; now 9, none.
   A section on the move keeps to its slowest man (locomotion.ts u._vCap): first man to last, a median 66 to 22 m.
   A crew creeps, keeps its fighting pace or drives fast by the same weighing, and once hit drives fast. No section is
   sent at ground over water it cannot cross (ways.ts footReach), and one with no way there holds: NO WAY. Off, with
   the side's picture off too, 7.314's battle to the bit (a 420 s skirmish, a41cf990). test-pace-7315.cjs.
   UPDATE-PACE-7315.md. */
/* What the side knows 7.316 — the side's picture (side-picture.ts): a brief for every mission (higher's look from above
   an hour before the start, through the battle's own line of sight and leaves), the last patrol's word, and every
   report that reaches the company commander said on the company net to all stations, each turned into the beliefs of
   every man told it (expectation.ts), so a man or section placed at any moment starts from what its side knows. Our men
   who knew of a first contact 10 s after the company had it: 30 % before, 100 % now (1 km skirmish, seeds 3 and 1).
   The brief is said on the net at the start in the side's own language; the Foundry's frames talk on a datalink, a
   modem's burst (radio-voice.ts). What men say to each other (chatter.ts): the register they speak in (x = h + 0.7 q),
   got him, that was close, the head check (answered only by men the question or their name reached, asked once the
   section has stopped firing), ammunition, gripes, the shush, each as loud as the listener needs over the background
   where he stands (cqb-calls.ts byPlace). Haute-Grève, the coalition's French shore: French names, English with French
   sounds, French between mates. Grids as long as the map needs. An aircraft's and a battery's words are a man's of its
   own side (comms.ts by: aircrew.ts's pilot, a battery's man), said in his army's tongue on the page, the air net's own
   words in Russian (voice-tongue.ts AIR), the Foundry's on its datalink; every one had been the default American voice,
   and the battle is untouched (539818a7, 32fe404c with it and without). Off, with the picture and the talk off, the battle is
   as with neither loaded (9cb70763, 4e68aa3a). test-side-7316.cjs. UPDATE-SIDE-7316.md. */
/* Across the ditch 7.317 — men no longer crawl along the banks of ditches (steep.ts). On a woodland battle the roadside
   and drainage ditches are cut 0.75 to 0.85 m deep, their banks a metre wide at 21 to 28 degrees, past the 20 at which a
   man reads his footing, and men walked their ways along them for minutes at the footing's slowest step (0.12 m/s, 7 %
   of a walk; Pace 7.315 took it for a wire belt). Three things held them. Where no way up or down kept his footing, the
   walker's track (Footing 7.282) read 'none' as a grade of nought and laid its legs along the contour, so he paced the
   bank to and fro; now there is no track that way and he goes straight, on his hands if he must. The route's steep
   price (The way 7.287) was kept per 2 m square and read at whichever point the search asked first, so a ditch's floor
   was priced as a bank and its bank as the field, and routes ran along the bank; now it is kept per metre, the search's
   own step. And a man on ground below his dare was held in every direction, the step back down to the floor a metre
   away included; now a step onto better footing, or off the steep, is never held. On the woodland battle (seed 2,
   600 s): man-seconds on banks 12,354 to 2,413, stays over a minute 69 to 0, the longest 484 to 49 s (a man in
   contact at a fire position). Off (S.steepModel.track.straight, route.cell 2, getOff), 7.316's battle to the bit (a
   300 s woodland battle, 69252d88). test-ditch-7317.cjs. UPDATE-DITCH-7317.md. */
/* What sets it off 7.318 — a second pass on the alarms: what each one feels, what ends it, and the lamps that go with it;
   and a parked car burns as a car. A factory car alarm has no shock sensor (UN R116 6.3.1.2.1 has it silent for a 4.5 J
   blow): it sounds for a round through the body, a wave of 2 kPa on its glass or a fire inside, not for a report, a man
   over the bonnet or a round in the engine bay; an aftermarket siren's shock sensor feels them all, as before. Ten bursts
   beside the town's parked cars set off 142 alarms before and 63 now (98 factory alarms to 19, the 44 sirens all still).
   A car whose block is shot to under half has no 12 V: its alarm and horn are dead, and a siren with its own battery
   sounds for the cut, dark. A sounding car's indicators flash with its horn (sounders-road.ts; beeps.ts alarmLamps, drawn
   and lit by gl-world.ts), a bell box's strobe flashes on after its sounder has timed out, a fire alarm system's beacons
   flash in step. A parked car has its own fire row (fire.ts: ignite .22, 480 s, spread 1.1): alight, an armed alarm sounds
   at once, 40 to 120 s in the horn's feed shorts and the horn sounds by itself in fits for 20 to 90 s, then nothing; it
   stands burnt out, not rubble. An intruder alarm is set by the town's own record of its keyholder (town-live.ts
   b.alarmed) where there is one, is dead where the mains was off before the battle, is set off by its glass breaking
   (the battle's panes as they fall, or the pane law on a map without them), sounds three times in all, and a man who
   stays 8 s under the sounder inside breaks it while the bell box goes on. A fire alarm system holds its alarm after the
   smoke has gone, 30 minutes on its battery with the mains off (EN 54-4). test-setoff-7318.cjs.
*/
/* From the bank 7.319 — men at their fire positions on a ditch's bank fire from it: standing still a man stands on the
   step he took, and where that will not hold him he lies on the bank; in a fight, sent a way his feet will not take, he
   crawls; his rifle comes off his back as soon as he has his feet or is down (src/steep.ts, src/hands.ts). Footing
   7.282 read a still man as if he were about to step at its slowest pace, so on a 21 to 28 degree bank (beyond SM.from,
   20) every man at his fire position went on his hands and slung his rifle, and hands.ts dropped him from the list that
   takes it up again, so it stayed on his back after his feet held him or he lay down, until he next tried to fire.
   PLANTED: still, the grip of the step he stands on (its ground's mean and his own draw for that step) against
   tan(theta_s) standing across the slope. LYING: a body on the slope (blast-throw.ts onSlope), dress grip and toes and
   forearms dug in (digOf) against the push, margin mu + dig sqrt(1 + f^2) / (M g) - f. On the woodland battle (seed 2),
   six 60 s branches of one battle from 240 to 540 s, switches off then on: rounds from banks 216 to 314 (183 to 222 in
   contact), man-seconds in contact on banks with the rifle on the back 725 to 531, on the hands 1,415 to 1,009, lying
   462 to 678. Off (S.steepModel.planted, takeUp, lie.on false), 7.318's battle on seed 2 by these measures; on seeds 3
   and 4, where nobody in contact needed his hands on a bank, on and off are the same by them. test-bank-7319.cjs.
   UPDATE-BANK-7319.md. */
/* Let it hang 7.320 — over a bank a man no longer slings his rifle onto his back: where one hand on the ground keeps his
   footing his rifle stays in the other, and where both must go down for no more than 3 m of steep way ahead (EST) it is
   let go onto its sling in front (hands.ts 'let', 0.23 s) and taken up by a regrip (0.55 s); onto his back (1.0 s, and
   1.45 s to unsling) only for a longer climb (src/steep.ts, src/hands.ts, src/gl-world.ts). One hand bears half what both
   do in the footing law's hand term (EST), and on the woodland battle's meadow banks it almost never does (3 of 32,784
   ways), so what acts there is the rifle hanging. Six 60 s branches of one battle (seed 2, 7.319 on): in contact on
   banks, rifle on the back 315 to 104 man-seconds, hanging 53 to 244, not in his hands 368 to 348 (the scramble, not the
   sling, is most of that); no rifle newly slung. A man over the roadside ditch has it back in his hands 0.6 s after his
   feet hold him (1.5 s). Off (S.steepModel.grip.on false): 7.319. test-hang-7320.cjs. UPDATE-HANG-7320.md. */
/* What a slip costs 7.321 — the footing law (Footing 7.282) kept three sigmas on every bank, calm or under fire, and on
   damp meadow its own grass edge was 12 degrees, under its 20-degree floor, so every bank of the woodland battle wanted
   both hands (32,171 of 32,280 ways). Two changes in src/steep.ts. KICKED IN: a boot's end is driven into soft ground and
   stands on a wedge of it (Wong's soils, the same pairs the wheels sink by): on a 22-degree damp bank the heel goes 30 mm
   in going down and the step under the sole is 17 degrees, not 22. WHAT A SLIP COSTS: the margin is the one that costs
   him least a metre, a slip's price (what a slide down the fall line would do to him, read by THE SLIDE's hold and the
   battle's fall law, plus the seconds it loses) against the seconds a careful pace costs, in Pace 7.315's currency, its
   worth set by what his section's task stands to lose and by what he feels (Frame of mind 7.313); his way of going (feet,
   one hand, both) by the same reckoning. Damp banks: calm his feet keep 2.6 sigmas (feet 6,612, one hand 14,415, both
   11,253), under fire 1.9 (27,199 / 4,869 / 212); dry ones 3.2 and 2.4; above a crag 4.6. Six 60 s branches (seed 2):
   going over banks 1,535 to 705 man-seconds for 179 and 177 m, hands down 1,599 to 565, in contact with the rifle not in
   hand 561 to 89; slips 4 to 32, none hurt. Routes are priced as before. Off (S.steepModel.kick.on, cost.on false): 7.320.
   test-slip-7321.cjs. UPDATE-SLIP-7321.md. */
/* Among their own 7.322 — Kleiland's men serve together: in every twelve of a side's rifle sections one is a Kleiland
   section, nine in ten of its men from Kleiland and the rest posted in from the other coasts (src/peoples.ts, the
   names' draw only: a man's dice are his name's as before, and the battle runs the same with the sections and without).
   Out loud among themselves its men say their shouts, drills, calls, cries, chatter and oaths in German, read by the
   game's own German reader (src/voice-tongue.ts) and said by a German throat (Thorsten-Voice/Kokoro, carried into
   Kokoro's three graphs); on the net, and from a posted man, the Compact's English. The men of Haute-Grève and the
   valleys take a tune and half their sound from Kokoro's Spanish, Italian and Portuguese men. Each set of tunes is
   brought to the American men's haste on the same sounds (K.pace.bases: British 1.083, Romance .863, Thorsten .906,
   Dima .936). Over 24 seeds 11 Kleiland sections, 62 Kleiland men all in them, 10 posted in; in a fight (seed 2, 1000
   m) BRAVO's 23 lines out loud, none German before and all 23 after. Off (S.peoples.kleiland.on false): 7.321.
   test-among-7322.cjs. UPDATE-AMONG-7322.md. */
/* 7.322.1, mends found while 7.312 to 7.322 were finished. (1) A helicopter's body on the place's route grid as the
   mover tests it (src/rotors.ts RT.bodyBoxes, src/places.ts hullsIn, placeNav, placeFollow; src/airbase.ts): the
   airbase's old box for her stopped short of her stabilator, so HAWK 5-1's crewman stood under it from 166 s and she
   never flew; aboard 172 s now, pad landings 0 to 2 in 1400 s. (2) The war ground lays a 12 km window's relief (166,056
   bumps) in a loop, not one call (src/war-battle.ts): it broke at about 10.4 km. (3) A man's helmet, his heart's
   thresholds and beat, his headset and an AEW crewman's dice by the name they were dealt under (nameKey), as his
   talent, heart and body are (src/helmets.ts, current.ts, rhythm.ts, headset.ts, aew-crew.ts): with the roll of names
   on, not one of roll-721's 54 men kept his ten dice before, all 54 now. A record's man (a place's, a campaign's, the
   battalion's) is keyed by his record's name, nameKey cleared at the rename (src/places.ts, campaign-battle.ts,
   battalion.ts): the same key with the roll on and off for 94 of 551 men of the base before, 551 now. (4) coverDownAt
   declared with the men's fields (src/soldier-shape.ts): it split their layouts. (5) A section put out of a vehicle
   while still getting in: the men walking over are stood down (src/embark.ts endLift, not a dropped lift) and a man in
   the door comes back out once seated (src/boarding.ts outAgain, src/doorway.ts finishIn); on contact during boarding,
   10 s on, 1 man aboard alone and 2 still walking to it before, none now. Five tests' set-ups brought up to the battle
   (faceon-7375, hisset-7289, factions-43, listener-7218, mountup-7150). test-mends-73221.cjs. UPDATE-MENDS-73221.md. */
/* Heard twice 7.325 — a section's enemy is a man seen, or a place two of its men heard (src/ai-picture.ts). Reported
   2026-12-08: men firing behind them off the map, or out to the side among their own, mostly at the start, worse in
   smoke. The ears were right to be wrong now and then (7.134: front for back 2% times |cos|, 16% stunned; a crack's
   guess 40 to 150 m along the round's line); the section's enemy was the nearest fresh report, so one man's reversed
   hearing, clamped to the edge near him, beat the real fire's reports from 150 m off and the drill laid its area fire
   there (seed 3, 180 m: 510 of the first 580 rounds on the edge). Now a heard place counts when another man's report
   lies within K1's gate, max(8 m, 3 max spread), spread 4 m + 13% of range; a crack's guess never does. With nothing
   firmer the section faces the nearest one-man place (`once`) and holds its fire on it (P.firmFire: the fire plan and
   the sandbag reflex); a support drill's marks, the company's intermediate objective and base of fire, and the covering
   fire for a pinned man are laid on firm reports only (P.firmReport). A place judged past the edge is brought back
   along its bearing (src/ears.ts onGround) and its judged distance kept (beyond). Ten skirmishes, 180 to 400 m: area
   rounds laid where no enemy could be 1,221 of 2,784 (43.9%) before, 20 of 1,345 (1.5%) after, none behind every
   enemy or on the edge; with smoke between 65.3% before, 0 of 210 after; within 25 m of an enemy 17.1% to 34.9%.
   Off (S.heardTwiceModel.on false): as before, to the bit. test-heardtwice-7325.cjs. UPDATE-HEARDTWICE-7325.md. */
/* Stars 7.326 — the sky over a battle is the real one, and what it does to the radios, a compass, a satellite receiver and
   the grid is in those systems. THE SKY (src/stars.ts, src/stars-fx.ts, scripts/make-stars.cjs): 42,307 stars from the
   Hipparcos and Yale catalogues, each a place (direction, distance, motion), stood in the sky by the battle's own place
   and clock and drawn by one law of the eye (its light through the air against the sky behind it and the glare beside
   it), with the planets, the Milky Way, the zodiacal light and the airglow; the Moon a ball lit by the Sun (place,
   phase, libration, earthshine, its glare); eclipses of both when they fall, the light on the battle following. The
   one-light night sky had drawn black since it was made (its table underflowed as half-floats). THE AURORA
   (src/aurora.ts) stands where the ionosphere's oval is. METEORS (src/meteors.ts) are the world's own: counted from
   whole-number arithmetic by square and slot, so every watcher and radio has the same ones; 85 an hour on the
   Perseids' night against 12 on an autumn dawn and 0.9 on a spring evening. THE EQUIPMENT: a meteor's trail is a
   path in radio.ts link() (175 dB over no trail at 800 km on 45 MHz; a whip still cannot read it); the Galaxy's noise
   rises and falls with the sky overhead (-0.8 to +0.7 dB at Vir); the Sun's radio noise and its flares' bursts are in
   the noise (ionosphere.ts sunRadio: 22 dB on a Kestrel at 45 MHz in the two years' greatest) and in a satellite
   link's (7 dB off C/N0 in the greatest at L band); the sky wave runs above 30 MHz where the ends are far (sporadic
   E carries 45 MHz 1500 km on a July afternoon, nothing twelve hours on); an eclipse takes its share of the Sun from
   the D, E and F layers (foE 3.41 to 2.02 MHz at totality, the D layer's absorption 0.93 to 0.21, a 3.6 MHz path
   23 dB the stronger); the F layer's irregularities fade a satellite's signal (ionosphere.ts scint: to -14 dB under
   an equatorial evening's plume, the same fade a kilometre east ten seconds on); a storm's own field is on the main
   field (wmm.ts storm: a compass swings 1.3 degrees at Vir and 3.6 at 60 N in a Kp 8.7), its electric field along
   the ground (geoE: 2.5 V/km at 60 N) puts the grid out beyond the map (power-grid.ts, the engine system
   grid.storm), and not at Vir. THE LAMPS (src/sky-glow.ts): the battle's own lamps, fires and flares and the atlas's
   towns light the air over them, scattered once by the battle's own air, and a star is lost in that glow by the same
   law that loses it in moonlight: in a lit town of 140,000 the eye finds stars to 5.25 overhead for 5.99, to 3.97
   under snow, 5.94 with the district's network down. A town is the battle's own streets written large (cut-off street
   lamps, the game's own ground), and its grid goes out in a storm by the battle's own law asked at its own place.
   test-stars-7326.cjs. UPDATE-STARS-7326.md. */
/* Keyed 7.327: the green cap over a light on the Pulse is the voice of whoever is talking under it, and every man has
   his jacket. THE CAP (src/director.ts capStep, airLevelOf): faint and thin while a switch is down and nothing is
   said, brighter and thicker with each syllable, by the net's own account of a transmission (src/comms.ts
   Simulation.airLevel: the air time's lead and tail are his switch, each word its syllables, a gap after it and a
   longer one at a comma or stop, as loud as his effort and less even the harder he is pressed, counted from the
   record so every machine has the same); for the line in the player's ears, by the sound itself (src/radio-voice.ts
   levelTrack, src/comms-ui.ts CinderRadio.level). The radio's own lamp wears the cap of its side's loudest.
   THE JACKET (src/gl-world.ts factionDress): the Whistle's own jackets were packed by map(col), which handed each
   one's place in the list on as its alpha, so the first was packed with none: one man in six of those in their own
   jacket was drawn with no trunk, shoulders or upper arms. test-keyed-7327.cjs. UPDATE-KEYED-7327.md. */
/* The halter 7.330: the works takes men. A small ducted quadrotor (src/halter.ts; 1.35 kg, four 85 mm rotors, flown by
   the battle's own rotor physics, src/drone-flight.ts, with a thrust of 4.5 weights and a 1.8 kW cell) crosses at 350 m,
   falls on a man with its rotors all but stopped and stops itself on his head; what it reaches of his skull is what his
   helmet's shell leaves (src/helmets.ts covers), and from that, how still he was held and his own will and heart comes
   what he is in a minute and a half: the works' man (Simulation.changeSide, a living man's change of side, new to the
   battle), broken, dead, or held and wanted. A man's hands and a mate's are the answer to it (his chin strap, the
   helmet off with the halter on it). A man it has taken walks back to his section calling a mate by name and fires
   from among them; his section takes him for theirs until he fires, and learns. The Foundry sends them in packs from
   its year four on (halter.field; the setting `halters`). S.halterModel.on false: 7.329. test-halter-7330.cjs.
   UPDATE-HALTER-7330.md. */
/* Shot at 7.331: the halter's open ends (src/halter.ts). A round now meets the thing itself: four rotor ducts and a
   spine as marks in the round's own loop (collisionCandidates), placed where the halter is when the round gets there;
   a duct costs it a rotor (it falls, or on a head stays working and cannot fly), the spine kills it. The men fire on
   one they have heard or seen, with the battle's own shot and a lead by their marksmanship (no man fired at one
   before). "The halters turn men" goes over the radio where a man has a set that hears the net (the section's, then
   the command net) and by mouth from there. The works sends its nearest to carry a man it holds off its edge of the
   field with the battle's own carry. On a lying man it is drawn on his drawn head (gl-world.ts headDrawn), not stood on
   its end at his crown. The set-up screen has HALTERS (ui-shell.ts), which writes the setting. test-shotat-7331.cjs.
   UPDATE-SHOTAT-7331.md. */
/* Town lights 7.332: the light a town was missing, as lamps of the battle (src/power.ts, src/brands.ts,
   src/town-kinds.ts, src/traffic.ts, src/sky-glow.ts, src/gl-core.ts, src/gl-world.ts). One lamp law (lampCandela):
   a lantern by its build (a flat glass, a bowl, a deep bowl: 0, 5 and 16 % of its light over its level), a flood, a lit
   board, a bulb, a shop's ceiling fittings. Clear glass passes the lamps' light on the ground map, and a shop's front
   room is cast as its parts (its fittings and its panes), lit by its workplace's own hours, with a lit board over its
   door (brands.ts: houses, families and trades by land and tongue; the Green Bean in every land, in its words). A
   yard's flood hangs on a wall with open ground that is not the street front; a drawn lamp post is a lamp on the
   network (yardLights). A vehicle drives on a dipped beam with a cut-off (beamCd): a civilian's car and a driven
   patrol car, no army's. The sky's sum counts all of it, and a far town of the atlas is the battle's own town of its
   class, hour by hour, by a census of its streets (scripts/make-townlight.cjs writes game/town-light-data.js).
   POWER.town, POWER.paneClear, S.brandModel.on and S.townDisplayModel.on false, TR.lamps.dip 0 and
   CinderSkyGlow.model.census false: 7.331. test-townlights-7332.cjs. UPDATE-TOWNLIGHTS-7332.md. */
/* Its voice 7.333: what a halter sounds like (src/halter-sound.ts, src/halter-audio.ts). In the air it was the other
   drones' loop played faster; it is now its own four rotors (HalterRotors: each blade's load dipping as it crosses the
   duct's arm and struts, a train of pulses through the duct's and frame's fixed resonances, the air off the blades,
   the motors, the air over it as it falls), run by the page's worklet from the class's own text and delayed by its
   range, so the Doppler shift is the delay's own. Its loudness goes as the cube of its rotors' speed (30 dB for ten
   times the thrust), for the page and for the men's ears alike (DR.kinds.halter.range; its hush by the same law). On
   a head: it lands, its legs close, a strap goes, an arm to the neck, arms reach, a burr at each place on bone and a
   screw at each that is not, it lets go, is torn off, is broken, each from the battle's event; the men in earshot
   look, and the burr wears on them (halter.heard). The works knows its own: the side whose halter is on a man does
   not fire on him (S.halterOwn). S.halterModel.voice.on false: 7.332. test-voice-7333.cjs. UPDATE-VOICE-7333.md. */
/* A core of its own 7.334: a watched battle may be fought on a core of its own (src/ghost.ts, src/ghost-relay.ts,
   src/ghost-thread.ts; the worker and its link, src/battle-worker.ts and src/battle-link.ts). The worker fights it a
   few steps ahead of the page and paced by it; the page keeps a ghost of the same battle, made from the same seed and
   never stepped, and lays on it each step's differences in everything the page reads, so all it draws is the battle's
   own. The calls the page watches at the outlet are told to it after each step; an order runs on the ghost, so its
   answer is at once, and goes to the worker with what it changed; a man, a wheel or a stick stays with a battle fought
   on the page, and the page says so. A step's differences cost the worker 5.86 ms for 183 men (15.43 as brought over
   from 7.67): what the drawing does not read goes a tenth or a second late, each man on his own phase. Found on the
   way: the worker was given the dice's state for its seed; a list's carried entries went a step late; two men shared a
   record on the ghost; a craft was laid as a point; each battle named its tasks on from the battle before it in the
   page (now from t1). 906 men: the page drew 1.5 to 2.0 frames a second fought on the page, 84 to 133 with the
   battle on its own core. The speed beside the clock is over the last ten seconds and counts a frame's wait on the
   battle (game.ts): it had read up to five times too fast. BATTLE THREAD in the setup: By its size (the default: its
   own core from 300 men), This page, Its own. S.threadModel.auto false: 7.333. test-owncore-7334.cjs.
   UPDATE-OWNCORE-7334.md. */
/* Each at its own pace 7.335: each of a man's fields goes from a battle on its own core to the page's ghost as often
   as the page needs it (src/ghost.ts). What the drawing reads goes every step, all of it together, so the picture is
   always one step of the battle; what the page reads otherwise every tenth of a second; what it never reads once a
   second (GH.unread, 415 fields: read in no frame of three views of sk360, 4 s and 45 s in, and named by none of the
   page's scripts). The diff cannot know a field changed without looking at it, and a look costs the same either way,
   so a field's pace follows what the page does with it, not how often it changes. A man cost the diff 193 looks a step
   in sk360 (183 men, a 60th of a second a step), now 143; at 906 men (a 30th) 289, now 176. Found measuring: 17
   fields the page reads every frame for most men went a tenth late (his weapon's raise, his brace and strain, his
   perch, his kit), and now go every step; and a man's posture, laid on the ghost, ran there the wish it stands for: a
   man going down to prone, passing through a crouch, was left wanting the crouch on the ghost (not in the picture,
   which draws his stance from his body's height). A man's accessors (posture, angle) are no longer sent; the fields
   behind them are, every step (_angle among them, his heading before he has a trunk). S.ghostModel.unread [] sends
   every field the drawing does not read a tenth again, as 7.334 did. test-pace-7335.cjs. UPDATE-PACE-7335.md. */
/* From life 7.336: men move as men do, and a fight is seen, felt and heard. A change of posture follows a recorded man
   making it (from-life.ts, from-life-data.ts: down onto a knee, up, down flat, up to the knee), at his own times when
   nothing presses him (2.03, 1.30, 2.07, 2.63 s) and at the quickest when something does (locomotion.ts
   LOCO.post.ease); a man's whole pose is carried between the battle's steps (pose-carry.ts). A fighter stands in a
   fighting stance and his feet are placed, off the other man's and his own (fighter.ts); he measures to the other's
   front, keeps going in once he goes, lets a man coming on come onto his blow, and faces him (melee-men.ts,
   senses.ts); nobody starts a radio call in a fight (hands.ts). In the drawn body one man gives way: his head and chest
   lean back and his knees turn, so no limb goes through another (body.ts MO.keep). A landed blow carries its push, its
   place and what covered the part, the head kicks on its neck, the blow that puts a man out sends him down, and its
   sound is made from the blow (melee-contact.ts, melee-figure.ts, fight-voice.ts). A walker goes round a man lying in
   his way where there is room and steps over him where there is none; a carried man is off the ground; a dragged man
   trails from the hands (locomotion.ts LOCO.fallen, men-balance.ts, medical.ts EVAC.rope). Fist duels, eight seeds:
   pictures with a limb 4 cm or more into the other man 28.6 to 1.3 %, into himself 59.6 to 1.4 %; apart at the middle
   0.70 to 1.01 m; fifteen weapons, three seeds each, fights to an end 35 to 45 of 45. Hostage carries, seeds 21 to 32:
   11 of 11 out (median 20 s), 6 of 10 (57 s) with the first way round, now 10 of 10 (24 s). test-fromlife-7336.cjs.
   UPDATE-FROMLIFE-7336.md. */
/* Own pace 7.337: a man's pace is his own (locomotion.ts LOCO.own). Every man at a walk had cruised at one speed, 1.7
   m/s times his pace and the ground, to the hundredth for as long as nothing slowed him, and a section's close-up held
   every man ahead of its rear man to the rear man's speed exactly (pace.ts), so a file walked as one machine: in a 300 s
   woodland battle (seed 1) 8.1 % of the seconds two men of a section walked within half a per cent of each other, for
   up to 19 s on end. Now his own pace goes as the root of his leg (one Froude number) and a habit kept with who he is
   (log-normal, 5 %, EST); it wanders round that, pulled back over 5 s (an Ornstein-Uhlenbeck drift, 3 %, EST); and a
   man ahead eases off from his own pace, not to the rear man's. Lockstep 8.1 to 2.6 % (seed 2: 3.2 to 2.9), longest
   19 to 5 s; the seconds a man held one speed 47 to 21 %; a section's spread 33 to 35 m (seed 2: 26 to 33). LOCO.own.on
   false: as 7.335. test-ownpace-7337.cjs. UPDATE-OWNPACE-7337.md. */
/* Into the hill 7.338: a motorway held deeper than a cutting goes is bored (motorway.ts MW.tunnel). A world motorway
   is designed on the coarse country and held to 4 per cent, so through mountains its level lay up to 714 m under the
   ground, and every metre of it was laid as a cutting at 1 in 2: in the page's 906-man battle at the Low Valley fort
   the whole battle was dug out, up to 379 m deep, and the camp road, graded on the uncut country, was left standing
   as a column 190 m high with walls of rock. A lorry put down across its edge, two wheels on the top and two at the
   foot, was let out of the ground at 654 m/s, spun to NaN, and hullmen.ts meet() handed the NaN to the men near it; by
   2.63 s every man of 906 had lost his place. Now a stretch deeper than 40 m under the country (its fine bake where
   the battle has one) is in a tunnel and not laid; daylight under 300 m between two bores is bored with them. Two
   places that passed it on are robust: meet() skips a hull that is not finite and never puts a man at NaN, and a body
   is set down only where every wheel lies within twice its travel of the plane through them (chassis.ts CH.setDown;
   otherwise the nearest place that fits within 40 m, clear of walls and hulls; failing that, on its highest wheels,
   left to fall). And a designed road's earthworks reach out until the slope meets the country (battlefield.ts
   designOf): on a sidehill a 300 m cutting's edge had stood as an 85 m face. Deepest under the country 379 to 4 m;
   the lorry's wheels 183-274 to 270-271 m; NaN men at 2.63 s to none in 10 s. MW.tunnel.depth 0 and
   CH.setDown.on false: as 7.337. test-intothehill-7338.cjs. UPDATE-INTOTHEHILL-7338.md. */
/* One layout again 7.339: nine fields a man was given as the battle went are declared where he is made
   (soldier-shape.ts): his watch's chime (beeps.ts) and a base's life, bed, kit, crew, tubes and resupply (camp.ts,
   life.ts, tubes.ts, ammunition.ts). Undeclared, they split the 906 men of the page's battle at the Low Valley fort into
   8 layouts by 1.5 s (one side's watches alone 408 and 404), and every read of a man's field met more layouts than the
   engine keeps apart. One layout now; the same to the bit (digest 388a614b over 150 steps). In node the step 115 to
   101 ms and its diff for the page 23.6 to 17.1 ms (five runs each); in the page the step 64.3 to 58.1 ms over battle
   seconds 2 to 10.6 (five runs each). Found measuring the battle on its own core: over the same battle seconds
   the worker's step costs what the page's does, and the core's lower speed at 906 men is its diff, built in line with
   each step. test-layout-7402.cjs now fights a battle with a base. test-onelayout-7339.cjs. UPDATE-ONELAYOUT-7339.md. */
/* Own throats 7.340: the phrase bank (assets/radio), the voice every man spoke in until the live voice had loaded and
   wherever it cannot run, was Windows' offline voices, Microsoft David and Zira (System.Speech), rendered once. It is
   now said by the live voice's own network, Kokoro-82M, in three of its British men (bm_george, bm_lewis, bm_daniel;
   the procedure is the British army's, and the live voice draws its British-taught men from the same four), the net's
   clauses level and unhurried, the world's calls raised (scripts/make-radio-assets.cjs, run in node). A man no longer
   changes from one machine voice to another a minute in. Zira, whom nothing chose, is not carried; the PowerShell
   builder is gone. test-outloud-715.cjs follows; test-ownthroats-7340.cjs. UPDATE-OWNTHROATS-7340.md. */
/* By the kerb 7.341: a town square's four benches (war-battle.ts dressTowns) stand by its streets as they are laid there
   (L.roads: the width and the pavement), one in each corner, along its street, 0.3 m behind the back of the pavement,
   with its back to the square and its seat to the road (box-geom.ts bench honours o.face), clear of the crossing, at a
   bench's own height (seat 0.46 m, back to 0.85). They had been set on a ring at 0.62 of the square's radius by angle
   alone: on four 2 km battles all 16 lay end-on to their street, 0.1 to 1.1 m into the pavement, 0.9 to 2.4 m from the
   kerb, on a seat 0.26 m high. The square's figure on its plinth (or its monument, or a village's well) stood on the
   middle of the crossing, its base 7.2 to 8.0 m into both streets; it stands in a corner of the square now, 3 m behind
   both pavements, never the kiosk's corner, turned to look across the crossing. test-kerb-7341.cjs. UPDATE-KERB-7341.md. */
/* Into contact 7.342: half of all random openings (random-start.ts, on a salted stream of their own, MEET, so an old
   seed's other draws are as they were) are an encounter laid on the country's own ground (encounters.ts, in
   country-scale.ts's window): patrols meeting in a wood, two ridges and the valley between, up either side of one hill,
   a flank through a wood onto a hilltop or a village, an attack on a hamlet, the race for a crossing, an ambush on a
   road. Each finder searches the 16 x 11 km country for the ground it needs (a crest falling 6 m in 280 m both ways,
   crests 900-1,300 m apart, a wood 150-320 m off a post, a road with a wood 50-150 m off it), and the next most like it
   when the country has none. Men on foot, two to four sections a side, a Mule on about one side in eight (never in a
   wood), mortars on a quarter, a drone on a third; the defender's positions are a DEFEND mission, and what each side was
   told is on its picture. The ambush lies up at the treeline as the campaign's road ambush does (campaign-tasks.ts),
   fire held, and as lying up means: no work, nobody moving, flat unless kneeling is the lowest a man can see the patrol
   from, never on his feet; it is sprung by the campaign's rule. The nearest men begin 242-632 m apart (1,340 m across
   two ridges) where the old draw began them 967-2,969 m apart, and every encounter measured fired with an enemy within
   400 m at 33 to 533 s, where two of six old draws did in fifteen minutes (381 and 554 s). The setup screen's SET-UP list and the hub's INTO
   CONTACT cards ask for one. test-intocontact-7342.cjs; test-random-start.cjs counts with them.
   UPDATE-INTOCONTACT-7342.md. */
/* No drawl 7.343: a man's habitual pace (voice-live.ts voiceOf) is never under .88 and .02 more for each semitone his
   calm pitch sits over 112 Hz, so the highest voice (155 Hz) is never slower than the average man (.99): 10 men in 300
   were lifted, the slowest among those at 125 Hz and over from .88 to .919, and nobody else's draw moved. Every line in
   every throat, and the phrase bank, is said 1.06 times as fast (voice-model.ts K.pace.all): the median man's sounds went
   from 4.95 to 5.24 syllables a second calm and from 4.92 to 5.21 under fire. tools/voice/drawl.cjs.
   test-nodrawl-7343.cjs. UPDATE-NODRAWL-7343.md. */
/* Wheels and tracks 7.344: the hulls fight from what their crews can see and hit, and carry the sections. A man in a seat
   counts with his side (reorganisation.ts withSide: seed 23's blue side broke off "50 % down" at 96 s with its crews in
   their hulls); a hull sees through the glass of the point that sees each man (vision.ts pointGlass: the gunner's 6.5x
   sight, the Merlin's optics half as far again) and plans by its reach, min(gun range, 600 m x visibility x size x glass)
   (ai-vehicles.ts vehicleReach), where it had planned by 330, 260, 200 and 400 m; the lift, orphaned since Revamp 2.2, is
   an engine system (embark.ts transport.lifts), asked for when the ride beats the walk and put down short of the goal on
   ground the vehicle can drive to, out of sight of the guns it knows; an armed Mule takes a gun truck's jobs; a company's
   odds count its own armed hulls (ai-company.ts supportingArmour). On five 1 km random battles of 600 s the carriers fired
   93 rounds a hull where no hull had fired one, the Merlins 101 and the tanks 10, the Mules carried 9 sections, and no
   battle ended early (three of the five had). test-wheelstracks-7344.cjs. UPDATE-WHEELSTRACKS-7344.md. */
/* Through the glass 7.345: binoculars are kit (attach.ts: the M22 7x50, the BPC 8x30, a hunter's 10x42, the 1940s' 6x30,
   fitting no weapon), issued by each army to its crews by station (factions.ts kit.glass, crewmen.ts crewSoldier) and
   looked through by the rule of a sight (attach.ts binosGlass, glassOf): searching, never while laid on a man, never on
   the move. From a hatch, a ring, an open seat or a cab's glass while the hull is under 3 km/h and his gun has not fired
   for 2 s (vision.ts seatGlass); a gun mount's own look is its gunner's (mountGlass). A crew plans by the pair it
   carries (hullEyeReach), and a mount's range in planning is its gunner's 1,100 m, not the .50's 1,800 (ai-vehicles.ts
   gunRange). On five 1 km random battles of 600 s, the same seeds with the switch (attachModel.binoculars.on) off and
   on: the Mules fired 63.9 rounds a hull at a median 907 m where none had fired, the Jackals 56.0, the Merlins 138.5
   where 59.8, the carriers 92.9 where 86.4; the tanks 9.2 where 38.4 (one tank's machine guns, which had fired at men
   at 786 m, saw them at 820-880 m, past the 800 m their gunner trusts). test-throughglass-7345.cjs.
   UPDATE-THROUGHGLASS-7345.md. */
/* Only what changed 7.346: the battle works out again only what has changed, and the battle is the same to the bit. A
   slab of the smoke field with nothing in it, kept beside a puff, is swept at its rim alone (smoke-field.ts rim: smoke
   moves at most a cell a sweep, so only its 64 edge faces can bring any in, each worked out as the full sweep works it
   out), and the thin smoke is cleared as the column step writes each cell (tidy reads no values). The grid keeps its
   array where no cell changes and lists the structures whose box may have changed (operations.ts gridUpdate,
   S.gridDelta); the sight field is patched from that list where it packed 21,000 structures and 29,000 cells again for
   a fence panel a hull had shoved 4 cm (sim-fastpath.ts patch); the kept route grids mark without comparing every
   structure where the record has the version's rebuild (keptMark). Switches: CinderSmokeField.MODEL.rim,
   losFastModel.patch, groundTilesModel.light. test-onlychanged-7346.cjs. UPDATE-ONLYCHANGED-7346.md. */
/* Cut off 7.347: a voice lasts while the man making it can (comms.ts, cry.ts, weapons.ts, sound-tap.ts, gunaudio.ts,
   voices-out.ts, comms-ui.ts, voice-live.ts, radio-voice.ts), and the gauntlet's guards stand abreast and hold (arena.ts). Each arena
   side stands in a line across the way it faces (arenaSides), where it stood in a file pointing at the enemy, every man
   but the front one checking his fire; the guards' DEFEND order carries each man's own place as he was set out. The
   instant a man can no longer key his set, a line still waiting is never said and the one on the air stops where his
   words had got to (radioCutLine), his key down a moment by why, carrying what struck him and the breath it drove out,
   then the squelch; the transcript has what he said as far as he got (S.airSaid). A cry stops when he is killed,
   knocked out or faints, a shout or a call when his chest takes no air (cry.ts cryHushStep, 'hush'), and the page stops
   each of his voices as that moment reaches the ear, by why (sound-tap.ts hushVoices, gunaudio.ts play's hush). On
   20 gauntlet rounds a down man's voice on the net went from 28.95 s a round to 0.01 s, and in 20 rounds and 8 village
   battles 19 cries heard after their men could no longer make them (13.8 s) to none, every battle the same. Switches:
   S.radioCut.on, cryModel.hush.on. (Bound) A man in a section's own bound keeps moving while the other team covers
   him (ai-section.ts boundSlots marks his slot, mates-firm.ts eligible reads it): in the standard battle he had spent
   16 to 24% of his moving seconds firm, now 0.6 to 4.6%. A MOVE may go by rushes (rushLeg, rushTime), and the
   gauntlet's runners cross by bounds in 9 m sprint rushes from a low wall across their start line (arena.ts): blue 0 of
   20 rounds to 7, a round 5.2 s to 49.6 s, nobody yet over the line. (Over) A section's way is priced for the man it
   carries (traverse.ts travSearch takes the planning point's `as`, from S.sectionWalker), so it goes over a wall he can
   get over, where it had gone round every wall: the runners' bound stops past the wall's ends 56 to 8 in 20 rounds,
   crossings of it begun 36 to 51 and men hit while on it 15 to 21, blue 7 to 8. test-cutoff-7347.cjs.
   UPDATE-CUTOFF-7347.md. */
/* The mayfly 7.348: a hover vehicle on pulsed rocket thrusters, a Laboratory at the base to test it in, and a dozen
   flown by their own instruments through a house (thrusters.ts, mayfly.ts, mayfly-run.ts, laboratory.ts; the page's
   mayfly-fx.ts, mayfly-audio.ts, laboratory-fx.ts, mayfly-ui.ts). A thing of the battle's (things.ts) given thrusters:
   each a valve open or shut, a chamber that fills in milliseconds, a push of its rated force by chamber and feed
   pressure, a mass flow of push over Isp g0, fed from tanks under a regulated helium bottle; a modulator turns a duty
   into pulses, and one least-squares allocation flies any layout from a table (the ring: 72 kg, one 950 N engine,
   four divert and eight attitude thrusters; a four-poster; any size by TR.sized). It steers by its own gyros,
   accelerometers, flow sensor and altimeter, so it drifts. Its jet is the battle's wash (downwash.ts jetWash), scorch,
   burns, light, dust and sound. The Laboratory (places.ts, laboratory.ts): a hall at the base, a 7 m mesh cage, a
   control room behind glass, three staff; a test is called, held until the bay is empty, counted from six, flown as
   the vehicle's own route, and kept as a record. The window run: an altimeter, a ring of eight rangers, a depth
   camera and a sounder, each a line of the battle's own (sim.ray); an opening is a hole in ranges, glass an echo
   nearer than the laser's range; twelve of 9 kg go in by one window, through a door and out by another, one in an
   opening at a time. Seeds 5, 23, 47: with instruments 12 of 12 with the plan out by up to 0.75 m (10.3 at 1.0 m);
   blind 0 of 12 with glass in, and with the windows open 12, 12, 9.3, 6.7 and 3.0 at 0 to 1.0 m. A pane now breaks
   under a blow (things.ts: speed by the root of the plate's stiffness and the mass behind the corner, against twice
   what it bears), so 9 kg breaks 6 mm at 2.8 m/s and not at 1.2. Found on the way and mended: a narrow jet's dust was
   laid on 4 m squares asked once at their middle (0.07 to 86 times a fine sum, and through a house wall), now 1 m
   cells with the friction held to a striking jet's measured most (Beltaos and Rajaratnam 1974) and the wall's lee on
   0.25 m rings; a jet lit a cabinet through a brick wall (fire.ts ignite takes a reach); a thing's number was the
   page's count, not its battle's, so the base's set-up differed from its worker's; the worker refused the Laboratory's
   orders; a place's 15.6 MB of nav grids were walked for the page at every step (ghost.ts: 0.44 s a step at the base
   to 0.057 s). Three hundred flying cost 44 us each a step, standing 0.3 us. Switches: thrusterModel.on,
   mayflyModel.on, mayflyModel.sense.on, laboratoryModel.on. test-mayfly-7348.cjs. UPDATE-MAYFLY-7348.md. */
/* The rig 7.349: a soldier seen close is one body in his clothes. He was drawn from 33 round segments (a tube a limb,
   columns for his trunk, boxes for a boot: gl-world.ts drawSkeletonIn), so a shoulder was a ball on a column and a
   boot lay flat with its toes forward whatever his shin did. The battle's man is unchanged: his pose is still the 17
   joints ragdoll.ts makes and his widths the ones kit.ts gives his limbs. What is added is what a skin needs and a
   pose does not say, which way each bone faces: a skeleton of 19 bones (rust/rig, in the page as WebAssembly, with
   rig-core.ts the same arithmetic in script to the bit: + - * / and square root alone, no angles), whose frames come
   from three rules (two points give a line; a bent limb's hinge is square to its plane; a straight limb takes the
   least turn from what it hangs on), and one skin carried by it (game/assets/body/man.glb, glTF: 6324, 1988 and 444
   triangles, made by scripts/make-body.cjs in Blender from the body's own measures, every shape cut to lie inside
   the old figure so that kit sits as it did). gl-rig.ts draws every man of a picture in one call a level of detail:
   his bones a row of a float texture, his camouflage laid as cloth is cut (a tube down each leg and sleeve, panels
   on his jacket), lit as his limbs were. His shoulders and hips are balls that one bone carries whole; his knees and
   elbows share their bend across the joint (shared as balls too, the front of a straight leg's shin sank to the bone
   under the knee, and a knee knelt on stood 46 mm into the ground: now 6, where the old figure's was 9). An ankle is
   a hinge across the shin (rig.ts bootLie): the boot of a knee on the ground lies back on its toes, a prone man's
   lie behind him on their sides, and the least turn that clears the ground is worked from eighteen points of the
   skin's own boot with their breadth (worked in its profile alone, a prone man's boots went 3 cm into the ground by
   their breadth). A standing man's soles are on the ground: the old boot hung 2 cm over it. Measured in the page,
   240 men at mid range: 61.8 ms a picture as segments, 61.5 in their skins (the same, by the runs' own spread), the
   card's pieces 17,927 to 11,471. A man under 22 pixels a metre keeps his segments: the skin cost 0.4 ms of script
   and 0.5 ms of the card's time more there for nothing seen. Of the script a picture of 240 men takes, 61 parts in
   100 are the pose's clearance solver (ragdoll.ts clearPose), not the drawing: the next thing to mend. Not yet in a
   skin: the infected, the Foundry's frames, a body with a limb hidden or cut, men aboard a tilted hull, men seen
   from a craft's own frame, the hand's own view. A point shared across a knee or an elbow is carried as a hinge
   carries it (rig-skin.ts carry, the vertex shader alike): the plain sum of its bones put it on the chord between
   where each would, cos(turn/2) of its round (.76 at worst in the battle's poses), so the outside of a deep bend was
   a flat with two corners; it is put back on the round on the outside of the bend (.96 to 1.03). And the trouser leg
   is bloused over the boot in a soft roll that dives into it, where it ended square and the boot's rim stood through
   it. Switch: CinderGL.rigOn. test-rig-7349.cjs. UPDATE-RIG-7349.md. */
/* By the cleared way 7.350: the base's people keep to the ground the field has cleared, and the bearers reach the
   casualty helicopter. A place's own route search (places.ts placePathIn, a half-metre grid of what is solid) knew
   nothing of the ground, so in winter a way was the shortest line round the walls: along a road's plough bank, and
   straight over 30 cm of snow beside the path the field clears to its casualty pad. On such a way the two medical
   bearers' own reckoning (oversnow.ts) put their skis on (88 m: boots 165 s, skis 117 s with 45 s at the bindings),
   and a skier let go of any point of his way within 2 m (slopeTrack), so the corner at the east gate's jamb went a
   metre early: they steered for the pad through the compound wall, slid 80 s along its inside face at 0.3 m/s, and
   were sent back to the gate from the next road; the lead, who took his skis off there, was at the gate when the
   180 s ran out, his mate at her door after 176. Now a cell of the place's grid
   has the snow's price as the battle's own search has it (trail.ts TR.wayCost: the root of the terrain factor of a
   boot's print, less one; 28 cm of snow 2.64 metres of road a metre, a drift or a bank 3.92), the search is drawn on
   by what is left to go by the snow and round the walls (the far end looked back from on 4 m cells in parts, each
   the free ground of it that joins), and a corner is cut only where the straight line costs no more than the way
   round. A skier going straight keeps every point of his way. Gate to the helicopter's door: 91 m with 77 m in snow
   (walked as 276 m of road) to 113 m with 9 m in snow (128). Seed 11 / 4949, hour 12.4: the casualty off the
   helicopter 31 s after she is down, where the bearers never reached her; the lead bearer 72 m in his boots,
   where he went 79 m in 180 s, 55 of them on skis, 64 s at his bindings. Nothing where no snow lies: the ways are
   as they were, to the bit. Switch: placeModel.snowWays.on. test-clearedway-7350.cjs. UPDATE-CLEAREDWAY-7350.md. */
/* The base in real time 7.352: the campaign's base fought on a core of its own keeps up with the clock. The page's
   ghost was sent each person at the base by value at every step, and a person's battalion record names his marching
   body, which lists its men, each naming the body: walked twelve records deep, 82 ms a step at 10 s, and as much again
   for the field's rolls by trade (airbase.men), the same people. Now a place's people (by pid) and stations (by id)
   are rolls (ghost.ts GH.rolls, policy 'roll'): sent by reference wherever else the battle holds them, what the page
   reads of each every tenth on its own phase, the rest once a second; the place's and the field's own fields at the
   pace the page uses each (its layout once a second), the radars and the smoke field likewise; the helicopters are
   craft; the lists of craft listed again only when one changes; men put out at the setup or asleep in their cots looked
   at once a second; seven fields a place, its battalion and a helicopter hang on a man declared (four layouts to one).
   A man's new station no longer laid into his old one. Seed 5, before and after on frozen copies under one load: step
   and diff 81.1 to 31.6 ms steady, 84.7 to 31.4 during a hover test (0.41 and 0.39 of real time to 1.00); the ghost's
   differences from the battle 5 to 4. test-basetime-7352.cjs. UPDATE-BASETIME-7352.md. */
/* Bogged 7.353: the airfield's tug fetches a jet stopped in the cable and tows her to her stand, and the runway is
   given back (cable 7.24's long check). The field's ways were the taxi graph's nodes, 45 m apart, read by the driver
   as no bend at all: a right angle across two such legs is a 32 m bend (2 sin(θ/2) / D), so the tug took the corner
   of link CHARLIE at 5.3 m/s onto the snow on the grass and down to the loam, and stood there with its foot eased
   for the spin, not counted as trying, for the rest of the day. Now the field's corners are rounded to the tow's own
   10 m turn (airbase.ts fieldPath, ROUND), an eased foot is trying (driver.ts d.spinning, vehicle-drive.ts trackPush),
   and a bogged vehicle says so once a place. The tow's first corner is taken from the tug's heading (towWay, a lead
   of 2 R tan(θ/2)), and the driver steers the route's first point, however far, at his look-ahead on the line to it
   (driver.ts, switch driverModel.aimFirst): the arc through a far point was the whole turn, 2 sin α / D, 23 m across
   the runway for the tow and 70 m south for the crash tender. The field's ways cross grass only where it bears the
   vehicle by its own wheel (bears: rolling resistance under a tenth of the weight, sinkage under a fifth of the
   radius), else by the paving: the crash tender stops on the link nearest the reels and its crew walk (reelWay), and
   goes home likewise; no way joins the runway up the tapes. A vehicle is given to the place's ways turned as it
   stands (places.ts hullsIn, openPath), so a fireman goes round a bogged tender to its door, where he walked into
   its flank. Seed 11 / 4949: before, the tug stood at (1261,417) from 1,085 s and the runway was closed from 921 s
   to the end; after, both emergencies run to their end on both days (closed 14.8 and 15.4 min, 15.5 without the
   Laboratory). Cable 7.24's long check fails one clause still: the runway given back 338 s after the cables lie
   rigged, against 300, the tender waiting on link DELTA inside the strip with the next flight held behind it.
   test-bogged-7353.cjs. UPDATE-BOGGED-7353.md. */
/* Green light 7.354: men and loads come down by parachute as the battle's own bodies, in its own air. A drop was a man
   moved down at a set 5.5 m/s with the wind added, six to a pass, and a 9% roll for an injury whatever the wind. Now
   a canopy is two bodies on lines that stretch (canopies.ts: seven rigs anchored on their published rates of descent;
   the lines paid out, the canopy filled by the air it meets, the snatch and the opening's load; a round canopy's swing
   and drift, a wing's glide, turn and flare). The aircraft is flown by its crew on the wings model along a run its
   navigator works out by flying a standard man of the battle's own weight through the air as it is: the green light
   comes on up the wind, and a pass is as many men as the clear ground under it is long (aircraft in trail for the
   rest). Static line from 150 m (a D-6 off its drogue from 200), free fall from 3,700 m to a pull at 760 and a wing
   flown to the mark, loads under cargo canopies that land as caches; each commander calls his own drop beside an
   objective and a load after it. The landing is the man's: his legs feel the speed into the ground and as much of
   the ground's going by as his boots' grip can pass (steep.ts footHold), eased by how much of a landing fall he
   makes (his schooling, his load, the dark), and past 5 m/s the battle's fall law wounds him. A canopy the wind holds
   up drags him against the ground's own grip on a lying body until he frees it; a tree or a roof hangs him up; deep
   water takes him as a swimmer in a life preserver (cold.ts); ejected crews come down the same way. The cloth is
   drawn: gores, seams and lines, a skirt of small masses on springs that flaps as it fills and breathes when open
   (canopy-fx.ts). On an empty field, 240 men a wind, old code to new: the middle of the sticks 1, 80 and 160 m from
   the mark at 0, 6 and 12 m/s to 5, 5 and 0; hurt 10.4% at every wind to 0, 0 and 14.6%. Full 4.9 s and 52 m after
   the door at 4.3 g; free fall 56 s at 65 m/s. By 720 landings a cell: a T-11 on turf 0.1% hurt at 6 m/s, 4.6% at 8,
   12.1% at 12, a T-10 2.6, 10.3 and 24.2%; on snow under half of that, and a man is dragged 7 m at 8 m/s where
   turf has him 1. The drop's own flying 140 microseconds a step with thirty in the air. Switches: airborneModel.fly,
   CinderCanopyFX.on. test-greenlight-7354.cjs. UPDATE-GREENLIGHT-7354.md. */
/* Crews by name 7.355: what the page's ghost is sent of the battle's vehicles, at the pace the page uses it. Each
   crewman's person (his talent, skills, practice, growth, quirks, traits: 114 values a man) went every step, where
   the drawing reads only his seat and the panels read his person as they read a man's, once a second; and the crew
   list went place by place, so a man out of the middle of it moved every man after him into the record of the man
   before, on the ghost. And every chassis was looked at every step, where 37 of the base's 43 sleep and a sleeping
   body is not stepped. Now a fleet's records may carry fields with policies of their own (ghost.ts
   GH.members.vehicles.fields): the crew a roll by each man's id (his seat every step, his person once a second on his
   own phase, each man laid into the ghost's own record of his id), the chassis read in part at paces (what the drawing
   reads every step while it is awake, its engine each tenth, its grips each second, all of it once a second while it
   sleeps). The base, seed 5, two pairs on frozen copies under one load: the vehicles' part of the diff 1.6 to 0.6 ms a
   step steady and 1.4-1.5 to 0.5-0.6 during a hover test; the ghost's differences from the battle 4 and 4, the same
   four. The skirmish of test-owncore-7334, 4 to 12 s: 0.87-1.08 to 0.59-0.72. Switch: delete
   ghostModel.members.vehicles.fields. test-crewsbyname-7355.cjs. UPDATE-CREWSBYNAME-7355.md. */
/* Off the strip 7.356: where the crash tender waits while its crew wind a cable in, on a day the grass will not bear
   it (the clause of cable 7.24's long check that Bogged 7.353 left). It went up the link nearest the reels past the
   next flight's two jets held there and stood 36 m off the centre line with them at its back; when the cable lay
   rigged the runway was given back only after its crew had walked back to it and it had driven 440 m along the
   runway to the next link. With aircraft on that link it now waits on the taxiway 25 m beside the link's mouth, off
   the strip (airbase.ts reelWay, CRASH.aside: the 22 m a driver keeps off an aircraft's line, and room), and its crew
   walk 75 and 140 m to the reels. The runway is not given back while any of the crash crew are on foot on the strip;
   the tender waits for a man still coming to it, where after a flat 70 s it drove off with the far reel's man 2 m
   from its door; and a jet with no brakes is not cleared to land while the crash crew are still with another
   (landingClear: given back sooner, the runway had the wingman down into the cable with nobody turned out for him).
   Seed 11 / 4949, frozen copies before and after: given back 172 and 166 s after the cable lay rigged to 77 and 81
   with the Laboratory (closed 30.2 min in the two to 27.3), 172 and 169 s to 78 and 81 without it (30.3 to 27.4).
   Cable 7.24 passes (its board-words check
   read the built file without the spaces the build leaves, and could never pass since 7.147). test-offstrip-7356.cjs.
   UPDATE-OFFSTRIP-7356.md. */
/* Known already 7.357:the clearance (ragdoll.ts clearPose), which keeps each man's gun out of his body and turns his
   elbows clear of his vest, his head and his gun, was 62% of the script of a picture of 300 riflemen (30.5 of 49 ms
   sampled), nearly all of it segment tests (closestSS): 2,110 a man, most of them for elbow turns tried in searches
   that could not clear. It asks now only what can change its answer. A capsule of the body or a part of the gun is
   passed over when a bound from its middle, half its length and its radius says it cannot be the deepest (deepest,
   partsPen: no two points of two segments are nearer than their middles less both half-lengths). A turn tried in the
   elbow's search is asked only whether it clears and whether it is better than the best by a tenth of a millimetre,
   and answered once the upper arm settles both (armPen). A turn, or a place for the hand, already tried is put back
   as it was, not worked out again (elbowClear put, clearPose tryAt). The same pose to the bit: 2,107 clearances
   recorded in the page (a field and a skirmish) replayed old and new, and test-known-7357 (1,344 pictures, cheap and
   not). The field: 2,110 tests a man to 663, 128 to 54 us; a skirmish's men 752 to 273, 55 to 29 us; in the page a
   picture of the field 47.0 to 28.7 ms, the near block 14.8 to 10.9. Switch: CinderRagdoll.CLEAR.cheap=false works
   everything out, as before. test-known-7357.cjs. UPDATE-KNOWN-7357.md. */
/* The long way down 7.358: what Green light left out, and its loose ends. A high opening: the team let go at 7,600 m up
   to 40 km from the mark, on oxygen (thin-air.ts: the dose a height gives a man off it, and out past it), in the cold
   up there (cold.ts), drawn far off past the battle's edge. The release point is worked through the met message's
   winds a band at a time; under his wing a man holds up the wind of the mark by what the wind will still take from
   him (paratroopers.ts backOf), keeps his gap by heading and runs in from there. In 8 m/s all 8 down 24 to 58 m from
   the mark (the first build 416 m to 11.9 km). A vehicle on its platform: the battle's own vehicle rides out of the
   ramp, hangs under its cluster (its height kept in floatZ), lands on its honeycomb (13.3 g, 0.15 m crushed) and stands
   parked and rigged until its crew have freed it. Power lines: the battle's own grid (power-grid.ts gridWires); men see
   a line below and steer off it, a man on it hangs and climbs down, a canopy across two bare conductors shorts them
   (lightning.ts arcFlash, power.ts powerFault) and a man across two takes the current between them (current.ts
   mainsAcross). Drag and high drift hurt, and a man the drag knocks out goes on until his cloth catches on a tree or a
   wall or a mate runs him down; exits, line twists, a canopy in another's wake, entanglement and reserves;
   the jumpmaster's weight limit, the excess to a door bundle; the pilot chute and bridle drawn. The first order's pause
   384 to 81 ms (the transport trimmed at load). Fixed: a timer pressed with a man wrote a timer's state over him, and
   the panel's mind report read men between the battle's own readings: both changed the battle for being looked at.
   Nine fields of getting in declared. test-longway-7358.cjs. UPDATE-LONGWAY-7358.md. */
/* 7.359, Wide ground (src/snow.ts, src/airbase.ts). The snow cleared off wide hard standing was banked as a road's
   is, 1.5 Dm hw / bank, and an apron laid as a 156 m road had a wall 14.8 m high round it, the casualty pad 2.7 m,
   the vehicle park 4.0 m, the runway 4.4 m. Now a plough's windrow stands no higher than a blade stacks it (1.2 m) and
   what it cannot hold is cast by a blower over the 30 m beyond (never within 6 m of a building: that goes to a dump);
   round a run's round end the snow a metre of rim is half a straight edge's and its cast thins outward; and the
   windrow is laid as each node's mean over its cell, so it no longer vanishes where a road's edge lies on the grid. At
   the base (seed 11 / 4949, hour 12.4) the deepest snow within 2.5 m of the apron 14.77 to 1.24 m, the pad 2.70 to
   1.06, the park 4.00 to 1.62, the deepest on the map 14.77 to 1.64. In a place people live in, the outside doors are
   dug out to the nearest road within 30 m: doors on snow 62 to 24 of 82 (the 24 are the cantonment's huts, over 30 m
   from a road). The bearers' wait is found from the made ground by the pad (6 m off its edge, on its path: 0.28 m of
   snow under them to none), and the way on foot to the flight line runs on the gate road (251 to 13 m of a 560 m walk
   in snow, the 13 the grid's blur at road edges). test-wideground-7359.cjs. UPDATE-WIDEGROUND-7359.md. */
/* 7.360, Slung (src/oversnow.ts). A skier's rifle goes onto his back, his hands to his poles, where that saves him more
   on his way than slinging it and taking it up again cost him (hands.ts handsPlanT): his way reckoned with the rifle in
   his hands (the ski law's technique 1.25 times) against slung. It was given only where his way was 25 m or more
   (SK.run, the gate for stopping to change his kit), and up a slope his skins will not hold a way of 24 m is minutes of
   skin track: on the atlas pass's 31.6 degree climb (test-oversnow-7281) whether he slung it fell on a 4 m piece of his
   way read as the half-second tick came, and own pace (7.337) had tipped it. Rifle in hand he climbed at 0.18 m/s along
   his track and was 17.5 m up at 228 s, past the test's 220; slung, 0.22 m/s and 189 s. Weighed at 11.5 s: 218.9 s
   held, 176.6 s slung, against 0.98 + 1.42 s of hands. test-slung-7360.cjs. UPDATE-SLUNG-7360.md. */
/* 7.361, The corner (src/oversnow.ts slopeTrack). On skis, a turn through the fall line where his skins do not hold it is
   a kick turn. Where the way straight to his point came within what his skins hold, his track was let go and he went
   straight; but on a slope whose fall line is steeper than his hold that way could lie the far side of the fall line from
   his skis, and he swung through it on the move, then (the straight way steeper again) began a new stretch on the far
   side with no kick turn. On the atlas pass (test-oversnow-7281): 139.4 s, fall 0.628, hold 0.493, 9.7 m short of his
   point, 4.8 m off his line: 90 degrees turned in 6 s with no kick turn; now a kick turn there, his next stretch on the
   side his skis point, the largest turn without one 39 degrees (the side-stepped last metres), 17.5 m up at 193.9 s
   (188.8). His kit keeps the side (snowKit.ws, wu). test-corner-7361.cjs. UPDATE-CORNER-7361.md. */
/* 7.362, The tourniquet (src/medical.ts treatedForward, src/airbase.ts casualtyAboard). A casualty flown in to the
   field's casualty pad is dressed forward by the battle's own care: careTier picks a medic's tourniquet for a limb and
   packing for anything else, applyCare puts it on, a tourniquet that slipped is put on again. The field's code set his
   bleeding to nought once (u.vitals.bleed = 0), a figure medical.ts works out afresh every step from his wounds, each
   with no control on it: so he was flown undressed, and a thigh with its artery open (0.019 x 0.8 of his blood a
   second, by the root of what is left) had him out at 29 s and dead at 55 s. Of 239 made by the field's wound table and
   left alone: 13 dead in two minutes and 19 in five undressed, none and 1 treated forward. Packing holds 0.78 of a
   torso wound: a belly with its artery open lasts 385 s where it lasted 115. The bleeding inside a break (injuries.ts)
   is a splint's and is not touched. test-tourniquet-7362.cjs. UPDATE-TOURNIQUET-7362.md. */
/* 7.363, Brought down: the drop's transport is in the battle (src/stork-model.ts, src/wings-struck.ts, src/wings.ts,
   src/paratroopers.ts, src/rotors.ts, src/battle-air.ts, src/strength.ts, src/reorganisation.ts). It is drawn from the
   figures it flies by, where the old drawing laid its wings three metres ahead of the flying wing. The battle's rounds,
   bursts and fire meet its parts as Wings places them (each stretch a round flies taken into the aircraft's axes and
   crossed with every shape, paid for by the battle's own materials), and do what Wings says a strike does; a tank's
   fuel lights by airframe.ts's law, an engine on fire is shut down, feathered and its bottle fired, a burning wing
   folds. Its crew are the battle's men in their places; both pilots down or a wing or tailplane gone, it is lost, its
   stick sent out, and it comes down, breaks by the blow (a = s^2 / 2c + g through strength.ts), burns and leaves a
   wreck. A control's cables cut, its surface floats where its trim tab holds it and the pilot flies that axis on the
   tab. It is in the ground's list of aircraft as a jet is (rotors.ts): seed 23, five transports over the other side's
   men, 0 to 106 rounds laid at them and 0 to 128 strikes. test-broughtdown-7363.cjs. UPDATE-BROUGHTDOWN-7363.md. */
/* 7.364, Open sky: a man in the air is in the battle where he is. He is laid on, reached and led at his own height
   while he falls and under his canopy (operations.ts aimPointFor and rangeTo, gunlay.ts, weapons.ts, fire-modes.ts,
   fall-of-shot.ts, by paratroopers.ts airVelocity): seed 31, a stick of ten over fourteen men, 374 rounds at men in the
   air with a median miss of 45.6 m and one strike, to 41 rounds, 0.4 m and 25 strikes. Fragments and a burst's wind
   are measured from where he is (explosions.ts, blast-throw.ts; the wind a push on his flight): forty shells on the
   ground under a man 60 m up, 3 fragments to none; one 6 m beside him, none to 4. The crack of a round reaches him
   (ballistics.ts crackPass), and a round through his rig cuts the line it passes within its radius and half the cord
   of and holes the cloth (canopies.ts lines, clothMet, wear: a cut line frees half its share of skirt, a quarter more
   for each neighbour): six side by side, 21% of the cloth, 5.33 to 6.07 m/s down and 4.7 m to a side in 7 s. The
   Sandbox's hand takes a man in the air (sandbox-ui.ts; handHold). His body is a pendulum under his risers (swing),
   his hands and head two movements by the raise's law (limbs), his pack on its lowering line (packStep); a round that
   cannot be turned keeps its cloth and lines where it opened (face). A jumper's rifle stays in its case when he is
   killed up there (kit.ts). The drawing (canopy-fx.ts) hangs him from his harness, keeps lines straight under load,
   trails cut ends by the air's push and their weight, and gives a man out of it the battle's falling body held in his
   harness. test-opensky-7364.cjs. UPDATE-OPENSKY-7364.md. */
/* 7.365, The face: an airman's head, his helmet, his leaving and the camera that watches him. His head is a modelled
   head (src/head-human.ts) under a flight helmet with its visor, mask and hose (src/flight-kit.ts, src/helmets.ts
   flightOf). An ejection is flown as bodies in the air (src/ejection.ts): the canopy thrown off, the seat up its rails,
   its rocket, its drogue turning it by the air's torque, the windblast on his limbs and helmet against what holds them,
   the seat falling away, his canopy; and drawn where the battle has each (src/ejection-fx.ts). The camera on the panel
   is a device (src/camera-lens.ts): a lens's law, a sensor's exposure, a mount that shakes, a body on the coaming, and
   the canopy as glass is from inside (src/battle-air.ts). UPDATE-THEFACE-7365.md. */
/* 7.366, The Relief Column: the base's money office. A man's money is an account (src/purse.ts): his pay by his rank
   and years, what goes out, what he owes, each debt with its lender, its rate and its terms, run a month at a time;
   the moves a counsellor makes on it (the picture, a car's true cost, the credit union, the add-ons, the Ninth
   Schedule's cap on what he owed before he enlisted, the dental officer, the hospital's assistance, the Fund's
   interest-free loan, the order of attack, a month aside, the allotment), each tried on the account and kept for what
   it saves. The office (src/relief-column.ts) is a building at the base with its six staff, each knowing what years
   and wits give, its counter, its queue, its interview rooms and its day; men of the battalion walk in when their own
   accounts are in trouble, and the battalion lets them go (src/battalion.ts elsewhere). Its boards and furniture are
   drawn by src/column-fx.ts, the whiteboard the counsellor's live siege sheet; its panel (src/column-ui.ts) books you in
   with your own sheet. test-reliefcolumn-7366.cjs. UPDATE-RELIEFCOLUMN-7366.md. */
/* 7.367, One sheet: a pale line across the grass seen lying down. From a man's eyes the ground under long grass is
   drawn risen towards the grass's top, and each vertex took its own rise; where the ground is laid in two grids (fine
   squares for drains and road beds against the coarse ground) the coarse edge rose along a straight line between its
   corners while the fine border's points rose each by itself, and where the grass's height changed along the edge the
   two parted, up to 33 cm, and the fog showed through. Now every vertex takes its rise from its coarse quad's four
   corners, read from the drawn heights and mixed as the quad's triangles mix them (src/gl-core.ts TERRAIN_VS,
   src/ground-life.ts terrain), so both grids rise alike on every edge. test-onesheet-7367.cjs. UPDATE-ONESHEET-7367.md. */
/* 7.367.1, Into the turn: the radar aircraft (src/aew.ts) drawn banked into its turns. Wings keeps a bank right wing
   down positive; the drawing's frame leans an aircraft up toward port for a positive roll, so it wants the bank turned
   over, as the transports (Brought down 7.363), the 172 and the jets have it. The radar aircraft was handed the bank as
   the body has it and banked out of every turn it flew, and its cabin (src/aew-cabin.ts), on the same frame, leant the
   crew's world the same wrong way. Both now turn it over (src/battle-air.ts). test-intoturn-73671.cjs.
   UPDATE-INTOTURN-73671.md. */
/* 7.368, Up at the transports: the battle's heat seekers engage a drop's transports. Each running turboprop's tailpipe
   is light to a seeker at the temperature of the gas its own cycle lets out of the turbine (src/wings-lift.ts, a new
   state; 551 K over a drop, 0.08 of a Mi-8 engine each, more from behind than ahead), with its plume; one shut down
   cools out of it (src/heat.ts transportScene, transportHeat). A gunner's list has them as jets (src/manpads.ts
   transportView). The fuze sees the transport's own shapes and the missile's own warhead goes through them, its blast
   and its belt of fragments (src/wings-struck.ts frameOf, burstNear with heat.ts belt, which the jets' warhead now
   shares to the bit). Seed 23: before, three gunners watch the drop for 70 s and fire nothing; after, three missiles,
   two bursts on para-1. test-upat-7368.cjs. UPDATE-UPAT-7368.md. */
/* 7.369, Race day: more races. On the circuit (src/racing.ts) a scratch start on five lights, out after a hold no one
   can know, a grid by the plan's paper lap (the quickest on pole, or reversed), cars on slots that clear the car ahead,
   each driver's own reaction to the lights and each getaway timed to 10 m; new fields in src/racing-ui.ts (twelve cars,
   the fastest classes, everything at once, the armour). In the air (src/airrace.ts) courses laid gate by gate (the
   crazy track, a low course for helicopters, a fast one for aeroplanes), the battle's helicopters racing beside the
   aeroplanes on a flying start, each bend flown at the speed the crew's bank and its radius allow (a backward pass
   brakes for it), helicopters keeping clear of each other, and a course through the other side's posts (machine guns
   and heat seekers). The 172's camera follows a helicopter and N goes to the next racer (src/planes-page.ts); the PLAY
   page has the four new air races (src/play-hub.ts). test-raceday-7369.cjs. UPDATE-RACEDAY-7369.md. */
/* 7.370, In his hands: what The face 7.365 left out, and his hands. His visor is glass (src/gl-core.ts): no colour of its
   own, 2.3% of his face let through (1.7% the gold), what is in front of it given back, and drawn after his face
   (src/head-style-toynose.ts pack). Her canopy from inside and his visor give back the cockpit: a probe of it, six faces
   of colour and depth round a point before his chin, drawn for each picture of the panel's window (src/gl-world.ts
   probeDraw, each face only what lies in it: src/battle-air.ts probePass), and the mirrored ray walked across it
   (gl-core.ts probeTrace). A thrown canopy keeps its frame (src/air-models.ts, src/ejection-fx.ts); the man under his
   canopy wears his torso harness, the risers on its fittings (src/face-cam.ts, src/canopy-fx.ts). The window's HANDS
   camera (src/sight-view.ts) looks down from his eyes at his gloved hands (src/pilot-hands.ts) in a cockpit built for each
   type (src/jet-pit.ts): stick and throttle where the flight has them, fingers closed round each grip by chords, his thumb
   on the weapon release through a run he is cleared for and down on it from the first bomb until the pair have gone (off
   it on a dry pass), on the microphone's switch while he speaks, on the dispenser's when flares go, each move by the
   battle's reach law; his arms laid through his wrists. The HUD is seen only from its eye box; the panel's camera sits
   on the glareshield beside it. A thing whose middle is behind a camera but whose body reaches in front of it is drawn
   (battle-air.ts passItems). test-inhands-7370.cjs. UPDATE-INHANDS-7370.md. */
/* 7.371, Watch on wheels. Two mobile air-defence parties, the low course with them present,
   and a view from their vehicles. See UPDATE-WATCH-7371.md and test-watch-7371.cjs. */
/* 7.372, In step. A man on his feet is drawn from motion capture (moves.ts drive; moves-db.ts, rust/moves): the
   frame chosen by motion matching among those that fit the battle's gait, played at the battle's own footfalls, his
   feet held where they fall; ragdoll.ts draws it (s.rec) and stands a man stopped mid-stride on both feet. Numbered
   below 7.373, which was out first. See UPDATE-INSTEP-7372.md, test-instep-372.cjs and test-instep-core.cjs. */
/* 7.373, At a word. The field tools and the line reach the air: a drop asked of the side's own airborne element
   (sandbox.ts adminDrop; paratroopers.ts requestDrop, dropPlan), by five ways out of an aircraft and one by hand, said
   in a sentence (spawn-line.ts) and shown before it is sent; the wind by hand; a fire mission that is the side's own
   call for fire (adminFire); vehicles, sections, loose things and an undo button in the panel. Mended: a section
   riding an aircraft counts as aboard at the roll (reorganisation.ts squadStrength), where it was struck off in the air.
   Numbered below 7.374, which was out first. See UPDATE-ATAWORD-7373.md and test-ataword-7373.cjs. */
/* 7.374, Two wheels round. The two motorcycles race the circuit, their riders the battle's own (driver.ts, bikes.ts):
   the brakes and the lean shared by the front's own grip as an ellipse, the push learnt against the front's spin let go
   once the lean is felt past the one wanted, a rider's metre from the edge (racing.ts RACE.ride). Every driver's plan
   prices a crest (the road's bend over its rise and fall). Cinder Fell, a rally's stage in the hills, run one car at a
   time a minute apart; days of snow and of mud. See UPDATE-TWOWHEELS-7374.md and test-twowheels-7374.cjs. */
/* 7.375, One gun. A gun was three guns: the modelled one its firer sees in his own hands (pov-weapons.ts), a handful of
   capsules for everyone else (ragdoll.ts MODELS), and a third on a vehicle's mount (gl-vehicles.ts drawMG); sights hung
   in the air on all three, a belt was a picture, and a pistol had two recoil tables that disagreed thirteen to one. Now
   the modelled gun is the gun, laid in any man's hands by its grip from 110 pixels a metre (gl-world.ts nearGun, its
   held fit), every part of every model joined to the rest, its belt its rounds by the battle's count and drawn across by
   the gun's own cycle, a pistol's slide, barrel, port, case, next round, trigger and slide stop worked through the shot
   (actions.ts, pistolXf), its recoil its own impulse about the wrist on the hands' spring (kick.ts pistolModel), cases
   from each gun's own port (casings.ts WAY, caseOut), a finish that gives back the sky and edges broken to a round
   (gl-core.ts gunSheen, BOX_FS), and a mounted gun's sights seated and its belt stepped by its own rounds
   (gunlay.ts gunKick.n). See UPDATE-ONEGUN-7375.md and test-onegun-7375.cjs. */
/* 7.386, Marching order. What a man carries is the order his side is in for the battle it is (loads.ts): fighting order
   (a holding side's bergens at its posts, an ambush light), patrol order (a daysack, 8.2 kg in it), marching order (a
   bergen, 22.7 kg: men from the air and any side that set out so). A pack is as deep as what is in it; at contact the
   section commander calls "DROP PACKS!" (kit-use.ts); he leans at his hips until what he carries balances about them
   (ragdoll.ts leanPose); ashore in the cold his core is followed (cold.ts body.coldAir), he is dressed at issue for the
   air and his work and puts his warm layer on at a long quiet halt, drawn the thicker for it. See
   UPDATE-MARCHINGORDER-7386.md and test-marchingorder-7386.cjs. */
/* 7.388, Quick word. Orders at the speed a fight needs: the middle button tapped says the one order that fits what he
   looks at, flicked says one of eight by the way the mouse went, held shows the eight in his words (word-of-command.ts
   QUICK, pov-control.ts); every one a sentence the order line reads. "There" is a place only to the men who see his arm
   (the eye's own law, to his hand); the rest ask "Where?". CAPS LOCK gives it by hand alone. Through trees the section
   goes staggered or in file by how far a man is seen in that wood; through houses a file along each wall; a street is
   cleared house by house. See UPDATE-QUICKWORD-7388.md and test-quickword-7388.cjs. (7.387: flesh and bone.) */
/* Each hand 7.391: each of a man's hands his own (grips.ts): a mass on his arm, driven where he wants it by the arm's
   muscles, closing on any point of any thing (a solid whole in the palm, a corner, an edge, a stick or branch anywhere)
   and holding it by the flesh, the wrist turning it; let go, it goes as the hand left it. V and the mouse buttons put his
   gun in his own two hands, each button a hand; his own arm points in first person; Platonic and Kepler solids, sticks
   and branches to hold (solids.ts). His push wavers with its size (signal-dependent noise), less as he is skilled, and
   he juggles (juggle.ts: Shannon's (F+D)H = (V+D)N, his skill the lead he gives his arm); a swing strikes by the battle's
   own strike. See UPDATE-EACHHAND-7391.md and test-eachhand-7391.cjs. */
/* Cold steel 7.392: a blade is steel, not a tube. Knives and swords are drawn by their own shape (melee-steel.ts and
   melee-arms.ts rows: an edge and a back, a point, a fuller, a guard; bare steel lit by Schlick's Fresnel term, gl-core.ts);
   a point goes into a body as deep as the battle says, and a man bends and goes down on his heels to reach one lying
   (body.ts stoop, bodyLowReach); the wound is drawn where the steel went in (melee-contact.ts entryOf, melee-figure.ts
   steelMark): a point's slit as long as the blade is wide where it stopped, an edge's cut the chord of the part at its
   depth, and the steel wet as far as it went in. The blows meet a body where it is: each box is carried with the part of
   the body it is (body.ts bodyParts). See UPDATE-COLDSTEEL-7392.md and test-coldsteel-7392.cjs. */
/* On sight 7.395: contact is fought on sight. An armed enemy a man can see, looking his way, firing, coming at him or
   close, stops him and is fought out to the range he would choose to fight at (ai-soldier.ts contactThreat: every
   drill's first lesson, return fire, get down, then think); the man whose muzzle is on him is shot before a nearer one
   looking away (marksmanship.ts dangerOf); care waits while the fire is on (medical.ts, injuries.ts). A wounded enemy
   with his hands on his own wounds is covered, not shot: one or two men watch him finish, the weapon on him, up or low
   by how safe each feels, then call on him to give himself up, and he answers by the weighing an overrun man makes
   (covered.ts, prisoners.ts yieldOrFight). Each habit is a mark (mind-marks.ts), so a side can be fought as any
   edition's mind (the arena's MIND row, tools/ai/bout.cjs, notes/ai/LADDER.md), and a developer's monitor, WHY, says
   of any man why he is or is not firing (why.ts, why-ui.ts; loaded with ?dev only). See UPDATE-ONSIGHT-7395.md and
   test-onsight-7395.cjs. (7.394 is the second part of Over the top.) */
/* Lit red 7.396: a button in the top bar lights the player's own men red, seen through everything. Nothing new is
   drawn: as each of his men is drawn, the round parts he is drawn with are copied as red glow, his body laid on his own
   joints where his skin is, his head a ball where it was drawn, and all of it laid over the finished picture with the
   depth test off (gl-world.ts litKeep, litBody, litDraw; the switch and who is lit, lit-red.ts). The picture only: no
   man sees or knows anything more. See UPDATE-LITRED-7396.md and test-litred-7396.cjs. */
/* Even keel 7.397: a man with both hands free hangs his arms as the recorded men do, each elbow bent its own way
   (ragdoll.ts FREE_ARM, freeHand; the recorded arms in moves.ts rawFig, eased over a join as the trunk is); a slung
   rifle no longer puts his right hand on his hip (handsHold rFree; the rest sites in hands.ts under the hip). A man at a
   run is asked for with his trunk carried as the recorded men carry it at his speed and his rate of speeding up, and
   at three warps of the recordings' speed, so he is drawn from a run, not from the end of one (moves.ts prepare carry,
   query, drive); a join's difference eases no faster than a recorded trunk moves (K.ease). See UPDATE-EVENKEEL-7397.md
   and test-evenkeel-7397.cjs. */
/* Square hips 7.398: a man's hips stay with his chest and he steps the way he goes. His legs turn toward his way no
   further than a recorded man's pelvis turns off his chest beyond the stride's own twist (draw-tween.ts LEGS.twist,
   0.13 rad), and the gait lays each step along his way in the legs' own frame: the feet kept apart across it as the
   recorded side steps keep them, the step shortened as it goes across, and the stride with it, so a planted foot stays
   planted (ragdoll.ts ACROSS, acrossShare, strideLength; draw-tween.ts stepDirOf; gl-world.ts poseLiving). Going
   backwards is the same step laid behind him, not the stride played in reverse. A man drawn from the recording keeps
   his legs within LEGS.cover (0.25 rad) of his way, as far as its steps reach. LEGS.square false is the drawing as it
   was. See UPDATE-SQUAREHIPS-7398.md and test-squarehips-7398.cjs. */
/* A jog 7.399: a recorded steady jog at the pace a loaded man runs. The recording's steady runs went from 3.06 m/s and
   a loaded man runs at 2.3 to 2.9, so a runner was drawn from a faster run played slower (Even keel's warps) or from a
   start, a stop or a turn passing through his speed. CMU's subject 104 now jogs in it at 2.7 to 3.4 m/s: five takes
   (jogging, setting off to a jog, coming to a stand), read through a BVH conversion whose faults are taken in hand
   (the thorax put back, a held or broken take refused, his feet read at the capture's rate) and mirrored as the others
   are (tools/moves/walkpack.cjs, bvh.cjs, life.cjs). The trunk is compared as the drawing takes it, from each recorded
   man's own standing (moves-db.ts), since he stands 8 cm back where the ACCAD men stand 5 forward. Even keel's
   slower asks are kept (moves.ts K.speeds). See UPDATE-AJOG-7399.md and test-ajog-7399.cjs. */
/* Planted 7.400: a foot on the ground stays where it came down while his legs turn over it. The gait worked its feet out
   in the legs' frame and the legs turn about his middle, so a planted foot went round with them, sliding in 99 pictures
   in 100 while his legs turned. Now a foot down keeps its ball and its heading where it landed; the hip turns the leg
   over it up to 35 degrees and past that the foot turns on its ball; at the lift what is out of place is eased away
   through the step (ragdoll.ts HOLD, holdFeet; plantFeet takes each boot's own heading; gl-world.ts holdLiving, and
   drawKit draws each boot along it). Turning, he steps as often as the turn needs, no faster than a leg swings
   (HOLD.turn, HOLD.swing); standing, he steps until his feet are back under him (HOLD.settle), a step lifted as a step.
   A foot out of reach brings his body down a little to it (HOLD.dip, HOLD.sag). Boots never meet. Recorded men hand
   over to the gait in step. HOLD.on false is the drawing as it was. See UPDATE-PLANTED-7400.md and
   test-planted-7400.cjs. */
/* Steps across 7.401: a man whose chest is held well across his way is stepped by the gait, not by the recording. The
   recorded steps reach only so far: the recorded man's hips go at most 24 degrees from his chest, and the playback
   lets his legs be another 14 behind his way, so past 38 degrees (and short of straight back, 160) the recording
   twisted his hips 25 to 46 degrees off his chest and crossed his feet in a third of its pictures. Past that edge the
   gait, which steps across, takes him (draw-tween.ts farStep: at once going out, after a step's swing coming back);
   the change is eased, his trunk let go from where it was drawn no quicker than a man changes his carriage, his feet
   in the ground's frame, a foot in the air put right no faster than 1.5 m/s (ragdoll.ts handOverPose, HOLD.steer),
   and the recording takes him back from his feet as the gait drew them and the stride's phase it was in (moves.ts
   drive, query). See UPDATE-ACROSS-7401.md and test-across-7401.cjs. */
/* Through his teeth 7.404: what a hurt man says is short and low, and the scream is for pain past bearing (cry.ts). He
   answers a hit at once with the breath he has, a yelp if it is more than he can hold in (his mask) and a grunt if it
   is not; after it he groans through his teeth, and then calls; a dressing pulled tight, a tourniquet wound up or a
   bone set is a hurt too (cryHandled). A scream takes half as much again as he can hold in (CRY.scream, 1.5). The
   yelp, the grunt and the groan are the scream's own model in a chest voice, the pitch falling and the mouth closing
   on it, and no cry opens on a click any more (gunaudio.ts). In the same 28 battles 51 screams are 13. The odds of
   each sound are in notes/CHEATSHEET.md. See UPDATE-TEETH-7404.md and test-teeth-7404.cjs. */
/* Gunsmoke 7.405: a gun lets its smoke go, and from then on it is the air's. It was three soft dots placed in every picture
   in front of wherever the muzzle then was. Now a round's smoke is so many milligrammes, thrown out by its gas the way
   what is on the muzzle turns it, and kept as threads that the battle's wind, its gusts and its eddies carry, draw out and
   fold, and as a haze when they have thinned (gun-gas.ts). Every gun's barrel has a temperature, from its rounds and its
   steel (barrels.ts): it smokes, the air over it shimmers, and a machine gun's is changed at 320 C. What goes through
   the smoke moves it, as wide as it is drawn: men, guns, blades, grenades, vehicles, bursts (body-air.ts), and a grenade's cloud
   is told where what it shows has come from (air-wake.ts). All of it is added up and laid over the picture once
   (air-pass.ts), from what the battle gives (gunsmoke-fx.ts). The page's only, but for the barrels. See
   UPDATE-GUNSMOKE-7405.md and test-gunsmoke-7405.cjs. */
/* The sand table 7.406: the map editor (sand-table.ts and its tools, panels, study and samples, fetched when it is first
   opened). A map is a plain record (map-doc.ts) that the battle raises itself from with the makers it already has
   (map-build.ts), so an arena floor drawn as a map and fought is the arena's battle to the bit, and a changed one is a
   new battle: walls, houses, land, water, men, their orders and what they wait for, and how it is won. The shelf, PLAY
   and the way back are map-shelf.ts; rounds counted on other threads map-trials.ts. In every battle: a placed group acts
   on its own orders without waiting for the company, logs are drawn, sandbags and rubble are what they are (in full where
   a square is big on the screen), and the haze holds from any height. See UPDATE-SANDTABLE-7406.md and
   test-sandtable-7406.cjs. */
/* Already fought 7.407: battles fought beforehand and played. Fighting many hundreds of men takes several times as long as
   it lasts, and showing them does not; so the battle is fought once, at whatever pace, and what changed at each step is
   written to a file (fought.ts), and the page lays that on the same battle built from the same seed, as it does for one
   fought on another core (ghost.ts). What moves is kept as straight lines, never further than a set distance from what
   happened (4 mm for a man), everything else as it changes, and the whole state every sixteen seconds, so any moment can be
   gone to. fought-store.ts brings a battle in parts and keeps it, fought-play.ts plays it and hands it over to be fought
   from any second, fought-ui.ts is the library, fought-bar.ts the line of time, fought-eye.ts a camera that knows what is
   coming; any battle can be fought ahead on another core, or from the command line (scripts/fight-ahead.cjs). In every
   battle: a far man keeps his drawn shape until half a pixel of him has moved (gl-world.ts), and the street lights' light
   is worked out again by the page, not copied to it (power.ts). See UPDATE-FOUGHT-7407.md and test-fought-7407.cjs. */
/* Handset down 7.408: a man on the radio who can see somebody who is a danger to him weighs the time he feels he has (how
   soon those men could hurt him, frame-of-mind.ts, and the shot he is not taking) against the words he has left, and when
   it is too little he lowers the handset and fights (hands.ts). How soon he lets go, and whether he still has the call in
   mind afterwards, are his discipline and his composure. A call put off takes a place on the net while he waits with his
   hands free, is lifted after a clear moment, and never for nothing. It is a mark of the mind ('handset'), so a side can
   fight without it; the quick plan's distance (fire-pace.ts) is left for such a side. The player's own man is left to the
   player. See UPDATE-HANDSET-7408.md and test-handset-7408.cjs. */
/* Head down 7.409: a man whose chest is hidden where he sees from, and his head not (a window sill, a low wall, rubble, a
   car), stays up while it is quiet and gets down when rounds are coming in, as late as his training and his nerve make
   him, and is up again to look and shoot by turns; pinned, he stays down. What shows of him is asked on the line from the
   enemy's eye to his head (ai-section.ts headShows), so it is no rule for windows. A marksman in the place he was given does
   the same, where his own drill used to put him back up (ai-soldier.ts headDown, marksmanship.ts). It is a mark of the mind
   ('headdown'). See UPDATE-HEADDOWN-7409.md and test-headdown-7409.cjs. */
/* Hands full 7.410: whoever acts on words having been said waits for them to be said, and no longer. A man's hands may be at
   something when he comes to key his set, and then nobody knows yet when his words will be out. The company commander's
   answer to the post (post.ts) and an air controller's calls (jtac.ts) had that time read once, as the call was made: it
   was Infinity, and the order or the mission waited for ever. They keep the call and ask it each time (comms.ts S.saidAt:
   when it will have been said, not known yet, or never), and one that is never said is said again. So do the police net's
   lessons (dispatch.ts, talk.ts) and the warning about the halters (halter.ts). See UPDATE-HANDSFULL-7410.md and
   test-handsfull-7410.cjs. */
/* Openings 7.411: the guns are made again, with the holes their gas comes out of, and each works as its own mechanism does. They
   were boxes and closed rods, so Gunsmoke's fire came out of solid ends. Now each is real surfaces worked out in the game from
   its own measures (gun-shapes.ts, gun-mesh.ts, gun-parts.ts, gun-sights.ts; the guns themselves in gun-rifles.ts, gun-belts.ts,
   gun-scoped.ts, gun-rollers.ts, gun-heavy.ts and gun-pistols.ts), made on another thread (gun-worker.ts) and drawn one call a
   gun (gl-guns.ts). What cuts an opening also says where it is and which way it looks (outlets), and the gas goes by that. The
   working parts are thrown back at a speed and pushed home by a spring (actions.ts), and the shoulder is pushed when they
   strike (kick.ts). What hangs on a gun is clamped to its rails or taped to it (gun-kit.ts); his hands hold what is there, and
   his left shoulder goes forward with a hand that reaches (ragdoll.ts). CinderGL.guns.on false draws the far shapes,
   CinderKick.model.knocks false gives the push at once. See UPDATE-OPENINGS-7411.md and test-openings-7411.cjs. */
/* In turn 7.412: a call that waits for the radio net has a place of its own in the line for it, by how pressing it is and then in
   the order asked, and nobody who asks behind it can take that (hands.ts layLine). The net kept one number, the last second it
   was busy, and whoever asked next moved it on: when his gap came the man who had waited went in behind them all, past what the
   net holds a call for, and was dropped. What others say aloud beside him is not on the air and does not hold him up. His hands
   full when his gap comes, the next man has it; and he leaves a chore that would make him miss it. The lines being said are kept
   by themselves, for the log holds a battle's last 240. See UPDATE-INTURN-7412.md and test-inturn-7412.cjs. */
/* News 7.413: a man reports a contact when it is news to the man he reports to, by what he has told him and has heard others tell
   him: a new enemy, one gone a good way or come much nearer, a more dangerous kind, many more, one about to be forgotten, one
   down (ai-net.ts newsOf). He reported by the clock, every two to four seconds, and only a busy net held it back. The gate is
   the leader's own rule for two reports of one thing, and a less trained man makes less of what has been said, so he repeats
   himself. A far man's report reaches the leader when it has been said and not otherwise. A situation report is said when its
   state has changed; and what is said aloud has left the radio nets (comms.ts laneOf). S.newsModel.on false is the old way. See
   UPDATE-NEWS-7413.md and test-news-7413.cjs. */
/* To hand 7.414: one table says which number key brings what to his hands (key-slots.ts), the player's own to set in the
   INVENTORY (0). Key 3 had been both his secondary's and his ear protection's, the ear kit was asked first, and the pistol
   could not be drawn. With his hands his own, CTRL raises the hand the mouse is not holding up, held or tapped. See
   UPDATE-TOHAND-7414.md and test-tohand-7414.cjs. */
/* Press to talk 7.415: a man with a radio talks through what his army gives him (headset.ts talkKitOf), and for most of them that
   is a headset: by a switch on his fore-end, both hands on his rifle, as he walks, aims and fires; by the switch at his chest, a
   hand there while he talks; or by a handset at his ear, where that is all there is (hands.ts, three ways to work a radio). It
   had been a handset for every man and every call. Talking costs him a quarter of a second on a fresh aim (fire-pace.ts), so by
   the thumb he gives up only a share of his fighting, and can finish a report nearer to a rifle than a man with a hand away. The
   boom, the cable, the chest switch and the one on each rifle are drawn, the hand that goes to his chest is on the switch, and
   a handset is at his ear whichever way he looks (kit-draw.ts). What he says, aloud or on the air, he says in the order it came to him (comms.ts mouthFree, voiceForward).
   S.talkKitModel.on false gives every man his handset back. See UPDATE-PRESSTOTALK-7415.md and test-presstotalk-7415.cjs. */
/* Eyes down with him 7.417: the player's eye is where his man's body is as he gets down and up (pov-control.ts stanceNow), along
   the way the recorded man's head went (from-life.ts headAt). It had gone by the name of his posture, so it stood still and then
   dropped in half a second, whatever he was doing. How long he takes was already the battle's, by what is pressing him, and
   could not be seen. See UPDATE-EYESDOWN-7417.md and test-eyesdown-7417.cjs. */
/* At his elbow 7.418: a contact report to a leader within a voice's reach is said as men beside each other say it (comms.ts
   elbowWords): a direction by the clock, the range, what it is beside and what it is, by what the man was taught
   (mates-word.ts mateWords), in place of call signs, a grid and a range figure by figure. Twelve is the way the section
   faces. 8.7 s became 2.4, and the calls refused meanwhile 161 became 14 of 284. Further off, and by radio, the whole report as
   before. S.elbowModel.on false, or a side without the mark `elbow`, reports by the radio's form. See UPDATE-ELBOW-7418.md and
   test-elbow-7418.cjs. */
/* Sparks 7.420: what is in the air when rounds fly and strike. The particles are worked out on the graphics card from one short
   record a jet (sparks.ts): flight with drag that goes as the square of the speed, a bounce, a hot body's own colour as it cools. A
   tracer is a light of so many candela spread over the way it goes while the eye gathers it (tracers.ts), and which rounds are
   tracers is the battle's (fall-of-shot.ts tracerRound). A strike throws what it struck, by its energy and its way in (strikes.ts); a
   burst's soot comes as its fire goes out (burst.ts). The TR-1 "Torus" is a plasma carbine whose bolt holds together as long as
   its own field is stronger than the air (plasma-gun.ts), seen by plasma-fx.ts and gun-plasma.ts; no army is issued it.
   CinderSparks.model.on, CinderTracers.model.on and CinderStrikes.model.on false draw as before; S.tracerModel.on and
   S.plasmaGunModel.on are the battle's. See UPDATE-SPARKS-7420.md and test-sparks-7420.cjs. */
/* As dark as it is 7.421: a night is as bright as its own sky (night-light.ts), and what a man, one of the infected, a crew or the
   player makes out by it is one law of sight (eyesight.ts, Adrian 1989; eye-fx.ts for the picture). It was 0.05 lux whatever the
   sky, and one grey. An eye takes the dark up slowly and loses it to a lamp (senses.ts); a man goes no faster than he can see
   the ground (lamp-kit.ts feet); snow lifts a night (snow.ts); rain is drawn by the light on it. By day nothing is changed.
   S.nightModel.on false is the old night. See UPDATE-ASDARKASITIS-7421.md and test-asdarkasitis-7421.cjs. */
/* By their own light 7.422: one model of every lamp that throws a beam (beams.ts), from its glowing spot and its mirror: what it
   lights, what stops it, what the air, the rain and a wet road do with it (beam-air.ts, rain-light.ts, gl-core.ts), whom it
   blinds and how far off it is noticed. Lamps are things (lamp-shapes.ts, lamp-draw.ts), issued, worn, held and switched
   (lamp-kit.ts), on vehicles, boats and aircraft (lamp-mounts.ts, traffic.ts), and the great searchlight has its man
   (searchlight.ts). Lights out is an order (word-of-command.ts). It had been a cone cut off at 20 m, through walls. S.beamModel,
   lampKitModel, lampMountModel and searchlightModel .on false are the old rules. See UPDATE-BYTHEIROWNLIGHT-7422.md and
   test-bytheirownlight-7422.cjs. */
/* Shouldered 7.423: a carrier's shoulder straps, and the radio's cable and cord over them, lie on the shoulders he is drawn with
   (rig-skin.ts over, carrier-mesh.ts strapLine). They had been laid on the round top of the old figure's trunk, 7 cm over his skin.
   Each edge of a strap is a taut line from panel to panel over him. Drawing only. UPDATE-SHOULDERED-7423.md. */
/* The quarters 7.424: an arena floor in four, as it was drawn on paper (arena.ts): slanted walls and sandbags in two corners,
   and in the other two a grid of covers, each a tree or a lit column by an even chance, every column of its own height. Half of
   the grid's covers go down through the floor while the round is fought (falling-covers.ts); a man behind one finds out with his
   own ears and eyes, and weighs what to do about it. The tree is the arena's own to look at, a plain fluted timber column with an
   olive's crown, and in the battle a tree like any other (arena-tree.ts). Weapons can lie on any arena floor or drawn map for
   whoever finds them, with magazines or without (floor-arms.ts), and men look for them, remember them, and go for what is worth
   the walk (seek-arms.ts). And on every map a man behind something comes up over it no higher than his eye and his gun need, and
   what shows of him over it can be seen (come-up.ts). Marks of the mind: 'lostcover', 'seeks', 'comesup'. See
   UPDATE-QUARTERS-7424.md and test-quarters-7424.cjs. */
/* Borrowed light 7.425: three lamps light what they should, all through the one beam model. A searchlight laid on low cloud lights
   the ground under it: what the cloud sends back of its lumens by two streams, as from a little over the cloud's base
   (cloud-light.ts; sky-glow.ts decksOver says what cloud there is). Whoever leads the men by the lamp has it laid there when his
   own side gains more by it than the other (searchlight.ts). The lamps behind a vehicle are two more rows of beams.ts, lit by its
   driver's feet, and one who drives with no lamps goes no faster than he can stop in what he sees (traffic.ts, driver.ts). The
   street's lamps are mirrored in a wet road, whose film is as bright as the lighting engineers' class for rain (gl-core.ts
   streetShine, wetFace). A battle by day is the same to the last figure. S.cloudLightModel.on, S.streetShineModel={on:false} and
   S.trafficModel.lamps.on are the switches. See UPDATE-BORROWEDLIGHT-7425.md and test-borrowedlight-7425.cjs. */
/* Out of the corner of his eye 7.426: how far a man sees to the side of the way he looks is asked of the one law of sight (eyesight.ts
   aside; senses.ts sideRange), where it was a share set by hand and the same by any light. Sharpness fails to the side and light does not:
   at noon a still man 60 degrees off is found at 156 m and was at 301, by a full moon at 131 and was at 136, by starlight at 44 and was at
   33. What moves is caught from further than what stands (262 m at noon), and a flash by night is a point of light. A hull, a crewman's
   eye, goggles and a lamp in his face go by the same law. And a house on lamps of its own has lit rooms (strongpoints.ts). Straight ahead
   nothing has changed. S.sideSightModel={on:false} is the switch. See UPDATE-CORNEREYE-7426.md and test-cornereye-7426.cjs. */
const EDITION='7.426';
window.CINDERLINE_EDITION=EDITION;
function show(folder     ){
 /* The interface shell (ui-shell.js) draws its own brand in the header; the page's original one is
    hidden under it. The tag goes beside whichever is on show. */
 const brand=document.querySelector('.ui-brand')||document.querySelector('header .brand');
 if(!brand)return;
 let tag     =document.querySelector('#editionTag');
 if(!tag){tag=document.createElement('span');tag.id='editionTag';tag.className='edition-tag';brand.after(tag);}
 tag.textContent='v'+EDITION+(folder?' · '+folder:'');
 tag.title='Edition '+EDITION+(folder?', served from the folder "'+folder+'"':'')+'. Click for what is new (notes.js).';
}
/* Its own class: the theme hides the header's other tags. */
const css=document.createElement('style');
css.textContent='#editionTag{display:inline-block;margin-left:10px;padding:1px 6px;border:1px solid #9aa7ad66;border-radius:3px;font-size:9px;font-weight:normal;letter-spacing:1px;color:#7d8b92;white-space:nowrap;text-transform:none}';
document.head.append(css);
const local=location.protocol==='file:'?decodeURIComponent(location.pathname).split('/').slice(-2,-1)[0]:null;
show(local);
/* The last script: the interface is built and the opening battle chosen, so the page can be shown
   (index.html hides it while it loads, so nobody sees the default battle and the old layout flash up
   before the random skirmish and the current interface replace them). */
document.documentElement.classList.remove('booting');
if(location.protocol.startsWith('http'))fetch('/__cinderline',{cache:'no-store'}).then(r=>r.ok?r.json():null)
 .then(j=>{if(j&&j.folder)show(j.folder.split(/[\\/]/).pop());}).catch(()=>{});
})();
