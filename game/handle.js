/* GENERATED from src/handle.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Heave (piece B) — hands on things.

   A man can now take a loose thing (things.ts) in his hands, carry it, put it down and throw it, as acts of his body
   timed by the battle's own hands (hands.js), and the thing is the same body all the while: lifted, it hangs on his hands;
   carried, its weight is his load; put down, it is let go where his hands set it and settles; thrown, it leaves his
   hands at the speed his arms gave it.

     THE ACTS      lift: his rifle let go onto its sling, a bend or a kneel by how low the thing lies, both hands to it, the
                   grip, and the lift, which a heavy thing slows by what his shoulders can give it (hands.js reachA: a 30 kg
                   crate comes up at a third of the speed of a rifle). put: lowered to where it goes (the ground, a lorry's
                   bed, a course of sandbags), let go, his rifle taken up again. throw: the swing and the release.
     THE HOLD      A thing in his hands is a body on a spring to the place his hands hold it (his arms: 2.2 Hz with the
                   thing's mass on them, damped at 0.8 of critical; its attitude the same at 2 Hz), so it swings with his
                   stride and bumps what it meets; where it goes as he carries it depends on how he carries it: across his
                   chest in both hands (a crate, a carton, a chair), on his shoulder (a sandbag), at his side in one hand
                   (a jerrycan, an ammunition box). What it weighs is what his legs carry (locomotion.js loadOf): his
                   push-off, his top speed and getting up all fall with it, and he tires by it.
     A THROW       The thing leaves his hands at v = sqrt(2 W / (m + m_a)): W the work his arms put into the swing, held to
                   what his hands' force does over the swing (300 N over 0.7 m, two hands, EST) and his arm's own top
                   (250 J, EST, scaled by his strength), m_a the arm's own share of the motion (1.2 kg, EST). So a grenade's
                   0.4 kg goes at 16 m/s, a 17 kg sandbag at 4.8, a 30 kg crate at 3.7.
     WHAT HE CAN   A thing heavier than he can lift (50 kg for the standard man, by his strength) is not lifted; a full drum
                   is rolled, not carried (later).
     THE HAUL      A task: go to the thing, lift it, carry it to a place, put it down there; under fire he lets it fall
                   and fights. The sandbag works and a lorry's unloading use it (sandbags.ts, stow.ts).

   S.handleModel.on false: no act starts, nothing is held. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const TH = S.thingsModel, HM = S.handlingModel;
  if (!TH || !HM || !HM.registerAct) return;
  const sqrt = Math.sqrt, abs = Math.abs;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const dist = (a     , b     ) => Math.hypot(a.x - b.x, a.y - b.y);

  const HB      = {
    on: true,
    /* the hold: his arms' spring with the thing's mass on it (Hz, share of critical), and its turn's */
    hold: { f: 2.2, zeta: 0.8, fr: 2.0, zr: 0.8, most: 1200, gap: 0.15, tear: 0.3, blend: 0.6 },
    /* kg a man of the standard's strength lifts off the ground, two hands (EST) */
    lift: 50,
    /* the throw: his hands' force over the swing (N, two hands; one hand 0.6 of it), the swing's length (m), his arm's top
       work (J), the arm's own share of the motion (kg) (EST) */
    throw: { F: 300, d: 0.7, W: 250, ma: 1.2, one: 0.6 },
    /* (Iron 7.72) the overarm throw of a thing light enough for one hand (to `max` kg): the whole body's swing to the hand,
       as a grenade is thrown. W the work it puts into the thing and the hand together (J) and ma the hand's own share of
       the motion (kg), for the standard man: they give the battle's grenades the speeds grenades.js always had for him
       (0.4 kg 20 m/s, 0.54 kg 18.5), so the law is the battle's own, written once (EST) */
    over: { W: 170, ma: 0.45, max: 2.5 },
    /* m: he reaches a thing from this far beyond its own size */
    reach: 0.75,
    /* where his hands hold a thing as he carries it, by how he carries it: in his own frame (forward, left, up) from his
       feet, for the standard man; the thing's own turn there (its x along his: 0 forward, PI/2 across) */
    carry: {
      arms: { at: [0.38, 0, 1.0], yaw: Math.PI / 2 },
      shoulder: { at: [0.02, -0.17, 1.47], yaw: 0 },
      hand: { at: [0.04, -0.27, 0.66], yaw: 0, hang: true },
      /* (Heavy things) a sack in each hand, by its neck at his side: the right as `hand`, the left its mirror */
      handL: { at: [0.04, 0.27, 0.66], yaw: 0, hang: true },
      /* (Heavy things) his end of a thing two men carry: before him, at his hands with his arms down and a little bent */
      end: { at: [0.42, 0, 0.78], yaw: 0 },
    },
    /* (Heavy things) two men to a thing: what the pair lifts (each his own strength's 50 kg, less a tenth for the two not
       pulling quite together: EST), how far a mate is called from, how near his end he must be to take it */
    /* (Heavy things) two men to one thing: what each lifts of his own most when two lift together (EST), how far a mate
       is called from (m), how near his end he must stand to lift (m), his arms' reach along it (m), the pull he stands
       for and how far he steps for a pull (N, N a metre) */
    pair: { share: 0.9, call: 20, at: 0.7, reach: [0.3, 0.62], feel: 60, give: 700 },
    /* (Heavy things) a drum walked on its rim: his hands' place for the top rim, toward the drum and at his waist (m), the
       spin his hands give it to roll and not slide (per s), the most turn they put on it (N m: his pull at its rim), and
       the fastest they turn it, hand over hand round its rim (rad/s: EST a stroke of 0.3 m of rim in half a second;
       1.8 rolls a 200-litre drum at 0.53 m/s, and he walks it no faster) */
    rim: { out: 0.33, up: 0.8, spin: 40, most: 350, couple: 1000, tilt: 0.44, back: 0.6, turn: 1.8 },
    /* (Heavy things) kg a man carries hung from one hand for a short way (a sandbag by its neck: EST, his grip's endurance) */
    oneHand: 25,
    /* (How to carry anything 7.220) s: a thing let go from his hands passes through him while he steps back from it */
    leftFor: 0.6,
    /* (Make way 7.227) rad/s: the fastest a thing held turns with him */
    turn: 3,
    /* (Alone 7.254) HOW HARD A LOAD IS, one law for a man alone or in a team (grasp.ts reads these): his share over what he
       lifts now (`lift` by his strength, `pair.share` of it lifting with others, less `tired` of it at the end of the
       whole of him: effort.ts's fatigue, EST). To `easy` of his best he takes it on without straining; past it, it is a
       struggle (EST: lifters brace and hold their breath from about three quarters of their best). */
    easy: 0.7, tired: 0.3,
    /* THE LIFT'S SPEED BY ITS LOAD: the speed of a lift falls in a straight line with the share of his best it asks, to
       `atBest` of its unloaded speed at his best (the load-velocity line of strength training, Gonzalez-Badillo and
       Sanchez-Medina 2010 [verify]); to `from` of his best he lifts at his own pace. A lift from low down is his whole
       body's and goes no faster than the line (hands.ts finish: a step's lineK); his arms' own stroke no faster than his
       shoulders let it, as before (reachA). Whichever is the slower. */
    speed: { from: 0.5, atBest: 0.2 },
    /* up and carried, he bears this much more than he lifts off the ground (EST: legs straight and back upright, the lever
       from the floor gone) */
    bear: 1.3,
    /* THE HOLD'S ENDURANCE: a hold kept up at a share f of its best lasts T(f) minutes, -1.5 + 2.1/f - 0.6/f^2 + 0.1/f^3
       (Rohmert 1960's curve, for f over `from`; under it a hold is kept up for good); what it has left falls as it is
       spent, to the very share it bears when it is all spent. It comes back with the hands free, `back` seconds to a
       third (EST: the forearm's quick recovery). A man sets it down when what his hold can give is no more than `margin`
       times what he bears (EST: he feels it going, with a stride's jolt still in hand), and takes it up again under
       `rested` of it spent, or after `most` seconds (EST) */
    endure: { from: 0.15, back: 40, margin: 1.3, rested: 0.25, most: 90 },
    /* what one hand holds by each kind of hold (N, EST: grasp.ts's holds); a thing on his shoulder rests on his bones and
       does not spend his hold, nor a drum walked on its rim, whose weight is on the ground */
    grip: { wrap: 440, pinch: 260, edge: 250, under: 400, hug: 200 },
    /* a lift that has not brought it a hand's breadth off where it lay by its end is given up (m), and he does not try that
       thing again for so long (s, EST: until he has had his rest and thought again) */
    rose: 0.12, again: 120,
    /* (Braced 7.254) HIS LEAN UNDER A LOAD: settled over `tau` seconds (EST: his balance taking up a load), at most `most`
       (the sine of it, about 17 degrees, EST: past that he steps to it); the drawing lets his knees down by `sink` metres
       at his best, from `from` of it (EST: men carry a heavy load with softer knees) */
    brace: { tau: 0.35, most: 0.3, sink: 0.05, from: 0.4 },
    stats: { lifts: 0, puts: 0, throws: 0, drops: 0, refused: 0, hauls: 0, haulsDone: 0, haulsLeft: 0 },
  };
  S.handleModel = HB;

  /* ---- the sites his hands go to (hands.js's table, in the standard man's frame: forward, left, up, from a joint) ---- */
  const NEW_SITES                        = {
    carry: ['chest', 0.36, -0.2, -0.42],      // the right hand under a crate's end at his belly; the left mirrors it
    carryL: ['chest', 0.36, 0.2, -0.42],
    shoulderT: ['shR', 0.06, 0.02, 0.14],      // the right hand over a sack on his right shoulder
    hangT: ['hipR', 0.04, -0.17, -0.25],       // the right hand down at his side on a can's handle
    /* (Heavy things) the left hand down at his left side, on the neck of a second sack (the right's mirror) */
    hangTL: ['hipL', 0.04, 0.17, -0.25],
  };
  {
    const SITE = S.handsSites;
    for (const k in NEW_SITES) {
      HM.sites[k] = NEW_SITES[k];
      const s = NEW_SITES[k], j = HM.joint0[s[0]];
      if (SITE && j) SITE[k] = [j[0] + s[1], j[1] + s[2], j[2] + s[3]];
    }
  }
  /* how a kind is carried: its hands' site (right, left), its hold, two hands or one */
  function modeOf(t     )      {
    const c = t.K.carry;
    /* (How to carry anything 7.220) a thing carried by its plan (grasp.ts): one hand, the shoulder, his arms, or a team's place */
    if (c === 'plan' && HB.planMode) { const r = HB.planMode(t); if (r) return r; }
    if (c === 'shoulder') return { key: 'shoulder', R: 'shoulderT', L: 'side', two: false };
    if (c === 'hand') return { key: 'hand', R: 'hangT', L: 'side', two: false };
    if (c === 'pair') return { key: 'end', R: 'ground', L: 'ground', two: true };
    return { key: 'arms', R: 'carry', L: 'carryL', two: true };
  }
  /* (Heavy things) A thing two men carry: one made for two (the heavy crate); or any box too heavy for one man and not too
     heavy for two, long enough to have two ends to hold (a crate standing in a battle is as heavy as its own box: a big
     one is two men's). */
  function pairable(sim     , u     , t     )          {
    if (!t || t.K.carry === 'gun') return false;
    /* (How to carry anything 7.220) a thing with a plan goes to as many men as its plan wants (grasp.ts teamCarryTo) */
    if (t.K.carry === 'plan') return false;
    if (t.K.carry === 'pair') return true;
    /* (Loading the line 7.220) a drum too heavy for one man and light enough for two (a part-full one) is carried between
       two men, each at his side of it; a full one (185 kg) is walked on its rim */
    if (t.K.carry === 'roll') { const b0 = sim.bodyOf ? sim.bodyOf(u) : null, s0 = b0 && b0.strength && b0.strength.index || 1; return t.m > HB.lift * s0 * 0.8 && t.m <= 2 * HB.pair.share * HB.lift * s0; }
    if (t.K.shape !== 'box' || t.l < 0.6) return false;
    const b = sim.bodyOf ? sim.bodyOf(u) : null, str = b && b.strength && b.strength.index || 1;
    return t.m > HB.lift * str && t.m <= 2 * HB.pair.share * HB.lift * str;
  }
  function canLift(sim     , u     , t     )          {
    if (!t || t.held || t.K.carry === 'gun' || t.K.carry === 'pair') return false;
    /* (Alone 7.254) he has tried it and it would not come up: not again until he has rested */
    if (u.couldNot && u.couldNot.id === t.id && sim && sim.time - u.couldNot.at < HB.again) return false;
    /* (How to carry anything 7.220) a thing he has looked over: his own plan for it says whether one man can (grasp.ts) */
    if (t.K.carry === 'plan') return !!(HB.planSolo && HB.planSolo(sim, u, t));
    const b = sim.bodyOf ? sim.bodyOf(u) : null, str = b && b.strength && b.strength.index || 1;
    /* (Loading the line 7.220) a drum light enough (an empty one, 18 kg) is taken up in his arms, hugged */
    if (t.K.carry === 'roll') return t.m <= HB.lift * str * 0.8;
    return t.m <= HB.lift * str;
  }

  /* ---- (Alone 7.254) what he can give, and the work's voice: one law for a man alone or in a team (grasp.ts) ---------- */

  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('couldNot', 'braceBack', 'braceSide', '_lf', '_ls', '_lmT');
  function strOf(sim     , u     )         { const b = sim && sim.bodyOf ? sim.bodyOf(u) : null; return b && b.strength && b.strength.index || 1; }
  /* what he lifts now (N): his best by his strength, `share` of it with others, less as the whole of him tires */
  function liftNow(u     , share        , str        )         { return HB.lift * share * str * TH.g * (1 - HB.tired * clamp(u.fatigue || 0, 0, 1)); }
  /* the load-velocity line: how much longer a lift at share e of his best takes than one at his own pace */
  const vOf = (e        ) => 1 - (1 - HB.speed.atBest) * Math.min(e, 0.98);
  function lineK(e        )         { return Math.max(1, vOf(HB.speed.from) / vOf(e)); }
  HB.strOf = strOf; HB.liftNow = liftNow; HB.lineK = lineK;
  /* A HOLD KEPT UP SPENDS ITSELF: at a share f of its best (Fs of cap), what it has goes in T(f) (Rohmert's curve,
     minutes); what it can give falls as it goes, to the very share it bears when it is all spent, so a hold kept to the end
     gives way under its load by the hold's own rule (more than it can give, a moment on: torn). Returns what it can give
     now (N). */
  const spentOf = (sim     )           => sim._holdSpent || (sim._holdSpent = new Set());
  function holdTire(sim     , u     , Fs        , cap        , h        )         {
    const E = HB.endure, f = Fs / Math.max(1, cap);
    if (f > E.from) {
      const T = 60 * Math.max(0.05, -1.5 + 2.1 / f - 0.6 / (f * f) + 0.1 / (f * f * f));
      u.holdSpent = (u.holdSpent || 0) + h / T;
      u.holdAt = sim.time;
      spentOf(sim).add(u);
    }
    return cap * (1 - (1 - Math.min(f, 1)) * Math.min(1, u.holdSpent || 0));
  }
  /* hands free (or a hold under its `from`): it comes back, a third left after `back` seconds */
  function holdsBack(sim     , dt        )       {
    const L = spentOf(sim), k = Math.exp(-dt / HB.endure.back);
    for (const u of L) {
      if (sim.time - (u.holdAt || -1e9) < 0.1) continue;
      u.strainNow = 0;
      u.holdSpent = (u.holdSpent || 0) * k;
      if (u.holdSpent < 0.01 || !u.alive) { u.holdSpent = 0; L.delete(u); }
    }
  }
  HB.holdTire = holdTire; HB.holdsBack = holdsBack;
  /* a man's own hold on a thing he carries alone: its cap by how he holds it (the plan's grips; both hands under it in his
     arms; one hand by its handle or its neck), 0 where it does not spend his hold (on his shoulder, on its rim) */
  function holdCapOf(t     , C     )         {
    const pl = t.plan, G = HB.grip;
    if (pl && pl.n === 1 && pl.stations && pl.stations[0]) { const st = pl.stations[0]; return st.kinds && st.kinds.every((k        ) => k === 'rest') ? 0 : st.cap || 0; }
    if (C.mode === 'hand' || C.mode === 'handL') return G.wrap;
    if (C.mode === 'arms') return 2 * G.under;
    return 0;
  }
  /* what his hold on t can give now (N, Infinity where it is not spent), spending it by Rohmert while it bears: once a
     substep for both hands (a sack in each: the harder-pressed hand's share; the other's call reads what that left) */
  function holdOn(sim     , u     , t     , C     , h        )         {
    const cap = holdCapOf(t, C) * (C.str || 1), W = t.m * TH.g;
    if (!(cap > 0)) return Infinity;
    const f = Math.min(1, W / cap), other = C === u.carry ? u.carry2 : C === u.carry2 ? u.carry : null;
    if (!(C === u.carry2 && other && other.t)) {
      let Fs = W, capS = cap;
      if (other && other.t) { const c2 = holdCapOf(other.t, other) * (other.str || 1), W2 = other.t.m * TH.g; if (c2 > 0 && W2 / c2 > f) { Fs = W2; capS = c2; } }
      holdTire(sim, u, Fs, capS, h);
    }
    return cap * (1 - (1 - f) * Math.min(1, u.holdSpent || 0));
  }
  /* THE WORK'S VOICE: an effort past his own line (cry.ts P.effortLine) is heard. His lift: e, the share of his best lift
     now it asks; a grunt as it goes, or a groan held through it where it grinds (`slow`: the lift half again as long as an
     easy one). Under it (carrying): breath blown hard at each breath he takes (his breaths a minute by the body's own law,
     body.ts S.breathRate) while he strains past his line or breathes as hard as heavy work makes a man (26 a minute: EST);
     a groan when his hold is going (within a quarter of the margin he sets it down at). Resting: the breath while it is
     hard. rec keeps his voice's times and whether he has strained (hard: the breath let go when it is down). */
  const spread = (u     , k        ) => ((Math.imul((u.id | 0) ^ (k * 40503), 2654435761) >>> 0) % 1000) / 1000;
  HB.voiceLift = function (sim     , u     , e        , slow        , rec     )          {
    if (!sim.effortVoice || !sim.effortLine) return false;
    const line = sim.effortLine(u);
    if (e < line) return false;
    const push = 0.4 + 0.6 * clamp((e - line) / Math.max(0.05, 1 - line), 0, 1);
    if (sim.effortVoice(u, slow > 1.5 ? 'strain' : 'grunt', push)) { if (rec) rec.hard = true; return true; }
    return false;
  };
  HB.voiceWork = function (sim     , u     , rec     , carrying         )       {
    if (!sim.effortVoice || !sim.effortLine || sim.time < (rec.vNext || 0)) return;
    const line = sim.effortLine(u), e = carrying ? (u.strainNow || 0) : 0, rr = S.breathRate ? S.breathRate(u) : 13;
    const near = HB.endure.margin * 1.25, going = carrying && (rec.left || 9) < near;
    let kind = '', push = 0;
    if (going) { kind = 'strain'; push = 0.5 + 0.5 * clamp((near - rec.left) / 0.5, 0, 1); }
    else if (e >= line || rr >= 26) { kind = 'breath'; push = clamp(Math.max(e, (rr - 13) / 31), 0.3, 1); }
    if (!kind) return;
    rec.vN = (rec.vN || 0) + 1;
    if (sim.effortVoice(u, kind, push)) { if (carrying) rec.hard = true; rec.vNext = sim.time + (kind === 'strain' ? 3.5 : 60 / rr) * (0.85 + 0.3 * spread(u, rec.vN)); }
  };
  /* the men carrying something alone (their voice, a step at a time: the system 'holds' below) */
  const carriersOf = (sim     )           => sim._carriers || (sim._carriers = new Set());
  /* (Braced 7.254) HIS LEAN UNDER IT. A load held up before him or at his side is a weight off the line of his feet, and a
     man keeps the two of them, himself and it, over his feet by leaning away from it: the moment of what his hands hold up
     about his feet (the force times how far out it is: mf ahead of him, ms to his left, N m) is matched by his own weight's,
     M g h sin(lean), with M his body and what he wears and h his middle's height over his feet (0.56 of his stature). So
     sin(lean) = mf / (M g h): back from a load before him, and aside, away from a load at one side. Settled over brace.tau,
     never past brace.most. A thing he carries alone is held where his leaning body holds it (carryAt), so the load comes
     back with him and the lean settles where both balance: sin = m d / (M h + m z) for a load m held d out at height z. The
     drawing leans him so (ragdoll.ts bracePose). The men leaning: sim._leaning (his moments in u._lf, _ls at u._lmT). */
  const leaningOf = (sim     )           => sim._leaning || (sim._leaning = new Set());
  HB.leaningOf = leaningOf;
  function leanStep(sim     , u     , dt        , mf        , ms        )       {
    const b = sim.bodyOf ? sim.bodyOf(u) : null, kit = S.outfitKg ? +S.outfitKg(u, sim) || 0 : 0, BR = HB.brace;
    const M = ((b && b.mass) || 80) + kit, R = M * TH.g * 0.56 * ((b && b.stature) || 1.75);
    const th = Math.asin(clamp(mf / R, -BR.most, BR.most)), ph = Math.asin(clamp(-ms / R, -BR.most, BR.most)), k = 1 - Math.exp(-dt / BR.tau);
    u.braceBack = (u.braceBack || 0) + (th - (u.braceBack || 0)) * k;
    u.braceSide = (u.braceSide || 0) + (ph - (u.braceSide || 0)) * k;
  }

  /* ---- the acts ---------------------------------------------------------------------------------------------------- */

  /* (Tailgate 7.58) what his feet stand on: the ground, or the floor of the lorry bed he works in (unload.ts u.inBed: its
     height there in the world, as the lorry lies) */
  function footOf(sim     , u     )         {
    if (u.inBed && u.inBed.footZ != null) return u.inBed.footZ;
    return sim.heightAt ? sim.heightAt(u.x, u.y) : 0;
  }
  HB.footOf = footOf;
  /* Lift: his rifle onto its sling, the bend or the kneel, both hands to it, the grip, the lift. */
  function planLift(sim     , u     , m     , arg     , A     )               {
    const t = arg.thing;
    if (!t || !canLift(sim, u, t)) { HB.stats.refused++; return null; }
    const steps        = [], md = modeOf(t);
    const [r, l, gun] = A.lead(u, m, steps);
    /* how low it lies: its top over the ground under his feet */
    let top = -Infinity;
    for (let i = 0; i < t.n; i++) { const p = TH.api.world(t, i); top = Math.max(top, p[2]); }
    const g0 = footOf(sim, u), rise = top - g0;
    const low = rise < 0.45 ? 1 : rise < 0.95 ? 0.5 : 0;
    if (low > 0) steps.push(A.kstep('stoop', A.bodyT(u, m, low >= 1 ? 'kneel' : 'bend'), [r, r], [l, l], [gun, gun], { body: true, stoop0: 0, stoop: low }));
    const item = { kind: 'thing', id: t.id, kg: t.m, n: 1, two: md.two };
    const g = A.motor2(m, r, 'ground', A.T().ground);
    steps.push(A.kstep('reach', g.T, [r, 'ground'], [l, md.two ? 'ground' : l], [gun, gun], { look: true, stoop0: low, stoop: low }));
    steps.push(A.kstep('grip', HM.grasp + g.n * HM.correct, ['ground', 'ground'], [md.two ? 'ground' : l, md.two ? 'ground' : l], [gun, gun],
      { look: true, n: g.n, e: g.e, item, stoop0: low, stoop: low, fx: 'thingGrip' }));
    /* (Alone 7.254) from low down the lift is his whole body's: no faster than the load-velocity line at the share of his
       best lift now that it asks (hands.ts finish: lineK) */
    const e = t.m * TH.g / Math.max(1, liftNow(u, 1, strOf(sim, u)));
    steps.push(A.kstep('lift', A.motor2(m, 'ground', md.R).T + (low > 0 ? A.K().rise : 0), ['ground', md.R], [md.two ? 'ground' : l, md.L], [gun, gun],
      { item, stoop0: low, stoop: 0, fx: 'thingLifted', lineK: low > 0 ? lineK(e) : 1, e }));
    return steps;
  }
  /* Put: lowered to where it goes, let go, up again, his rifle taken up. */
  function planPut(sim     , u     , m     , arg     , A     )               {
    /* (Heavy things) the thing the act names, in either hand; else the one in his right (or both) */
    const C = arg && arg.thing ? carryOf(u, arg.thing) : u.carry;
    if (!C || !C.t) return null;
    const t = C.t, md = C.mode === 'handL' ? { key: 'handL', R: u.carry && u.carry !== C ? 'hangT' : 'side', L: 'hangTL', two: false } : C.mode === 'hand' ? { key: 'hand', R: 'hangT', L: u.carry2 ? 'hangTL' : 'side', two: false } : modeOf(t), steps        = [], gun = A.held(u).long === 'hand' ? 'hold' : A.held(u).long;
    const at = arg.at || { x: u.x + DM.cos(u.angle || 0) * 0.6, y: u.y + DM.sin(u.angle || 0) * 0.6 };
    const g0 = footOf(sim, u), z = at.z != null ? at.z : (sim.heightAt ? sim.heightAt(at.x, at.y) : 0);
    const rise = z - g0;
    const low = rise < 0.35 ? 1 : rise < 0.85 ? 0.5 : 0;
    const item = { kind: 'thing', id: t.id, kg: t.m, n: 1, two: md.two };
    const d = A.motor2(m, md.R, 'ground', A.T().ground);
    steps.push(A.kstep('lower', d.T + (low > 0 ? A.bodyT(u, m, low >= 1 ? 'kneel' : 'bend') : 0), [md.R, 'ground'], [md.L, md.two ? 'ground' : md.L], [gun, gun],
      { item, stoop0: 0, stoop: low, look: true }));
    steps.push(A.kstep('set', HM.grasp + 0.25 + d.n * HM.correct, ['ground', 'ground'], [md.two ? 'ground' : md.L, md.two ? 'ground' : md.L], [gun, gun],
      { item, stoop0: low, stoop: low, look: true, n: d.n, e: d.e, fx: 'thingSet' }));
    steps.push(A.kstep('up', low > 0 ? A.K().rise : 0.15, ['ground', 'side'], [md.two ? 'ground' : md.L, 'side'], [gun, gun], { body: low > 0, stoop0: low, stoop: 0 }));
    A.mount(m, steps, 'side', gun);
    if (arg) arg.was = t;   // (what it was, for his hands coming off it once it is no longer his: the drawing)
    return steps;
  }
  /* Throw: back, and the swing, and it goes at its end. (The throw 7.205) With the throwing body on (throwing.ts), the
     whole body's throw: its wind-up, the drive to the moment it leaves his hand, his follow-through and his recovery, each
     as long as the chain makes it; the thing carried on his hands' path all the while (holdForce) and let go at the
     chain's moment with the chain's velocity. */
  function planThrow(sim     , u     , m     , arg     , A     )               {
    const C = u.carry;
    if (!C || !C.t) return null;
    const t = C.t, md = modeOf(t), steps        = [], gun = A.held(u).long === 'hand' ? 'hold' : A.held(u).long;
    const item = { kind: 'thing', id: t.id, kg: t.m, n: 1, two: md.two };
    const TC = S.throwModel;
    if (TC && TC.on && !u.carry2 && C.mode !== 'end' && C.mode !== 'rim') {
      const to = arg.toward || { x: u.x + DM.cos(u.angle || 0) * 3, y: u.y + DM.sin(u.angle || 0) * 3 };
      const pl = arg.plan || (arg.plan = TC.plan(sim, u, t, to, { style: arg.style }));
      const W = pl.W, two = pl.st.hands === 2, Ls = two ? 'ground' : 'side';
      /* (Small things in the hand) a throw with its own frame (throw-hands.ts) keeps the chain's own times (quick hands made the act
         end before the thing had left them), and a man whose hands are out on their own has no rifle to take up after it */
      const own = pl.own ? { own: true } : {};
      steps.push(A.kstep('wind', W.tWind, ['ground', 'ground'], [Ls, Ls], [gun, gun], { item, ...own }));
      steps.push(A.kstep('drive', W.tRel - W.tWind, ['ground', 'ground'], [Ls, Ls], [gun, gun], { item, fx: 'thingThrown', ...own }));
      steps.push(A.kstep('follow', W.tFollow - W.tRel, ['ground', 'side'], [Ls, 'side'], [gun, gun], { ...own }));
      steps.push(A.kstep('back', W.tEnd - W.tFollow, ['side', 'side'], ['side', 'side'], [gun, gun], { ...own }));
      if (!arg.bare) A.mount(m, steps, 'side', gun);
      return steps;
    }
    const back = md.two ? 'compress' : 'over';
    steps.push(A.kstep('wind', A.motor2(m, md.R, back).T, [md.R, back], [md.L, md.two ? 'compress' : md.L], [gun, gun], { item }));
    steps.push(A.kstep('swing', 0.18, [back, 'eye'], [md.two ? 'compress' : md.L, md.two ? 'eye' : md.L], [gun, gun], { item, fx: 'thingThrown' }));
    steps.push(A.kstep('follow', 0.25, ['eye', 'side'], [md.two ? 'eye' : md.L, 'side'], [gun, gun], {}));
    A.mount(m, steps, 'side', gun);
    return steps;
  }
  /* (Heavy things) Lift a second sack: the first down from his shoulder into his right hand, the bend or the kneel, his left
     hand to the second's neck, the grip, up; his rifle stays on its sling. */
  function planLift2(sim     , u     , m     , arg     , A     )               {
    const t = arg.thing;
    if (!t || !canLift2(sim, u, t)) { HB.stats.refused++; return null; }
    const steps        = [];
    let top = -Infinity;
    for (let i = 0; i < t.n; i++) { const p = TH.api.world(t, i); top = Math.max(top, p[2]); }
    const rise = top - footOf(sim, u), low = rise < 0.45 ? 1 : rise < 0.95 ? 0.5 : 0, gun = A.held(u).long === 'hand' ? 'hold' : A.held(u).long;
    const item = { kind: 'thing', id: t.id, kg: t.m, n: 1, two: false };
    /* (Alone 7.254) the second comes up with the first still in his other hand: his body lifts both */
    const e2 = (t.m + (u.carry && u.carry.t ? u.carry.t.m : 0)) * TH.g / Math.max(1, liftNow(u, 1, strOf(sim, u)));
    if (u.carry && u.carry.mode === 'hand') steps.push(A.kstep('shift', 0.45, ['shoulderT', 'hangT'], ['side', 'side'], [gun, gun], { look: false }));
    if (low > 0) steps.push(A.kstep('stoop', A.bodyT(u, m, low >= 1 ? 'kneel' : 'bend'), ['hangT', 'hangT'], ['side', 'side'], [gun, gun], { body: true, stoop0: 0, stoop: low }));
    const g = A.motor2(m, 'side', 'ground', A.T().ground);
    steps.push(A.kstep('reach', g.T, ['hangT', 'hangT'], ['side', 'ground'], [gun, gun], { look: true, stoop0: low, stoop: low }));
    steps.push(A.kstep('grip', HM.grasp + g.n * HM.correct, ['hangT', 'hangT'], ['ground', 'ground'], [gun, gun], { look: true, n: g.n, e: g.e, item, stoop0: low, stoop: low, fx: 'thing2Grip' }));
    steps.push(A.kstep('lift', A.motor2(m, 'ground', 'hangTL').T + (low > 0 ? A.K().rise : 0), ['hangT', 'hangT'], ['ground', 'hangTL'], [gun, gun], { item, stoop0: low, stoop: 0, fx: 'thing2Lifted', lineK: low > 0 ? lineK(e2) : 1, e: e2 }));
    return steps;
  }
  /* (Heavy things) a second sack for his other hand: one in his hands already, both carried by a hand (sacks), each within
     what one hand holds, and the two within what he lifts */
  function canLift2(sim     , u     , t     )          {
    const C = u && u.carry;
    if (!C || !C.t || u.carry2 || !t || t.held || t === C.t) return false;
    if (t.K.carry !== 'shoulder' || C.t.K.carry !== 'shoulder') return false;
    const b = sim.bodyOf ? sim.bodyOf(u) : null, str = b && b.strength && b.strength.index || 1;
    return t.m <= HB.oneHand * str && C.t.m <= HB.oneHand * str && t.m + C.t.m <= HB.lift * str;
  }
  HB.canLift2 = canLift2;
  HM.registerAct('lift2', planLift2, 'Taking a second in his other hand');
  /* (Heavy things) His end of a two-man thing: the bend, both hands to his end, the grip, the lift together; and down. */
  function planLiftEnd(sim     , u     , m     , arg     , A     )               {
    const t = arg.thing;
    if (!t || u.carry) { HB.stats.refused++; return null; }
    const steps        = [], [r, l, gun] = A.lead(u, m, steps);
    steps.push(A.kstep('stoop', A.bodyT(u, m, 'bend'), [r, r], [l, l], [gun, gun], { body: true, stoop0: 0, stoop: 0.5 }));
    const item = { kind: 'thing', id: t.id, kg: t.m / 2, n: 1, two: true };
    const g = A.motor2(m, r, 'ground', A.T().ground);
    steps.push(A.kstep('reach', g.T, [r, 'ground'], [l, 'ground'], [gun, gun], { look: true, stoop0: 0.5, stoop: 0.5 }));
    steps.push(A.kstep('grip', HM.grasp + g.n * HM.correct, ['ground', 'ground'], ['ground', 'ground'], [gun, gun], { look: true, n: g.n, e: g.e, item, stoop0: 0.5, stoop: 0.5, fx: 'endGrip' }));
    steps.push(A.kstep('lift', A.K().rise + 0.3, ['ground', 'ground'], ['ground', 'ground'], [gun, gun], { item, stoop0: 0.5, stoop: 0 }));
    return steps;
  }
  function planPutEnd(sim     , u     , m     , arg     , A     )               {
    const C = u.carry;
    if (!C || C.mode !== 'end') return null;
    const steps        = [], gun = A.held(u).long === 'hand' ? 'hold' : A.held(u).long, item = { kind: 'thing', id: C.t.id, kg: C.t.m / 2, n: 1, two: true };
    /* down at a heavy thing's pace: his half of 80 kg let down over his bend and half a second more (EST) */
    steps.push(A.kstep('lower', A.bodyT(u, m, 'bend') + 0.5, ['ground', 'ground'], ['ground', 'ground'], [gun, gun], { item, stoop0: 0, stoop: 0.5, look: true }));
    steps.push(A.kstep('set', HM.grasp + 0.25, ['ground', 'ground'], ['ground', 'ground'], [gun, gun], { item, stoop0: 0.5, stoop: 0.5, look: true, fx: 'endSet' }));
    steps.push(A.kstep('up', A.K().rise, ['ground', 'side'], ['ground', 'side'], [gun, gun], { body: true, stoop0: 0.5, stoop: 0 }));
    A.mount(m, steps, 'side', gun);
    return steps;
  }
  /* (Heavy things) Tip a drum onto its rim: his rifle onto its sling, both hands to its top rim, the grip, the pull; and
     stand it up again, over its base, and let go. */
  function planRim(sim     , u     , m     , arg     , A     )               {
    const t = arg.thing;
    if (!t || u.carry || t.held || t.K.carry !== 'roll') { HB.stats.refused++; return null; }
    const steps        = [], [r, l, gun] = A.lead(u, m, steps), item = { kind: 'thing', id: t.id, kg: 0, n: 1, two: true };
    const g = A.motor2(m, r, 'ground', A.T().ground);
    steps.push(A.kstep('reach', g.T, [r, 'ground'], [l, 'ground'], [gun, gun], { look: true }));
    steps.push(A.kstep('grip', HM.grasp + g.n * HM.correct, ['ground', 'ground'], ['ground', 'ground'], [gun, gun], { look: true, n: g.n, e: g.e, item, fx: 'rimGrip' }));
    steps.push(A.kstep('tip', 0.9, ['ground', 'ground'], ['ground', 'ground'], [gun, gun], { item, look: true }));
    return steps;
  }
  function planRimSet(sim     , u     , m     , arg     , A     )               {
    const C = u.carry;
    if (!C || C.mode !== 'rim') return null;
    const steps        = [], gun = A.held(u).long === 'hand' ? 'hold' : A.held(u).long, item = { kind: 'thing', id: C.t.id, kg: 0, n: 1, two: true };
    steps.push(A.kstep('right', 1.1, ['ground', 'ground'], ['ground', 'ground'], [gun, gun], { item, look: true }));
    steps.push(A.kstep('let', HM.grasp, ['ground', 'side'], ['ground', 'side'], [gun, gun], { item, fx: 'rimLet' }));
    A.mount(m, steps, 'side', gun);
    return steps;
  }
  HM.registerAct('rim', planRim, 'Tipping it onto its rim');
  HM.registerAct('rimSet', planRimSet, 'Standing it up');
  HM.registerAct('liftEnd', planLiftEnd, 'Lifting his end');
  HM.registerAct('putEnd', planPutEnd, 'Putting his end down');
  HM.registerAct('lift', planLift, 'Lifting it');
  HM.registerAct('put', planPut, 'Putting it down');
  HM.registerAct('throw', planThrow, 'Throwing it');

  /* ---- the hold ------------------------------------------------------------------------------------------------------ */

  /* Where his hands hold the thing now, and its turn there: the carry place by how he carries it; while he lifts it, from
     where it lay up to that; while he puts it down, from that down to where it goes; while he winds up to throw, back. */
  const TGT      = { x: 0, y: 0, z: 0, yaw: 0, level: true, n: null };
  /* (Braced 7.254) held where his body holds it as it leans: whatever is over his feet goes back by its height times the
     sine of his lean, and to his left by the side lean's */
  function carryAt(sim     , u     , t     , mode        )      {
    const T = carryUp(sim, u, t, mode);
    if (u.braceBack || u.braceSide) {
      const zh = T.z - footOf(sim, u), a = u.angle || 0, sb = Math.sin(u.braceBack || 0) * zh, ss = Math.sin(u.braceSide || 0) * zh;
      T.x += -DM.cos(a) * sb + DM.sin(a) * ss; T.y += -DM.sin(a) * sb - DM.cos(a) * ss;
    }
    return T;
  }
  function carryUp(sim     , u     , t     , mode        )      {
    /* (How to carry anything 7.220) carried by its plan: the plan's grips at his hands (grasp.ts) */
    if (t.plan && HB.planAt) { const r = HB.planAt(sim, u, t, mode, TGT); if (r) return r; }
    const c = HB.carry[mode] || HB.carry.arms, a = u.angle || 0, ca = DM.cos(a), sa = DM.sin(a);
    /* the battle's left-handed axes (y south): his left is a quarter turn back from his front */
    const lx = sa, ly = -ca;
    const b = sim.bodyOf ? sim.bodyOf(u) : null, k = b && b.stature ? b.stature / 1.75 : 1;
    const ph = u._ph != null ? clamp(u._ph, 0.4, 1) : 1;
    const g = footOf(sim, u);
    let z = g + c.at[2] * k * ph;
    if (c.hang) z -= t.h / 2;                                  // a can hangs from its handle
    else if (mode === 'shoulder') z += t.h / 2;                // a sack lies on the shoulder
    TGT.x = u.x + ca * c.at[0] + lx * c.at[1]; TGT.y = u.y + sa * c.at[0] + ly * c.at[1]; TGT.z = z;
    TGT.yaw = a + c.yaw; TGT.level = true; TGT.n = null;
    return TGT;
  }
  /* where a throw leaves his hands, from where he carries it: forward and up (m, EST: his arms out in front at the end of
     the swing) */
  const THROW_OUT = [0.3, 0.2];
  /* the minimum-jerk share of an act's step at t */
  function stepShare(h     , ph        , now        )         {
    const s = h.steps.find((x     ) => x.ph === ph);
    if (!s || !(s.t1 > s.t0)) return -1;
    const k = clamp((now - s.t0) / (s.t1 - s.t0), 0, 1);
    return k * k * k * (10 - 15 * k + 6 * k * k);
  }
  function holdTarget(sim     , u     , t     )      {
    const C = carryOf(u, t), T = carryAt(sim, u, t, C.mode), h = u.hands;
    if (h && h.act === 'lift' && C.from) {
      const s = stepShare(h, 'lift', sim.time);
      if (s >= 0 && s < 1) {
        const f = C.from;
        if (f.z > T.z + 0.15) {
          /* (Tailgate 7.58) taken from higher than he carries it (off a lorry's bed): drawn out to him at its own height,
             then lowered (the put's over-and-down turned round), not swept down through the bed's edge */
          const sh = Math.min(1, s / 0.6), sv = Math.max(0, (s - 0.45) / 0.55);
          T.x = f.x + (T.x - f.x) * sh; T.y = f.y + (T.y - f.y) * sh; T.z = f.z + (T.z - f.z) * sv;
        } else { T.x = f.x + (T.x - f.x) * s; T.y = f.y + (T.y - f.y) * s; T.z = f.z + (T.z - f.z) * s; }
      }
    } else if (h && h.act === 'put' && C.to && h.arg && (h.arg.thing ? h.arg.thing === t : C === u.carry)) {
      const s = stepShare(h, 'lower', sim.time), to = C.to;
      if (s >= 0 && to.above) {
        /* (Fill and lay 7.43.6) a bag going into its place in a wall: carried over its place at the height it is carried
           (a wall is a metre at most, a sack on the shoulder half a metre over that), then let straight down into it,
           not swept through the bags beside it */
        const sh = Math.min(1, s / 0.6), sv = Math.max(0, (s - 0.45) / 0.55), top = Math.max(T.z, to.z + 0.3);
        T.x += (to.x - T.x) * sh; T.y += (to.y - T.y) * sh; T.z = top + (to.z - top) * sv;
        if (to.yaw != null) T.yaw = to.yaw;
      } else if (s >= 0) { T.x += (to.x - T.x) * s; T.y += (to.y - T.y) * s; T.z += (to.z - T.z) * s; if (to.yaw != null) T.yaw = to.yaw; if (to.n) T.n = to.n; }
      if (h.steps.find((x     ) => x.ph === 'set' && sim.time >= x.t0)) { T.x = to.x; T.y = to.y; T.z = to.z; if (to.yaw != null) T.yaw = to.yaw; if (to.n) T.n = to.n; }
    } else if (!h && C.from && C.blend > 0 && sim.time - C.since < C.blend) {
      /* taken up at once (a test, the page's hand): brought up over a moment, not snatched */
      const k = (sim.time - C.since) / C.blend, s = k * k * (3 - 2 * k), f = C.from;
      T.x = f.x + (T.x - f.x) * s; T.y = f.y + (T.y - f.y) * s; T.z = f.z + (T.z - f.z) * s;
    } else if (h && h.act === 'throw') {
      /* wound back and up, then swung forward and up to where it leaves his hands, his arms out in front (Take hold 7.43.2:
         until then the swing left it wound back, half inside his own chest, and let it go there: his body stopped it) */
      const s = stepShare(h, 'wind', sim.time), w = stepShare(h, 'swing', sim.time), a = u.angle || 0;
      const back = s >= 0 ? s : 0, fwd = w >= 0 ? w : 0;
      const dx = -0.3 * back * (1 - fwd) + THROW_OUT[0] * fwd, dz = 0.25 * back * (1 - fwd) + THROW_OUT[1] * fwd;
      T.x += DM.cos(a) * dx; T.y += DM.sin(a) * dx; T.z += dz;
    }
    return T;
  }
  /* The hold, every substep of the things' step: a spring and a damper from where the thing is to where his hands hold
     it (its own mass on them), and its turn to the way it is held; past what his arms bear, it is torn from his hands. */
  /* (Heavy things) TWO MEN TO IT: each man's hands a spring and a damper at his own end (its grip, a hand's breadth in from
     the end along its length) to where his hands are, bearing his half of its weight, the force put on the thing at the
     grip: so its attitude is the two ends' (one end lifted alone, the other stays on the ground), and it goes where the two
     of them go. A man's own end torn from his hands past what his arms bear, as one man's is. Its turn about its length
     is held level by their four hands together. */
  /* (Heavy things) A man's pace, from where he has been, once a moment: whatever moved him (his legs, his act's step, a
     lorry, a test bed's hand) moved his hands with him. The walker's own velocity is only its own moves: a man moved
     any other way held his hands still in the damper, and the crate's spring pulled against his own walk until his end
     tore away. A jump past a running man's pace is a placing, not a pace. */
  function paceOf(sim     , u     , C     )           {
    if (C.lt !== sim.time) {
      const dtv = C.lt != null ? sim.time - C.lt : 0;
      if (dtv > 1e-4) { C.vx = (u.x - C.lx) / dtv; C.vy = (u.y - C.ly) / dtv; if (C.vx * C.vx + C.vy * C.vy > 64) { C.vx = 0; C.vy = 0; } }
      C.lx = u.x; C.ly = u.y; C.lt = sim.time;
    }
    return [C.vx || 0, C.vy || 0];
  }
  function pairHold(sim     , t     , h        )       {
    const H = HB.hold, w = 2 * Math.PI * H.f, half = t.m / 2, k = half * w * w, c = 2 * H.zeta * half * w;
    for (const u of [t.held, t.held2]) {
      if (!u) continue;
      const C = u.carry;
      if (!(u.alive || u.inBed) || !C || C.t !== t) { letGo(sim, u, t, null); continue; }
      const e = C.end || 1, gx = t.l / 2 - 0.05, gp = [t.px + t.R[0] * e * gx, t.py + t.R[3] * e * gx, t.pz + t.R[6] * e * gx];
      /* his hands toward his end, 0.42 m out from him at his hands' height, whichever way his body is turned (taken from
         his facing, a man turned aside by his post's arc pulled his end toward the air beside him and it was torn away) */
      const bb = sim.bodyOf ? sim.bodyOf(u) : null, kk = bb && bb.stature ? bb.stature / 1.75 : 1, ph = u._ph != null ? clamp(u._ph, 0.4, 1) : 1;
      /* his arms give: anywhere within his reach (arms bent to his chest, to straight) his end goes where the crate takes
         it, and only at either end of it do his arms pull or push (held at one length, two men walking at two paces
         pulled one rigid spring against the other and an end was torn away within a second of the first step) */
      const ddx = gp[0] - u.x, ddy = gp[1] - u.y, dd = Math.hypot(ddx, ddy) || 1, at = HB.carry.end.at, rr = clamp(dd, HB.pair.reach[0], HB.pair.reach[1]);
      const T = { x: u.x + ddx / dd * rr, y: u.y + ddy / dd * rr, z: footOf(sim, u) + at[2] * kk * ph }, hh = u.hands;
      /* his end brought up over his lift from where it lay (the target leapt to his carry and the spring tore it from his
         hands), and down over his lowering to the ground under it */
      if (hh && hh.act === 'liftEnd' && C.from) {
        const s = stepShare(hh, 'lift', sim.time), k1 = s < 0 ? 0 : Math.min(1, s), f0 = C.from;
        T.x = f0.x + (T.x - f0.x) * k1; T.y = f0.y + (T.y - f0.y) * k1; T.z = f0.z + (T.z - f0.z) * k1;
      } else if (hh && hh.act === 'putEnd') {
        /* down to the ground under it, or (Loading the line 7.220) to the height of the place it is carried to (a rail) */
        const JJ = u.pairJob, s = stepShare(hh, 'lower', sim.time), gz = JJ && JJ.to && JJ.to.z != null ? JJ.to.z : (sim.heightAt ? sim.heightAt(gp[0], gp[1]) : 0) + t.h / 2;
        if (s >= 0) T.z = T.z + (gz - T.z) * Math.min(1, s); else if (hh.steps.find((x     ) => x.ph === 'set' && sim.time >= x.t0)) T.z = gz;
      }
      let dx = T.x - gp[0], dy = T.y - gp[1], dz = T.z - gp[2];
      const gd = sqrt(dx * dx + dy * dy + dz * dz);
      if (gd > H.gap) { const q = H.gap / gd; dx *= q; dy *= q; dz *= q; }
      const gv = TH.api.velAt(t, gp[0], gp[1], gp[2]), pv = paceOf(sim, u, C);
      const fx = k * dx + c * (pv[0] - gv[0]), fy = k * dy + c * (pv[1] - gv[1]), fz = k * dz - c * gv[2] + half * TH.g;
      const F = sqrt(fx * fx + fy * fy + fz * fz);
      /* (his own lowering is his hands going down with it, under his control: not counted as more than his arms bear) */
      C.fhx = fx; C.fhy = fy;
      if (F > H.most * (C.str || 1) && !(hh && hh.act === 'putEnd')) { C.over = (C.over || 0) + h; if (C.over > H.tear) { HB.stats.drops++; letGo(sim, u, t, 'His end is torn from his hands'); continue; } } else C.over = 0;
      TH.api.addAt(t, gp[0], gp[1], gp[2], fx, fy, fz);
    }
    /* level across: the turn about its length that takes its breadth's axis back to the level */
    const yz = t.R[7], kr = t.Iy * (2 * Math.PI * H.fr) ** 2 * 0.25, cr = 2 * H.zr * t.Iy * 2 * Math.PI * H.fr * 0.25;
    const ax = t.R[0], ay = t.R[3], az = t.R[6], wl = t.wx * ax + t.wy * ay + t.wz * az, tq = -kr * yz - cr * wl;
    t.tx += ax * tq; t.ty += ay * tq; t.tz += az * tq;
  }
  /* (Heavy things) A DRUM ON ITS RIM. His hands on the top rim where it is nearest them, a spring and a damper to their
     place (toward the drum, at his waist), the force put on the drum there: the top drawn toward him and down, so it
     tips onto the bottom rim on his side and stands there all but balanced, its weight on the ground through the rim;
     and as he walks, his hands turn it about its own axis at the rate that rolls that rim along the ground at his pace
     (no slip at the rim: the spin w about the axis n with w (n x r) = -v d, r from its middle to the rim on the ground, d
     the way he walks), so it rolls with him and does not slide. Past what his arms bear it goes from his hands. */
  function rimHold(sim     , t     , h        )       {
    const u = t.held, C = u && u.carry;
    if (!u || !(u.alive || u.inBed) || !C || C.t !== t) { if (u) letGo(sim, u, t, null); return; }
    const H = HB.hold, RM = HB.rim, n = [t.R[2], t.R[5], t.R[8]], a = t.l / 2, c = t.h / 2 - 0.01;
    /* his hands' place: toward the drum, at his waist; standing it up (rimSet), over its middle at its height */
    const mx = t.px - u.x, my = t.py - u.y, ml = Math.hypot(mx, my) || 1, fz = footOf(sim, u);
    const up = u.hands && u.hands.act === 'rimSet';
    /* tipping it, he steps back as it comes over: to the foot of its lean's top rim and his hands' reach beyond (at 25 degrees
       its top rim stands 0.37 m nearer him than its foot), at a slow step (standing at 0.65 m he pulled the top rim
       down onto its own foot and it stood) */
    if (u.hands && u.hands.act === 'rim' && !up) {
      const D = t.h * DM.sin(RM.tilt) + RM.out + a, sx = t.px - mx / ml * D, sy = t.py - my / ml * D, sd = Math.hypot(sx - u.x, sy - u.y);
      if (sd > 0.02) { const st = Math.min(sd, RM.back * h); u.x += (sx - u.x) / sd * st; u.y += (sy - u.y) / sd * st; }
    }
    const T = up ? { x: t.px - mx / ml * a, y: t.py - my / ml * a, z: fz + t.h } : { x: u.x + mx / ml * RM.out, y: u.y + my / ml * RM.out, z: fz + RM.up };
    /* the grip: the top rim's point nearest his hands */
    const tc = [t.px + n[0] * c, t.py + n[1] * c, t.pz + n[2] * c];
    let gx = T.x - tc[0], gy = T.y - tc[1], gz = T.z - tc[2];
    const gn = gx * n[0] + gy * n[1] + gz * n[2]; gx -= gn * n[0]; gy -= gn * n[1]; gz -= gn * n[2];
    const gl = Math.hypot(gx, gy, gz) || 1, gp = [tc[0] + gx / gl * a, tc[1] + gy / gl * a, tc[2] + gz / gl * a];
    const w = 2 * Math.PI * H.f, mk = Math.min(t.m, 60), k = mk * w * w, cd = 2 * H.zeta * mk * w;
    let dx = T.x - gp[0], dy = T.y - gp[1], dz = T.z - gp[2];
    const gd = sqrt(dx * dx + dy * dy + dz * dz);
    if (gd > H.gap) { const q = H.gap / gd; dx *= q; dy *= q; dz *= q; }
    /* the damper against the drum's middle, not the rim under his hands: his hands go round the rim as it turns, and a
       point of a rolling drum's rim at the top above where it stands on the ground is still for that moment (it lies on
       the line through the touch parallel to the axis, which the spin turns about), so held against it his walking
       hands dragged the top rim on at c v, 660 N at half a metre a second, and tipped it over forward from 0.7 m/s */
    const gv = [t.vx, t.vy, t.vz], pv = paceOf(sim, u, C);
    const fx = k * dx + cd * (pv[0] - gv[0]), fy = k * dy + cd * (pv[1] - gv[1]), fz2 = k * dz - cd * gv[2];
    const F = sqrt(fx * fx + fy * fy + fz2 * fz2);
    if (F > H.most * (C.str || 1)) { C.over = (C.over || 0) + h; if (C.over > H.tear) { HB.stats.drops++; letGo(sim, u, t, 'It is away from his hands'); return; } } else C.over = 0;
    TH.api.addAt(t, gp[0], gp[1], gp[2], fx, fy, fz2);
    /* the roll: about its axis, at the rate that rolls its bottom rim on the ground at his pace */
    const uvx = pv[0], uvy = pv[1], v = Math.hypot(uvx, uvy);
    {
      /* the rim on the ground: the bottom rim's lowest point */
      const bc = [t.px - n[0] * c, t.py - n[1] * c, t.pz - n[2] * c];
      let lx = -n[0] * n[2], ly = -n[1] * n[2], lz = 1 - n[2] * n[2];
      const ll = Math.hypot(lx, ly, lz);
      const r = ll > 1e-4 ? [bc[0] - lx / ll * a - t.px, bc[1] - ly / ll * a - t.py, bc[2] - lz / ll * a - t.pz] : [bc[0] - t.px, bc[1] - t.py, bc[2] - t.pz];
      const cx = n[1] * r[2] - n[2] * r[1], cy = n[2] * r[0] - n[0] * r[2], cz = n[0] * r[1] - n[1] * r[0], c2 = cx * cx + cy * cy + cz * cz;
      let wt = 0;
      if (!up && v > 0.05 && c2 > 1e-6) wt = -((cx * uvx + cy * uvy) / c2);
      const wn = t.wx * n[0] + t.wy * n[1] + t.wz * n[2], Iz = t.Iz;
      let tq = Iz * RM.spin * (wt - wn);
      tq = Math.max(-RM.most, Math.min(RM.most, tq));
      t.tx += n[0] * tq; t.ty += n[1] * tq; t.tz += n[2] * tq;
      /* the lean: his two hands on the top rim are a couple as well as a pull, and hold its axis leaned toward him by the
         working angle and upright along his way (on the pull alone it leaned further as it rolled, as a rolling coin's lean
         grows, and went over): a spring and a damper on the axis, as far as his hands turn it (RM.most) */
      /* standing it up: the lean held to nothing, the top rim pushed back over its foot */
      const mh = Math.hypot(mx, my) || 1, sT = up ? 0 : DM.sin(RM.tilt), cT = up ? 1 : DM.cos(RM.tilt);
      const nt = [-mx / mh * sT, -my / mh * sT, cT];
      const ex = n[1] * nt[2] - n[2] * nt[1], ey = n[2] * nt[0] - n[0] * nt[2], ez = n[0] * nt[1] - n[1] * nt[0];
      const Ip = t.Ix, wr = 2 * Math.PI * H.fr, ko = Ip * wr * wr, co = 2 * H.zr * Ip * wr;
      const wp = [t.wx - wn * n[0], t.wy - wn * n[1], t.wz - wn * n[2]];
      let ox = ko * ex - co * wp[0], oy = ko * ey - co * wp[1], oz = ko * ez - co * wp[2];
      const om = Math.hypot(ox, oy, oz);
      if (om > RM.couple) { const q = RM.couple / om; ox *= q; oy *= q; oz *= q; }
      t.tx += ox; t.ty += oy; t.tz += oz;
    }
  }
  function holdForce(sim     , t     , h        )       {
    /* (Each hand) held in his hands each its own, at the points they hold it (grips.ts): its forces are theirs */
    if (t.gripped) return;
    /* (How to carry anything 7.220) a team's: each man's hands at his own place (grasp.ts) */
    if (t.team) { if (HB.teamHold) HB.teamHold(sim, t, h); return; }
    if (t.pair) { pairHold(sim, t, h); return; }
    if (t.held && t.held.carry && t.held.carry.t === t && t.held.carry.mode === 'rim') { rimHold(sim, t, h); return; }
    const u = t.held;
    if (!u) return;
    if (!(u.alive || u.inBed) || !carryOf(u, t)) { letGo(sim, u, t, null); return; }
    /* (The throw 7.205) thrown: carried on the throwing body's path and let go at its moment (throwing.ts) */
    if (u.throwing && S.throwModel && S.throwModel.holdThrow(sim, t, h, letGo, thrownBy)) return;
    const T = t.holdT || (t.holdT = { x: 0, y: 0, z: 0, yaw: 0, t: -1 });
    if (T.t !== sim.time) {
      const q = holdTarget(sim, u, t);
      /* (Make way 7.227) the way it is held turns with him no faster than a man turns his body with a load in his hands (EST
         3 rad/s, a half turn in a second): his facing can jump (a new way, a man turning to look), and a box held to it at once
         swung through his chest at 12 rad/s. Only while he carries it between acts: a lift, a put or a throw turns it on its
         own act's time (held to the walking rate, crates set onto a dump were set down askew, and a lorry's unloading
         did not end) */
      const walking = !u.hands, prev = T.t >= 0 ? T.yaw : DM.atan2(t.R[3], t.R[0]), dtY = T.t >= 0 ? Math.max(0, sim.time - T.t) : 0;
      let dy = q.yaw - prev; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
      const most = HB.turn * Math.max(dtY, 1 / 60);
      T.yaw = walking && T.t >= 0 ? prev + clamp(dy, -most, most) : q.yaw;
      T.x = q.x; T.y = q.y; T.z = q.z; T.n = q.n; T.t = sim.time;
    }
    const H = HB.hold, w = 2 * Math.PI * H.f, k = t.m * w * w, c = 2 * H.zeta * t.m * w;
    const vx = u._vx || 0, vy = u._vy || 0;
    /* his hands pull over no more than GAP of the way to where they hold it: further, they travel to it, they do not heave
       harder (a thing taken up from the ground is not snatched up by a spring wound over half a metre) */
    let dx = T.x - t.px, dy = T.y - t.py, dz = T.z - t.pz;
    const gd = sqrt(dx * dx + dy * dy + dz * dz);
    if (gd > H.gap) { const q = H.gap / gd; dx *= q; dy *= q; dz *= q; }
    let fx = k * dx + c * (vx - t.vx), fy = k * dy + c * (vy - t.vy), fz = k * dz - c * t.vz + t.m * TH.g;
    const F = sqrt(fx * fx + fy * fy + fz * fz);
    /* (Alone 7.254) WHAT HE CAN GIVE IT. Getting it up, his best lift now (less as the whole of him tires): asked more, his
       hands give no more, and it comes up the slower, or stays where it lies (kitDone: he cannot get it up). Bearing it,
       his hold (its cap by how he holds it, by his strength), less as it is spent (holdOn: Rohmert); and what his hands
       give against a jolt (their most, as before) falls with it, to the very load when the hold is all spent: a hold kept
       to its end gives way under its load. More than that, held for TEAR seconds, and it goes from his hands. (Before, the
       left hand's sack was judged on the right hand's record.) */
    const C0 = carryOf(u, t), str0 = C0.str || 1, W = t.m * TH.g, hh = u.hands;
    const lifting = !!(hh && (hh.act === 'lift' || hh.act === 'lift2') && hh.arg && hh.arg.thing === t);
    const holdMost = holdOn(sim, u, t, C0, h), liftMost = liftNow(u, 1, str0), peak = H.most * str0;
    const peakNow = holdMost < Infinity ? peak * (1 - (1 - Math.min(1, W / peak)) * Math.min(1, u.holdSpent || 0)) : peak;
    /* how hard it is for him: the whole of what he carries against his legs and back (up: bear), and this hold's own */
    C0.strain = Math.max((u.carryKg || t.m) * TH.g / Math.max(1, lifting ? liftMost : liftMost * HB.bear), W / Math.max(1, holdMost));
    C0.left = holdMost / Math.max(1, W);
    const C2 = C0 === u.carry ? u.carry2 : u.carry;
    u.strainNow = C2 && C2.t && C2.strain != null ? Math.max(C0.strain, C2.strain) : C0.strain;
    if (lifting) {
      const most = Math.min(peakNow, liftMost);
      if (F > most) { const q = most / F; fx *= q; fy *= q; fz *= q; }
      C0.over = 0;
    } else if (F > peakNow) {
      C0.over = (C0.over || 0) + h;
      if (C0.over > H.tear) {
        HB.stats.drops++;
        if (sim.effortVoice) sim.effortVoice(u, 'yelp', 0.8);
        letGo(sim, u, t, (u.holdSpent || 0) > 0.9 ? 'His hold gives out: it falls from his hands' : 'It is torn from his hands');
        return;
      }
    } else C0.over = 0;
    t.fx += fx; t.fy += fy; t.fz += fz;
    C0.fz = fz;
    /* its turn: the way it is held (level, turned to T.yaw) against the way it is, as a turn vector (world) */
    const cy = DM.cos(T.yaw / 2), sy = DM.sin(T.yaw / 2);
    /* q_err = q_target * conj(q) */
    const aw = cy, az = sy, bw = t.qw, bx = -t.qx, by = -t.qy, bz = -t.qz;
    let ew = aw * bw - az * bz, ex = aw * bx - az * by, ey = aw * by + az * bx, ez = aw * bz + az * bw;
    if (T.n) {
      /* (Take hold 7.43.2) set down flush on a face that is not level: the turn held is the yaw, then the tilt that takes
         its up to the face's (about the level axis z x n, through the angle whose cosine is n's up) */
      const n = T.n, sn = sqrt(n[0] * n[0] + n[1] * n[1]);
      let tw = 1, tx = 0, ty = 0;
      if (sn > 1e-6) { const c2 = sqrt(Math.max(0, (1 + n[2]) / 2)), s2 = sqrt(Math.max(0, (1 - n[2]) / 2)); tw = c2; tx = -n[1] / sn * s2; ty = n[0] / sn * s2; }
      const qw = tw * cy, qx = tx * cy + ty * sy, qy = -tx * sy + ty * cy, qz = tw * sy;
      ew = qw * bw - qx * bx - qy * by - qz * bz; ex = qw * bx + qx * bw + qy * bz - qz * by;
      ey = qw * by - qx * bz + qy * bw + qz * bx; ez = qw * bz + qx * by - qy * bx + qz * bw;
    }
    if (ew < 0) { ew = -ew; ex = -ex; ey = -ey; ez = -ez; }
    /* (How to carry anything 7.220) the turn spring and damper on its own weight about each of its own axes (its turn rate is
       kept in its own axes, things.ts), not one mean: a thin thing's turn about its length is a hundredth of the mean, and
       a damper set by the mean threw a 3 kg pole round at 80 turns a second in a man's hand. A crate, near enough the same
       every way, is held as it was. */
    const wr = 2 * Math.PI * H.fr, R = t.R, I3 = [t.Ix, t.Iy, t.Iz], wb = [t.wx, t.wy, t.wz], tb = [0, 0, 0];
    for (let k = 0; k < 3; k++) { const ek = R[k] * ex + R[3 + k] * ey + R[6 + k] * ez; tb[k] = I3[k] * (wr * wr * 2 * ek - 2 * H.zr * wr * wb[k]); }
    t.tx += R[0] * tb[0] + R[1] * tb[1] + R[2] * tb[2]; t.ty += R[3] * tb[0] + R[4] * tb[1] + R[5] * tb[2]; t.tz += R[6] * tb[0] + R[7] * tb[1] + R[8] * tb[2];
  }
  (TH.forces || (TH.forces = [])).push(holdForce);

  /* Taken up: held, out of the battle's boxes (it is part of him now), its weight his load. */
  function takeUp(sim     , u     , t     )       {
    const md = modeOf(t), b = sim.bodyOf ? sim.bodyOf(u) : null;
    TH.api.wake(sim, t);
    t.held = u; t.host = null; t.hl = null;
    TH.setAside(sim, t);
    /* (Small things in the hand) low: how far he was bent as he took it (0 to 1, on his knee), and z0 how high it was over his feet: what bentTo goes by */
    const lift = u.hands && u.hands.act === 'lift' ? u.hands.steps.find((s     ) => s.ph === 'lift') : null;
    u.carry = { t, mode: md.key, from: { x: t.px, y: t.py, z: t.pz }, to: null, since: sim.time, str: b && b.strength && b.strength.index || 1, low: lift && lift.stoop0 || 0, z0: t.pz - footOf(sim, u) };
    u.carryKg = t.m;
    HB.stats.lifts++;
    carriersOf(sim).add(u);
    if (sim.requestGridRebuild) sim.requestGridRebuild();
  }
  /* (Heavy things) a second thing taken in his left hand, a sack in each: the first, if on his shoulder, comes down into his
     right hand (its hold moves it there) */
  function takeUp2(sim     , u     , t     )       {
    const b = sim.bodyOf ? sim.bodyOf(u) : null;
    TH.api.wake(sim, t);
    t.held = u; t.host = null; t.hl = null;
    TH.setAside(sim, t);
    if (u.carry && u.carry.mode === 'shoulder') u.carry.mode = 'hand';
    u.carry2 = { t, mode: 'handL', from: { x: t.px, y: t.py, z: t.pz }, to: null, since: sim.time, str: b && b.strength && b.strength.index || 1 };
    u.carryKg = (u.carry && u.carry.t ? u.carry.t.m : 0) + t.m;
    HB.stats.lifts++;
    carriersOf(sim).add(u);
    if (sim.requestGridRebuild) sim.requestGridRebuild();
  }
  /* (Heavy things) his end taken up: the thing a pair's (its first or second man), his carry his end of it */
  function takeUpEnd(sim     , u     , t     , e        )       {
    const b = sim.bodyOf ? sim.bodyOf(u) : null;
    TH.api.wake(sim, t);
    if (!t.held) t.held = u; else if (t.held !== u) t.held2 = u;
    t.pair = true; t.host = null; t.hl = null;
    TH.setAside(sim, t);
    /* from: his end's grip where it lay, for the lift to bring up */
    const gx = t.l / 2 - 0.05, from = { x: t.px + t.R[0] * e * gx, y: t.py + t.R[3] * e * gx, z: t.pz + t.R[6] * e * gx };
    u.carry = { t, mode: 'end', end: e, from, to: null, since: sim.time, str: b && b.strength && b.strength.index || 1 };
    u.carryKg = t.m / 2;
    HB.stats.lifts++;
    if (sim.requestGridRebuild) sim.requestGridRebuild();
  }
  /* the carry record a thing is held in: his right hand's (or both hands'), or his left's */
  const carryOf = (u     , t     ) => u && u.carry && u.carry.t === t ? u.carry : u && u.carry2 && u.carry2.t === t ? u.carry2 : null;
  HB.carryOf = carryOf;
  /* Let go: at rest where his hands are (set), or with the swing's speed (thrown), or as it is (dropped). */
  function letGo(sim     , u     , t     , why               , v           )       {
    /* (How to carry anything 7.220) one of a team lets go: the rest have it (grasp.ts) */
    if (t.team && HB.teamLetGo) { HB.teamLetGo(sim, u, t, why, v); return; }
    /* (Heavy things) one end let go: the other man has it still, or it is down */
    if (t.pair) {
      if (t.held === u) { t.held = t.held2; t.held2 = null; } else if (t.held2 === u) t.held2 = null;
      if (u && u.carry && u.carry.t === t) { u.carry = null; u.carryKg = 0; }
      if (!t.held) { t.pair = false; t.still = 0; t.asleep = false; }
      if (why && u) u.intent = why;
      return;
    }
    if (t.held === u) t.held = null;
    if (t.layInto) t.layInto = null;
    if (u && u.carry2 && u.carry2.t === t) { u.carry2 = null; u.carryKg = u.carry && u.carry.t ? u.carry.t.m : 0; }
    else if (u && u.carry && u.carry.t === t) {
      /* (Heavy things) the one in his left hand is what he carries now */
      u.carry = u.carry2 || null; u.carry2 = null; u.carryKg = u.carry && u.carry.t ? u.carry.t.m : 0;
    }
    if (t.holdT) t.holdT.t = -1;
    /* (Alone 7.254) nothing left in his hands: nothing pressing on him, and he is no longer one of the carriers */
    if (u && !(u.carry && u.carry.t)) { u.strainNow = 0; if (sim._carriers) sim._carriers.delete(u); }
    if (v) { t.vx = v[0]; t.vy = v[1]; t.vz = v[2]; }
    /* (How to carry anything 7.220) set down or let fall from his hands, it is where his body is: not driven out through him as
       he steps back (a drum set down against his chest was shot from it at 2 m/s and rolled away) */
    else if (u) { t.leftBy = [u]; t.leftUntil = sim.time + HB.leftFor; }
    t.still = 0; t.asleep = false;
    if (why && u) u.intent = why;
  }
  /* What leaves his hands thrown does not strike him on its way out (things.ts menFor): for as long as it takes to clear
     his body at a walk (EST 0.4 s) */
  function thrownBy(sim     , u     , t     )       { t.thrownBy = u; t.thrownUntil = sim.time + 0.4; }
  HB.letGo = letGo; HB.takeUp = takeUp;

  /* ---- the acts' steps, as kit.js's are (sim.kitStepEnd, kitDone, kitAbort) ------------------------------------------ */

  const MINE                          = { lift: true, put: true, throw: true, lift2: true, liftEnd: true, putEnd: true, rim: true, rimSet: true };
  /* (How to carry anything 7.220) grasp.ts adds the team's acts */
  HB.mine = MINE;
  const baseStepEnd = P.kitStepEnd, baseDone = P.kitDone, baseAbort = P.kitAbort;
  P.kitStepEnd = function (           u     , h     , s     ) {
    if (!MINE[h.act]) return baseStepEnd ? baseStepEnd.apply(this, arguments) : undefined;
    const t = h.arg && h.arg.thing ? h.arg.thing : u.carry && u.carry.t;
    if (!t) return;
    if (s.fx === 'thingGrip') {
      /* in his hands: it is held from here, and the lift brings it up */
      /* gone, or another has it: his hands close on nothing, and the haul sees it (an act is not cut from inside its own
         step) */
      if (!this.things || this.things.indexOf(t) < 0 || t.held) return;
      takeUp(this, u, t);
      /* (Alone 7.254) the lift begins: heard past his own line */
      const ls = h.steps.find((x     ) => x.ph === 'lift');
      if (ls && ls.e != null) HB.voiceLift(this, u, ls.e, ls.lineK > 1 ? ls.lineK : lineK(ls.e), u.carry);
    } else if (s.fx === 'rimGrip') {
      if (!this.things || this.things.indexOf(t) < 0 || t.held) return;
      const b = this.bodyOf ? this.bodyOf(u) : null;
      TH.api.wake(this, t);
      t.held = u; t.host = null; t.hl = null;
      u.carry = { t, mode: 'rim', from: { x: t.px, y: t.py, z: t.pz }, to: null, since: this.time, str: b && b.strength && b.strength.index || 1, legV: HB.rim.turn * t.l / 2 };
      u.carryKg = 0;                                      // its weight is on the ground, through its rim
      HB.stats.rims = (HB.stats.rims || 0) + 1;
    } else if (s.fx === 'rimLet') {
      letGo(this, u, t, null);
    } else if (s.fx === 'endGrip') {
      if (!this.things || this.things.indexOf(t) < 0 || (t.held && t.held2)) return;
      takeUpEnd(this, u, t, h.arg && h.arg.end || 1);
    } else if (s.fx === 'endSet') {
      letGo(this, u, t, null);
      HB.stats.puts++;
    } else if (s.fx === 'thing2Grip') {
      if (!this.things || this.things.indexOf(t) < 0 || t.held) return;
      takeUp2(this, u, t);
      const ls = h.steps.find((x     ) => x.ph === 'lift');
      if (ls && ls.e != null) HB.voiceLift(this, u, ls.e, ls.lineK > 1 ? ls.lineK : lineK(ls.e), u.carry2);
    } else if (s.fx === 'thingSet') {
      const Cs = carryOf(u, t), to = Cs && Cs.to;
      /* (Alone 7.254) a load he strained under set down, he lets his breath go */
      if (Cs && Cs.hard && this.effortVoice) this.effortVoice(u, 'breath', 0.7);
      letGo(this, u, t, null, [u._vx || 0, u._vy || 0, 0]);
      HB.stats.puts++;
      if (to && to.then) to.then(this, u, t);
    } else if (s.fx === 'thingThrown') {
      /* (The throw 7.205) the throwing body's: let go at its own moment by the hold (a substep's precision), or here if
         the hold has not had it this step */
      const TT = u.throwing;
      if (TT && TT.thing === t) { if (!TT.released && t.held === u) S.throwModel.releaseNow(this, u, t, letGo, thrownBy); HB.stats.throws++; return; }
      const v = throwVel(this, u, t, h.arg && h.arg.toward);
      letGo(this, u, t, null, v);
      thrownBy(this, u, t);
      HB.stats.throws++;
    }
  };
  P.kitDone = function (           u     , h     ) {
    if (!MINE[h.act]) return baseDone ? baseDone.apply(this, arguments) : undefined;
    if (h.act === 'throw') u.throwing = null;
    /* (Alone 7.254) the lift done and it never came up off where it lay: more than he has now (he judged it by his strength
       fresh, not as tired as he is). He lets it go, says so, and leaves it a while */
    if ((h.act === 'lift' || h.act === 'lift2') && h.arg && h.arg.thing) {
      const t = h.arg.thing, C = carryOf(u, t);
      if (C && C.from && t.pz - C.from.z < HB.rose && t.m * TH.g > liftNow(u, 1, C.str || 1)) {
        HB.stats.failed = (HB.stats.failed || 0) + 1;
        u.couldNot = { id: t.id, at: this.time };
        letGo(this, u, t, 'He cannot get it up');
      }
    }
  };
  P.kitAbort = function (           u     , h     ) {
    if (!MINE[h.act]) return baseAbort ? baseAbort.apply(this, arguments) : undefined;
    /* a lift cut short before the lift itself leaves the thing where it lies; anything else held is let fall (a throw
       cut short lets it go as his hands are moving it) */
    if (u.carry && u.carry.t && h.act !== 'lift') { HB.stats.drops++; letGo(this, u, u.carry.t, null); }
    if (h.act === 'throw') u.throwing = null;
  };

  /* (Iron 7.72) One law for every throw in the battle: v = sqrt(2 W / (m + m_a)), the work the body puts in shared
     between the thing and the part of the body that moves with it. A thing light enough for one hand goes overarm, the
     whole body's swing to the hand (HB.over: W 170 J times his strength, m_a 0.45 kg times his mass over the standard
     man's); anything heavier is heaved, W his arms' work held to his hands' force over the swing (HB.throw: 300 N over
     0.7 m with two hands, 0.6 of it with one) and m_a his arm's share (1.2 kg, by his mass the same way). Every body's
     own: a man's strength and mass, or a frame's (machines.js P.frameBody), so a frame throws as its actuators do.
     sim and u null: the standard man. The grenades read it too (grenades.js: their speed and their reach). */
  function throwSpeed(sim     , u     , m        , two         )         {
    /* (The throw 7.205) the throwing body's own top speed for it: overarm for a thing one hand closes round, swung up in
       both hands for anything heavier, at the angle a throw for distance is made at (throwing.ts's belief at all his
       effort) */
    const TC = S.throwModel;
    if (TC && TC.on && TC.belief) {
      const B = TC.chainBody(sim, u), one = !two && m <= TC.oneHandMax, st = TC.styles[one ? 'over' : 'swing2'];
      const sz = one ? Math.cbrt(m / 1100) * 1.6 : Math.cbrt(m / 1500) * 1.4;
      const bl = TC.belief(B, st, { m, l: sz, w: sz * 0.8, h: sz * 0.8, kind: one ? 'ball' : 'box' }, one ? 0.6 : 0.7);
      return bl.v[bl.v.length - 1];
    }
    const b = sim && u && sim.bodyOf ? sim.bodyOf(u) : null, str = b && b.strength && b.strength.index || 1, M = b && b.mass > 0 ? b.mass : 80;
    if (!two && m <= HB.over.max) return sqrt(2 * HB.over.W * str / (m + HB.over.ma * M / 80));
    const Tw = HB.throw, F = Tw.F * (two ? 1 : Tw.one) * str;
    return sqrt(2 * Math.min(Tw.W * str, F * Tw.d) / (m + Tw.ma * M / 80));
  }
  HB.throwSpeed = throwSpeed;
  S.throwSpeed = function (sim     , u     , m        , two          )         { return throwSpeed(sim, u, m, !!two); };
  /* The speed a throw gives it (throwSpeed above); along where he looks, up by the angle a thrown thing is given (EST: 30
     degrees for a heave, less for a light thing). */
  function throwVel(sim     , u     , t     , toward     )           {
    const v = throwSpeed(sim, u, t.m, !!modeOf(t).two);
    const a = toward ? DM.atan2(toward.y - u.y, toward.x - u.x) : u.angle || 0;
    /* (The trial) thrown as far as it will go: the angle that carries furthest from where it leaves his hand */
    const el = toward && toward.far ? farAngle(v, t.pz - (sim.heightAt ? sim.heightAt(t.px, t.py) : 0)) : toward && toward.el != null ? toward.el : t.m > 5 ? 0.52 : 0.35;
    if (toward && toward.land) return landVel(sim, u, t, toward, v, el);
    const vh = v * DM.cos(el);
    return [(u._vx || 0) + DM.cos(a) * vh, (u._vy || 0) + DM.sin(a) * vh, v * DM.sin(el)];
  }
  HB.throwVel = throwVel;
  /* (Take hold 7.43.2) A throw meant to land at a place (the player's: where he looks): the speed that carries it there
     from where it leaves his hands, at the angle a thrown thing is given. A thing let go at speed v and angle th lands R
     away, dz above where it left (dz below zero: lower), when
         v^2 = g R^2 / (2 cos^2 th (R tan th - dz))
     (no air: a crate or a sack at a few metres a second loses nothing to it worth the count). What leaves his hands is
     his own way of going plus what his arms give it, and what they give is no more than vMax: asked more, it goes as hard
     as he can and falls short. */
  function landVel(sim     , u     , t     , at     , vMax        , el        )           {
    const g = TH.g, ce = DM.cos(el), se = DM.sin(el), te = se / ce;
    const half = t.cz != null ? t.cz : t.h / 2;
    const dx = at.x - t.px, dy = at.y - t.py, R = Math.hypot(dx, dy) || 1e-6, ux = dx / R, uy = dy / R;
    const zAt = at.z != null ? at.z : (sim.heightAt ? sim.heightAt(at.x, at.y) : 0);
    const dz = zAt + half - t.pz, den = 2 * ce * ce * (R * te - dz);
    const v = den > 0 ? sqrt(g * R * R / den) : vMax;
    const bx = u._vx || 0, by = u._vy || 0;
    let rx = ux * v * ce - bx, ry = uy * v * ce - by, rz = v * se;
    const r = sqrt(rx * rx + ry * ry + rz * rz);
    if (r > vMax) { const q = vMax / r; rx *= q; ry *= q; rz *= q; }
    HB.lastThrow = { R, dz, v, vMax, short: r > vMax };
    return [bx + rx, by + ry, rz];
  }
  /* How far it goes at vMax from h above where it lands, at angle th (for the words: whether it will reach) */
  function rangeAt(v        , el        , h        )         {
    const g = TH.g, vx = v * DM.cos(el), vz = v * DM.sin(el);
    return vx * (vz + sqrt(Math.max(0, vz * vz + 2 * g * h))) / g;
  }
  HB.landVel = landVel; HB.rangeAt = rangeAt;

  /* ---- what carrying does to the rest of him -------------------------------------------------------------------------- */

  /* His hands are on it: he does not fire (a man under fire lets it fall first: the haul, below). */
  const baseShoot = P.shoot;
  P.shoot = function (           u     ) {
    if (HB.on && u && u.carry && !u.vehicle) return;
    return baseShoot.apply(this, arguments);
  };
  /* His hands are full: no other act of his hands starts (hands.js would take his rifle up again the moment the lift
     was done, with the crate still in his arms) */
  const baseStart = P.handsStart;
  P.handsStart = function (           u     , act        , arg      ) {
    if (HB.on && u && u.carry && !MINE[act]) return 0;
    const r = baseStart.apply(this, arguments);
    /* (The throw 7.205) the throw under way: its record laid on the battle at his place, now that his hands have begun */
    if (r > 0 && act === 'throw' && arg && arg.plan && this.throwBegin && u.carry && u.carry.t) this.throwBegin(u, u.carry.t, arg.plan);
    return r;
  };
  /* The drawing between acts: his hands where they hold it (hands.js handsPoseAt's own shape, held still). */
  /* (Take hold 7.43.2) how far his rifle is out of his eye's view (first person: hands.js `down`): going down as he lets it
     onto its sling for a lift and down while it hangs there; up again only as he mounts it after a put or a throw (as
     every other act's, it went down and came up again inside the lift, and stood in his view as he carried the crate) */
  const ease = (k        ) => { const c = clamp(k, 0, 1); return c * c * (3 - 2 * c); };
  function downOf(u     , r     , t        )         {
    const St = u.hands && u.hands.steps;
    if (!St) return 1;
    if (r.act === 'lift') {
      const let0 = St.find((x     ) => x.ph === 'let');
      return let0 ? ease((t - St[0].t0) / Math.max(0.05, let0.t1 - St[0].t0)) : 1;
    }
    const m = St.find((x     ) => x.ph === 'mount');
    return m && t >= m.t0 ? 1 - ease((t - m.t0) / Math.max(0.05, m.t1 - m.t0)) : 1;
  }
  /* (Small things in the hand) HOW FAR HE IS BENT WITH A THING IN HIS HANDS is given by how far down it is: all of the bend he takes it up with, or sets it down with (low), where it lies, z0 over
     his feet; none of it where he carries it. It went by his hands' own stroke, over in 0.3 s, and a crate takes a second to come after them: he stood upright with his hands in the air above
     it, and going down he was folded up behind it with it still before his face. The last tenth of the way is his arms' alone. -> 0 to 1, or -1: as the act has it */
  function bentTo(sim     , u     , C     , low        , z0        )         {
    if (!(low > 0) || !C.t) return -1;
    const D = S.throwModel && S.throwModel.drawnOf ? S.throwModel.drawnOf(C.t) : null, foot = footOf(sim, u), up = carryAt(sim, u, C.t, C.mode).z - foot, z = (D ? D.p[2] : C.t.pz) - foot;
    return up - z0 < 0.1 ? -1 : low * clamp(((up - z) / (up - z0) - 0.1) / 0.9, 0, 1);
  }
  const basePose = S.handsPoseAt;
  if (basePose) S.handsPoseAt = function (sim     , u     , t        ) {
    const r = basePose.apply(this, arguments);
    if (r && MINE[r.act]) r.down = downOf(u, r, t);
    if (r && u.hands && u.hands.act === r.act && (r.act === 'lift' && r.ph === 'lift' || r.act === 'put' && (r.ph === 'lower' || r.ph === 'set'))) {
      const h = u.hands, C = r.act === 'put' && h.arg && h.arg.thing ? carryOf(u, h.arg.thing) : u.carry, set = r.act === 'put' ? h.steps.find((s     ) => s.ph === 'set') : null;
      const b = !C ? -1 : set ? C.to && C.to.z != null ? bentTo(sim, u, C, set.stoop || 0, C.to.z - footOf(sim, u)) : -1 : bentTo(sim, u, C, C.low || 0, C.z0);
      if (b >= 0) r.stoop = b;
    }
    if (r || !u || !u.carry || !u.carry.t) return r;
    const md = modeOf(u.carry.t), H = S.handsHeld ? S.handsHeld(u) : null, gun = H && H.long === 'hand' ? 'hold' : (H ? H.long : 'hang');
    /* the hands on the thing itself (kit-draw.js: the 'ground' site is where the act's item is, gl-world.js's groundAt). (Small things in the hand) It began when he took it up, not now: the
       drawing takes another beginning for another act (gl-world.ts handsLiving), and every picture was one, his hands sent 10 cm past a crate still coming up with him */
    /* (Heavy things) a sack in each hand: the right on the first (its item), the left at its hang beside the second; one
       sack left in his left hand: that hand on it, the right free */
    const C1 = u.carry, inL = C1.mode === 'handL' && !u.carry2;
    const Rs = inL ? ['side', 'side'] : ['ground', 'ground'], Ls = u.carry2 ? ['hangTL', 'hangTL'] : inL ? ['ground', 'ground'] : md.two ? ['ground', 'ground'] : ['side', 'side'];
    return { letAt: null, hs: null, act: 'carry', ph: 'hold', i: 0, k: 1, s: 1, R: Rs, L: Ls, gun: [gun, gun], look: false, down: 1, p: 0,
      left: 0, T0: C1.since, T1: t, t0: t, t1: t, sys: null, retention: false, mo: null, t, pouch: null, drop: null, held: H,
      /* the hand the thing is in, named (kit-draw.js finds it from the act's steps otherwise, and between acts there are
         none: every frame of a man carrying threw, 7.40) */
      hand: inL ? 'L' : 'R', item: { kind: 'thing', id: u.carry.t.id }, stoop: Math.max(0, bentTo(sim, u, C1, C1.low || 0, C1.z0)) };   // (still coming up as the lift ends)
  };

  /* ---- the haul: go to it, lift it, carry it, put it down ------------------------------------------------------------ */

  /* to: { x, y, z?, yaw?, then?(sim, u, t) }: where it goes (z its centre's height there; yaw its turn), and what follows. */
  /* (Heavy things) pair: { t, to } a second sack for his other hand and where it goes: fetched after the first, carried with
     it, set down after it */
  P.haulStart = function (           u     , t     , to     , why         , pair      )          {
    if (!HB.on || !u || !u.alive || !t || !canLift(this, u, t)) return false;
    u.haul = { t, to, phase: 'go', since: this.time, why: why || 'Fetching ' + aOf(t.label), path: 0, best: Infinity, bestAt: this.time,
      t2: pair && pair.t && pair.t.K.carry === 'shoulder' && t.K.carry === 'shoulder' ? pair.t : null, to2: pair ? pair.to : null };
    if (u.haul.t2) u.haul.t2.claimed = u.id;
    t.claimed = u.id;
    /* (How to carry anything 7.220) a thing he has looked over: to his plan's place at it (grasp.ts) */
    const sb = (t.K.carry === 'plan' && HB.planStand && HB.planStand(this, u, t)) || standBy(this, u, t.px, t.py, t.rad + 0.35, HB.reach + t.rad - 0.05);
    u.path = routeTo(this, u, sb);
    u.goal = { x: sb.x, y: sb.y };
    u.intent = u.haul.why;
    HB.stats.hauls++;
    return true;
  };
  P.haulStop = function (           u     , why         )       {
    const H = u && u.haul;
    if (!H) return;
    if (H.t && H.t.claimed === u.id) H.t.claimed = null;
    if (H.t2 && H.t2.claimed === u.id) H.t2.claimed = null;
    if (u.carry2 && u.carry2.t) letGo(this, u, u.carry2.t, null);
    if (u.carry && u.carry.t) letGo(this, u, u.carry.t, null);
    u.haul = null; u.path = []; u.goal = null;
    if (why) u.intent = why;
    HB.stats.haulsLeft++;
  };
  const aOf = (label        ) => { const l = label.toLowerCase(); return (/^[aeiou]/.test(l) ? 'an ' : 'a ') + l; };
  /* Where he stands to reach a thing or a place: beside it on his side, r from its middle (its middle is inside a box
     the battle's mover will not walk into). (Dig in 7.56) Where his body would stand in something there, the nearest
     clear spot round it, out to `far`, still in his reach: sent to stand 0.15 m from the laid bags of the wall he was
     laying into, the mover would not take him there, and he stood with the bag for good (seed 744: the fourth bag of
     a scrape, in 7.52 as in the first build of this, and the work stopped at three) */
  const BODY = 0.25;                                       // m: a man's body about his middle (sim.js manBlocked 0.23), and a hair
  function standBy(sim     , u     , x        , y        , r        , far         )      {
    const dx = u.x - x, dy = u.y - y, d = Math.hypot(dx, dy) || 1;
    const p0 = { x: x + dx / d * r, y: y + dy / d * r };
    if (!sim || !sim.blocked || !sim.blocked(p0.x, p0.y, BODY)) return p0;
    const a0 = DM.atan2(dy, dx), rings = far != null && far > r ? [r, (r + far) / 2, far] : [r];
    for (const rr of rings) for (let k = 0; k <= 8; k++) for (const sg of k === 0 ? [1] : [1, -1]) {
      const a = a0 + sg * k * Math.PI / 8, p = { x: x + DM.cos(a) * rr, y: y + DM.sin(a) * rr };
      if (!sim.blocked(p.x, p.y, BODY)) return p;
    }
    return p0;
  }
  /* A route to p that ends at p itself: the route finder ends a route at its own grid's cell (a metre), which may be inside
     the very thing he is going to (a bag lying at 551, 55 took the man to the middle of its box, and he could not go) */
  function routeTo(sim     , u     , p     )        {
    const path = sim.pathTo ? sim.pathTo(u, p) : [];
    if (path.length) { const e = path[path.length - 1]; if (Math.hypot(e.x - p.x, e.y - p.y) < 1.6) path[path.length - 1] = { x: p.x, y: p.y }; else path.push({ x: p.x, y: p.y }); }
    else if (Math.hypot(u.x - p.x, u.y - p.y) < 4) path.push({ x: p.x, y: p.y });
    return path;
  }
  HB.routeTo = routeTo;
  HB.standBy = standBy;
  function haulStep(sim     , u     )          {
    const H = u.haul, t = H.t;
    if (!t || sim.things.indexOf(t) < 0 || t.broken) { sim.haulStop(u, null); return false; }
    /* under fire, or the enemy close: it is let fall and he fights */
    if ((u.suppression || 0) > 0.3 || (u.seen || []).some((id     ) => { const e = sim.entity ? sim.entity(id) : null; return e && e.alive && dist(e, u) < 80; })) {
      sim.haulStop(u, 'Under fire: he lets it fall');
      return false;
    }
    if (u.hands) return true;                              // an act of his is under way
    const reach = HB.reach + t.rad;
    u.posture = 'stand';
    if (H.phase === 'go') {
      /* (How to carry anything 7.220) a thing he has looked over: at his plan's place, facing it (grasp.ts) */
      const sp = t.K.carry === 'plan' && HB.planStand ? HB.planStand(sim, u, t) : null;
      if (sp ? Math.hypot(sp.x - u.x, sp.y - u.y) <= 0.3 : Math.hypot(t.px - u.x, t.py - u.y) <= reach) {
        u.path = []; u.angle = sp ? sp.f : DM.atan2(t.py - u.y, t.px - u.x);
        if (!sim.handsStart(u, 'lift', { thing: t })) { sim.haulStop(u, 'He cannot lift it'); return false; }
        H.phase = 'lifting';
        return true;
      }
      if (!u.path.length || sim.time - H.path > 3) { u.path = routeTo(sim, u, sp || standBy(sim, u, t.px, t.py, t.rad + 0.35, reach - 0.05)); H.path = sim.time; }
      if (sim.time - H.since > 120) { sim.haulStop(u, null); return false; }
      /* (Tailgate 7.58) no nearer by a step in 20 s (a route the mover will not take him along): he gives it up */
      const dg = Math.hypot(t.px - u.x, t.py - u.y);
      if (dg < (H.best == null ? Infinity : H.best) - 0.3) { H.best = dg; H.bestAt = sim.time; }
      if (sim.time - (H.bestAt != null ? H.bestAt : H.since) > 20) { sim.haulStop(u, 'He cannot get to it'); return false; }
      u.intent = H.why;
      return true;
    }
    if (H.phase === 'lifting') {
      if (!u.carry || u.carry.t !== t) { sim.haulStop(u, null); return false; }
      /* (Heavy things) the second sack, for his other hand */
      if (H.t2 && sim.things.indexOf(H.t2) >= 0 && !H.t2.held) {
        H.phase = 'go2'; H.since = sim.time; H.best = Infinity; H.bestAt = sim.time;
        u.path = routeTo(sim, u, standBy(sim, u, H.t2.px, H.t2.py, H.t2.rad + 0.35, HB.reach + H.t2.rad - 0.05)); H.path = sim.time;
        return true;
      }
      if (H.t2) { if (H.t2.claimed === u.id) H.t2.claimed = null; H.t2 = null; }
      H.phase = 'carry'; H.since = sim.time; H.best = Infinity; H.bestAt = sim.time;
      u.path = routeTo(sim, u, standBy(sim, u, H.to.x, H.to.y, Math.max(0.45, (H.to.reach || 0.7) - 0.2), (H.to.reach || 0.7) - 0.05));
      return true;
    }
    if (H.phase === 'go2') {
      const t2 = H.t2, give = () => { if (t2 && t2.claimed === u.id) t2.claimed = null; H.t2 = null; H.to2 = null; H.phase = 'lifting'; return true; };
      if (!t2 || sim.things.indexOf(t2) < 0 || t2.held) return give();
      const d2 = Math.hypot(t2.px - u.x, t2.py - u.y);
      if (d2 <= HB.reach + t2.rad) {
        u.path = []; u.angle = DM.atan2(t2.py - u.y, t2.px - u.x);
        if (!sim.handsStart(u, 'lift2', { thing: t2 })) return give();
        H.phase = 'lifting2';
        return true;
      }
      if (!u.path.length || sim.time - H.path > 3) { u.path = routeTo(sim, u, standBy(sim, u, t2.px, t2.py, t2.rad + 0.35, HB.reach + t2.rad - 0.05)); H.path = sim.time; }
      if (d2 < H.best - 0.3) { H.best = d2; H.bestAt = sim.time; }
      if (sim.time - H.bestAt > 20) return give();
      u.intent = 'Fetching a second ' + String(t2.label).toLowerCase();
      return true;
    }
    if (H.phase === 'lifting2') {
      /* the second in his left hand, or not (another had it): on with what he has */
      if (!u.carry2 || u.carry2.t !== H.t2) { if (H.t2 && H.t2.claimed === u.id) H.t2.claimed = null; H.t2 = null; H.to2 = null; }
      H.phase = 'carry'; H.since = sim.time; H.best = Infinity; H.bestAt = sim.time;
      u.path = routeTo(sim, u, standBy(sim, u, H.to.x, H.to.y, Math.max(0.45, (H.to.reach || 0.7) - 0.2), (H.to.reach || 0.7) - 0.05));
      return true;
    }
    if (H.phase === 'carry') {
      if (!u.carry || u.carry.t !== t) { sim.haulStop(u, null); return false; }
      const dz = Math.hypot(H.to.x - u.x, H.to.y - u.y);
      if (dz <= (H.to.reach || 0.7)) {
        u.path = []; u.angle = DM.atan2(H.to.y - u.y, H.to.x - u.x);
        const z = H.to.z != null ? H.to.z : (sim.heightAt ? sim.heightAt(H.to.x, H.to.y) : 0) + (t.cz != null ? t.cz : t.h / 2) + 0.01;
        u.carry.to = { x: H.to.x, y: H.to.y, z, yaw: H.to.yaw, then: H.to.then, above: H.to.above };
        /* (Fill and lay 7.43.6) a bag being laid into a wall does not press that wall's laid bags (things.ts) */
        if (H.to.into) t.layInto = H.to.into;
        if (!sim.handsStart(u, 'put', { at: u.carry.to })) { letGo(sim, u, t, null); sim.haulStop(u, null); return false; }
        H.phase = 'putting';
        return true;
      }
      if (!u.path.length || sim.time - H.path > 3) { u.path = routeTo(sim, u, standBy(sim, u, H.to.x, H.to.y, Math.max(0.45, (H.to.reach || 0.7) - 0.2), (H.to.reach || 0.7) - 0.05)); H.path = sim.time; }
      /* (Dig in 7.56) no nearer by a step in half a minute: he cannot get there, and puts it down rather than stand with
         it for good */
      if (dz < (H.best == null ? Infinity : H.best) - 0.3) { H.best = dz; H.bestAt = sim.time; }
      if (sim.time - (H.bestAt != null ? H.bestAt : H.since) > 30) {
        /* (How to carry anything 7.220) he sets it down where he stands, as the comment above always said: let go from his
           shoulder, a 33 kg log fell, rolled 70 m across a yard and into a man */
        if (u.carry && u.carry.t === t && !u.hands) {
          const a = u.angle || 0, at      = { x: u.x + DM.cos(a) * 0.6, y: u.y + DM.sin(a) * 0.6 };
          at.z = (sim.heightAt ? sim.heightAt(at.x, at.y) : 0) + (t.cz != null ? t.cz : t.h / 2) + 0.01;
          u.carry.to = at;
          if (sim.handsStart(u, 'put', { at })) { H.phase = 'putting'; H.gaveUp = true; u.intent = 'He cannot get to where it goes: he sets it down'; return true; }
        }
        sim.haulStop(u, 'He cannot get to where it goes'); return false;
      }
      /* (Alone 7.254) his hold going with more than a couple of metres still to go: he sets it down here and rests his hands
         (one thing in his hands: a sack in each is carried on, the harder-pressed hand's hold the man's) */
      const Ch = u.carry;
      if (Ch && Ch.left != null && Ch.left < HB.endure.margin && dz > 2 && !u.carry2 && !u.hands) {
        const a = u.angle || 0, at      = { x: u.x + DM.cos(a) * 0.6, y: u.y + DM.sin(a) * 0.6 };
        at.z = (sim.heightAt ? sim.heightAt(at.x, at.y) : 0) + (t.cz != null ? t.cz : t.h / 2) + 0.01;
        Ch.to = at;
        if (sim.handsStart(u, 'put', { at })) { H.phase = 'putting'; H.rest = true; u.path = []; u.intent = 'Down for a rest: his hold is going'; return true; }
      }
      u.intent = ((u.strainNow || 0) > HB.easy ? 'Straining under ' : 'Carrying ') + aOf(t.label);
      return true;
    }
    if (H.phase === 'rest') {
      /* resting his hands beside it; up again for the same place when his hold has come back, or he has waited long enough */
      if (sim.effortVoice) HB.voiceWork(sim, u, H, false);
      if ((u.holdSpent || 0) < HB.endure.rested || sim.time - H.restAt > HB.endure.most) {
        H.phase = 'go'; H.since = sim.time; H.best = Infinity; H.bestAt = sim.time; H.path = 0;
        u.intent = 'Up again: ' + aOf(t.label);
      }
      return true;
    }
    if (H.phase === 'putting') {
      if (u.carry && u.carry.t === t) return true;
      /* (Alone 7.254) down for a rest: his hands rest, and it is still his */
      if (H.rest && !u.carry) { H.rest = false; H.phase = 'rest'; H.restAt = sim.time; H.rests = (H.rests || 0) + 1; HB.stats.rests = (HB.stats.rests || 0) + 1; u.intent = 'Resting his hands'; return true; }
      if (t.claimed === u.id) t.claimed = null;
      /* (Heavy things) the one in his other hand, to its own place */
      if (H.t2 && u.carry && u.carry.t === H.t2 && H.to2) {
        H.t = H.t2; H.to = H.to2; H.t2 = null; H.to2 = null;
        H.phase = 'carry'; H.since = sim.time; H.best = Infinity; H.bestAt = sim.time;
        u.path = routeTo(sim, u, standBy(sim, u, H.to.x, H.to.y, Math.max(0.45, (H.to.reach || 0.7) - 0.2), (H.to.reach || 0.7) - 0.05)); H.path = sim.time;
        return true;
      }
      if (u.carry) return true;
      u.haul = null; u.path = []; u.goal = null;
      if (H.gaveUp) { HB.stats.haulsLeft++; u.intent = 'He could not get to where it goes, and set it down'; } else HB.stats.haulsDone++;
      return false;
    }
    return false;
  }

  /* ---- (Heavy things) A PAIR JOB: the player's man and a mate at a thing too heavy for one ------------------------------

     CALLED      E on it: the nearest man of his side within 20 m who can be spared (the work party's rule: not his
                 section's gunner or commander, not one under fire or busy) comes to its other end.
     LIFTED      each at his own end (0.42 m out from it), both lift at once (each his act, his end).
     CARRIED     the player walks; his mate keeps to his end, facing it, at a walk.
     DOWN        E again: both lower their ends. Either man killed, knocked down or let go, and the other puts his down. */
  const JOBS = new WeakMap();
  const jobsOf = (sim     )        => { let L = JOBS.get(sim); if (!L) { L = []; JOBS.set(sim, L); } return L; };
  HB.jobsOf = jobsOf;
  /* where a man stands to hold an end: 0.42 m out from it along its length, on the ground */
  function endStand(sim     , t     , e        )      {
    const d = t.l / 2 + 0.42, x = t.px + t.R[0] * e * d, y = t.py + t.R[3] * e * d;
    return { x, y };
  }
  const endOf = (t     , u     ) => ((u.x - t.px) * t.R[0] + (u.y - t.py) * t.R[3]) >= 0 ? 1 : -1;
  function mateFor(sim     , u     , t     )      {
    const P0 = S.sandbagModel && S.sandbagModel.party;
    const node = sim.commandNet && sim.commandNet.squads ? sim.commandNet.squads[u.squad] : null;
    const tp = { x: t.px, y: t.py };     // (a thing is where its body is: px, py)
    const half = (v     ) => { const b = sim.bodyOf ? sim.bodyOf(v) : null; return t.m / 2 <= HB.pair.share * HB.lift * (b && b.strength && b.strength.index || 1); };
    const ok = (v     ) => v !== u && v.team === u.team && dist(v, tp) < HB.pair.call && !v.pairJob && !v.carry && !v.hands && !v.haul && half(v) &&
      (P0 && P0.spare ? P0.spare(sim, v, u.team, node, null) : v.alive && !v.incapacitated);
    let best      = null, bd = Infinity;
    for (const v of sim.units) { if (!v || !v.alive || !ok(v)) continue; const d = dist(v, tp) + (v.squad === u.squad ? 0 : 10); if (d < bd) { bd = d; best = v; } }
    return best;
  }
  /* E on a thing two men carry: the call */
  P.playerPairCall = function (           u     , t     )      {
    if (!HB.on || !TH.on || !u || !t || !pairable(this, u, t)) return { ok: false, words: '' };
    if (u.pairJob) return { ok: false, words: 'He is at one already' };
    if (u.carry) return { ok: false, words: 'His hands are full' };
    if (t.held || t.claimed != null) return { ok: false, words: '' };
    const v = mateFor(this, u, t);
    if (!v) return { ok: false, words: theOf(t.label) + ', ' + Math.round(t.m) + ' kg: too heavy for one man, and nobody near to take the other end' };
    const e = endOf(t, u);
    const J = { t, lead: u.id, mate: v.id, e, phase: 'gather', since: this.time, best: Infinity, bestAt: this.time };
    u.pairJob = J; v.pairJob = J; t.claimed = u.id;
    v.path = []; v.goal = null; v.intent = 'To the other end of the ' + String(t.label).toLowerCase();
    jobsOf(this).push(J);
    HB.stats.pairs = (HB.stats.pairs || 0) + 1;
    return { ok: true, words: (v.name || 'A mate') + ' comes to the other end: stand at yours', J };
  };
  /* (Loading the line 7.220) Two of the battle's men carry t to a place (to: {x, y, z?: its middle's height there, within?,
     why?, then?(sim, t, J)}): lead and mate to its ends, up together, the lead walking it there, down together at its
     height, then what follows. -> the job, or null */
  P.pairCarryTo = function (           u     , v     , t     , to     )      {
    if (!HB.on || !TH.on || !u || !v || !t || !to || u.pairJob || v.pairJob || u.carry || v.carry || t.held) return null;
    const e = endOf(t, u);
    const J = { t, lead: u.id, mate: v.id, e, phase: 'gather', since: this.time, best: Infinity, bestAt: this.time, to };
    u.pairJob = J; v.pairJob = J; t.claimed = u.id;
    for (const w of [u, v]) { w.path = []; w.goal = null; w.intent = 'To his end of the ' + String(t.label).toLowerCase(); }
    jobsOf(this).push(J);
    HB.stats.pairs = (HB.stats.pairs || 0) + 1;
    return J;
  };
  function endJob(sim     , J     , why               )       {
    const L = jobsOf(sim), i = L.indexOf(J);
    if (i >= 0) L.splice(i, 1);
    for (const id of [J.lead, J.mate]) {
      const v = sim.unitById ? sim.unitById(id) : null;
      if (!v || v.pairJob !== J) continue;
      v.pairJob = null;
      if (v.carry && v.carry.t === J.t) letGo(sim, v, J.t, why);
    }
    if (J.t.claimed === J.lead) J.t.claimed = null;
  }
  /* E with his end in his hands: both down */
  P.playerPairPut = function (           u     )      {
    const J = u && u.pairJob;
    if (!J || J.phase !== 'carry') return { ok: false, words: '' };
    const v = this.unitById ? this.unitById(J.mate) : null;
    for (const w of [u, v]) if (w && w.carry && w.carry.t === J.t && !w.hands) this.handsStart(w, 'putEnd', {});
    J.phase = 'putting'; J.since = this.time;
    return { ok: true, words: 'Down together' };
  };
  /* (Loading the line 7.220) A man of a place (the airfield's: manual, his feet the place's own) has no battle legs to walk his
     path in a carry; the carry walks him, as the casualty carry walks its second man (medical.js): along his path at his pace,
     a careful 0.6 m/s with his end in his hands, a walk without */
  function feet(sim     , w     , dt        )       {
    if (!w || !w.manual || !w.path || !w.path.length) { if (w && w.manual) { w._vx = 0; w._vy = 0; } return; }
    const q = w.path[0], dx = q.x - w.x, dy = q.y - w.y, d = Math.hypot(dx, dy), v = w.carry ? Math.min(0.6, w.carry.legV || 0.6) : 1.3, st = v * dt;
    if (d <= st) { w.x = q.x; w.y = q.y; w.path.shift(); } else { w.x += dx / d * st; w.y += dy / d * st; }
    w._vx = d > 1e-6 ? dx / d * v : 0; w._vy = d > 1e-6 ? dy / d * v : 0; w._speed = v;
  }
  function pairStep(sim     , J     , dt        )       {
    if (J.to) { const a0 = sim.unitById ? sim.unitById(J.lead) : null, b0 = sim.unitById ? sim.unitById(J.mate) : null; feet(sim, a0, dt); feet(sim, b0, dt); }
    const u = sim.unitById ? sim.unitById(J.lead) : null, v = sim.unitById ? sim.unitById(J.mate) : null, t = J.t;
    const able = (w     ) => w && w.alive && !w.incapacitated;
    if (!able(u) || !able(v) || sim.things.indexOf(t) < 0 || t.broken) { endJob(sim, J, 'His end let fall'); return; }
    if (J.phase === 'gather') {
      const sv = endStand(sim, t, -J.e), su = endStand(sim, t, J.e);
      /* (Loading the line 7.220) on open ground the route finder may give no route (an airfield's apron): straight there */
      const rt = (w     , q     ) => { const r = routeTo(sim, w, q); return r.length ? r : [{ x: q.x, y: q.y }]; };
      /* (Loading the line 7.220) a lead who is one of the battle's men walks to his end himself */
      if (J.to && !u.possessed) {
        const d0 = Math.hypot(su.x - u.x, su.y - u.y);
        if (d0 > HB.pair.at) { u.posture = 'stand'; if (!u.path || !u.path.length || sim.time - (J.pathU || -1e9) > 3) { u.path = rt(u, su); J.pathU = sim.time; } }
        else u.path = [];
      }
      const dv = Math.hypot(sv.x - v.x, sv.y - v.y), du = Math.hypot(su.x - u.x, su.y - u.y);
      if (dv > HB.pair.at) {
        v.posture = 'stand';                       // up from his fire position to walk to it
        if (!v.path || !v.path.length || sim.time - (J.pathAt || -1e9) > 3) { v.path = J.to ? rt(v, sv) : routeTo(sim, v, sv); J.pathAt = sim.time; }
        if (dv < J.best - 0.3) { J.best = dv; J.bestAt = sim.time; }
        if (sim.time - J.bestAt > 30) { endJob(sim, J, null); u.intent = 'He cannot get to the other end'; }
        return;
      }
      v.path = []; v.angle = DM.atan2(t.py - v.y, t.px - v.x);
      if (du > HB.pair.at) { u.intent = 'Stand at your end of it'; return; }
      /* both at their ends: up together */
      u.angle = DM.atan2(t.py - u.y, t.px - u.x);
      const a = sim.handsStart(u, 'liftEnd', { thing: t, end: J.e }), b = sim.handsStart(v, 'liftEnd', { thing: t, end: -J.e });
      if (!a || !b) { endJob(sim, J, null); return; }
      J.phase = 'lifting'; J.since = sim.time;
      return;
    }
    if (J.phase === 'lifting') {
      if (u.hands || v.hands) return;
      if (!(u.carry && u.carry.t === t && v.carry && v.carry.t === t)) { endJob(sim, J, 'They could not lift it together'); return; }
      J.phase = 'carry'; J.since = sim.time;
      return;
    }
    if (J.phase === 'carry') {
      /* either end gone from a man's hands: the other puts his down */
      if (!(u.carry && u.carry.t === t) || !(v.carry && v.carry.t === t)) {
        J.why = (u.carry && u.carry.t === t) ? 'the mate lost his end' : 'the lead lost his end';
        for (const w of [u, v]) if (w.carry && w.carry.t === t && !w.hands) sim.handsStart(w, 'putEnd', {});
        J.phase = 'putting'; J.since = sim.time;
        return;
      }
      /* the mate goes the way his end pulls him, facing it: he feels the crate through his arms, the drag of it going
         where the player takes it, the pull of it at the end of his reach, and steps with it, further the harder it pulls;
         under a tug he stands. (Sent to a place of his own at his end, he chased it: from the line through the player and
         the crate, the crate turned about the player as he walked across to the line, and the line with it; from the
         crate's own frame, the place swung round twice as fast as his hands as it turned, he walked there, his hands
         took his end on ahead, and it turned faster. A man who only follows what he feels puts nothing in of his own.) */
      /* (Loading the line 7.220) carried to a place: the lead walks so that its middle comes over the place (his own end
         ahead of it, as far out as he holds it), and there both set it down at the place's height */
      if (J.to && !u.possessed) {
        const tx = J.to.x - t.px, ty = J.to.y - t.py, dd = Math.hypot(tx, ty);
        if (dd < (J.to.within || 0.25)) {
          u.path = []; v.path = [];
          for (const w of [u, v]) if (w.carry && w.carry.t === t && !w.hands) sim.handsStart(w, 'putEnd', {});
          J.phase = 'putting'; J.since = sim.time;
          return;
        }
        const ex = u.x - t.px, ey = u.y - t.py, el = Math.hypot(ex, ey) || 1, reach = t.l / 2 + 0.42;
        const gxu = J.to.x + ex / el * reach, gyu = J.to.y + ey / el * reach;
        u.posture = 'stand';
        /* at a careful two men's pace (EST 0.7 m/s): faster, the mate, who goes by what he feels through his end, falls behind it */
        if (u.carry) u.carry.legV = 0.6;
        if (!u.path || !u.path.length || sim.time - (J.pathU || -1e9) > 1) { u.path = [{ x: gxu, y: gyu }]; J.pathU = sim.time; }
        u.intent = 'Carrying his end of the ' + String(t.label).toLowerCase() + (J.to.why ? ' ' + J.to.why : '');
        if (sim.time - J.since > 90) { endJob(sim, J, null); return; }
        /* the mate knows where it is going too: to his own end's place there, at the same careful pace (following by
           feel alone he fell behind, and the pull on the lead's half of an 85 kg missile tore it from his hands) */
        if (v.carry) v.carry.legV = 0.6;
        v.posture = 'stand';
        v.path = [{ x: J.to.x - ex / el * reach, y: J.to.y - ey / el * reach }];
        v.angle = DM.atan2(t.py - v.y, t.px - v.x);
        v.intent = 'Carrying his end of the ' + String(t.label).toLowerCase() + (J.to.why ? ' ' + J.to.why : '');
        return;
      }
      const C2 = v.carry, gx = -(C2.fhx || 0), gy = -(C2.fhy || 0), gf = Math.hypot(gx, gy);
      v.posture = 'stand';
      if (gf > HB.pair.feel) { const st = Math.min(0.6, gf / HB.pair.give); v.path = [{ x: v.x + gx / gf * st, y: v.y + gy / gf * st }]; } else v.path = [];
      v.angle = DM.atan2(t.py - v.y, t.px - v.x);
      v.intent = 'Carrying his end of the ' + String(t.label).toLowerCase();
      return;
    }
    if (J.phase === 'putting') {
      if (u.hands || v.hands) return;
      if ((u.carry && u.carry.t === t) || (v.carry && v.carry.t === t)) { if (sim.time - J.since > 10) endJob(sim, J, null); return; }
      endJob(sim, J, null);
      /* (Loading the line 7.220) set down where it was going: what follows (a missile onto its rail) */
      if (J.to && J.to.then) J.to.then(sim, t, J);
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'pairs',
    reads: ['units', 'things'], writes: ['units', 'things'],
    phase: 'end', after: ['things'],
    when: (sim     ) => HB.on && jobsOf(sim).length > 0,
    run(sim     , dt        ) { for (const J of [...jobsOf(sim)]) pairStep(sim, J, dt); },
  });
  /* (Alone 7.254) every step: a hold comes back with the hands free (a man's alone or in a team), and a man carrying
     alone is heard as he strains under it (a team's men are, grasp.ts teamStep, by the same rule) */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'holds',
    reads: ['units', 'things'], writes: ['units'],
    phase: 'end', after: ['things'],
    when: (sim     ) => HB.on && !!((sim._holdSpent && sim._holdSpent.size) || (sim._carriers && sim._carriers.size) || (sim._leaning && sim._leaning.size)),
    run(sim     , dt        ) {
      const L = sim._carriers;
      if (L) for (const u of L) {
        const C = u.carry;
        if (!u.alive || !C || !C.t || C.t.team || C.t.pair || C.t.held !== u) { L.delete(u); continue; }
        if (!u.hands && C.mode !== 'rim') HB.voiceWork(sim, u, C, true);
        /* (Braced 7.254) the moment about his feet of what his hands hold up (a drum on its rim is the ground's) */
        let mf = 0, ms = 0;
        const a = u.angle || 0, ca = DM.cos(a), sa = DM.sin(a);
        for (const Q of [u.carry, u.carry2]) {
          if (!Q || !Q.t || Q.t.held !== u || Q.mode === 'rim' || !(Q.fz > 0)) continue;
          const dx = Q.t.px - u.x, dy = Q.t.py - u.y;
          mf += Q.fz * (dx * ca + dy * sa); ms += Q.fz * (dx * sa - dy * ca);
        }
        u._lf = mf; u._ls = ms; u._lmT = sim.time; leaningOf(sim).add(u);
      }
      /* (Braced 7.254) every man leaning, alone or in a team (grasp.ts teamHold): toward his balance under it, and upright
         again when it is off his hands */
      const LN = sim._leaning;
      if (LN) for (const u of LN) {
        const on = u.alive && u._lmT === sim.time;
        leanStep(sim, u, dt, on ? u._lf : 0, on ? u._ls : 0);
        if (!on && Math.abs(u.braceBack || 0) < 0.002 && Math.abs(u.braceSide || 0) < 0.002) { u.braceBack = 0; u.braceSide = 0; LN.delete(u); }
      }
      holdsBack(sim, dt);
    },
  });
  const baseThink = P.aiThink;
  if (baseThink) P.aiThink = function (           u     ) {
    /* (Heavy things) a man at his end of a pair's thing: the job moves him; he looks about him */
    if (HB.on && u && u.alive && u.pairJob && !u.possessed) { if (this.perceive) this.perceive(u); return; }
    if (HB.on && u && u.alive && u.haul) { if (haulStep(this, u)) return; }
    return baseThink.apply(this, arguments);
  };
  HB.haulStep = haulStep;

  /* A man killed or put down lets go of what he holds. */
  const baseIncap = P.incapacitate;
  if (baseIncap) P.incapacitate = function (           u     ) {
    if (u && u.carry && u.carry.t) letGo(this, u, u.carry.t, null);
    if (u && u.haul) { const t = u.haul.t; if (t && t.claimed === u.id) t.claimed = null; u.haul = null; }
    return baseIncap.apply(this, arguments);
  };

  /* For the tests and the page: take up the thing at once / put it down where his hands are (no act). */
  P.thingTake = function (           u     , t     )          { if (!canLift(this, u, t)) return false; takeUp(this, u, t); u.carry.blend = HB.hold.blend; u.posture = 'stand'; return true; };
  P.thingDrop = function (           u     )       { if (u && u.carry && u.carry.t) letGo(this, u, u.carry.t, null); };
  P.thingThrowNow = function (           u     , toward     )       {
    if (!u || !u.carry || !u.carry.t) return;
    const t = u.carry.t, v = throwVel(this, u, t, toward);
    letGo(this, u, t, null, v); thrownBy(this, u, t); HB.stats.throws++;
  };
  /* (The trial) His pistol thrown: out of his kit into his hand (kit.js kitLetGoGun: a gun on the ground's list from now,
     its body things.ts's), held as any thing in one hand is held, and thrown by the throw act toward `toward` ({x, y}, and
     `far` to throw it as far as it will go: at the angle that carries furthest from where it leaves his hand, below). The
     body flies through the air (things.ts) and lies where it comes to rest; the gun is there for whoever goes for it.
     -> the thing, or null (no pistol in his hand, his hands busy, or his hands could not start the throw). */
  P.gunThrow = function (           u     , toward     , why         )      {
    if (!HB.on || !u || !u.alive || u.carry || u.hands || !this.kitLetGoGun || !this.thingOfItem) return null;
    const it = this.kitLetGoGun(u, why || 'thrown');
    if (!it) return null;
    const a = u.angle || 0, gz = this.heightAt ? this.heightAt(u.x, u.y) : 0, hc = HB.carry.hand.at;
    const sx = DM.cos(a), sy = DM.sin(a);
    const at = { x: u.x + sx * hc[0] + sy * -hc[1], y: u.y + sy * hc[0] - sx * -hc[1], z: gz + (u.z || 0) + hc[2], yaw: a };
    const t = this.thingOfItem(it, at);
    if (!t) return null;
    takeUp(this, u, t);
    u.carry.blend = HB.hold.blend;
    if (!this.handsStart(u, 'throw', { toward, thing: t })) { letGo(this, u, t, null); return null; }
    HB.lastGunThrow = { by: u.id, t: this.time, item: it.id };
    return t;
  };
  /* (In both hands 7.206) The gun in his hands thrown: out of his kit into his hands (kit.ts kitLetGoGun for a pistol,
     kitLetGoLong for a rifle), held as any thing is held (on its own grips: throwing.ts), and thrown by the throw act on
     the throwing body toward `toward` (a pistol in one hand, overarm if it is far and underarm if near; a rifle across both
     hands, swung up, pushed or heaved by how far and how high). The gun lies where it comes to rest, for whoever takes it
     up. -> the thing, or null (nothing in his hands to throw, his hands busy, or no throw from here) */
  P.weaponThrow = function (           u     , toward     , why         )      {
    if (!HB.on || !u || !u.alive || u.carry || u.hands || !this.thingOfItem) return null;
    let it = this.kitLetGoGun ? this.kitLetGoGun(u, why || 'thrown') : null;
    if (!it && this.kitLetGoLong) it = this.kitLetGoLong(u, why || 'thrown');
    if (!it) return null;
    const a = u.angle || 0, gz = (this.heightAt ? this.heightAt(u.x, u.y) : 0) + (u.z || 0);
    const at = { x: u.x + DM.cos(a) * 0.35, y: u.y + DM.sin(a) * 0.35, z: gz + 1.05, yaw: a + Math.PI / 2 };
    const t = this.thingOfItem(it, at);
    if (!t) return null;
    takeUp(this, u, t);
    u.carry.blend = HB.hold.blend;
    const TC = S.throwModel, arg      = { toward, thing: t };
    if (TC && TC.on) arg.plan = TC.plan(this, u, t, toward, {});
    if (!this.handsStart(u, 'throw', arg)) { letGo(this, u, t, null); return null; }
    HB.lastWeaponThrow = { by: u.id, t: this.time, item: it.id, kind: t.kind, style: arg.plan ? arg.plan.style : null };
    return t;
  };
  /* Shift+G: the player's man throws the gun in his hands where he looks */
  P.playerThrowWeapon = function (           u     , at     )      {
    if (!HB.on || !u || !u.possessed || !u.alive || !at) return { ok: false, words: '' };
    if (u.carry) return { ok: false, words: 'His hands are full' };
    if (u.hands) return { ok: false, words: 'His hands are busy' };
    if (u.posture === 'prone') return { ok: false, words: 'Not from lying down' };
    const toward = { x: at.x, y: at.y, z: at.z != null ? at.z : (this.heightAt ? this.heightAt(at.x, at.y) : 0), land: true };
    const t = this.weaponThrow(u, toward, 'thrown');
    if (!t) return { ok: false, words: 'Nothing in his hands to throw' };
    const h = u.hands, pl = h && h.arg && h.arg.plan, TC = S.throwModel;
    return { ok: true, thing: t, words: 'Throwing his ' + String(t.label).toLowerCase() + (pl && TC ? ' ' + (TC.words[pl.style] || '') + ', ' + Math.round(pl.eps * 100) + '% of his strength' : '') };
  };
  /* The release angle that carries furthest, a thing let go at v from h above the ground it lands on (no air):
         tan th = v / sqrt(v^2 + 2 g h)
     45 degrees from the ground itself, lower the higher the hand (a 15.6 m/s throw from 1.9 m: 43 degrees). The air takes
     a little more off a fast light thing (things.ts drags it), which is why a thrower goes a little flatter still. */
  const farAngle = (v        , h        ) => DM.atan2(v, sqrt(v * v + 2 * TH.g * Math.max(0, h)));
  HB.farAngle = farAngle;
  /* ---- the player's own hands (Take hold 7.43.2) ------------------------------------------------------------------------

     The man under the player's hand (possess.js) takes, carries, puts down and throws with the same acts as every other
     man: only the choosing is the player's. What he takes is what his eye's ray meets (the battle's own ray, its boxes and
     its ground), if it is within the haul's reach; it goes down where his look meets a surface within that reach, or in
     front of him; thrown, it is meant to land where he looks, and strays by the battle's one rule for a man's throw
     (grenades.js S.throwSigma). The page (pov-control.js) gives the keys and the look. */

  /* What his eye's ray meets first within `far` m along dir (a unit vector): where, how far, by which face (the axis of the
     box face it went in by: 'z' is a top when he looks down), and the thing, if it is one. */
  P.lookHit = function (           eye     , dir     , far        )      {
    if (!this.ray) return null;
    let h      = null;
    try { h = this.ray(eye, { x: eye.x + dir.x * far, y: eye.y + dir.y * far, z: eye.z + dir.z * far }, null); } catch (e) { h = null; }
    if (!h) return null;
    const d = h.t * far, o = h.o;
    return { x: eye.x + dir.x * d, y: eye.y + dir.y * d, z: eye.z + dir.z * d, d, o, axis: h.axis || null, down: dir.z < 0,
      ground: !!(o && o.terrain), thing: o && o.thing && !o.away ? o.thing : null };
  };
  const theOf = (label        ) => 'the ' + label.toLowerCase();
  /* Within his reach: the haul's (HB.reach past its own size, from his feet), and no higher than his hands go over his
     head (EST 2.0 m for the standard man, by his stature) */
  function inReach(sim     , u     , t     )          {
    if (Math.hypot(t.px - u.x, t.py - u.y) > HB.reach + t.rad) return false;
    const g = sim.heightAt ? sim.heightAt(u.x, u.y) : 0, b = sim.bodyOf ? sim.bodyOf(u) : null, k = b && b.stature ? b.stature / 1.75 : 1;
    let top = -Infinity;
    for (let i = 0; i < t.n; i++) { const p = TH.api.world(t, i); if (p[2] > top) top = p[2]; }
    return top - g <= 2.0 * k && top - g > -0.5;
  }
  /* What his hands would do with the thing he looks at, or why they cannot: {ok, words} (words for the player) */
  P.playerCanTake = function (           u     , t     )      {
    if (!HB.on || !TH.on || !u || !t) return { ok: false, words: '' };
    /* (Each hand) a thing under a kilo in grams: a 65 g ball read 0.0 kg */
    const what = theOf(t.label) + ', ' + (t.m < 0.995 ? Math.round(t.m * 1000) + ' g' : (t.m < 9.95 ? t.m.toFixed(1) : Math.round(t.m)) + ' kg');
    /* (Heavy things) a sack in his hand and a sack before him: the second in his other hand */
    const two = !!u.carry && canLift2(this, u, t);
    if (u.carry && !two) return { ok: false, words: u.carry2 ? 'Both his hands are full' : 'His hands are full' };
    if (t.held || this.things.indexOf(t) < 0) return { ok: false, words: '' };
    if (t.K.carry === 'gun') return { ok: false, words: '' };
    /* (Tailgate) strapped down on a lorry for the road: the straps come off at the drop */
    if (t.lashed) return { ok: false, words: what + ': lashed down' };
    /* (Heavy things) a drum: tipped onto its rim and walked */
    if (t.K.carry === 'roll' && !canLift(this, u, t) && !pairable(this, u, t)) return u.carry ? { ok: false, words: 'His hands are full' } : !inReach(this, u, t) ? { ok: false, words: what + ': out of his reach' } : { ok: true, words: what + ': E to tip it onto its rim and roll it', rim: true };
    /* (Make way 7.227) a thing more than his alone (its plan's men, grasp.ts): E calls as many as it wants, him among them;
       the two men's carry of before is this with two (`pair` still says two men's) */
    if (HB.teamFor && (t.K.carry === 'plan' || pairable(this, u, t))) {
      const T2 = HB.teamFor(this, u, t);
      if (T2) return T2.ok ? (u.teamJob ? { ok: false, words: what + ': lifting it with his mates' } : { ok: true, words: what + ': ' + T2.words + '; E to call them', team: true, pair: T2.n === 2 }) : { ok: false, words: what + ': ' + T2.words };
    }
    /* (Heavy things) a thing for two men: E calls a mate to its other end */
    if (pairable(this, u, t)) return u.pairJob ? { ok: false, words: what + ': lifting it with his mate' } : { ok: true, words: what + ': too heavy for one man; E to call a mate to its other end', pair: true };
    if (!canLift(this, u, t)) return { ok: false, words: what + ': too heavy for him' };
    if (u.posture === 'prone') return { ok: false, words: what + ': he must get up to lift it' };
    if (!inReach(this, u, t)) return { ok: false, words: what + ': out of his reach' };
    if (two) return { ok: true, words: what + ', in his other hand', two: true };
    return { ok: true, words: what };
  };
  /* (At his knees 7.43.7) The thing he means: the one his eye's ray meets; or, where his look meets the ground instead,
     the thing he could lift within his reach that lies ahead of him (within 30 degrees of his look) nearest where his look
     meets the ground. A man can look no further down than his neck and back allow (kneeling, 69 degrees: pov-control.js
     PITCH): a sandbag he has just filled lies 0.45 m before his knees, 73 degrees under his eye, and his look fell on the
     ground past it, so E filled another bag instead of taking that one. */
  const AHEAD = 0.52, NEAR = 1.0;
  P.thingLookedAt = function (           u     , L     , eye     , dir     )      {
    if (L && L.thing) return L.thing;
    if (!u || !dir || (L && !L.ground)) return null;
    const yaw = DM.atan2(dir.y, dir.x), gx = L ? L.x : u.x + DM.cos(yaw) * 1.2, gy = L ? L.y : u.y + DM.sin(yaw) * 1.2;
    let best      = null, bd = NEAR;
    for (const t of this.thingsNear ? this.thingsNear(u.x, u.y, 2.5) : []) {
      if (t.held || t.slot || t.K.box === false || t.K.carry === 'gun' || !inReach(this, u, t)) continue;
      let da = DM.atan2(t.py - u.y, t.px - u.x) - yaw;
      while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      if (abs(da) > AHEAD) continue;
      const d = Math.hypot(t.px - gx, t.py - gy);
      if (d < bd) { bd = d; best = t; }
    }
    return best;
  };
  /* E on a thing: the lift, his own act (his rifle onto its sling, the bend or the kneel, the grip, the lift) */
  P.playerTake = function (           u     , t     )      {
    if (!u || !u.possessed || !u.alive || u.incapacitated) return { ok: false, words: '' };
    const c = this.playerCanTake(u, t);
    if (!c.ok) return c;
    if (u.hands) return { ok: false, words: 'His hands are busy' };
    /* (Small things in the hand) with something already in a hand of his own (grips.ts) */
    if (u.ownHands && (u.ownHands.L.t || u.ownHands.R.t)) return { ok: false, words: 'His hands are full' };
    if (c.team && this.playerTeamCall) return this.playerTeamCall(u, t);
    if (c.pair) return this.playerPairCall(u, t);
    if (c.rim) return this.handsStart(u, 'rim', { thing: t }) ? { ok: true, words: 'Tipping ' + theOf(t.label) + ' onto its rim' } : { ok: false, words: 'His hands are busy' };
    if (!this.handsStart(u, c.two ? 'lift2' : 'lift', { thing: t })) return { ok: false, words: 'His hands are busy' };
    return { ok: true, words: (c.two ? 'Taking ' : 'Lifting ') + c.words };
  };
  /* Where it would go down, from where he looks: on the ground or on a top he looks at within his reach; looking at a
     side, at its foot on his side; else in front of him, as the haul puts it down. Its middle's height there. */
  function putSpot(sim     , u     , t     , L     )      {
    const reach = HB.reach + t.rad, half = t.cz != null ? t.cz : t.h / 2, hz = (x        , y        ) => sim.heightAt ? sim.heightAt(x, y) : 0;
    let p      = null;
    if (L && Math.hypot(L.x - u.x, L.y - u.y) <= reach && Math.hypot(L.x - u.x, L.y - u.y) >= 0.3) {
      if (L.ground) p = { x: L.x, y: L.y, z: L.z, on: 'the ground' };
      else if (L.axis === 'z' && L.down && L.thing) p = topOf(L.thing, L.x, L.y);
      else if (L.axis === 'z' && L.down) p = { x: L.x, y: L.y, z: L.z, n: [0, 0, 1], on: 'it' };
      else {
        const hx = L.x - u.x, hy = L.y - u.y, hd = Math.hypot(hx, hy) || 1, back = t.rad * 0.7 + 0.05;
        const x = L.x - hx / hd * back, y = L.y - hy / hd * back;
        if (Math.hypot(x - u.x, y - u.y) >= 0.3) p = { x, y, z: hz(x, y), on: 'the ground' };
      }
    }
    if (!p) {
      const a = u.angle || 0, r = t.rad + 0.35, x = u.x + DM.cos(a) * r, y = u.y + DM.sin(a) * r;
      p = { x, y, z: hz(x, y), on: 'the ground' };
    }
    /* set down flush: on the ground, its slope there (the heights 0.2 m either side); on a thing, that face's own turn */
    if (!p.n) {
      const e = 0.2, gx = (hz(p.x + e, p.y) - hz(p.x - e, p.y)) / (2 * e), gy = (hz(p.x, p.y + e) - hz(p.x, p.y - e)) / (2 * e), l = sqrt(gx * gx + gy * gy + 1);
      p.n = [-gx / l, -gy / l, 1 / l];
    }
    /* its middle half its height off the face, along the face's own up, and a centimetre clear */
    p.x += p.n[0] * (half + 0.01); p.y += p.n[1] * (half + 0.01); p.z += p.n[2] * (half + 0.01);
    return p;
  }
  /* The true top of a thing at (x, y): the battle's box round it stands level (the ray meets that box's top, above a
     tilted crate's own face), so the face of its own box that looks most upward, and where that face's plane is under
     (x, y), kept to the face. */
  function topOf(o     , x        , y        )      {
    const R = o.R, bo = o.box;
    let k = 2, best = -1;
    for (let j = 0; j < 3; j++) { const up = abs(R[6 + j]); if (up > best) { best = up; k = j; } }
    const s = R[6 + k] >= 0 ? 1 : -1, n = [s * R[k], s * R[3 + k], s * R[6 + k]];
    const cx = o.px + R[0] * bo[3] + R[1] * bo[4] + R[2] * bo[5], cy = o.py + R[3] * bo[3] + R[4] * bo[4] + R[5] * bo[5], cz = o.pz + R[6] * bo[3] + R[7] * bo[4] + R[8] * bo[5];
    const fx = cx + n[0] * bo[k], fy = cy + n[1] * bo[k], fz = cz + n[2] * bo[k];
    /* (x, y) kept on the face: in the face's own two axes, within its half sizes */
    const a1 = (k + 1) % 3, a2 = (k + 2) % 3;
    const ax = [R[a1], R[3 + a1], R[6 + a1]], bx = [R[a2], R[3 + a2], R[6 + a2]];
    const dz0 = n[2] > 0.2 ? fz - (n[0] * (x - fx) + n[1] * (y - fy)) / n[2] : fz;
    let q1 = (x - fx) * ax[0] + (y - fy) * ax[1] + (dz0 - fz) * ax[2], q2 = (x - fx) * bx[0] + (y - fy) * bx[1] + (dz0 - fz) * bx[2];
    q1 = clamp(q1, -bo[a1], bo[a1]); q2 = clamp(q2, -bo[a2], bo[a2]);
    return { x: fx + ax[0] * q1 + bx[0] * q2, y: fy + ax[1] * q1 + bx[1] * q2, z: fz + ax[2] * q1 + bx[2] * q2, n, on: theOf(o.label) };
  }
  HB.putSpot = putSpot;
  /* E with it in his hands: put down where he looks (L: P.lookHit's, or null), his own act */
  P.playerPut = function (           u     , L     )      {
    if (!HB.on || !u || !u.possessed || !u.carry || !u.carry.t) return { ok: false, words: '' };
    if (u.hands) return { ok: false, words: 'His hands are busy' };
    if (u.teamJob && this.playerTeamPut) return this.playerTeamPut(u);
    if (u.pairJob) return this.playerPairPut(u);
    if (u.carry.mode === 'rim') return this.handsStart(u, 'rimSet', {}) ? { ok: true, words: 'Standing it up' } : { ok: false, words: 'His hands are busy' };
    const t = u.carry.t, p = putSpot(this, u, t, L);
    u.carry.to = { x: p.x, y: p.y, z: p.z, n: p.n };
    if (!this.handsStart(u, 'put', { at: u.carry.to })) { u.carry.to = null; return { ok: false, words: 'His hands are busy' }; }
    return { ok: true, words: 'Putting ' + theOf(t.label) + ' down on ' + p.on, at: p };
  };
  /* G with it in his hands: thrown to land at `at` (where he looks), straying as any man's throw does */
  P.playerThrowThing = function (           u     , at     )      {
    if (!HB.on || !u || !u.possessed || !u.carry || !u.carry.t || !at) return { ok: false, words: '' };
    if (u.hands) return { ok: false, words: 'His hands are busy' };
    if (u.posture === 'prone') return { ok: false, words: 'Not from lying down' };
    const t = u.carry.t, d = Math.hypot(at.x - u.x, at.y - u.y);
    /* (The throw 7.205) the throwing body: thrown at the very place he looks, and where it lands is what his throw does
       (his muscles' own noise, his timing, his belief of his own throw: throwing.ts), with no dice laid over it */
    const TC = S.throwModel;
    if (TC && TC.on && !u.carry2) {
      const toward = { x: at.x, y: at.y, z: at.z != null ? at.z : (this.heightAt ? this.heightAt(at.x, at.y) : 0), land: true, style: at.style || null };
      const pl = TC.plan(this, u, t, toward, { style: at.style || null });
      if (!this.handsStart(u, 'throw', { toward, plan: pl })) return { ok: false, words: 'His hands are busy' };
      HB.lastAim = { toward, most: pl.most, from: { x: u.x, y: u.y }, t: this.time, style: pl.style, eps: pl.eps };
      const how = TC.words[pl.style] || '';
      return { ok: true, words: 'Throwing ' + theOf(t.label) + ' ' + how + ', ' + Math.round(pl.eps * 100) + '% of his strength' +
        (pl.short ? ': it will fall short, ' + pl.most.toFixed(1) + ' m is his most' : ''), most: pl.most, toward, plan: pl };
    }
    const sg = S.throwSigma ? S.throwSigma(this, u, d, t.m) : 0;
    const gauss = () => { let s = 0; for (let i = 0; i < 3; i++) s += this.random() - 0.5; return s * 1.15; };
    const x = clamp(at.x + gauss() * sg, 1, this.map.w - 1), y = clamp(at.y + gauss() * sg, 1, this.map.h - 1);
    const toward = { x, y, z: this.heightAt ? this.heightAt(x, y) : 0, land: true };
    if (!this.handsStart(u, 'throw', { toward })) return { ok: false, words: 'His hands are busy' };
    /* will it get there: his arms' most from where it will leave his hands (where he carries it, swung out: THROW_OUT) */
    const vMax = throwSpeed(this, u, t.m, !!modeOf(t).two);
    const c0 = carryAt(this, u, t, u.carry.mode), a = u.angle || 0;
    const ox = c0.x + DM.cos(a) * THROW_OUT[0] - u.x, oy = c0.y + DM.sin(a) * THROW_OUT[0] - u.y, oz = c0.z + THROW_OUT[1];
    const el = t.m > 5 ? 0.52 : 0.35, h = oz - toward.z - (t.cz != null ? t.cz : t.h / 2);
    const most = Math.hypot(ox, oy) + rangeAt(vMax, el, Math.max(0, h));
    /* the last throw the player asked for, for the drawing and the gallery */
    HB.lastAim = { toward, most, from: { x: u.x, y: u.y }, t: this.time };
    return { ok: true, words: 'Throwing ' + theOf(t.label) + (d > most + 0.3 ? ': it will fall short, ' + most.toFixed(1) + ' m is his most' : ''), most, toward };
  };
  /* A click with it in his hands: he lets it fall (to have his rifle) */
  P.playerLetFall = function (           u     )      {
    if (!u || !u.possessed || !u.carry || !u.carry.t || u.hands) return { ok: false, words: '' };
    const t = u.carry.t;
    letGo(this, u, t, null, [u._vx || 0, u._vy || 0, 0]);
    HB.stats.drops++;
    return { ok: true, words: 'He lets ' + theOf(t.label) + ' fall' };
  };
  /* Given back to his section with it in his hands: he puts it down himself, in front of him (and any man carrying with
     no haul and no player does the same: the battle's men are never left holding a thing they cannot fire past) */
  function putDownIdle(sim     , u     )       {
    /* (Heavy things) a man at his end of a pair's thing keeps it: the job sets it down, with his mate */
    if (u.pairJob) return;
    if (u.carry && u.carry.mode === 'rim') { sim.handsStart(u, 'rimSet', {}); return; }
    const t = u.carry.t, p = putSpot(sim, u, t, null);
    u.carry.to = { x: p.x, y: p.y, z: p.z, n: p.n };
    if (!sim.handsStart(u, 'put', { at: u.carry.to })) { u.carry.to = null; letGo(sim, u, t, null); }
  }
  const baseRelease = P.release;
  if (baseRelease) P.release = function (           u     ) {
    const r = baseRelease.apply(this, arguments);
    if (HB.on && u && u.alive && u.carry && u.carry.t && !u.haul && !u.hands) putDownIdle(this, u);
    return r;
  };
  const thinkHaul = P.aiThink;
  P.aiThink = function (           u     ) {
    if (HB.on && u && u.alive && u.carry && u.carry.t && !u.haul && !u.possessed && !u.hands) { putDownIdle(this, u); return; }
    return thinkHaul.apply(this, arguments);
  };

  root.CinderHandle = { model: HB, modeOf, canLift, inReach, putSpot };
})(typeof globalThis !== 'undefined' ? globalThis : this);
