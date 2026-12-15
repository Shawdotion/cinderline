/* GENERATED from src/ejection.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* ejection.ts (Face on): getting out of an aircraft that will not fly any more, in a seat that fires.

   An aircraft that is lost with its crew alive in it: the battle's Ka-52 that loses its rotor (rotors.ts rotorFall, 'falls')
   carries the K-37-800, the one helicopter seat in the battle; the jets carry theirs (the ACES II in the A-10 and the F-16,
   the K-36 in the Su-25 and the Su-27, the Martin-Baker SJU-5/6 in the F/A-18), and go out of them when anything in the
   battle brings a jet down (Hot metal 7.37.8: airframe.ts, when its body cannot be flown; CinderEject.fire is still the
   test bed's hand on the handle). What happens:

     WHO GOES, AND WHEN  each man by himself (aircrew.ts: his own person): the moment it stops flying he takes the time his
                         composure gives him to know it and pull (0.6 s for the coolest, two and more for the least, longer
                         for a man who hesitates at first contact, longer hurt). A man out cold does not go.
     THE SEQUENCE        the K-37-800: the blades cut at their roots by their charges and flung off, the doors blown away, then
                         the rocket on its lanyard pulls him up the rails and out of the seat, which stays. A jet's: the
                         canopy thrown off by its own motors, then the catapult fires the seat up its rails, its rocket takes
                         over as it leaves them, the man is pushed off the seat and his parachute goes out.
     THE CATAPULT        a stroke of about a metre in about a sixth of a second, a half-sine of acceleration along his spine
                         (the ACES II's 12 g peak gives the 12 m/s off the rails its makers give; EST for the others).
     HIS SPINE           how hard that was on his back is the Dynamic Response Index the seats are built to: the spine as
                         a spring and a damper under his body's mass (x'' + 2 z w x' + w^2 x = a(t), w = 52.9 rad/s,
                         z = 0.224; DRI = w^2 x_max / g). A spine breaks when the DRI passes what that man's takes: half
                         of men's at 25, one in twenty at 18 (what the seats are held to, EST from that rule), less a little
                         a year past thirty. Every man's own, from his name: the same man breaks his back or does not every
                         time.
     AWAY                his path through the air is his own: the aircraft's speed he leaves with, the rocket, his drag in
                         the air the battle has there (its density, the wind), gravity. His parachute is fired out by a
                         mortar and opened reefed on the seat's own clock (the ACES II's from its manual: full 1.35 s after
                         the catapult below 250 knots; faster, a drogue first), so a man too low has none open when he
                         meets the ground. Under a full canopy he is the battle's man under canopy (paratroopers.js): he
                         drifts, he can be shot, he lands. Before it, he is the battle's thrown body (blast-throw.js): his
                         speed down the blow, his speed along a slide that friction stops.

   The man who comes out is the man who flew: a soldier of the battle (sim.units) with his own person, named as he was in
   the cockpit. The camera on the panel stays in the aircraft (face-cam.js): it sees him go.

     (The face 7.365) THE SEAT, THE CANOPY AND THE AIR. A seat out of its aircraft is a body in the airstream, and what the
                         air does to it is modelled: it turns (the air's push is above its middle and throws it over
                         backwards unless something holds it: the ACES II's pitch rocket while the main rocket burns, a
                         drogue above 250 knots, the K-36's two booms), its rocket pushes along its own rails' line wherever
                         it has turned to, and when the man is let go it falls on by itself and lies where it lands. The
                         canopy thrown off is a body too (it had been a formula only the panel's camera read): up on its
                         rockets, over the tail, tumbling down. The windblast is on the man by his own numbers: each arm
                         and leg held by his grip or the seat's restraints against the ram pressure on it, his helmet by
                         its straps; what the air pulls harder than it is held is torn loose, as flail injuries are.

   S.ejectModel.on is the switch. Its dice: none. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype, DM = root.CinderDMath;
  const EJ = S.ejectModel || (S.ejectModel = {});
  if (EJ.on === undefined) EJ.on = true;
  const G = 9.81, DEG = Math.PI / 180;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  function hash(s        )         { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; }
  const h01 = (s        ) => hash(s) / 4294967296;
  /* a standard normal deviate from two of his own numbers (Box-Muller) */
  const zOf = (s        ) => Math.sqrt(-2 * Math.log(Math.max(1e-9, h01(s + ':a')))) * Math.cos(2 * Math.PI * h01(s + ':b'));

  /* The seats (s; m; g; kg; m^2). clear: the canopy or the doors away after the handle; stroke and peak: the catapult (or
     the rocket's lanyard pulling the man up the K-37's rails); rocket: its push after the rails and for how long; mass and
     CdA: what flies with him while he is on the seat.
     (Eyes out) The parachute is put out by a gun and opened reefed, on the seat's own clock, not by the air that passes it
     as a man's who goes over the side (airmen.ts): mortar, s after the catapult fires; release, s after the mortar, the
     man let go of the seat; stretch, s after the mortar, its lines taut; reef, the share of its full drag area it holds
     reefed; full, s after the mortar, the reefing lines cut and the canopy open; D and Cd0 its diameter and drag. Below
     slow (m/s, equivalent air speed: 250 knots) the mortar goes at once (mode 1); faster, a drogue of drogueCdA slows the
     seat first and the mortar waits (mode 2, slowMortar). The ACES II's are its maintenance manual's: mode 1's mortar
     0.2 s after the catapult, the man let go 0.25 s after the mortar, the reefing cut and the 28 ft canopy full 1.15 s
     after it, no drogue below 250 knots (The Ejection Site, A-10 ACES II; DTIC ADA133628). Mode 2's mortar time is not
     given there (EST), nor the reefed share (EST); the stroke and the 12 m/s off the rails are its makers'. The others
     are EST on the ACES II's pattern: nothing is published for the K-37-800 but its order (blades, canopy, rocket,
     parachute). */
  const SEATS                      = {
    aces2: { label: 'ACES II', clear: .3, stroke: 1.0, peak: 12, rocket: 9, rocketFor: .25, mass: 95, CdA: .9, carried: true, stab: 'stapac', drogueAt: .17, drogueCut: .15, noz: [-.3, -.26],
      mortar: .2, release: .25, stretch: .3, reef: .25, full: 1.15, D: 8.53, Cd0: .78, slow: 128.6, slowMortar: 1.0, drogueCdA: .4 },
    k36: { label: 'K-36D', clear: .25, stroke: 1.1, peak: 16, rocket: 10, rocketFor: .3, mass: 103, CdA: .9, carried: true, stab: 'booms', armHold: 2.2, legHold: 3, noz: [-.42, -.05],
      mortar: .25, release: .25, stretch: .3, reef: .25, full: 1.2, D: 8.5, Cd0: .78, slow: 128.6, slowMortar: 1.0, drogueCdA: .5 },
    naces: { label: 'SJU-5/6', clear: .3, stroke: 1.0, peak: 13, rocket: 10, rocketFor: .25, mass: 85, CdA: .85, carried: true, stab: 'drogue', drogueAt: .2, drogueCut: .15, legHold: 3, noz: [-.44, 0],
      mortar: .25, release: .25, stretch: .3, reef: .25, full: 1.2, D: 7.0, Cd0: .78, slow: 128.6, slowMortar: 1.0, drogueCdA: .4 },
    k37: { label: 'K-37-800', blades: 0, clear: .2, stroke: .95, peak: 10, rocket: 8, rocketFor: .5, mass: 14, CdA: .5, carried: false,
      mortar: .55, release: .2, stretch: .3, reef: .3, full: 1.0, D: 7.5, Cd0: .78, slow: 1e9, slowMortar: 0, drogueCdA: 0 },
  };
  const BY_JET                         = { hog: 'aces2', viper: 'aces2', hornet: 'naces', rook: 'k36', flanker: 'k36' };
  const BY_ROTOR                         = { ka52: 'k37' };
  /* the rails' line in the airframe: up, leant back by the seat's back (rad) */
  const BACK                         = { hog: 15, viper: 30, hornet: 18, rook: 15, flanker: 17, ka52: 10 };
  /* the spine (Stech and Payne's model, the one the seats' DRI is measured by) and the men's tolerance of it (EST) */
  const SPINE = { w: 52.9, z: .224 };
  const TOL = { mid: 25, sd: 4.2, perYear: .12 };
  /* how long a man takes to know it is lost and pull (s): the coolest, the least cool; more for a man who hesitates at
     first contact, or is hurt */
  const REACT = { cool: .6, least: 2.4, hesitates: .8, hurt: .7 };
  /* (The face 7.365) THE AIR ON A SEAT. Its push (q CdA: q the ram pressure, half the air's density times the speed through it
     squared, Pa) acts above the middle of seat and man, at his chest (cp, m), so a bare seat is thrown over backwards:
     at 336 knots near the ground that push is fourteen kilonewtons. What holds a real seat is modelled as what it is.
     The ACES II: a small rocket under its pan on a gyro (STAPAC) holds its pitch while the main rocket burns (stapac:
     the time its turning dies in, s), and above 250 knots a drogue from its back is out 0.17 s after the catapult and
     cut loose 0.15 s after the mortar (its manual's times). The SJU-5/6: its drogue. The K-36: two telescopic booms
     with small drogues at their tips, out behind its headbox as it leaves the rails at any speed. A drogue pulls along
     the air from where its bridle meets the seat, behind its middle (bridle: m forward and up of the middle; the K-36's
     booms are rigid, so their pull is at their tips: boom), and the seat settles facing the way it goes, leant back
     by the balance of the two: tan(lean) = (cp CdA + up A) / (back A), about 30 degrees for the ACES II on its drogue
     (A: the drogue's drag area). The air damps the turning as it damps anything turning in a stream:
     (2 q / V) CdA L^2 (arm2: L^2 for the seat, m^2; a drogue's on its long line, drogueArm2). I: the moment of inertia
     of seat and man about his hips' line (kg m^2). All EST but the ACES II's times.
     THE CANOPY (jets): thrown up by its own rockets at up m/s, its front lifting first (pitch, rad/s), then a curved
     sheet of kg and CdA (m^2, broadside) that turns over and over as a flat thing falls (spin: its turning as a share of
     speed over its own length L). THE EMPTY SEAT: what is left of the seat's mass once he is off it, tumbling slowly.
     HIS HIPS (hips, m): how far over his feet they are as he hangs in his harness, the battle's own figure (canopy-fx.ts
     GL.airPose); the seat's flight is his hips' (m.p), and the battle is told of his feet. */
  const AIRS = { cp: .08, bridle: [-.4, .05], boom: [-1.5, .5], I: 22, arm2: .2, drogueArm2: 1.5, stapac: .03, hips: .95 };
  const CANOPY = { kg: 70, CdA: 1.5, up: 15, pitch: 5, L: 2, spin: .35 };
  const SEATBODY = { CdA: .5, L: 1.2, spin: .15, kick: 1.5 };
  /* THE WINDBLAST on the man as he comes out into it. Each limb has the air's push on it (q times its own drag area in
     the stream: arm, leg, m^2; less what the seat and his body shelter of it) and what holds it: his grip on the handles
     (his own, from his name: grip N a hand for the middle man, gripSd its spread), his legs against the pan (legHold, N),
     or the seat's restraints where it has them (the K-36's arm paddles and leg lifters, the Martin-Baker's garters: the
     seat's armHold and legHold, times). A limb the air pulls harder than it is held is torn off its hold and thrown
     back against its joint: the flail injury that starts at about 400 knots and takes most men by 600. His helmet is
     held by its nape and chin straps (strap, N) against the air's pull on it (q times helmet, m^2): it goes at about
     500 knots, his mask with it. All EST against that record. */
  const BLAST = { arm: .045, leg: .07, shelter: .7, grip: 650, gripSd: 120, legHold: 1300, helmet: .03, strap: 1300 };
  /* THE AIRMAN ON THE GROUND. His flying suit by his side (the colour he is dressed in at his seat, face-cam.ts), his
     flight helmet (a shell against knocks: what it stops, J, and how much of his head it covers; EST, as a vehicle
     crewman's, crewmen.ts), and no rifle: a seat takes up the rails a man with his pistol. */
  const SUIT = ['#5d6a4e', '#4f5c66'], FLIGHT_HELMET = { limit: 350, cover: .5 };
  Object.assign(EJ, { SEATS, BY_JET, BY_ROTOR, SPINE, TOL, REACT, AIRS, CANOPY, SEATBODY, BLAST, SUIT });

  /* ---- the catapult and the spine (pure) --------------------------------------------------------------------------- */
  /* the catapult's half-sine: its time (s) and the speed off its rails (m/s), from its stroke and peak */
  function catapult(K     ) {
    const Tc = Math.sqrt(Math.PI * K.stroke / (K.peak * G));
    return { Tc, exit: 2 * K.peak * G * Tc / Math.PI };
  }
  /* how far up the rails the seat is at t after the catapult fires (m): s(t) = (a T/pi)(t - (T/pi) sin(pi t/T)) */
  function railAt(K     , t        )         {
    const { Tc } = catapult(K), a = K.peak * G;
    if (t <= 0) return 0;
    if (t >= Tc) return K.stroke;
    return a * Tc / Math.PI * (t - Tc / Math.PI * Math.sin(Math.PI * t / Tc));
  }
  /* the DRI of a seat: the catapult and then the rocket along the spine, through the spring and the damper */
  const DRIS                         = {};
  function dri(key        )         {
    if (DRIS[key] != null) return DRIS[key];
    const K = SEATS[key], { Tc } = catapult(K), w = SPINE.w, z = SPINE.z, h = 2e-4;
    let x = 0, v = 0, mx = 0;
    for (let t = 0; t < Tc + K.rocketFor + .3; t += h) {
      const a = t < Tc ? K.peak * G * Math.sin(Math.PI * t / Tc) : t < Tc + K.rocketFor ? K.rocket * G : 0;
      v += (a - 2 * z * w * v - w * w * x) * h; x += v * h;
      if (x > mx) mx = x;
    }
    return DRIS[key] = w * w * mx / G;
  }
  /* the DRI his spine takes before it breaks: his own, from his name, less a little a year past thirty */
  function tolerance(p     , body     )         {
    const key = p ? (p.nameKey ?? p.name ?? '') + ':' + p.id : 'nobody';
    const age = body && body.age || 30;
    return TOL.mid + TOL.sd * zOf(key + ':spine') - TOL.perYear * Math.max(0, age - 30);
  }
  /* how long he takes to pull */
  function reaction(p     , hurt        )         {
    const comp = p ? (p.skills && p.skills.composure) ?? (p.traits && p.traits.composure) ?? .55 : .55;
    const q = new Set((p && p.quirks || []).map((x     ) => x && x.id || x));
    return REACT.cool + (REACT.least - REACT.cool) * clamp(1 - comp, 0, 1) + (q.has('first-contact') ? REACT.hesitates : 0) - (q.has('cool') ? .2 : 0) + (hurt > 0 ? REACT.hurt : 0);
  }

  /* ---- the aircraft: its frame and its velocity now -------------------------------------------------------------- */
  const isRotor = (sim     , c     ) => !!(sim.rotors && sim.rotors.includes(c));
  function frameNow(sim     , c     ) {
    const FL = root.CinderFlight, A = FL.axes(c.angle || 0, c.pitch || 0, c.roll || 0);
    const o = isRotor(sim, c) ? [c.x, c.y, sim.rotorBase(c)] : [c.x, c.y, c.z || 0];
    return { o, F: A.F, R: A.R, U: A.U };
  }
  function velNow(sim     , c     )           {
    if (isRotor(sim, c)) {
      const hs = c.state === 'FALLING' ? Math.min(c.speed || 0, c.fallSpeed ?? c.speed ?? 0) : c.speed || 0;
      /* (Eyes out) falling, the speed the fall has given it (rotors.ts vzFall), else its old steady sink */
      const vz = c.state === 'FALLING' ? (c.vzFall != null ? c.vzFall : -Math.max(c.fallSink || 0, 1)) : c.vz || 0;
      return [DM.cos(c.angle) * hs, DM.sin(c.angle) * hs, vz];
    }
    if (c.fm && Number.isFinite(c.fm.vx)) return [c.fm.vx, c.fm.vy, c.fm.vz];
    return [DM.cos(c.angle || 0) * (c.speed || 0), DM.sin(c.angle || 0) * (c.speed || 0), 0];
  }
  const W = (Fr     , l          ) => [Fr.o[0] + Fr.F[0] * l[0] + Fr.R[0] * l[1] + Fr.U[0] * l[2], Fr.o[1] + Fr.F[1] * l[0] + Fr.R[1] * l[1] + Fr.U[1] * l[2], Fr.o[2] + Fr.F[2] * l[0] + Fr.R[2] * l[1] + Fr.U[2] * l[2]];
  const Wd = (Fr     , v          ) => [Fr.F[0] * v[0] + Fr.R[0] * v[1] + Fr.U[0] * v[2], Fr.F[1] * v[0] + Fr.R[1] * v[1] + Fr.U[1] * v[2], Fr.F[2] * v[0] + Fr.R[2] * v[1] + Fr.U[2] * v[2]];
  /* where a seat's man sits in the airframe (m): his eye, down to his middle; (First seat 7.244) a helicopter's as the battle
     seats him (pilot-look.ts seatEye), on the side the rest of the battle has him */
  function seatPoint(sim     , c     , seat        )           {
    const PL = root.CinderPilotLook;
    if (isRotor(sim, c)) { const e = PL.seatEye(c, seat); return [e[0] - .15, e[1], e[2] - .55]; }
    const FL = root.CinderFlight, Wg = FL.WING[c.model] || FL.WING.hog;
    return [Wg.eye[0] - .15, 0, Wg.eye[2] - .55];
  }

  /* ---- starting it ------------------------------------------------------------------------------------------------- */
  /* The aircraft c is lost: each of its crew who can goes, after his own time. why: in words. */
  function lost(sim     , c     , why        ) {
    if (!EJ.on || c.eject) return false;
    const key = isRotor(sim, c) ? BY_ROTOR[c.kind] : BY_JET[c.model];
    if (!key) return false;
    const AC = root.CinderAircrew, seats        = [];
    if (isRotor(sim, c)) c.crew.forEach((q     , i        ) => { if (i <= 1 && !q.out && q.hurt < 1) seats.push({ seat: i, rec: q, person: q.person || (AC && AC.personOf(sim, c, i)) }); });
    /* (Hot metal 7.37.8) a jet's pilot hurt in his seat (airframe.ts keeps his body): out cold (injuries.js's test) or
       dead, he does not go; hurt, he is slower to pull */
    else if (!c.empty && !(c.af && c.af.pilot && (c.af.pilot.out || c.af.pilot.dead))) seats.push({ seat: 0, rec: c.af && c.af.pilot ? c.af.pilot : null, person: AC && AC.personOf(sim, c, 0) });
    if (!seats.length) return false;
    const E      = c.eject = { key, t0: sim.time, why, men: [], first: Infinity, bladesAt: null, clearAt: null };
    for (const s of seats) {
      const body = AC && s.person ? AC.bodyOf(sim, c.team, s.person) : null;
      const pull = sim.time + reaction(s.person, s.rec ? s.rec.hurt : 0);
      E.men.push({ seat: s.seat, person: s.person, body, pull, fire: null, state: 'waiting', unit: null, dri: null, tol: tolerance(s.person, body) });
      E.first = Math.min(E.first, pull);
    }
    note(sim, c, why + ': ' + seats.length + (seats.length > 1 ? ' crew' : ' pilot') + ' to eject (' + SEATS[key].label + ').');
    return true;
  }
  function note(sim     , c     , text        ) {
    if (sim.rotorSay && isRotor(sim, c)) sim.rotorSay(c, text);
    else if (sim.log) sim.log('AIR', (c.callsign || c.id) + ': ' + text);
  }

  /* ---- each step ----------------------------------------------------------------------------------------------------- */
  function step(sim     , dt        ) {
    /* a Ka-52 that has lost its rotor (rotors.ts rotorFall 'falls'): it will not fly again */
    for (const h of sim.rotors || []) if (h.state === 'FALLING' && !h.eject && BY_ROTOR[h.kind] && (h.fallHow === 'falls' || h.fallHow === 'spins')) lost(sim, h, 'It has lost its rotor');
    /* (Hot metal 7.37.8: and a jet that has already met the ground while its pilot is still in the air under his seat or
       his canopy: airframe.ts keeps it in sim.airWrecks) */
    for (const c of (sim.rotors || []).concat(sim.aircraft || [], sim.airWrecks || [])) if (c.eject && !c.eject.done) run(sim, c, dt);
    /* (The face 7.365) what has left them and is still in the air: a canopy, an empty seat */
    if (sim.ejecta) for (const b of sim.ejecta) if (!b.landed) bodyStep(sim, b, dt);
  }
  function run(sim     , c     , dt        ) {
    const E = c.eject, K = SEATS[E.key], t = sim.time;
    /* the first pull starts what is common to all: the blades (the K-37's), the canopy or the doors */
    if (t >= E.first && E.bladesAt == null && K.blades != null) { E.bladesAt = t; c.bladesGone = true; note(sim, c, 'The blades are cut away.'); }
    if (t >= E.first && E.clearAt == null) { E.clearAt = t; if (!isRotor(sim, c)) canopyAway(sim, c, E); }
    let busy = false;
    for (const m of E.men) {
      /* (Hot metal 7.37.8) a jet that has met the ground before his seat fired (airframe.ts crash: it is in sim.airWrecks
         now) took him in with it: no seat fires out of a wreck */
      if ((m.state === 'waiting' || m.state === 'firing') && c.wreck && c.af && c.af.crashed && !c.af.crashed.away) {
        m.state = 'lost';
        if (c.af.pilot) { c.af.pilot.dead = true; c.af.pilot.gone = true; }
        note(sim, c, (m.person ? m.person.name : 'The pilot') + ' did not get out before it met the ground.');
        continue;
      }
      if (m.state === 'waiting') {
        busy = true;
        if (t < m.pull) continue;
        /* his catapult fires once the way out is clear */
        m.fire = Math.max(m.pull, E.clearAt + K.clear);
        m.state = 'firing';
      }
      if (m.state === 'firing') {
        busy = true;
        const { Tc, exit } = catapult(K);
        if (t >= m.fire && t < m.fire + Tc) {
          /* (The face 7.365) the catapult's gas, from under the seat as it goes up the rails */
          const Fr = frameNow(sim, c), back = (BACK[isRotor(sim, c) ? c.kind : c.model] ?? 15) * DEG, rail = [-Math.sin(back), 0, Math.cos(back)];
          burnAt(m, W(Fr, add(seatPoint(sim, c, m.seat), sc(rail, railAt(K, t - m.fire) - .45))), t, .45, Wd(Fr, sc(rail, -1)));
        }
        if (t < m.fire + Tc) continue;
        /* off the rails: a man of the battle now, with the aircraft's speed and the catapult's along the rails */
        const Fr = frameNow(sim, c), back = (BACK[isRotor(sim, c) ? c.kind : c.model] ?? 15) * DEG;
        const rail = [-Math.sin(back), 0, Math.cos(back)], at = W(Fr, add(seatPoint(sim, c, m.seat), sc(rail, K.stroke)));
        const v = add(velNow(sim, c), sc(Wd(Fr, rail), exit));
        out(sim, c, m, at, v, Wd(Fr, rail));
      }
      if (m.state === 'free' || m.state === 'opening') { busy = true; fly(sim, c, m, dt); }
    }
    if (!busy) E.done = true;
  }
  const add = (a          , b          ) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sc = (a          , k        ) => [a[0] * k, a[1] * k, a[2] * k];
  const cross = (a          , b          ) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a          , b          ) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = (a          ) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  /* a body's forward and up turned by its turning w (rad/s, a vector in the battle) for h seconds, kept square */
  function spin(B     , h        ) {
    const w = B.w, F = add(B.F, sc(cross(w, B.F), h)), U0 = add(B.U, sc(cross(w, B.U), h));
    B.F = unit(F); B.U = unit(add(U0, sc(B.F, -dot(U0, B.F))));
  }

  /* ---- (The face 7.365) what has left an aircraft and is not a man: her canopy, an empty seat ----------------------- */
  /* Each a body of the battle (sim.ejecta): where it is, how fast, how it is turned and turning; its mass and its drag
     area; whose it was. It falls through the battle's air and wind, turns over as it falls, and lies where it lands. */
  function body(sim     , o     ) {
    const L = sim.ejecta || (sim.ejecta = []);
    const b = Object.assign({ kind: 'seat', key: null, model: null, from: null, team: 0, p: [0, 0, 0], v: [0, 0, 0], F: [1, 0, 0], U: [0, 0, 1], w: [0, 0, 0], mass: 80, CdA: .5, L: 1, spin: .2, t0: sim.time, landed: false, landedAt: null }, o);
    L.push(b);
    /* (the oldest that lie on the ground go once there are many) */
    if (L.length > 40) { const i = L.findIndex((x     ) => x.landed); if (i >= 0) L.splice(i, 1); }
    return b;
  }
  function bodyStep(sim     , b     , dt        ) {
    if (b.landed) return;
    const FL = root.CinderFlight, n = 4, h = dt / n;
    for (let i = 0; i < n; i++) {
      const wind = sim.windAt ? sim.windAt(clamp(b.p[0], 0, sim.map.w), clamp(b.p[1], 0, sim.map.h), Math.max(.5, b.p[2] - ground(sim, b.p[0], b.p[1])), sim.time) : { x: 0, y: 0, z: 0 };
      const va = [b.v[0] - wind.x, b.v[1] - wind.y, b.v[2] - (wind.z || 0)], V = Math.hypot(va[0], va[1], va[2]) || 1e-6;
      const rho = FL && FL.rho ? FL.rho(b.p[2]) : 1.225, k = .5 * rho * b.CdA * V / b.mass;
      b.v = add(b.v, sc([-k * va[0], -k * va[1], -k * va[2] - G], h)); b.p = add(b.p, sc(b.v, h));
      /* its turning eases to what a flat thing falling at this speed turns at, about the line it already turns on */
      const wl = Math.hypot(b.w[0], b.w[1], b.w[2]), want = b.spin * V / b.L;
      if (wl > 1e-6) b.w = sc(b.w, (wl + (want - wl) * Math.min(1, h / .4)) / wl);
      spin(b, h);
      const gz = ground(sim, b.p[0], b.p[1]);
      if (b.p[2] <= gz) {
        /* down: it lies as such a thing lies (a canopy on its sill, a seat on its back), where it struck */
        b.landed = true; b.landedAt = sim.time; b.hit = Math.hypot(b.v[0], b.v[1], b.v[2]);
        const hd = Math.atan2(b.F[1], b.F[0]);
        if (b.kind === 'canopy') { b.U = [0, 0, 1]; b.F = [Math.cos(hd), Math.sin(hd), 0]; b.p[2] = gz + .05; }
        else { b.F = [0, 0, 1]; b.U = [-Math.cos(hd), -Math.sin(hd), 0]; b.p[2] = gz + .3; }
        b.v = [0, 0, 0]; b.w = [0, 0, 0];
        return;
      }
    }
  }
  /* her canopy goes (a jet's): a body from where it sat, thrown up by its own rockets, its front lifting first */
  function canopyAway(sim     , c     , E     ) {
    const Fr = frameNow(sim, c), sp = seatPoint(sim, c, 0), R = cross(Fr.U, Fr.F);
    E.canopy = body(sim, { kind: 'canopy', model: c.model, from: c.id, team: c.team, p: W(Fr, [sp[0] + .3, 0, sp[2] + .95]), v: add(velNow(sim, c), sc(Fr.U, CANOPY.up)),
      F: Fr.F.slice(), U: Fr.U.slice(), w: sc(R, -CANOPY.pitch), mass: CANOPY.kg, CdA: CANOPY.CdA, L: CANOPY.L, spin: CANOPY.spin });
  }
  /* The seat turned by the air for h seconds. w: the way the air goes past it (a unit vector); D, dD: the air's push on
     seat and man and its drogue's pull (N); V the speed through the air; burning: its rocket is alight. */
  function turn(m     , K     , w          , q        , V        , D        , dD        , burning         , h        ) {
    const I = K.I || AIRS.I, F = m.F, U = m.U;
    let tq = cross(sc(U, AIRS.cp), sc(w, D));
    if (dD > 0) { const at = K.stab === 'booms' ? AIRS.boom : AIRS.bridle; tq = add(tq, cross(add(sc(F, at[0]), sc(U, at[1])), sc(w, dD))); }
    let om = add(m.w, sc(tq, h / I));
    /* the air's damping; and the pitch rocket's hold on the turning about the line through his hips while it burns */
    const c = 2 * q / Math.max(V, 1) * (K.CdA * AIRS.arm2 + dD / Math.max(q, 1e-6) * AIRS.drogueArm2);
    om = sc(om, Math.exp(-h * c / I));
    if (burning && K.stab === 'stapac') { const R = cross(U, F), wr = dot(om, R); om = add(om, sc(R, wr * (Math.exp(-h / AIRS.stapac) - 1))); }
    m.w = om; spin(m, h);
  }
  /* What the air does to the man as he comes out into it (BLAST), by his own grip: m.blast, and his wounds */
  function windblast(sim     , c     , m     , u     , K     , q        ) {
    const key = m.person ? (m.person.nameKey ?? m.person.name ?? '') + ':' + m.person.id : 'nobody';
    const Pl = !isRotor(sim, c) && c.af && c.af.pilot ? c.af.pilot : null, weak = Pl && Pl.hurt > 0 ? .75 : 1;
    const grip = (s        ) => Math.max(250, BLAST.grip + BLAST.gripSd * zOf(key + ':grip' + s)) * (K.armHold || 1) * weak;
    const gL = grip('L'), gR = grip('R'), lh = BLAST.legHold * (K.legHold || 1) * weak;
    const fa = q * BLAST.arm * BLAST.shelter, fl = q * BLAST.leg * BLAST.shelter, fh = q * BLAST.helmet;
    const B      = m.blast = { q, arm: fa, gripL: gL, gripR: gR, leg: fl, legHold: lh, armL: fa > gL, armR: fa > gR, legs: fl > lh, helmet: fh > BLAST.strap };
    if (!u) return B;
    if (sim.addWound) {
      for (const [gone, g] of [[B.armL, gL], [B.armR, gR]]       ) if (gone) sim.addWound(u, 'arms', clamp(.25 + .5 * (fa / g - 1), .2, .95), 'blunt', fa * .4, null);
      if (B.legs) sim.addWound(u, 'legs', clamp(.25 + .5 * (fl / lh - 1), .2, .95), 'blunt', fl * .4, null);
    }
    /* his helmet torn off: bare-headed from here (the drawing and the battle's cover of his head both read it) */
    if (B.helmet) { u.headgear = 'bare'; u.armour = null; }
    return B;
  }

  /* He leaves the aircraft: the battle's man, with his own person, in the air */
  function out(sim     , c     , m     , at          , v          , railW          ) {
    const K = SEATS[c.eject.key];
    at[0] = clamp(at[0], 1, sim.map.w - 1); at[1] = clamp(at[1], 1, sim.map.h - 1);
    m.state = 'free'; m.p = at; m.v = v; m.rail = railW; m.leftAt = sim.time; m.sf = 0; m.fill = 0; m.peakG = 0;
    /* (The face 7.365) his seat's own forward and up as it leaves the rails (the aircraft's), still; where its rocket pushes
       in them (its rails' line); its drogue in; the way his canopy will trail from him once he is off it */
    { const Fr = frameNow(sim, c), back = (BACK[isRotor(sim, c) ? c.kind : c.model] ?? 15) * DEG;
      m.F = Fr.F.slice(); m.U = Fr.U.slice(); m.w = [0, 0, 0]; m.thr = [-Math.sin(back), Math.cos(back)]; m.drogue = 0; m.hang = railW.slice(); m.seatBody = null; m.q = 0; }
    /* fast (over 250 knots of equivalent air speed), a drogue slows the seat before the mortar goes (mode 2) */
    const FL = root.CinderFlight, eas = Math.hypot(v[0], v[1], v[2]) * Math.sqrt((FL && FL.rho ? FL.rho(at[2]) : 1.225) / 1.225);
    m.mode2 = eas > K.slow; m.mortarAt = m.fire + (m.mode2 ? Math.max(K.mortar, K.slowMortar) : K.mortar);
    m.dri = dri(c.eject.key);
    const rec = isRotor(sim, c) ? c.crew[m.seat] : null;
    if (rec) { rec.out = true; rec.ejected = true; }
    else { c.ejected = true; c.empty = true; }
    /* (Hot metal 7.37.8) out of the cockpit: no round in the jet finds him there now, and the wounds he took in it go with
       him into his body, by the battle's own rule (wounds.js addWound) */
    const Pl = !rec && c.af && c.af.pilot ? c.af.pilot : null;
    if (Pl) Pl.gone = true;
    if (!sim.newInfantry) return;
    const key = (c.callsign || c.id) + ' CREW';
    if (sim.squads && !sim.squads.some((q     ) => q.key === key))
      sim.squads.push({ key, team: c.team, type: 'ASSAULT', initial: c.eject.men.length, index: sim.squads.filter((q     ) => q.team === c.team).length, aggression: .3, flankSign: 1, campaignName: 'the crew of ' + (c.callsign || c.id) });
    const u = sim.newInfantry(c.team, 'RIFLE', key, { x: clamp(at[0], 1, sim.map.w - 1), y: clamp(at[1], 1, sim.map.h - 1) });
    if (!u) return;
    /* the man who flew, not another */
    if (m.person) u.person = m.person;
    m.unit = u.id; if (rec) rec.unit = u.id;
    u.inAir = true; u.ejectedFrom = c.id; u.crewRole = rec ? rec.role : 'pilot';
    /* (The face 7.365) an airman, in what he flew in: his flying suit (the battle's crew dress: no vest, no pack), his flight
       helmet (helmets.ts helmetOf reads u.airman) and gloves, and the pistol he flies with in place of the rifle every new
       man is made with */
    u.airman = rec ? 'rotor' : /k36/.test(c.eject.key) ? 'jet-east' : 'jet-west';
    u.crewDress = { coverall: SUIT[c.team ? 1 : 0], camo: false, gloves: 1, headCol: null };
    u.armour = { helmet: { limit: FLIGHT_HELMET.limit, cover: FLIGHT_HELMET.cover } }; u.headgear = 'helmet'; u.nightSight = false; u.kitRole = 'aircrew';
    { const side = u.sidearm && typeof u.sidearm === 'object' ? u.sidearm : null;
      if (side) {
        u.weapon = 'PISTOL'; u.role = 'PISTOL'; u.weaponId = null;
        if (!(sim.equipWeapon && sim.equipWeapon(u, side.weaponId)) && sim.ensureWeapon) sim.ensureWeapon(u);
        if (sim.initAmmunition) { u.magazines = null; sim.initAmmunition(u); if (sim.syncReserve) sim.syncReserve(u); }
        u.sidearm = false; u.primaryWeapon = null; u.activeSlot = 'primary';
      } }
    tell(sim, u, m);
    u.jump = { state: 'EJECT', vz: 0, from: c.id, left: sim.time };
    u.path = []; u.goal = null; u.posture = 'stand'; u.roe = 'hold'; u.manual = true;
    u.intent = 'Ejected from ' + (c.callsign || c.id);
    /* (his body's injury reading is the battle's, made again for the man on the ground; the internal bleeding of a break
       the seat's reading found is the ground's to find again with it) and the blood he lost in the seat and his shock go
       with him as they are */
    if (Pl && sim.addWound) for (const w of Pl.wounds) if (!w.internal) sim.addWound(u, w.region, w.severity, w.cause, w.energy, null);
    if (Pl && u.vitals && Pl.vitals) {
      u.vitals.blood = Math.min(u.vitals.blood, Pl.vitals.blood); u.vitals.shock = Math.max(u.vitals.shock, Pl.vitals.shock);
      if (sim.evaluateVitals) sim.evaluateVitals(u);
    }
    /* his back: the catapult's DRI against what his spine takes */
    if (m.dri > m.tol && sim.addWound) {
      const sev = clamp(.3 + .08 * (m.dri - m.tol), .3, .95);
      sim.addWound(u, 'abdomen', sev, 'blunt', 60 * (m.dri - m.tol + 1), null);
      m.back = 'his back, in the seat\'s catapult (DRI ' + m.dri.toFixed(1) + ' against his ' + m.tol.toFixed(1) + ')';
    }
    /* the windblast he comes out into */
    { const FL2 = root.CinderFlight, wind = sim.windAt ? sim.windAt(at[0], at[1], Math.max(.5, at[2] - ground(sim, at[0], at[1])), sim.time) : { x: 0, y: 0, z: 0 };
      const V = Math.hypot(v[0] - wind.x, v[1] - wind.y, v[2] - (wind.z || 0)), q = .5 * (FL2 && FL2.rho ? FL2.rho(at[2]) : 1.225) * V * V;
      const B = windblast(sim, c, m, u, K, q), lost = [B.armL || B.armR ? (B.armL && B.armR ? 'both arms' : 'an arm') + ' torn from the handles' : '', B.legs ? 'his legs thrown back' : '', B.helmet ? 'his helmet gone' : ''].filter(Boolean);
      m.blastSays = lost.length ? 'the windblast at ' + Math.round(V * 1.944) + ' knots: ' + lost.join(', ') : null; }
    if (sim.menMoved) sim.menMoved(); else if (CS.menMoved) CS.menMoved();
    note(sim, c, (m.person ? m.person.name : 'The pilot') + ' is out' + (m.back ? ', hurt: ' + m.back : '') + (m.blastSays ? '; ' + m.blastSays : '') + '.');
    void K;
  }

  /* His path: the rocket while it burns, the air's drag on him (on the seat too while he is on it, and its drogue while
     one slows it), gravity; his parachute on the seat's clock (SEATS: the mortar, the lines taut, reefed, full); the ground. */
  function fly(sim     , c     , m     , dt        ) {
    const E = c.eject, K = SEATS[E.key], AM = root.CinderAirMen, FL = root.CinderFlight;
    const MAN = AM && AM.MAN ? AM.MAN : { m: 80, CdA: .45 }, kit = AM && AM.KIT ? AM.KIT.seat.m : 9, full = K.Cd0 * Math.PI * K.D * K.D / 4;
    const u = m.unit != null && sim.unitById ? sim.unitById(m.unit) : null;
    const man = m.body && m.body.mass || MAN.m, n = 6, h = dt / n;
    for (let i = 0; i < n; i++) {
      const t = sim.time - dt + (i + 1) * h, tl = t - m.leftAt, tm = t - m.mortarAt;
      const withSeat = K.carried && tm < K.release, mass = man + kit + (withSeat ? K.mass : 0);
      const wind = sim.windAt ? sim.windAt(m.p[0], m.p[1], Math.max(.5, m.p[2] - ground(sim, m.p[0], m.p[1])), sim.time) : { x: 0, y: 0, z: 0 };
      const va = [m.v[0] - wind.x, m.v[1] - wind.y, m.v[2] - (wind.z || 0)], V = Math.hypot(va[0], va[1], va[2]) || 1e-6;
      if (tm >= 0 && m.state === 'free') m.state = 'opening';
      m.fill = fillAt(K, tm);
      const rho = FL && FL.rho ? FL.rho(m.p[2]) : 1.225, q = .5 * rho * V * V, wd = [-va[0] / V, -va[1] / V, -va[2] / V];
      m.q = q;
      /* (The face 7.365) its drogue: out after its gun and filling in a quarter of a second (EST), cut loose as the mortar
         goes; the K-36's booms out all the while he is on it */
      m.drogue = !withSeat ? 0 : K.stab === 'booms' ? clamp(tl / .1, 0, 1) : m.mode2 && tm < (K.drogueCut ?? 0) ? clamp((t - m.fire - (K.drogueAt ?? .17)) / .25, 0, 1) : 0;
      const D = q * (withSeat ? K.CdA : MAN.CdA), dD = q * (K.drogueCdA || 0) * m.drogue, dC = q * full * m.fill;
      const burning = tl < K.rocketFor, thrust = burning ? K.rocket * G : 0;
      let push = m.rail;
      if (withSeat) {
        /* the seat turns in the air, and its rocket pushes along its own rails' line wherever that now points */
        turn(m, K, wd, q, V, D, dD, burning, h);
        push = add(sc(m.F, m.thr[0]), sc(m.U, m.thr[1])); m.hang = m.U;
      } else {
        /* off the seat (or the K-37's man, whom the rocket tows): he hangs along the pull on him, the rocket's while it
           burns, then his canopy's, which trails down the air from him; it comes round in a quarter of a second */
        if (K.carried && !m.seatBody) {
          const R = cross(m.U, m.F);
          m.seatBody = body(sim, { kind: 'seat', key: E.key, model: c.model || c.kind, from: c.id, team: c.team, p: m.p.slice(), v: m.v.slice(), F: m.F.slice(), U: m.U.slice(),
            w: add(m.w, sc(R, SEATBODY.kick)), mass: K.mass, CdA: SEATBODY.CdA, L: SEATBODY.L, spin: SEATBODY.spin });
        }
        const to = burning ? m.rail : dC > 1 ? wd : m.hang, k = Math.min(1, h / .25);
        m.hang = unit(add(sc(m.hang, 1 - k), sc(to, k)));
      }
      /* where its rocket burns, kept: the smoke it leaves hangs there (the page draws it from this) */
      if (burning) { m.noz = nozzle(m, K, push); burnAt(m, m.noz, t, 1, sc(push, -1)); } else m.noz = null;
      const ax = (wd[0] * (D + dD + dC)) / mass, ay = (wd[1] * (D + dD + dC)) / mass, az = (wd[2] * (D + dD + dC)) / mass;
      const a = [ax + push[0] * thrust, ay + push[1] * thrust, az + push[2] * thrust - G];
      m.peakG = Math.max(m.peakG, Math.hypot(a[0], a[1], a[2] + G) / G);
      m.v = add(m.v, sc(a, h)); m.p = add(m.p, sc(m.v, h));
      /* (the battle's ground ends at the map's edge, and a man cannot be off it: one going out beyond it comes down at its
         edge, as a crash's survivors are put there, rotors.ts rotorCrewOut) */
      m.p[0] = clamp(m.p[0], 1, sim.map.w - 1); m.p[1] = clamp(m.p[1], 1, sim.map.h - 1);
      const gz = ground(sim, m.p[0], m.p[1]);
      if (m.p[2] <= gz) { land(sim, c, m, u, gz); return; }
    }
    if (u) tell(sim, u, m, K);
    /* under a full canopy he is the battle's man under canopy: paratroopers.js drifts him down and lands him */
    if (m.state === 'opening' && m.fill >= 1) {
      const mass = man + kit, rho = FL && FL.rho ? FL.rho(m.p[2]) : 1.225, CdA = MAN.CdA + full;
      m.descent = Math.sqrt(2 * mass * G / (rho * CdA));
      m.state = 'canopy'; m.fullAt = sim.time;
      /* (Green light 7.354) handed over with the seat's own canopy and the speed he has as it fills: the battle's
         canopy flight (canopies.ts) swings him under it, drifts him on the wind and lands him as it does a jumper */
      if (u && u.jump) {
        const ft = add(m.p, sc(m.hang, -AIRS.hips));
        if (sim.airborneAdopt && sim.airborneAdopt(u, { x: ft[0], y: ft[1], z: ft[2], vx: m.v[0], vy: m.v[1], vz: m.v[2], D: K.D, cd: K.Cd0 })) {
          /* (The face 7.365) his canopy where its filling left it, trailing down the air from him, not set over his head: the
             battle's flight swings him down under it from there */
          const f = u.jump.f;
          if (f && Number.isFinite(f.cz)) { const L = Math.hypot(f.cx - f.x, f.cy - f.y, f.cz - f.z); f.cx = f.x + m.hang[0] * L; f.cy = f.y + m.hang[1] * L; f.cz = f.z + m.hang[2] * L; }
        } else { u.jump.state = 'CANOPY'; u.jump.vz = -m.descent; }
        u.intent = 'Under his canopy';
      }
      note(sim, c, (m.person ? m.person.name : 'The pilot') + '\'s canopy is open, ' + Math.round(m.p[2] - ground(sim, m.p[0], m.p[1])) + ' m up.');
    }
  }
  /* Where a rocket or the catapult burnt (m.burn: x, y, z, when, how strongly, and the way its gas went, eight numbers a
     place): the smoke hangs there in the air after, and goes with the wind. The last four hundred places. */
  /* where its rocket's nozzle is, from his hips (K.noz: m along its push, m out from the seat's back; the ACES II's is the
     foot of the tube on its back, the K-36's and the Martin-Baker's under the pan); the K-37's is the rocket itself, over
     him on its lanyard */
  function nozzle(m     , K     , push          )           {
    if (!K.carried || !m.F || !m.thr) return add(m.p, sc(push, 2.4));
    const n = K.noz || [-.45, 0], out = add(sc(m.F, m.thr[1]), sc(m.U, -m.thr[0]));
    return add(add(m.p, sc(push, n[0])), sc(out, n[1]));
  }
  function burnAt(m     , p          , t        , k        , d          ) {
    const B = m.burn || (m.burn = []);
    B.push(p[0], p[1], p[2], t, k, d[0], d[1], d[2]);
    if (B.length > 3200) B.splice(0, 8);
  }
  /* The man told to the battle as it tells of any man in the air (paratroopers.ts): where his feet are, how high over
     the ground (u.perchZ: his hit boxes and his eye are there), which way he faces; and, off his seat with his
     parachute out of its pack, his canopy as the battle's own drawing and aim read one: its rig (the same record his
     full canopy is flown by, canopies.ts roundOf), its lines out or its cloth filling, how far it has filled (fill:
     the battle's measure, whose shown share of the drag area is the seat's m.fill), where it is from his feet
     (cx, cy, cz) and the way his body hangs under it (bx, by, bz). K absent: as he leaves the rails. */
  function tell(sim     , u     , m     , K      ) {
    const up = m.hang || m.U || [0, 0, 1], ft = add(m.p, sc(up, -AIRS.hips));
    u.x = clamp(ft[0], 1, sim.map.w - 1); u.y = clamp(ft[1], 1, sim.map.h - 1);
    u.z = u.perchZ = Math.max(0, ft[2] - ground(sim, u.x, u.y));
    const F = m.F; if (F && Math.hypot(F[0], F[1]) > .25) u.angle = Math.atan2(F[1], F[0]);
    const J = u.jump, C = root.CinderCanopies;
    if (!K || !J || !C || !C.roundOf || m.seatBody == null && K.carried || sim.time < m.mortarAt) return;
    const R = C.roundOf('seat:' + (K.D || 8.5) + ':' + (K.Cd0 || .8), K.D || 8.5, K.Cd0 || .8), tm = sim.time - m.mortarAt;
    if (!J.rig) {
      J.rig = R.id; J.kind = 'seat'; J.i = 0; J.pack = 0;
      const A = sim.airborne; if (A) { const L = A.jumpers || (A.jumpers = []); if (!L.includes(u.id)) L.push(u.id); }
    }
    J.stage = tm >= K.stretch ? C.FILL : C.LINE;
    /* the battle's fill whose shown share is the seat's (shownOf rises with fill: halved to it) */
    let lo = 0, hi = 1;
    if (C.shownOf && m.fill < 1) { for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; if (C.shownOf(R.id, mid) < m.fill) lo = mid; else hi = mid; } } else lo = hi = m.fill;
    J.fill = (lo + hi) / 2;
    const L = R.len + (S.airborneModel && S.airborneModel.hang || 1.4);
    J.cx = up[0] * L; J.cy = up[1] * L; J.cz = up[2] * L; J.bx = up[0]; J.by = up[1]; J.bz = up[2]; J.hd = u.angle || 0; J.vz = m.v[2];
  }
  /* how open his canopy is, tm after the mortar: nothing till its lines are taut, filling to its reefed share in 0.2 s
     (EST) and held there, then from the reefing's cut full in 0.25 s (EST) */
  function fillAt(K     , tm        )         {
    if (tm < K.stretch) return 0;
    if (tm < K.full) return K.reef * Math.min(1, (tm - K.stretch) / .2);
    return Math.min(1, K.reef + (1 - K.reef) * (tm - K.full) / .25);
  }
  const ground = (sim     , x        , y        ) => sim.heightAt ? sim.heightAt(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) : 0;
  /* The ground before his canopy is full. He is the battle's thrown body (blast-throw.js), as a man a burst puts down is:
     his speed down is the blow (blastImpact past 2.5 m/s), his speed along a slide that friction stops, and a slide into a
     wall a blow of its own. Then out of what is left of his harness and on his feet on the paratroopers' time. */
  function land(sim     , c     , m     , u     , gz        ) {
    const vh = Math.hypot(m.v[0], m.v[1]), vz = Math.max(0, -m.v[2]);
    m.state = 'down'; m.hit = vz; m.hitAlong = vh; m.p[2] = gz;
    if (u) {
      u.x = clamp(m.p[0], 1, sim.map.w - 1); u.y = clamp(m.p[1], 1, sim.map.h - 1); u.z = .01; u.perchZ = 0; u.inAir = false;
      if (u.jump) u.jump.state = 'DOWN';
      if (sim.thrown) {
        u.thrown = { vx: m.v[0], vy: m.v[1], vz: m.v[2], z: gz + .01, spin: 0, at: sim.time, from: { x: u.x, y: u.y }, peak: Math.hypot(vh, vz) };
        sim.thrown.push(u);
      }
      const R = S.airborneModel && S.airborneModel.rally;
      u.posture = 'prone'; u.rallyUntil = sim.time + (R ? (R[0] + R[1]) / 2 : 40);
      u.intent = 'Down hard, his canopy ' + Math.round(m.fill * 100) + '% open';
      if (sim.airborneRally) sim.airborneRally(u);
    }
    note(sim, c, (m.person ? m.person.name : 'The pilot') + ' met the ground at ' + vz.toFixed(1) + ' m/s down and ' + vh.toFixed(1) + ' along' + (m.fill < 1 ? ', his canopy ' + Math.round(m.fill * 100) + '% open' : '') + '.');
  }

  /* ---- for the camera on the panel (face-cam.js) and the window (sight-view.js) --------------------------------- */
  /* where seat `seat`'s man is at time t (the page's, between the steps): along its rails (m), or away; and the seat with
     him or left behind */
  function seatState(sim     , c     , seat        , t        ) {
    const E = c && c.eject; if (!E) return null;
    const m = E.men.find((q     ) => q.seat === seat); if (!m || m.fire == null || t < m.fire) return null;
    const K = SEATS[E.key], { Tc } = catapult(K), along = railAt(K, t - m.fire);
    return { along, away: t - m.fire >= Tc, seatStays: !K.carried };
  }
  /* a jet's canopy, thrown off: (The face 7.365) it is a body of the battle from the moment it goes (E.canopy, above), drawn
     where that body is by whoever draws the battle; her own drawing leaves it out from then (gone) */
  function canopyState(sim     , c     , t        ) {
    const E = c && c.eject; if (!E || E.clearAt == null || t < E.clearAt || isRotor(sim, c)) return null;
    return { gone: true, body: E.canopy || null };
  }
  /* the ejection as a word for the window (seatsGone: no seat is left to fire; a man taken in by the wreck is not
     EJECTED but WENT IN, and his seat counts as gone with him) */
  function stateOf(sim     , c     ) {
    const E = c && c.eject; if (!E) return null;
    const t = sim.time, gone = E.men.every((m     ) => m.state !== 'waiting' && m.state !== 'firing');
    const wentIn = E.men.filter((m     ) => m.state === 'lost').length;
    const phase = t < E.first && !wentIn ? 'LOST' : E.men.some((m     ) => m.state === 'firing') ? 'EJECTING'
      : gone ? (wentIn === E.men.length ? 'WENT IN' : 'EJECTED') : 'PULLING';
    return { phase, seatsGone: gone, wentIn, key: E.key, label: SEATS[E.key].label, men: E.men };
  }
  /* the window takes a picture every frame while a seat is going (s around it) */
  const going = (sim     , c     ) => { const E = c && c.eject; if (!E || E.done) return false; const t = sim.time; return E.men.some((m     ) => m.fire != null ? t > m.fire - .4 && t < m.fire + 1.2 : t > m.pull - .4); };
  /* and stays on the aircraft he left while it is still in the air */
  const watching = (sim     , c     ) => !!(c && c.eject && (isRotor(sim, c) ? c.state !== 'GONE' && !(c.state === 'DOWN' && sim.time - (c.downAt || 0) > 8) : !c.gone));

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'eject.seats', reads: ['rotors', 'aircraft', 'air', 'ground'], writes: ['units', 'rotors.crew', 'aircraft.pilot'],
    phase: 'start', after: ['aircrew.people'],
    when: (sim     ) => EJ.on && !!((sim.rotors && sim.rotors.length) || (sim.aircraft && sim.aircraft.length) || (sim.airWrecks && sim.airWrecks.length) || (sim.ejecta && sim.ejecta.length)),
    run(sim     , dt        ) { step(sim, dt); },
  });
  /* (the handle: airframe.ts pulls it for a lost jet's pilot; a test bed may too) */
  P.ejectNow = function (c     , why         ) { return lost(this, c, why || 'Ejecting'); };
  root.CinderEject = { SEATS, BY_JET, BY_ROTOR, BACK, AIRS, BLAST, SUIT, catapult, railAt, dri, tolerance, reaction, lost, seatState, canopyState, stateOf, going, watching, seatPoint, frameNow, fire: (sim     , c     , why         ) => lost(sim, c, why || 'Ejecting') };
})(typeof globalThis !== 'undefined' ? globalThis : this);
