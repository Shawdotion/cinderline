/* GENERATED from src/pilot-look.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* pilot-look.ts (Face on): where a pilot is looking, and his head on its way there.

   Every pilot in the battle is doing something it already knows about: flying a run at a target, putting down on a spot,
   breaking from a missile his crew saw, taxiing to the runway, coming home. And every pilot is a man of his own
   (aircrew.ts: his army's person, schooled as an aviator): what he looks at and how follows from the two, and from nothing
   the battle does not know.

     WHAT HIS TASK ASKS   a short list of what his eyes are wanted for this moment, each with a weight: the way ahead
                          (into the turn when he turns), his instruments, the target of his run, the spot he is putting
                          down on, the other aircraft of his, the ground out of his own side, the men going out of the
                          cabin, the sight's screen (a gunship's operator), the warning panel after a hit, the bombs' fall
                          behind him. A threat his crew has seen (heat.ts: a missile it called) is looked at first.
     WHO HE IS            the weights and the times are his: his discipline keeps up his cross-check of the instruments,
                          his caution his lookout, his empathy his eye on his wingman and on the men at the door; his
                          composure, or the want of it, how hard a run's target or a threat holds his eyes (the tunnel every
                          instructor warns of), and the quirk of a man who holds a target too long holds it longer still.
                          His training and his eye for the ground (observation) make his looks short: about half a second
                          on an instrument for an expert, over a second for a novice; outside, one to two and a half
                          seconds (EST from eye-tracking work on pilots). A scan that drifts to one side drifts so in the
                          air as on the ground; sharp eyes take in the ground quicker; poor eyes in bad light peer at it.
     HIS HABITS           what no school takes out of a man, the same in every battle, from his name: whether he turns
                          his head to look or only his eyes (people differ in it, and keep to it), how he carries his head,
                          and a look of his own he goes back to (the clock, the fuel, the mirror, his kneeboard).
     HIS NECK             the head takes what his eyes do not, within the reach a man strapped in has, less as he gets
                          older. A turn follows the smoothest path there is from rest to rest, the minimum-jerk curve, in
                          0.12 s plus 4.5 ms a degree (a 60 degree turn in 0.39 s, at most 290 degrees a second), quicker
                          for a strong neck. Under g his head and helmet weigh n times what they did (six kilograms weigh
                          thirty at 5 g): it turns slower, and sags, and past what his neck can hold (8 g for an average
                          man, EST; more for a strong one) not at all.

   (Eyes out) It is the battle's eye for its aircrew. The battle steps every pilot's look ten times a second ('pilot.look'),
   keeps it on his own record, and a crew sees a launch only where one of them is looking (sees, fieldOf: heat.ts asks it
   before its seats' fields). Its choices are drawn from the man's name and his count of looks, never from the battle's
   dice. The page only reads it (lookAt): the face camera (sight-view.js FACE) and the pilot in his seat (face-cam.js,
   battle-air.js) turn his head by it between the battle's steps. S.pilotLookModel.on is the switch. (Hot metal
   7.37.8) A jet's pilot sees a launch by the same look (heat.ts asks sees for him as for a helicopter's crew), and a
   missile he has been warned of is looked at first. */
