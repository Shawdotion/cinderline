/* GENERATED from src/shells.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* shells.ts (Overhead 7.29.1): a shell is fired from a tube, not drawn from a disc.

   Until now supporting fire (fire-support.js) put each round at its aim point plus a point drawn uniformly from a disc
   (shellPoint), after a time of flight drawn from a band (scheduleShell), and ordnance.js gave it a fixed descent for its
   kind. Here every round is fired by one tube of the battery, with firing data worked out the way a fire direction
   centre works them out, and flown through the battle's air (flight.ts flight, the wind of air.ts):

     THE BATTERY     its tubes stand in a line square to the line of fire, behind its own side: the company's mortars
                     (EST) where fire-support.js has always put the battery, 900 m off the map's edge, 35 m apart; the
                     guns 6 km back, 50 m apart. It fires a parallel sheaf (each tube laid parallel, so its rounds land
                     as far apart as the tubes stand), the default; a registered target's linear sheaf keeps its own.
     THE FIRING DATA the computer (the FDC) picks the lowest charge that reaches the range with a margin, then solves the
                     elevation (the mortars above 45 degrees, the guns below) that brings a round to the aim, flying it
                     forward with what it BELIEVES: the charge's muzzle velocity as last calibrated for that tube, and its
                     met: for the mortars the surface wind at the baseplate, for the guns one ballistic wind (the mean
                     wind at the height the round climbs to), each taken to blow all the way.
     THE ROUND       is fired with what IS: the tube's real wear (its muzzle velocity a little off the book, by tube),
                     this round's propellant (a few tenths of a percent each round), the layer's hand on the sight (the
                     elevation and the bearing each set to within his skill, a fraction of a mil), a baseplate or a spade
                     still bedding in (its first rounds jump), and the real wind all the way along its path, gusts and
                     all. Where it lands, when, at what speed and from what angle all come from its own flight.

   So the spread of a battery's fire is the sum of those differences, not a radius. The ranging round carries the
   unknowns the observer then corrects; the parallel sheaf spreads the fire for effect as wide as the battery stands.
   Every figure is an estimate (EST) unless named. With S.shellFlightModel off every round falls as in 7.29. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const FL = root.CinderFlight, DM = root.CinderDMath;
  if (!FL) return;
  const clamp                                              = CS.clamp;
  const DEG = Math.PI / 180, MIL = 2 * Math.PI / 6400;
                                     

  const M = Sim.shellFlightModel || (Sim.shellFlightModel = { on: true });
  if (M.on === undefined) M.on = true;
  { const L = Sim.overheadSwitches || (Sim.overheadSwitches = []); if (!L.includes('shellFlightModel')) L.push('shellFlightModel'); }
  const on = () => M.on === true;

                    
                                                                                        
                                                                                                                         
   
  /* The rounds, by the battery's kind (fire-support.js ASSETS).
     81 mm mortar (M821-like HE): 4.2 kg, 81 mm, fin-stabilised and subsonic, Cd 0.13 (EST: 0.30 left its top charge 3.2 km short of the M252's reach); five charges, muzzle velocity
     70 to 250 m/s (EST: the top charge reaches about 5.5 km, the M252's 5,608 m); fired above 45 degrees. Its baseplate
     beds in over the first rounds: the elevation drops by up to 4 mils, halving each two rounds (EST).
     122 mm gun (D-30 with OF-462): 21.76 kg, 122 mm; Cd 0.16 subsonic, 0.42 just past the speed of sound, 0.32 at Mach 2
     (the shape of a shell's drag curve, EST); charges 276 to 690 m/s (690 the D-30's full charge; the rest EST); fired
     below 45 degrees. The spades dig in over the first rounds: a mil and a half of bearing, halving each round (EST).
     wear: the spread of the tubes' real muzzle velocities about the book (sd, a share); calib: what the FDC's knowledge
     of each tube's is still off by (sd; the mortars are not calibrated at all, so theirs is their wear); lot: one round's
     propellant about its tube's (sd); cant: how level the layer gets the sight's cross-level bubble, each round (sd,
     mils; EST, a mortar's bipod bubble worse than a gun's). */
  const NATURE                         = {
    mortar: { mass: 4.2, cal: .081, cd0: .13, cd: [[0, 1], [.8, 1], [1, 1.6], [1.2, 1.5]], mv: [70, 120, 165, 210, 250], high: true,
      back: 900, space: 35, wear: .01, calib: .01, lot: .006, settle: 4, settleN: 2, cant: 3 },
    gun: { mass: 21.76, cal: .122, cd0: .16, cd: [[0, 1], [.8, 1.06], [1, 2.4], [1.15, 2.62], [2, 2]], mv: [276, 344, 446, 565, 690], high: false,
      back: 6000, space: 50, wear: .005, calib: .002, lot: .0025, settle: 1.5, settleN: 1, cant: 2 },
  };
  M.NATURE = NATURE;
  M.stats = M.stats || { fired: 0, solves: 0 };
  /* the step a round is flown at (s), and the longest flight (s) */
  const DT = .02, TMAX = 120;
  /* the layer's hand: each of elevation and bearing set within this sd (mils), by his skill (EST) */
  const hand = (skill        ) => .25 + .75 * (1 - clamp(skill, 0, 1));
  /* the drag factor k = rho0 Cd A / 2m at the standard sea level's density; in flight it is scaled by the air's own density
     where the shell is, and its Cd by the Mach number in that air (flight.ts stepRound) */
  const kOf = (N        ) => 1.225 * N.cd0 * (Math.PI * N.cal * N.cal / 4) / (2 * N.mass);
  /* one seeded normal draw from a tube's own stream (a variation of a real thing: a lot of propellant, a man's hand) */
  function gauss(T     )         {
    let u = 0, v = 0;
    while (u <= 1e-9) u = FL.rand(T); v = FL.rand(T);
    return Math.sqrt(-2 * DM.ln(u)) * DM.cos(2 * Math.PI * v);
  }

  /* ---- the battery ------------------------------------------------------------------------------------------------- */

  /* A side's tubes of a kind: where each stands, its real wear, what the FDC thinks its wear is, its rounds so far. Laid
     out square to the line from the battery's middle to the first target it is given, and kept there. */
  function batteryOf(sim     , team        , kind        , aim                          ) {
    const s = sim.support && sim.support[team], N = NATURE[kind];
    if (!s || !N) return null;
    s.tubesOf = s.tubesOf || {};
    if (s.tubesOf[kind]) return s.tubesOf[kind];
    const A = Sim.supportAssets && Sim.supportAssets[kind], n = Math.max(1, A ? A.tubes : 1);
    const from = s.battery.x < sim.map.w / 2 ? -1 : 1;
    const cx = from < 0 ? -N.back : sim.map.w + N.back, cy = sim.map.h / 2;
    const fire = DM.atan2(aim.y - cy, aim.x - cx), ax = -DM.sin(fire), ay = DM.cos(fire);
    const tubes = [];
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * N.space, x = cx + ax * off, y = cy + ay * off;
      const T      = { i, x, y, off, rng: FL.seedOf ? FL.seedOf(sim, 'tube:' + team + ':' + kind + ':' + i) : 12345 + i * 7, fired: 0 };
      T.wear = gauss(T) * N.wear;
      T.known = N.calib >= N.wear ? 0 : T.wear + gauss(T) * N.calib;
      tubes.push(T);
    }
    const B = { kind, team, tubes, cx, cy, ax, ay, fire, skill: .75 };
    s.tubesOf[kind] = B;
    return B;
  }

  /* ---- the FDC's firing data ------------------------------------------------------------------------------------------ */

  const muzzleOf = (sim     , T     ) => { const g = FL.ground(sim, T.x, T.y); return [T.x, T.y, g + 1.2]      ; };
  function velOf(v        , el        , az        )     { return [v * DM.cos(el) * DM.cos(az), v * DM.cos(el) * DM.sin(az), v * DM.sin(el)]; }
  /* The met the FDC fires with. The mortars: the surface wind at the baseplate (a man with a wind meter, its gust of the
     moment), taken to blow all the way up, though the bomb climbs hundreds of metres into a stronger, turned wind. The
     guns: a met message, the battle's mean wind layer by layer (its log profile, turning with height: air.ts with the
     gusts left out, as a message is a mean), which the computer flies its prediction through. (One mean wind at one
     height for the guns put them 55 m short in an 8 m/s cross wind: the wind turns with height.) Since The air aloft 7.38
     a battle placed on the atlas has a met message from the sky as it was at the met's hour (air.ts met: the last
     two-hourly message), while its shells fly through the sky as it is now, gusts and all. The message gives the air's
     temperature and pressure by height as well as its wind (air.ts metAir, its `thermo`), and the computer flies its
     prediction through that air: an hour old, a degree or two off the air the shell meets. The mortars' computer has
     the air at the baseplate as it is (the battle's one air), their crews' own thermometer. */
  function metOf(sim     , B     , T     ) {
    const A = root.CinderAir, g = FL.ground(sim, T.x, T.y);
    if (!A || !A.wind || !sim.wind) return { x: 0, y: 0, z: 0 };
    if (B.kind === 'mortar') { const w = A.wind(sim, T.x, T.y, g + 2, sim.time); return { x: w.x, y: w.y, z: 0 }; }
    const t0 = sim.time;
    if (A.met) {
      const f      = (x        , y        , z        ) => { const w = A.met(sim, x, y, z, t0); return { x: w.x, y: w.y, z: 0 }; };
      if (A.metAir) f.thermo = (z        , out     ) => A.metAir(sim, z, t0, out);
      return f;
    }
    return (x        , y        , z        ) => {
      const save = sim.windAt; sim.windAt = undefined;
      try { const w = A.wind(sim, x, y, z, t0); return { x: w.x, y: w.y, z: 0 }; } finally { sim.windAt = save; }
    };
  }
  /* where a round lands: the FDC's prediction (its muzzle velocity, its met), or the real one */
  function fly(sim     , from    , v        , el        , az        , N        , air     ) {
    return FL.flight(sim, from, velOf(v, el, az), kOf(N), null, DT, TMAX, undefined, false, air, N.cd);
  }
  /* The firing data for a tube at an aim: the charge, the elevation and the bearing, solved by flying the round forward
     with the FDC's own figures and moving the elevation (by halving) and the bearing (by the miss across the line) until
     it comes down on the aim. Returns null when no charge reaches. */
  function solve(sim     , B     , T     , aim                          ) {
    const N = NATURE[B.kind], from = muzzleOf(sim, T), gz = FL.ground(sim, aim.x, aim.y);
    const range = Math.hypot(aim.x - from[0], aim.y - from[1]);
    M.stats.solves++;
    for (let c = 0; c < N.mv.length; c++) {
      const v = N.mv[c] * (1 + T.known);
      let az = DM.atan2(aim.y - from[1], aim.x - from[0]), lo = N.high ? 45 * DEG : 1 * DEG, hi = N.high ? 85 * DEG : 45 * DEG;
      /* can this charge reach it at all (at 45 degrees, in still air)? with a margin: the FDC does not fire a charge at the
         end of its reach */
      const far = fly(sim, from, v, 45 * DEG, az, N, { x: 0, y: 0, z: 0 });
      const reach = Math.hypot(far.x - from[0], far.y - from[1]);
      if (reach < range / .85 && c < N.mv.length - 1) continue;
      if (reach < range) return null;
      const met = metOf(sim, B, T);
      let el = (lo + hi) / 2, I      = null;
      for (let pass = 0; pass < 3; pass++) {
        let a = lo, b = hi;
        for (let i = 0; i < 26; i++) {
          el = (a + b) / 2;
          I = fly(sim, from, v, el, az, N, met);
          const d = Math.hypot(I.x - from[0], I.y - from[1]);
          /* (low angle: more elevation, further; high angle: more elevation, shorter) */
          if ((d < range) !== N.high) a = el; else b = el;
        }
        /* the miss across the line: turn the bearing by it */
        const cross = -(I.x - aim.x) * DM.sin(az) + (I.y - aim.y) * DM.cos(az);
        az -= cross / Math.max(1, range);
      }
      return { charge: c, v: N.mv[c], el, az, tof: I.t, range, met, gz };
    }
    return null;
  }

  /* ---- a round fired --------------------------------------------------------------------------------------------------- */

  /* Fire one round from a tube at an aim: the data solved for that tube (kept while the aim does not move), then laid by
     the layer's hand, the tube as it has bedded in, this round's own propellant, through the real wind. */
  function fire(sim     , B     , T     , aim                          ) {
    const N = NATURE[B.kind];
    const key = Math.round(aim.x * 10) + ',' + Math.round(aim.y * 10);
    if (!T.data || T.dataKey !== key) { T.data = solve(sim, B, T, aim); T.dataKey = key; }
    const D = T.data;
    if (!D) return null;
    const sd = hand(B.skill) * MIL;
    /* the bedding: the first rounds of a baseplate drop the elevation, a gun's spades swing its bearing */
    const bed = N.settle * MIL * DM.exp(-T.fired * DM.ln(2) / N.settleN);
    const el = D.el + gauss(T) * sd - (N.high ? bed : 0), az = D.az + gauss(T) * sd + (N.high ? 0 : bed);
    const v = D.v * (1 + T.wear + gauss(T) * N.lot);
    /* the cant: the tube's elevation turned about the line of fire by how far off level the bubble is. The round leaves
       tan(el) times the cant off its bearing and a little lower: nothing at a gun's 23 degrees to speak of, 2.1 times the
       cant at a mortar's 65 (so a mortar's rounds spread across as well as along) */
    const c = gauss(T) * N.cant * MIL, sz = DM.sin(el) * DM.cos(c), elC = DM.atan2(sz, Math.sqrt(Math.max(0, 1 - sz * sz))), azC = az + DM.atan2(DM.sin(el) * DM.sin(c), DM.cos(el));
    const from = muzzleOf(sim, T);
    const I = fly(sim, from, v, elC, azC, N, true);
    T.fired++; M.stats.fired++;
    const sp = Math.hypot(I.vx, I.vy, I.vz) || 1;
    return { x: I.x, y: I.y, t: I.t, speed: sp, angle: DM.atan2(-I.vz, Math.hypot(I.vx, I.vy)), bearing: DM.atan2(-I.vy, -I.vx), D, v, el, az, tube: T.i };
  }

  /* ---- into the mission procedure ---------------------------------------------------------------------------------- */

  /* The aim, as laid: no disc. (fire-support.js asks shellPoint for a point with its error already in; the error is now
     in the firing.) */
  const baseShellPoint = P.shellPoint;
  P.shellPoint = function (           mission     , spread        ) {
    if (!on() || !mission || !mission.aim) return baseShellPoint.apply(this, arguments);
    /* (the spread rides along for a round that cannot be flown: no battery, or out of every charge's reach) */
    return { x: mission.aim.x, y: mission.aim.y, laid: true, spread };
  };
  /* Each scheduled round fired from a tube: the base piece (the middle tube) for a ranging round, tube after tube in a
     parallel sheaf for the fire for effect. The round's landing point, time of flight and descent are its own. */
  const baseSchedule = P.scheduleShell;
  P.scheduleShell = function (           mission     , point     , scale     ) {
    const tof0 = baseSchedule.apply(this, arguments);
    if (!on() || !NATURE[mission.kind] || !point || !point.laid && mission.id != null) return tof0;
    const shell = this.incoming && this.incoming[this.incoming.length - 1];
    if (!shell) return tof0;
    const B = batteryOf(this, mission.team, mission.kind, point);
    /* a round that cannot be flown falls as before: its aim and the old disc */
    const old = () => { if (point.laid) { const q = baseShellPoint.call(this, { aim: point }, point.spread || 0); shell.x = q.x; shell.y = q.y; } return tof0; };
    if (!B) return old();
    const effect = mission.state === 'EFFECT';
    const T = effect ? B.tubes[(mission.rounds || 0) % B.tubes.length] : B.tubes[Math.floor((B.tubes.length - 1) / 2)];
    /* the parallel sheaf: each tube laid on the aim moved by its own place in the line (a registered target's linear
       sheaf has already put each tube on its own point) */
    const aim = effect && !mission.sheaf ? { x: point.x + B.ax * T.off, y: point.y + B.ay * T.off } : { x: point.x, y: point.y };
    const R = fire(this, B, T, aim);
    if (!R) return old();
    shell.x = R.x; shell.y = R.y; shell.at = this.time + R.t;
    shell.flown = { tube: R.tube, charge: R.D.charge, el: R.el, v: R.v, aim, range: R.D.range };
    /* its descent from its own flight; the warning from it as ordnance.js works it (the noise ahead of a slow round) */
    if (shell.descent) { shell.descent.speed = R.speed; shell.descent.angle = R.angle; shell.descent.bearing = R.bearing; }
    /* (its noise's speed the battle's own air's, at the middle of the last 900 m of its fall over where it lands: 7.38) */
    const AIRc = root.CinderAir, cS = AIRc && AIRc.soundAt ? AIRc.soundAt(this, (this.heightAt ? this.heightAt(R.x, R.y) || 0 : 0) + 450 * DM.sin(R.angle || 0)) : null;
    const heard = 900, flight = heard / R.speed, sound = heard / (cS || 343);
    shell.whistleAt = shell.at - Math.max(.25, flight - sound); shell.whistled = false;
    return R.t;
  };

  root.CinderShells = { NATURE, batteryOf, solve, fire, kOf, metOf };
  if (typeof module !== 'undefined') module.exports = root.CinderShells;
})(typeof globalThis !== 'undefined' ? globalThis : this);