(function (root     ) {
  'use strict';
  const DEG = Math.PI / 180;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const lerp = (a        , b        , t        ) => a + (b - a) * t;
  const wrap = (a        ) => Math.atan2(Math.sin(a), Math.cos(a));

  const K = {
    /* the head on the neck, strapped in, at 25 (EST): either way, up, down; and the reach lost a year past 25 (EST) */
    neck: { yaw: 82 * DEG, up: 50 * DEG, down: 45 * DEG, perYear: .35 * DEG },
    /* the share of a look the eyes take before the head moves: the eye-mover's and the head-mover's (EST) */
    eyes: { most: 22 * DEG, least: 7 * DEG, pitch: 10 * DEG },
    /* a head turn's time: a fixed part and a part by its angle (s, s per degree; EST from measured head saccades) */
    turn: { t0: .12, perDeg: .0045 },
    /* how long a look rests (s): [elite, untrained]; inside the cockpit, outside, on the target of a run, on a threat */
    dwell: { in: [.45, 1.15], out: [.9, 2.4], target: [1.6, 4.5], threat: [1.4, 1.4] },
    /* the head and the helmet (kg); the g an average neck can turn it at no longer, and a strong neck's more (per strength
       index above 1); how far it sags a g (EST) */
    head: { kg: 4.5, helmet: 1.5, lockG: 8, lockPerStrength: 2, sag: 1.2 * DEG },
    /* a look elsewhere moved by more than this starts a new turn; less, and the head follows it */
    pursue: 4 * DEG,
  };

  /* ---- the pilots ---------------------------------------------------------------------------------------------------- */

  /* A helicopter's two front seats: each pilot's eye in the airframe (m; x forward, y to starboard, z up from the datum,
     cabin.ts's and river-fx.js's frame), as the battle seats him (rotors.ts crewPlace: his crew record's seat). (First seat
     7.244) It had a table of its own here, which put an H-60's pilot in command on the right while the battle, its cabin
     and his wounds had him on the left, and gave the HH-60 and the MV-22 the Mi-8's eyes and its commander's side. */
  function seatEye(h     , i        )           {
    const c = h && h.crew && h.crew[i], RT = root.CinderRotors && root.CinderRotors.model;
    if (c && c.seat) return [c.seat[0], c.seat[1], c.seat[2]];
    return RT && RT.crewPlace ? RT.crewPlace(h.kind, i) : [5.6, i ? .55 : -.55, 1.6];
  }
  const FLYING = new Set(['pilot', 'commander', 'operator']);
  const live = (h     ) => h && h.state !== 'GONE' && h.state !== 'WAITING';
  const isRotor = (sim     , o     ) => !!(sim.rotors && sim.rotors.includes(o));

  /* Every pilot in the battle at his seat: {craft, seat, role, side (-1 left, 0 the middle, 1 right), team}. A helicopter's
     commander and pilot (or a gunship's pilot and operator, who is a pilot too), while they are in it; a jet's one pilot,
     while she has one in her. */
  function pilots(sim     )        {
    const out        = [];
    for (const h of sim.rotors || []) {
      if (!live(h) || !h.crew) continue;
      h.crew.forEach((c     , i        ) => {
        if (!FLYING.has(c.role) || i > 1) return;
        if (c.ejected) return;
        out.push({ craft: h, seat: i, role: c.role, side: seatEye(h, i)[1] < 0 ? -1 : 1, team: h.team, out: !!c.out, kind: 'rotor' });
      });
    }
    for (const p of sim.aircraft || []) {
      if (!Number.isFinite(p.x) || p.gone || p.empty || p.ejected) continue;
      /* (Hot metal 7.37.8) a pilot the airframe has hurt out cold, or killed, in his seat looks at nothing */
      const Pl = p.af && p.af.pilot;
      out.push({ craft: p, seat: 0, role: 'pilot', side: 0, team: p.team, out: !!(Pl && (Pl.out || Pl.dead)), kind: 'jet' });
    }
    return out;
  }

  /* The airframe as the battle has it: an origin and its three axes (x forward, y starboard, z up). The page passes its
     own, the aircraft as drawn this frame, so that the head and the camera are where the picture has them. */
  function battleFrame(sim     , o     ) {
    const FL = root.CinderFlight, A = FL.axes(o.angle || 0, o.pitch || 0, o.roll || 0);
    if (isRotor(sim, o)) return { o: [o.x, o.y, sim.rotorBase ? sim.rotorBase(o) : o.h || 0], F: A.F, R: A.R, U: A.U };
    return { o: [o.x, o.y, o.z || 0], F: A.F, R: A.R, U: A.U };
  }
  const toLocal = (Fr     , w          ) => {
    const d = [w[0] - Fr.o[0], w[1] - Fr.o[1], w[2] - Fr.o[2]];
    return [d[0] * Fr.F[0] + d[1] * Fr.F[1] + d[2] * Fr.F[2], d[0] * Fr.R[0] + d[1] * Fr.R[1] + d[2] * Fr.R[2], d[0] * Fr.U[0] + d[1] * Fr.U[1] + d[2] * Fr.U[2]];
  };
  const toWorld = (Fr     , l          ) => [Fr.o[0] + Fr.F[0] * l[0] + Fr.R[0] * l[1] + Fr.U[0] * l[2], Fr.o[1] + Fr.F[1] * l[0] + Fr.R[1] * l[1] + Fr.U[1] * l[2], Fr.o[2] + Fr.F[2] * l[0] + Fr.R[2] * l[1] + Fr.U[2] * l[2]];

  /* His eye in the airframe: a helicopter's from the seat's place, a jet's the battle's own (flight.ts WING.eye) */
  function eyeOf(sim     , P     )           {
    if (P.kind === 'rotor') return seatEye(P.craft, P.seat);
    const FL = root.CinderFlight, W = FL && FL.WING ? FL.WING[P.craft.model] || FL.WING.hog : null;
    return W ? W.eye.slice() : [4.6, 0, 1.5];
  }
  const ground = (sim     , x        , y        ) => sim.heightAt ? sim.heightAt(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) : 0;

  /* ---- the man ------------------------------------------------------------------------------------------------------- */

  function hash01(s        , n         ) {
    let h = 2166136261;
    const k = n == null ? s : s + ':' + n;
    for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }
  /* the looks a man may have of his own, one of which is his */
  const PETS = [
    { what: 'the clock', why: 'his times', in: true, dir: (s        ) => [-s * 14 * DEG, -24 * DEG] },
    { what: 'the fuel', why: 'what is left', in: true, dir: (s        ) => [s * 6 * DEG, -33 * DEG] },
    { what: 'the mirror', why: 'behind him', in: false, dir: (s        ) => [-s * 4 * DEG, 24 * DEG] },
    { what: 'his kneeboard', why: 'his notes', in: true, dir: (s        ) => [s * 9 * DEG, -55 * DEG] },
  ];
  const STYLE = new WeakMap          ();
  /* How this man looks about: from his person (aircrew.ts) and his body, kept with the person. A seat with nobody made for
     it yet (the first second of an aircraft) is looked out of by the aircraft's own skill, plainly. */
  function styleOf(sim     , P     )      {
    const AC = root.CinderAircrew, p = AC ? AC.personOf(sim, P.craft, P.seat) : null;
    return styleFor(sim, p, String(P.craft.id) + ':' + P.seat, clamp(P.craft.skill ?? .75, 0, 1), P.team);
  }
  /* (Alive aboard) the same for any man of the battle from his person, a pilot's or a soldier's (the two are one kind of
     record: training, skills, traits and quirks): crew-look.ts asks it for the men aboard a vehicle. key0 and skill0 stand
     for a seat with nobody in it yet. */
  function styleFor(sim     , p     , key0        , skill0        , team        )      {
    const AC = root.CinderAircrew;
    const night = sim.timeOfDay === 'night' || sim.timeOfDay === 'dusk';
    if (p) { const s = STYLE.get(p); if (s && s.night === night) return s; }
    const tr = p && p.traits || {}, sk = p && p.skills || {}, quirks = new Set((p && p.quirks || []).map((q     ) => q && q.id || q));
    const key = p ? (p.nameKey ?? p.name ?? '') + ':' + p.id : key0;
    const train = p ? p.training ?? .6 : skill0, obs = sk.observation ?? train, comp = sk.composure ?? tr.composure ?? .55;
    const body = p && AC ? AC.bodyOf(sim, team, p) : null, age = body && body.age || 30, strength = body && body.strength && body.strength.index || 1;
    const cau = tr.caution ?? .55, dis = tr.discipline ?? .6, emp = tr.empathy ?? .55;
    const pet = PETS[Math.floor(hash01(key, 7) * PETS.length)];
    const S = {
      night, name: p ? p.name : null, person: p, key, age, strength, quirks: [...quirks],
      /* 0 the untrained, 1 the best: how short his looks are */
      sharp: clamp(.55 * train + .45 * obs, 0, 1),
      w: { in: .6 + .9 * dis + .4 * train, out: .45 + 1.1 * cau + .35 * obs, mate: .3 + .9 * emp + .3 * cau, men: .4 + 1.3 * emp,
        tunnel: 1 + 1.4 * (1 - comp) + (quirks.has('fixation') ? .8 : 0) - (quirks.has('cool') ? .35 : 0), pet: .25 + .5 * hash01(key, 8) },
      dwell: { in: 1, out: (quirks.has('sharp-eyed') ? .8 : 1) * (night && quirks.has('low-light') ? 1.35 : 1), target: (1 + .5 * (1 - comp)) * (quirks.has('fixation') ? 1.6 : 1),
        threat: (quirks.has('cool') ? .8 : 1) * (1 + .6 * (1 - comp)) * (quirks.has('first-contact') ? 1.4 : 1) },
      /* a disciplined man's looks last as long each time; a loose one's come and go */
      spread: .25 + .6 * (1 - dis),
      /* the side a drifting scan goes to, and how far */
      drift: quirks.has('scan-drift') ? (hash01(key, 3) < .5 ? -1 : 1) : 0,
      eyes: lerp(K.eyes.least, K.eyes.most, hash01(key, 1)),
      reach: clamp(K.neck.yaw - K.neck.perYear * Math.max(0, age - 25), 55 * DEG, K.neck.yaw),
      speed: (.88 + .24 * hash01(key, 2)) * clamp(.8 + .2 * strength, .7, 1.25),
      lockG: K.head.lockG + K.head.lockPerStrength * (strength - 1),
      carriage: { pitch: (hash01(key, 4) - .5) * 7 * DEG, roll: (hash01(key, 5) - .5) * 6 * DEG },
      pet,
    };
    if (p) STYLE.set(p, S);
    return S;
  }

  /* ---- what his task asks of his eyes -------------------------------------------------------------------------------- */

  /* Each: what (said in the window), why, its weight, inside or out, and where: a direction in the airframe [az, el] (az
     to starboard, el up) or a point in the battle. `kind` names the dwell. `first` is looked at before anything else. */
  function demands(sim     , P     , St     , Y     )        {
    const c = P.craft, L        = [], side = P.side || 0, inward = -side * 9 * DEG;
    const add = (d     ) => { if (!d.key) d.key = d.what; L.push(d); return d; };
    add({ what: 'his instruments', why: 'height, speed, power', w: Y.w.in, in: true, dir: [inward, -28 * DEG], kind: 'in' });
    /* the way ahead, and into a turn the way the aircraft is going (he looks where the turn will take him, about two
       seconds of it, as every pilot is taught) */
    const intoTurn = clamp((St.turnRate || 0) * 2, -55 * DEG, 55 * DEG);
    add({ key: 'ahead', what: Math.abs(intoTurn) > 12 * DEG ? 'into the turn' : 'the way ahead', why: 'where he is going', w: 2.4, dir: [intoTurn, (P.kind === 'jet' ? -3 : -9) * DEG], kind: 'out' });
    /* out of his own side, the ground under it, more than the far side (the other seat has that); a scan that drifts goes
       more to its side, and in the middle seat a man looks both ways, as his drift lets him */
    const sideW = (s        ) => Y.w.out * (Y.drift ? (s === Y.drift ? 1.6 : .45) : 1);
    if (side) add({ what: 'out of his side', why: 'the lookout', w: sideW(side), dir: [side * 62 * DEG, -16 * DEG], kind: 'out' });
    else { add({ what: 'out to the left', why: 'the lookout', w: .5 * sideW(-1), dir: [-60 * DEG, -14 * DEG], kind: 'out' }); add({ what: 'out to the right', why: 'the lookout', w: .5 * sideW(1), dir: [60 * DEG, -14 * DEG], kind: 'out' }); }
    /* the other aircraft of his nearest, inside 2.5 km: more when it is where he can see it */
    const mate = nearestMate(sim, c);
    if (mate) add({ what: 'the other aircraft', why: 'his wingman', w: Y.w.mate, at: mate, kind: 'out', rear: .25 });
    /* his own look */
    add({ what: Y.pet.what, why: Y.pet.why, w: Y.w.pet, in: Y.pet.in, dir: Y.pet.dir(side || 1), kind: Y.pet.in ? 'in' : 'out' });
    if (P.kind === 'rotor') rotorTask(sim, P, add, Y); else jetTask(sim, P, add, Y);
    /* a hit: the warning panel, a moment after it (the captions come up, the master caution) */
    if (St.hitAt != null && St.t != null && St.t - St.hitAt < 2.5) add({ what: 'the warning panel', why: 'he has been hit', w: 0, first: true, in: true, dir: [inward * 1.4, -32 * DEG], kind: 'threat', key: 'hit' + St.hitAt });
    return L;
  }
  function rotorTask(sim     , P     , add                 , Y     ) {
    const h = P.craft, gun = h.type && h.type.role === 'gunship', R = h.run, A = h.attack;
    /* a missile his crew has called, coming at them: before anything else (heat.ts called it) */
    const H = sim.heat;
    if (H && H.missiles) for (const m of H.missiles) {
      if (!m.called || !m.called.has(h.id) || !m.p || m.dead) continue;
      add({ what: 'the missile', why: 'his crew called it', w: 0, first: true, at: { x: m.p.x, y: m.p.y, z: m.p.z }, kind: 'threat', key: 'msl' + (m.id ?? m.born) });
      break;
    }
    if (h.state === 'FALLING') { add({ what: 'the ground coming', why: 'it is going in', w: 0, first: true, dir: [0, -38 * DEG], kind: 'threat', key: 'fall' }); return; }
    if (gun && A && R && R.phase !== 'ASSESS') {
      const z = ground(sim, A.x, A.y) + 1;
      if (P.role === 'operator') {
        /* the operator works the sight on its screen, and looks out for what it is on now and then */
        add({ what: 'the sight\'s screen', why: 'laying the sight', w: 5 * (.7 + .3 * Y.w.tunnel), in: true, dir: [0, -36 * DEG], kind: 'in' });
        add({ what: A.label || 'the target', why: 'the run', w: 1.2, at: { x: A.x, y: A.y, z }, kind: 'target' });
      } else add({ what: A.label || 'the target', why: 'the run, ' + (R.phase || '').toLowerCase(), w: R.phase === 'SET' ? 2 : 5 * Y.w.tunnel, at: { x: A.x, y: A.y, z }, kind: 'target' });
    }
    if (h.lz && (h.state === 'APPROACH' || h.state === 'HOVER')) add({ what: 'the spot', why: 'putting down', w: 4, at: { x: h.lz.x, y: h.lz.y, z: ground(sim, h.lz.x, h.lz.y) }, kind: 'target' });
    if (h.state === 'LANDED' || h.state === 'UNLOADING' || h.state === 'BOARDING') {
      /* on the ground: the men going out or coming in at the door behind him (as far round as his neck goes) */
      if (h.men && h.men.length || h.state !== 'LANDED') add({ what: 'the men at the door', why: h.state === 'BOARDING' ? 'the load coming aboard' : 'the load going out', w: 2.2 * Y.w.men, dir: [(P.side || -1) * 1.9, -12 * DEG], kind: 'out' });
    }
  }
  function jetTask(sim     , P     , add                 , Y     ) {
    const p = P.craft, R = p.run, ph = R && R.phase, T = p.aim;
    /* (Hot metal 7.37.8) a missile he has been warned of (his warner, his own eyes, his wingman: heat.ts), before
       anything else */
    const H = sim.heat;
    if (H && H.missiles) for (const m of H.missiles) {
      if (!m.called || !m.called.has(p.id) || !m.p || m.dead) continue;
      add({ what: 'the missile', why: 'he has been warned of it', w: 0, first: true, at: { x: m.p.x, y: m.p.y, z: m.p.z }, kind: 'threat', key: 'msl' + (m.id ?? m.born) });
      break;
    }
    if (T && Number.isFinite(T.x)) {
      const z = ground(sim, T.x, T.y) + 1;
      if (ph === 'DIVE' || ph === 'RUNIN' || ph === 'RELEASE') add({ what: T.label || 'the target', why: 'through the head-up display, ' + ph.toLowerCase(), w: 6 * Y.w.tunnel, at: { x: T.x, y: T.y, z }, kind: 'target' });
      else if (ph === 'OVER' || ph === 'PULL' || ph === 'OFF') add({ what: 'the bombs\' fall behind', why: 'where they hit', w: 2.5, at: { x: T.x, y: T.y, z }, kind: 'out' });
      else if (ph) add({ what: 'the target area', why: 'finding it', w: 1.6, at: { x: T.x, y: T.y, z }, kind: 'out' });
    }
    /* on the ground (the airbase): the taxiway or the runway in front of the nose */
    const B = p.base;
    if (B && /taxi|roll|lineup|hold|rollout/.test(B.phase || '')) add({ what: /roll|lineup/.test(B.phase) ? 'the runway ahead' : 'the taxiway', why: B.phase, w: 3, dir: [0, -6 * DEG], kind: 'out' });
    if (B && /final/.test(B.phase || '')) add({ what: 'the runway', why: 'on finals', w: 4, dir: [0, -4 * DEG], kind: 'target' });
  }
  function nearestMate(sim     , c     ) {
    let best      = null, bd = 2500;
    const zOf = (o     ) => isRotor(sim, o) ? (sim.rotorBase ? sim.rotorBase(o) : 0) + 2 : o.z || 0;
    for (const o of (sim.rotors || []).concat(sim.aircraft || [])) {
      if (o === c || o.team !== c.team || o.gone || o.state === 'GONE' || o.state === 'WAITING' || o.state === 'DOWN' || !Number.isFinite(o.x)) continue;
      const z = zOf(o), d = Math.hypot(o.x - c.x, o.y - c.y, z - zOf(c));
      if (d < bd) { bd = d; best = { x: o.x, y: o.y, z }; }
    }
    return best;
  }

  /* ---- the scan ------------------------------------------------------------------------------------------------------- */

  /* (Eyes out) his look is the battle's: kept on his own record (a helicopter's crew record, a jet's), stepped by the battle
     (CinderEngine 'pilot.look'), read by heat.ts for what he sees, and only read by the page (lookAt) */
  function stateOf(P     , make          ) {
    const rec = P.kind === 'rotor' ? P.craft.crew && P.craft.crew[P.seat] : P.craft;
    if (!rec) return null;
    const key = P.kind === 'rotor' ? 'look' : 'pilotLook';
    if (!rec[key] && make) rec[key] = { n: 0, fix: null, until: -1, head: null, shift: null, t: null, hdg: null, turnRate: 0, hits: P.craft.hitsTaken || 0, hitAt: null, gaze: null };
    return rec[key] || null;
  }
  /* the look's direction in the airframe now: a direction stays one; a point is found from his eye */
  function dirOf(Fr     , eyeW          , d     )           {
    if (d.dir) return d.dir;
    const l = toLocal(Fr, [d.at.x, d.at.y, d.at.z]), e = toLocal(Fr, eyeW);
    const x = l[0] - e[0], y = l[1] - e[1], z = l[2] - e[2];
    return [Math.atan2(y, x), Math.atan2(z, Math.hypot(x, y))];
  }
  function pick(P     , S     , L       , t        , Y     , Fr     , eyeW          ) {
    const first = L.find((d) => d.first);
    const D = (kind        ) => (K.dwell       )[kind] || K.dwell.out, sk = Y.sharp;
    if (first) return { d: first, until: t + lerp(D('threat')[0], D('threat')[1], 1 - sk) * Y.dwell.threat };
    /* weighted, never the one he is on (a scan moves on); a point behind him wanted less (he can hardly turn to it) */
    const pool = L.filter((d) => d.w > 0 && (!S.fix || d.key !== S.fix.key));
    /* a point far round behind him (past his neck and his eyes' reach) is looked for less: he can hardly turn to it */
    const wOf = (d     ) => d.at && Math.abs(dirOf(Fr, eyeW, d)[0]) > Y.reach + Y.eyes ? d.w * (d.rear ?? .35) : d.w;
    const sum = pool.reduce((a, d) => a + wOf(d), 0) || 1;
    let r = hash01(Y.key + ':look', S.n) * sum, d = pool[0] || L[0];
    for (const q of pool) { r -= wOf(q); if (r <= 0) { d = q; break; } }
    const span = D(d.kind), k = 1 - Y.spread / 2 + Y.spread * hash01(Y.key + ':dwell', S.n);
    return { d, until: t + lerp(span[0], span[1], 1 - sk) * k * ((Y.dwell       )[d.kind] ?? 1) };
  }

  /* minimum jerk: from rest to rest, the smoothest path (Flash and Hogan): 10 s^3 - 15 s^4 + 6 s^5 of the way at s of the
     time; its speed at the middle 1.875 times the mean */
  const minJerk = (s        ) => { s = clamp(s, 0, 1); return s * s * s * (10 - 15 * s + 6 * s * s); };
  /* how fast a head turns under n g (1 at 1 g, nothing at the g his neck locks at) */
  const gSpeed = (n        , lockG         ) => Math.sqrt(clamp(1 - (Math.max(1, n) - 1) / ((lockG || K.head.lockG) - 1), 0, 1));

  /* The battle's step of pilot P's look at the battle's time: what he looks at next, and his head's turn to it. */
  function update(sim     , P     ) {
    const t = sim.time, Fr = battleFrame(sim, P.craft);
    const S = stateOf(P, true), Y = styleOf(sim, P), eyeL = eyeOf(sim, P), eyeW = toWorld(Fr, eyeL), g = loadOf(sim, P.craft);
    /* how fast the aircraft turns, read from its heading between asks */
    const hdg = Math.atan2(Fr.F[1], Fr.F[0]);
    if (S.t != null && t > S.t) { const dt = t - S.t; S.turnRate = lerp(S.turnRate, wrap(hdg - S.hdg) / dt, clamp(dt / .6, 0, 1)); }
    if (S.t == null || t < S.t - 1) { S.fix = null; S.until = -1; S.head = null; S.shift = null; }
    S.hdg = hdg;
    /* a hit since he was last asked */
    const hits = P.craft.hitsTaken || 0;
    if (hits > S.hits) S.hitAt = t;
    S.hits = hits;
    S.t = t;
    if (P.out) { S.fix = null; S.gaze = null; return; }
    const L = demands(sim, P, S, Y), first = L.find((d) => d.first);
    /* a threat comes in at once; otherwise the look runs out and the next is chosen */
    const stale = !S.fix || t >= S.until || !L.some((d) => d.key === S.fix.key);
    if (first && (!S.fix || S.fix.key !== first.key) || stale) { const q = pick(P, S, L, t, Y, Fr, eyeW); S.fix = q.d; S.until = q.until; S.n++; }
    else { const cur = L.find((d) => d.key === S.fix.key); if (cur) S.fix = cur; }
    const [gaz, gel] = dirOf(Fr, eyeW, S.fix);
    /* the head takes what his eyes do not, inside his neck's reach, carried his way; under g it sags */
    const hz = clamp(gaz - clamp(gaz, -Y.eyes, Y.eyes), -Y.reach, Y.reach);
    const hel = clamp(gel - clamp(gel, -K.eyes.pitch, K.eyes.pitch) + Y.carriage.pitch - K.head.sag * (Math.max(1, g) - 1), -K.neck.down, K.neck.up);
    const now = headAt(S, t);
    if (!S.shift || Math.hypot(wrap(hz - S.shift.to[0]), hel - S.shift.to[1]) > K.pursue) {
      const amp = Math.hypot(wrap(hz - now[0]), hel - now[1]) / DEG, sp = gSpeed(g, Y.lockG) * Y.speed;
      S.shift = { from: now, to: [hz, hel], t0: t, T: sp > 0 ? (K.turn.t0 + K.turn.perDeg * amp) / sp : Infinity };
    } else if (t >= S.shift.t0 + S.shift.T) S.shift.to = [hz, hel];
    S.head = headAt(S, t);
    S.gaze = [gaz, gel];
  }
  /* The look of the pilot P at the time t (the page's, between the battle's steps), read from what the battle keeps and
     never written: {what, why, inside, az, el (his gaze in the airframe), head: {az, el, roll}, at, g, eyeL, eyeW, shifting,
     seen, name, style}. Fr is the airframe as drawn (else the battle's); n the load on him. Null before his first look. */
  function lookAt(sim     , P     , t        , Fr      , n         )      {
    Fr = Fr || battleFrame(sim, P.craft);
    const S = stateOf(P), Y = styleOf(sim, P), eyeL = eyeOf(sim, P), eyeW = toWorld(Fr, eyeL), g = n ?? loadOf(sim, P.craft);
    if (P.out) return { what: 'nothing', why: 'he is out', inside: false, az: 0, el: -40 * DEG, head: { az: 0, el: -40 * DEG, roll: .25 }, at: null, g, eyeL, eyeW, shifting: false, seen: false, name: Y.name, style: Y };
    if (!S || !S.fix) return null;
    const [gaz, gel] = dirOf(Fr, eyeW, S.fix), head = headAt(S, t);
    /* what his eyes can reach from where his head is: past it, he cannot see it */
    const seen = Math.abs(wrap(gaz - head[0])) <= Y.eyes + 12 * DEG && Math.abs(gel - head[1]) <= K.eyes.pitch + 10 * DEG;
    return { what: S.fix.what, why: S.fix.why, inside: !!S.fix.in, az: gaz, el: gel, head: { az: head[0], el: head[1], roll: Y.carriage.roll }, at: S.fix.at || null, g, eyeL, eyeW,
      shifting: S.shift ? t < S.shift.t0 + S.shift.T : false, seen, n: S.n, name: Y.name, style: Y };
  }

  /* ---- what he sees: the look as the battle's eye ------------------------------------------------------------------ */
  /* (Eyes out) A man sees a thing that catches the eye (a launch's flash and smoke, a missile's trail) inside his useful
     field round where he is looking, not anywhere his seat could see: 30 degrees to 70 by how good his eye for the ground
     is (observation), narrower while his aircraft has him busy (on an approach, lifting, in a run: 0.7 of it), wider for
     sharp eyes (1.2) and narrower for poor ones in bad light (0.7). A man looking in at his instruments has the world out of
     the window at the edge of that field, as it is. (The useful field of view and its narrowing under load: Ball and
     Owsley's UFOV; the widths here EST.) */
  const FIELD = { least: 30 * DEG, most: 70 * DEG, busy: .7, sharp: 1.2, poorLight: .7 };
  function fieldOf(sim     , P     )         {
    const Y = styleOf(sim, P), p = Y.person, obs = p && p.skills ? p.skills.observation ?? .5 : .5, c = P.craft;
    const busy = P.kind === 'rotor' ? ['APPROACH', 'LIFTING', 'ATTACK', 'HOVER'].includes(c.state) : !!(c.run && /DIVE|RUNIN|RELEASE/.test(c.run.phase || ''));
    let f = lerp(FIELD.least, FIELD.most, clamp(obs, 0, 1)) * (busy ? FIELD.busy : 1);
    if (Y.quirks.includes('sharp-eyed')) f *= FIELD.sharp;
    if (Y.night && Y.quirks.includes('low-light')) f *= FIELD.poorLight;
    return f;
  }
  /* Does the man in seat `seat` of craft c see a point now, by his look? Null when the battle has no look for him (a
     gunner, the engineer, or the look switched off): the caller keeps to his seat's field then. */
  function sees(sim     , c     , seat        , pt                                     )                 {
    if (!LOOK.on) return null;
    const P = pilots(sim).find((q) => q.craft === c && q.seat === seat);
    if (!P) return null;
    const S = stateOf(P);
    if (!S || !S.gaze) return null;
    const Fr = battleFrame(sim, c), e = toWorld(Fr, eyeOf(sim, P)), l = toLocal(Fr, [pt.x, pt.y, pt.z]), el = toLocal(Fr, e);
    const d = [l[0] - el[0], l[1] - el[1], l[2] - el[2]], dl = Math.hypot(d[0], d[1], d[2]) || 1;
    const ce = Math.cos(S.gaze[1]), gz = [ce * Math.cos(S.gaze[0]), ce * Math.sin(S.gaze[0]), Math.sin(S.gaze[1])];
    const ang = Math.acos(clamp((d[0] * gz[0] + d[1] * gz[1] + d[2] * gz[2]) / dl, -1, 1));
    return ang <= fieldOf(sim, P);
  }
  /* the switch, and the battle's step: every pilot's look, ten times a second, before the crews look for launches */
  const CS = root.CinderSim, LOOK = CS && CS.Simulation ? (CS.Simulation.pilotLookModel || (CS.Simulation.pilotLookModel = { on: true, every: .1 })) : { on: true, every: .1 };
  if (LOOK.on === undefined) LOOK.on = true;
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'pilot.look', reads: ['rotors', 'aircraft', 'heat'], writes: ['rotors.crew', 'aircraft.pilot'],
    phase: 'start', every: LOOK.every || .1, after: ['aircrew.people'], before: ['heat.crews'],
    when: (sim     ) => LOOK.on && !!((sim.rotors && sim.rotors.length) || (sim.aircraft && sim.aircraft.length)),
    run(sim     ) { for (const P of pilots(sim)) update(sim, P); },
  });
  function headAt(S     , t        )           {
    const Sh = S.shift;
    if (!Sh) return S.head ? S.head.slice() : [0, -5 * DEG];
    if (!Number.isFinite(Sh.T)) return Sh.from.slice();
    const k = minJerk((t - Sh.t0) / Sh.T);
    return [Sh.from[0] + wrap(Sh.to[0] - Sh.from[0]) * k, lerp(Sh.from[1], Sh.to[1], k)];
  }
  /* The load on him (n, in g): a flown jet's own (flight.ts), else 1 */
  function loadOf(sim     , o     )         {
    if (o.fm && Number.isFinite(o.fm.n)) return Math.abs(o.fm.n);
    return 1;
  }

  root.CinderPilotLook = { K, FIELD, seatEye, pilots, lookAt, lookOf: lookAt, update, sees, fieldOf, eyeOf, styleOf, styleFor, pick, battleFrame, toLocal, toWorld, minJerk, gSpeed, headAt,
    /* the weight his head and helmet press his neck with at n g (N): what slows his head */
    neckLoad: (n        ) => (K.head.kg + K.head.helmet) * 9.81 * Math.max(1, n) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
