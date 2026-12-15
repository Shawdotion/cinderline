/* GENERATED from src/wings-struck.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* wings-struck.ts (Brought down 7.363): the battle's rounds, bursts and fire on an aircraft of Wings.

   Until now every round the battle fired went through the aircraft Wings flies for it as through air: a transport
   running in over the drop zone could be fired at by a whole company and come home unmarked. Wings has always known
   where an aircraft can be struck and what a strike does (wings.ts C2a and C2b: each lifting panel a plate, its fuselage
   by its own profile, and whatever its parts' `vital` figures place: an engine's case, a tank, a control run); the
   battle's rounds were simply never asked about it. Here they are, on the round loop's own seam (as airframe.ts does for
   the battle's jets, and halter.ts for the Foundry's halters), for each aircraft the battle flies that has a body of
   Wings: for now the transports of a drop (paratroopers.ts), whose record holds the body.

     WHERE        Each stretch a round flies in the battle's step is taken into the aircraft's own axes at the moment the
                  round is at each end of it (the aircraft moving on at its velocity and turning at its rates through the
                  step), and crossed with every shape of it (airrounds.ts cross, the same test Wings' own guns use), in and
                  out. Each crossing is handed back to the round loop as a small mark at the point (ws:<aircraft>:<shape>:
                  in|out), so the loop meets the parts in order along the round's way, nearest first, pays for each and
                  goes on through, as it goes through a wall.
     WHAT IT COSTS the round's energy for what it goes through, by the battle's own per-metre figures (materials.ts) and
                  de Marre's d^1.5 for its calibre (airframe.ts calK): a skin at the slant the round meets it (a wing's 2.5
                  mm, its tail's 1.2, its fuselage's 1.6: EST, light alloy), the ribs and stringers inside a wing (a
                  millimetre of alloy on the way through, on average: most ways between them meet only the skins, EST;
                  taken as a share of the way's length, a round slanting through a wing paid for metres of rib and
                  stopped in it before it reached its tank), an engine's case (2.5 mm of titanium) and what is inside it
                  (a seventh of steel), and fuel, which spends a rifle round in about a metre (airframe.ts's figure).
     WHAT IT DOES what Wings says a strike does (wings.ts strike: a skin holed, a tank holed, an engine worn, a run cut;
                  wings-lift.ts for the turboprop and the tank), with the round's calibre, its kind (ball, tracer,
                  incendiary, armour-piercing) and the energy it brings. And what airframe.ts says lights fuel: an
                  incendiary (a tracer, an API round, a shell's flash, a fragment fast enough to flash on the metal) in
                  a tank's ullage while the vapour there is in its burning range (JP-8's, by the day's heat and the
                  height), or through the fuel and out of the tank into the wing's dry bay beside it, where the spray it
                  drives out of the hole meets its flash; and a heavy round's blow through the fuel (the hydrodynamic ram)
                  tearing the wall it leaves by.
     BURSTS       A burst near one (a rocket that meets it, a shell): its blast tears what is within its reach, as a
                  hole two-thirds of the reach across, less further off; its fragments go out every way, and those that
                  fly into the cone the aircraft fills are flown through it one by one (airframe.ts's law, the battle's
                  casing: its count, its reach, its energies).
     FIRE         Each step after the aircraft has flown: fuel running from a tank's holes into a running engine's
                  nacelle lights (airframe.ts: a leak into a hot bay); a burning tank burns its fuel; the heat of each fire
                  reaches what is near it, more aft of it (the air going by lays it back), and each part comes to the heat
                  it is given at its own pace (airframe.ts's flame, reach and times); a wing's structure loses its
                  strength as its alloy heats (airframe.ts hotK), which strength.ts reads at each station, so a wing burns
                  until the load it carries is more than is left of it, and folds; a control run in the fire fails. An
                  engine on fire is shut down by its crew, its propeller feathered and its bottle fired (airframe.ts's
                  three seconds and its bottle's two); one that has seized or run dry of oil is shut down and feathered.
     ITS CREW     the battle's men in their places (paratroopers.ts: pilot, co-pilot, flight engineer, navigator and a
                  loadmaster at each door), met by a round through his box as any man is. Both pilots down, nobody flies it (Wings' pilot out,
                  its controls let go); a wing or a tailplane gone, it cannot be flown: either way it is lost, and the
                  jumpmaster sends the stick out while there is height for a canopy, or a wing's tank fire does. Its
                  elevator's cables cut, it is flown on the trim tab (crewStep).
     THE GROUND   low, every shape's corners are put where the body has them; the first to meet the ground meets it, the
                  blow is put through the structure as a load (strength.ts), the men aboard meet it as a body meets the
                  ground, its fuel makes its fireball and its fire, and a wreck is left where it lies (battle-air.ts draws
                  it and the pieces the blow broke off).
     SEEN BELOW   a flying one is in the ground's list of aircraft as a jet is (sight; rotors.ts rotorGroundFire): its
                  machine guns within their range, a rifleman only when it is low and close and he has no man in sight,
                  each laying off his own lead.

   Battle code: the round loop's seam and the system 'wings.struck' after 'airborne'. Nothing here draws the battle's
   dice: a burst's fragments are drawn from the aircraft's own stream, as airframe.ts draws a jet's. S.wingsStruck.on is
   the switch. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const W = root.CinderWings, AR = root.CinderAirRounds, AFX = root.CinderAirframe, WL = root.CinderWingsLift;
  const MAT = root.CinderMaterials, FL = root.CinderFlight, DM = root.CinderDMath;
  if (!W || !AR || !AFX || !WL || !MAT || !FL || !DM || !P.updateProjectiles || !P.collisionCandidates || !P.materialResistance) return;
  const AF = AFX.model, V = W.VITAL, NAT = W.NAT;
  const WS      = Sim.wingsStruck || (Sim.wingsStruck = {});
  if (WS.on === undefined) WS.on = true;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('wingsStruck')) L.push('wingsStruck');
  }
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  /* the figures: skins (mm of alloy), what a wing holds inside (mm of alloy met on the way through), an engine's case (mm of
     titanium) and inside (share of steel), a control run's (share of steel), the nacelle's half-width (m, the drawing's),
     a crew's time to see a fire light or a dead engine and act on it (s, airframe.ts's pilot's), a turbine's gas let out of
     its case as a torch (C, EST: between the T56's turbine entry and its exhaust), and the heat at which the nacelle's fire
     detector gives its light (C, EST: an overheat loop's), and the heat a wing's cover is held at while fuel lies on it (C,
     EST: JP-8 boils from some 160 to 290 C, and the wall the fuel wets cannot be much hotter than the fuel boiling on it;
     a cover with a full tank on it is weakened by a fire but not ruined, until its fuel has gone); a wing's fire the
     crew watch this long before the stick is sent out (s, EST), and the least height they send it out from without a rig
     of its own to say (m, EST: some 300 ft); the depth a hull meeting the ground is stopped in, its belly's frames
     crushed and the ground it ploughs (m, EST); a surface's trim tab (the C-130 class has one on its elevators, its
     rudder and an aileron, each on a motor of its own): how far either way it can float its surface (rad: a tab's hinge
     moment against the surface's own, some half to four-fifths of the tab's travel, EST) and how fast its motor winds it
     (rad/s, EST) */
  WS.fig = { skin: { wing: 2.5, tail: 1.2, body: 1.6 }, inner: 1, case: 2.5, core: .15, run: .1, nacelle: .7, react: 3, torchC: 800, detect: 230, boil: 250, bailFire: 10, bailLow: 90, crush: 1.2,
    tab: { lo: -10 * Math.PI / 180, hi: 10 * Math.PI / 180, rate: 1.5 * Math.PI / 180 } };
  WS.stats = { stretches: 0, marks: 0, strikes: 0, byShape: {}                          , bursts: 0, fragments: 0, fires: 0, shut: 0, groundRounds: 0 };
  const count = (o                        , k        ) => { o[k] = (o[k] || 0) + 1; };
  const perM = (name        ) => MAT.perMetre(MAT.row(name));

  /* ---- where it is --------------------------------------------------------------------------------------------------- */

  /* the aircraft the battle flies with a body of Wings, by their records (paratroopers.ts: each with its crew record, w) */
  const flying = (ac     ) => !!(ac && ac.w && ac.w.b && !ac.w.crashed);
  const reachOf = (b     ) => b._reach || (b._reach = W.reachOf(b));
  /* A point of the battle (x east, y south, z up) at tau seconds into the step, in the body's reference axes. The body has
     not been flown this step yet when the rounds fly (the airborne system runs at the step's end), so it is where it was,
     going on at its velocity and turning at its rates (a world point's place in turning axes moves by -omega x a). */
  const C9 = new Float64Array(9);
  function refOf(b     , x        , y        , z        , tau        , out          )           {
    const rn = -y - (b.n + b.vn * tau), re = x - (b.e + b.ve * tau), rd = -z - (b.d + b.vd * tau);
    let ax = C9[0] * rn + C9[3] * re + C9[6] * rd, ay = C9[1] * rn + C9[4] * re + C9[7] * rd, az = C9[2] * rn + C9[5] * re + C9[8] * rd;
    const qx = ax, qy = ay, qz = az;
    ax -= tau * (b.q * qz - b.r * qy); ay -= tau * (b.r * qx - b.p * qz); az -= tau * (b.p * qy - b.q * qx);
    out[0] = ax + b.cgx; out[1] = ay + b.cgy; out[2] = az + b.cgz;
    return out;
  }
  /* a point of the body's reference axes in the battle, as the body stands now (paratroopers.ts placeOn's) */
  const C9W = new Float64Array(9);
  function worldOf(b     , at          )                                      {
    W.dcm(b, C9W);
    const rx = at[0] - b.cgx, ry = at[1] - b.cgy, rz = at[2] - b.cgz;
    return { x: b.e + C9W[3] * rx + C9W[4] * ry + C9W[5] * rz, y: -(b.n + C9W[0] * rx + C9W[1] * ry + C9W[2] * rz), z: -(b.d + C9W[6] * rx + C9W[7] * ry + C9W[8] * rz) };
  }
  /* is the stretch a->b anywhere near the aircraft over the step (its reach, and its own way over the step) */
  function nearIt(ac     , a     , bp     , dt        )          {
    const b = ac.w.b, R = reachOf(b) + Math.hypot(b.vn, b.ve, b.vd) * dt + 1;
    const cx = b.e, cy = -b.n, cz = -b.d;
    const dx = bp.x - a.x, dy = bp.y - a.y, dz = bp.z - a.z, l2 = dx * dx + dy * dy + dz * dz || 1;
    const t = clamp(((cx - a.x) * dx + (cy - a.y) * dy + (cz - a.z) * dz) / l2, 0, 1);
    const px = a.x + dx * t - cx, py = a.y + dy * t - cy, pz = a.z + dz * t - cz;
    return px * px + py * py + pz * pz <= R * R;
  }
  const fxOf = (P0     , name        ) => { for (const e of P0.fx) if (e.def.name === name) return e; return null; };
  const gone = (b     , s     ) => !!(b.gone && W.isGone(b, s.P.id));
  /* a tank's fuel level along a way through it: its depth from its floor, its floor's z (down) */
  function levelOf(b     , s     )                               {
    const te = fxOf(s.P, 'tank'), lz = 2 * s.h[2], zb = s.c[2] + s.h[2];
    const f = te ? clamp(b.s[te.off] / te.fig.cap, 0, 1) : 0;
    return { z: zb - f * lz, depth: f * lz };
  }

  /* ---- the round loop's seam ----------------------------------------------------------------------------------------- */

  const baseRounds = P.updateProjectiles;
  P.updateProjectiles = function (           dt        ) {
    this._wsRounds = (this._wsRounds || 0) + 1; this._wsDt = dt;
    try { return baseRounds.apply(this, arguments       ); } finally { this._wsRounds--; }
  };
  const asked = (sim     , a     , b     ) => !!(sim._wsRounds && WS.on === true && sim.airborne && sim.airborne.aircraft && sim.airborne.aircraft.length && a.z != null && b.z != null);
  /* when a stretch starts: one beginning where a mark of this step in this aircraft left the round (the loop moves it 5 mm
     on) starts as far into the step as that mark was; any other begins with the step */
  function crossOf(sim     , w     )      { const X = w.cross || (w.cross = { t: -1, at: [] }); if (X.t !== sim.time) { X.t = sim.time; X.at.length = 0; } return X; }
  const A3 = [0, 0, 0], B3 = [0, 0, 0];
  const baseCands = P.collisionCandidates;
  P.collisionCandidates = function (           a     , bp     ) {
    const out = baseCands.call(this, a, bp);
    if (!asked(this, a, bp)) return out;
    const dt = this._wsDt || 1 / 60;
    for (const ac of this.airborne.aircraft) {
      if (!flying(ac) || !nearIt(ac, a, bp, dt)) continue;
      const w = ac.w, b = w.b, X = crossOf(this, w);
      let tau0 = 0;
      for (const c of X.at) if (Math.hypot(c.x - a.x, c.y - a.y, c.z - a.z) < .2) { tau0 = c.tau; break; }
      W.dcm(b, C9);
      refOf(b, a.x, a.y, a.z, tau0, A3); refOf(b, bp.x, bp.y, bp.z, dt, B3);
      const ax = A3[0], ay = A3[1], az = A3[2], dx = B3[0] - ax, dy = B3[1] - ay, dz = B3[2] - az, L = Math.hypot(dx, dy, dz) || 1;
      WS.stats.stretches++;
      /* (the round's velocity over the stretch, which runs from tau0 to the step's end, against the aircraft's, in its axes) */
      const span = dt - tau0 > 1e-6 ? dt - tau0 : dt;
      const rn = -(bp.y - a.y) / span - b.vn, re = (bp.x - a.x) / span - b.ve, rd = -(bp.z - a.z) / span - b.vd;
      const v = [C9[0] * rn + C9[3] * re + C9[6] * rd, C9[1] * rn + C9[4] * re + C9[7] * rd, C9[2] * rn + C9[5] * re + C9[8] * rd];
      const speed = Math.hypot(v[0], v[1], v[2]);
      const mark = (id        , t        , geo     ) => {
        const mx = a.x + (bp.x - a.x) * t, my = a.y + (bp.y - a.y) * t, mz = a.z + (bp.z - a.z) * t, ground = this.heightAt ? this.heightAt(mx, my) : 0;
        geo.tau = tau0 + t * (dt - tau0); geo.p = [ax + dx * t, ay + dy * t, az + dz * t]; geo.v = v; geo.speed = speed;
        out.push({ id, x: mx, y: my, z: mz - ground - .06, wz: mz, w: .12, d: .12, h: .12, material: 'alloy', hp: 1e9, rotorMark: true, wsMark: true, ac, geo });
        WS.stats.marks++;
      };
      for (const s of W.shapesOf(b.af)) {
        if (gone(b, s) || !AR.cross(s, ax, ay, az, ax + dx, ay + dy, az + dz)) continue;
        const t1 = AR.XO.t1, t2 = AR.XO.t2, cos = AR.XO.cos;
        if (t1 >= 0 && t1 <= 1) {
          /* going in: how far it goes inside within this stretch, and how much of that through fuel */
          const te = t2 < 1 ? t2 : 1, len = (te - t1) * L;
          let wet = 0;
          if (s.kind === V.fuel) {
            const lv = levelOf(b, s), z1 = az + dz * t1, z2 = az + dz * te;
            wet = Math.abs(z2 - z1) < 1e-6 ? (z1 > lv.z ? len : 0) : len * clamp((Math.max(z1, z2) - lv.z) / Math.abs(z2 - z1), 0, 1);
          }
          mark('ws:' + ac.id + ':' + s.name + ':in', t1, { s, dir: 'in', cos: profileCos(s, ax + dx * t1, ay + dy * t1, az + dz * t1, dx / L, dy / L, dz / L, cos), len, wet });
        }
        if (t2 >= 0 && t2 <= 1) {
          /* coming out: by which face (a tank left by a spar's face goes into the wing's dry bay beside it) */
          const ox = ax + dx * t2, oy = ay + dy * t2, oz = az + dz * t2, M = s.R;
          const u0 = M[0] * (ox - s.c[0]) + M[1] * (oy - s.c[1]) + M[2] * (oz - s.c[2]);
          const u1 = M[3] * (ox - s.c[0]) + M[4] * (oy - s.c[1]) + M[5] * (oz - s.c[2]);
          const u2 = M[6] * (ox - s.c[0]) + M[7] * (oy - s.c[1]) + M[8] * (oz - s.c[2]);
          const spar = s.sh === 0 && Math.abs(u0) / s.h[0] >= Math.max(Math.abs(u1) / s.h[1], Math.abs(u2) / s.h[2]);
          mark('ws:' + ac.id + ':' + s.name + ':out', t2, { s, dir: 'out', cos: profileCos(s, ox, oy, oz, dx / L, dy / L, dz / L, cos), len: 0, wet: 0, spar });
        }
      }
      /* the men aboard, each from his seat up (paratroopers.ts keeps where each sits: w.seats) */
      if (w.seats) for (const q of w.seats) {
        if (q.u == null) continue;
        const t = seatCross(q, ax, ay, az, dx, dy, dz);
        if (t >= 0) mark('ws:' + ac.id + ':seat' + q.u, t, { seat: q, dir: 'in', cos: 1, len: 0, wet: 0 });
      }
    }
    return out;
  };
  /* (Clear sight 7.37.21: every other line, a man's sight among them, is walked the fast way, as airframe.ts's is) */
  (P.collisionCandidates       ).inner = baseCands;
  (P.collisionCandidates       ).quiet = function (           a     , bp     )          {
    if (!asked(this, a, bp)) return true;
    const dt = this._wsDt || 1 / 60;
    for (const ac of this.airborne.aircraft) if (flying(ac) && nearIt(ac, a, bp, dt)) return false;
    return true;
  };
  /* The slant a round meets a fuselage's skin at (its oval's normal there: the profile's taper left out), or the crossing's
     own for a box or an oval. */
  function profileCos(s     , x        , y        , z        , ux        , uy        , uz        , cos        )         {
    if (s.sh !== 2) return cos;
    const P0 = s.prof, a = P0.a - P0.inset, bb = P0.b - P0.inset, ny = (y - s.c[1]) / (a * a), nz = (z - s.c[2]) / (bb * bb), nl = Math.hypot(ny, nz);
    return nl > 0 ? Math.abs(ny * uy + nz * uz) / nl : 1;
  }
  /* A man aboard where he sits or stands (paratroopers.ts boardOf): his body a box from his seat's pan or the floor (z,
     down) up his height h, hx and hy its half sizes. The share of the stretch it is met at, or -1. */
  function seatCross(q     , ax        , ay        , az        , dx        , dy        , dz        )         {
    const hx = q.hx, hy = q.hy;
    let lo = 0, hi = 1;
    const slab = (o        , d        , a0        , a1        ) => {
      if (Math.abs(d) < 1e-12) { if (o < a0 || o > a1) { lo = 1; hi = 0; } return; }
      let t1 = (a0 - o) / d, t2 = (a1 - o) / d; if (t1 > t2) { const k = t1; t1 = t2; t2 = k; }
      if (t1 > lo) lo = t1; if (t2 < hi) hi = t2;
    };
    slab(ax, dx, q.x - hx, q.x + hx); slab(ay, dy, q.y - hy, q.y + hy); slab(az, dz, q.z - q.h, q.z);
    return lo <= hi ? lo : -1;
  }

  /* ---- what a part costs a round, and what the round does there ------------------------------------------------------ */

  function costOf(sim     , r     , s     , g     )         {
    const F = WS.fig, k = r.calK != null ? r.calK : AFX.calK(sim, r), slant = 1 / Math.max(.15, g.cos), kind = s.P.kind;
    let c = 0;
    if (s.kind === V.structure) {
      const mm = s.sh === 2 ? F.skin.body : kind === 'wing' ? F.skin.wing : F.skin.tail;
      c += perM('alloy') * mm / 1000 * slant;
      if (g.dir === 'in' && s.sh !== 2) c += perM('alloy') * F.inner / 1000;
    } else if (s.kind === V.engine) {
      c += perM('titanium') * F.case / 1000 * slant;
      if (g.dir === 'in') c += perM('steel') * F.core * g.len;
    } else if (s.kind === V.fuel) {
      if (g.dir === 'in') c += 4000 * g.wet;
    } else if (s.kind === V.cable) {
      if (g.dir === 'in') c += perM('steel') * F.run * g.len;
    }
    return c * k;
  }
  /* the kind of round it is, as Wings names them */
  function natOf(r     )         {
    const nm = String(r.round || '');
    if (AFX.incendiary(r)) return r.tracer || /tracer/i.test(nm) ? NAT.tracer : NAT.inc;
    return /\bAP\b|armou?r.piercing/i.test(nm) ? NAT.ap : NAT.ball;
  }
  /* the vapour over the fuel: in its burning range? (airframe.ts's band for JP-8, at the fuel's heat: the day's and what
     the engines and the hydraulics leave in it, by the pressure height, the battle's ground above the sea and the height
     over it) */
  function flammable(sim     , ac     )          {
    const band = AF.vapour['JP-8'], h = Math.max(0, AFX.siteElev(sim) + (ac.z || 0)), t = AFX.dayC(sim) + AF.fuelWarm;
    return t >= band[0] - h * AF.perM[0] && t <= band[1] - h * AF.perM[1];
  }
  const NAMES                         = { tankL1: 'the left inner tank', tankL2: 'the left outer tank', tankR1: 'the right inner tank', tankR2: 'the right outer tank',
    eng1: 'number one engine', eng2: 'number two engine', eng3: 'number three engine', eng4: 'number four engine', runE: 'the elevator\'s cables', runR: 'the rudder\'s cables', runA: 'the ailerons\' cables',
    fuselage: 'the fuselage', fin: 'the fin', tailL: 'the left tailplane', tailR: 'the right tailplane' };
  const nameOf = (id        ) => NAMES[id] || (/^wingL/.test(id) ? 'the left wing' : /^wingR/.test(id) ? 'the right wing' : id);
  const say = (sim     , ac     , text        ) => { if (sim.log) sim.log('AIRBORNE', (ac.callsign || ac.id) + ': ' + text); };
  function lightTank(sim     , ac     , id        , why        ) {
    const w = ac.w, F = w.fires || (w.fires = {});
    if (F[id]) return;
    F[id] = { t: sim.time, why };
    WS.stats.fires++;
    say(sim, ac, 'fire in ' + nameOf(id) + ': ' + why + '.');
  }
  /* A round (or a fragment) r meets shape s going in or out, paying `cost`. */
  function strikeShape(sim     , ac     , s     , g     , r     , cost        ) {
    const w = ac.w, b = w.b, E0 = Math.max(0, r.energy || 0);
    const R = { cal: r.cal != null ? r.cal : AFX.caliber(sim, r), heKg: 0, nat: natOf(r), m: r.mass || .0095, pen: 0, vref: 1, by: r.owner };
    const H      = { R, b, s, t: b.t + (g.tau || 0), p: g.p, q: g.p, dir: g.dir, v: g.v, speed: g.speed, stopped: cost >= E0 ? 'stopped' : null, E: E0, dep: Math.min(E0, cost) };
    /* (an engine: is its case holed, the round bringing more than the case alone costs it) */
    if (s.kind === V.engine) H.holed = E0 > perM('titanium') * WS.fig.case / 1000 / Math.max(.15, g.cos) * (r.calK != null ? r.calK : AFX.calK(sim, r));
    /* the ram: a heavy round's energy spent in the fuel drives a pressure through it that petals the hole it came in by
       and tears the wall it leaves by (airframe.ts: past ramJ spent in the fuel, the far wall's hole ram times as wide) */
    const key = ac.id + ':' + s.name;
    if (s.kind === V.fuel) {
      if (g.dir === 'in') { const dep = Math.min(E0, cost); r._wsFuel = { key, dep, wet: g.wet, ullage: g.len - g.wet > .05 }; if (g.wet > 0 && dep > AF.ramJ) H.ram = 4; }
      else if (r._wsFuel && r._wsFuel.key === key && r._wsFuel.wet > 0 && r._wsFuel.dep > AF.ramJ) H.ram = AF.ram * AF.ram / 1.5;
    }
    W.strike(b, H);
    w.hit = (w.hit || 0) + 1;
    WS.stats.strikes++; count(WS.stats.byShape, s.name);
    if (!w.everHit) { w.everHit = sim.time; say(sim, ac, 'taking fire: ' + nameOf(s.P.id) + ' holed.'); }
    /* fire: an incendiary in the ullage lights vapour in its burning range; one through the fuel and out by a spar's face
       lights the spray in the dry bay beside it */
    if (s.kind === V.fuel && AFX.incendiary(r)) {
      const f = r._wsFuel && r._wsFuel.key === key ? r._wsFuel : null;
      if (g.dir === 'in' && f && f.ullage && flammable(sim, ac)) lightTank(sim, ac, s.P.id, 'an incendiary has lit the vapour over its fuel');
      if (g.dir === 'out' && g.spar && f && f.wet > 0) lightTank(sim, ac, s.P.id, 'the spray from it lit in the wing beside it');
    }
  }
  /* A man in his seat struck: the battle's own wound (wounds.js), by where on him (his height over his seat's pan), and
     what his body takes of the round (the round loop's own shares). */
  const DEPOSIT                         = { brain: .72, chest: .6, abdomen: .55, arms: .24, legs: .3 };
  function strikeMan(sim     , ac     , g     , r     )         {
    const q = g.seat, u = q && q.u != null && sim.unitById ? sim.unitById(q.u) : null;
    if (!u || u.dead) return 0;
    const up = q.z - g.p[2], R = q.reg, region = up > R[0] ? 'brain' : up > R[1] ? 'chest' : up > R[2] ? 'abdomen' : 'legs';
    const E = Math.max(0, r.energy || 0);
    /* (where he is in the battle, for whatever marks a man hit: the aircraft over the map) */
    const at = worldOf(ac.w.b, [q.x, q.y, q.z - q.h / 2]);
    u.x = clamp(at.x, 1, sim.map.w - 1); u.y = clamp(at.y, 1, sim.map.h - 1);
    if (sim.applyProjectileHit) { const was = r.hitRegion; r.hitRegion = region; sim.applyProjectileHit(u, r); r.hitRegion = was; }
    ac.w.hit = (ac.w.hit || 0) + 1;
    WS.stats.strikes++; count(WS.stats.byShape, 'seat');
    const now = u.dead ? 2 : u.incapacitated ? 1 : 0;
    if (now > (q.down || 0)) { q.down = now; say(sim, ac, (q.role === 'jumper' ? 'a man of the stick' : 'the ' + q.role) + (now === 2 ? ' is killed.' : ' is hit and down.')); }
    return E * DEPOSIT[region];
  }
  const baseRes = P.materialResistance;
  P.materialResistance = function (           o     , p     , hit     ) {
    if (!(o && o.wsMark)) return baseRes.apply(this, arguments       );
    const g = o.geo, ac = o.ac;
    if (!flying(ac)) return 0;
    /* (the loop divides what it is told by how squarely the round meets the mark's face; the slant is in the cost already) */
    const sp = Math.hypot(p.vx, p.vy, p.vz) || 1, comp = Math.max(.15, Math.abs(p['v' + (hit && hit.axis || 'x')] || 0) / sp);
    if (g.seat) {
      if (!(p.ignored instanceof Set)) return Math.max(0, p.energy || 0) * .5 * comp;
      crossOf(this, ac.w).at.push({ x: o.x, y: o.y, z: o.wz, tau: g.tau });
      return strikeMan(this, ac, g, p) * comp;
    }
    const cost = costOf(this, p, g.s, g);
    /* (a round that is only a question, a man asking whether a shot would carry, is told the cost and does nothing) */
    if (!(p.ignored instanceof Set)) return cost * comp;
    /* a real round: the next stretch, which begins just past this mark, starts at this moment */
    crossOf(this, ac.w).at.push({ x: o.x, y: o.y, z: o.wz, tau: g.tau });
    strikeShape(this, ac, g.s, g, p, cost);
    return cost * comp;
  };

  /* ---- bursts --------------------------------------------------------------------------------------------------------- */

  /* the battle's ground under a point */
  const groundAt = (sim     , x        , y        ) => (sim.heightAt ? sim.heightAt(x, y) : 0);
  const baseBlast = P.blast;
  if (baseBlast) P.blast = function (           p     ) {
    const L = this.airborne && this.airborne.aircraft;
    if (WS.on !== true || !p || p.x == null || p.crash || !L || !L.length) return baseBlast.apply(this, arguments       );
    /* (Up at the transports) a heat seeker's burst is heat.ts's: its own warhead (its charge, its belt of fragments at
       Gurney's speed) is put through the aircraft by burstNear from there, with its fuze's moment, as it is through a
       jet; here it would be a shell's casing at the moment the round loop met it */
    if (p.missile != null && this.heat && Sim.heatModel && Sim.heatModel.on === true && Sim.heatModel.transports === true) return baseBlast.apply(this, arguments       );
    const k = p.blastScale || 1, EX = Sim.explosionModel, Ls = EX ? EX.reach(k) : 20 + 11 * Math.sqrt(Math.max(.15, k));
    const z = p.z != null ? p.z : groundAt(this, p.x, p.y);
    const gap = (ac     ) => { const b = ac.w.b; return Math.hypot(b.e - p.x, -b.n - p.y, -b.d - z) - reachOf(b); };
    const near = L.filter((ac     ) => flying(ac) && gap(ac) < 3 * Ls);
    if (!near.length) return baseBlast.apply(this, arguments       );
    /* a burst high in the air against one is the air's, not the ground's (airframe.ts's rule for a jet) */
    const g = groundAt(this, p.x, p.y), high = z - g > 1.5 + 2.5 * k + 1, close = near.some((ac     ) => gap(ac) < 1.5 + 2.5 * k);
    let r     ;
    if (high && close) {
      const flash = .34 * Math.sqrt(k);
      this.effects.push({ x: p.x, y: p.y, z, type: 'airburst', life: flash * 2, max: flash * 2, scale: k });
      if (this.sound) this.sound('blast', p);
      if (this.stats) this.stats.blasts = (this.stats.blasts || 0) + 1;
    } else r = baseBlast.apply(this, arguments       );
    for (const ac of near) burstNear(this, ac, p, z, k, Ls);
    return r;
  };
  const AT = [0, 0, 0];
  /* A burst beside one: what it tears and where its fragments go. (Up at the transports) A missile's warhead (wh, from
     heat.ts) brings its own: its charge (kg of TNT), the moment in the step it went off (tau: the body is still where the
     step began, so the burst is taken into its axes as they will be then), and its casing's belt (wh.make: heat.ts's law,
     each fragment's line and what it arrives with, given the missile's velocity and the aircraft's in its axes); without
     one it is the battle's casing, as for every other burst. What it did: the strikes and the fragments that met it. */
  function burstNear(sim     , ac     , p     , z        , k        , Ls        , wh      )                                                    {
    const w = ac.w, b = w.b, s0 = WS.stats.strikes, f0 = WS.stats.fragments;
    W.dcm(b, C9);
    const at = refOf(b, p.x, p.y, z, wh && wh.tau > 0 ? wh.tau : 0, AT).slice(), shapes = W.shapesOf(b.af);
    WS.stats.bursts++;
    const Wt = wh ? wh.W : AFX.chargeOf(k), rb = AF.tearZ * Math.cbrt(Wt), pseudo = { kind: p.kind === 'rocket' ? 'rocket' : 'shell', round: p.round, energy: 0, mass: 0, owner: p.owner };
    /* the blast: each part within its reach torn open as by a hole two-thirds of the reach across, less further off */
    for (const s of shapes) {
      if (gone(b, s)) continue;
      const M = s.R, ox = at[0] - s.c[0], oy = at[1] - s.c[1], oz = at[2] - s.c[2];
      const u = [M[0] * ox + M[1] * oy + M[2] * oz, M[3] * ox + M[4] * oy + M[5] * oz, M[6] * ox + M[7] * oy + M[8] * oz];
      const cu = [clamp(u[0], -s.h[0], s.h[0]), clamp(u[1], -s.h[1], s.h[1]), clamp(u[2], -s.h[2], s.h[2])];
      const d = Math.hypot(u[0] - cu[0], u[1] - cu[1], u[2] - cu[2]);
      if (!(d < rb)) continue;
      const pt = [s.c[0] + M[0] * cu[0] + M[3] * cu[1] + M[6] * cu[2], s.c[1] + M[1] * cu[0] + M[4] * cu[1] + M[7] * cu[2], s.c[2] + M[2] * cu[0] + M[5] * cu[1] + M[8] * cu[2]];
      W.strike(b, { R: { cal: (1 - d / rb) * rb * 2 / 3, heKg: 0, nat: NAT.he, m: 0, pen: 0, vref: 1, by: p.owner }, b, s, t: b.t, p: pt, q: pt, dir: 'in', v: [0, 0, 0], speed: 0, stopped: 'torn', E: 0 });
      w.hit = (w.hit || 0) + 1; WS.stats.strikes++; count(WS.stats.byShape, s.name);
      /* (a tank torn by a burst: its flash meets the fuel it tears out, EST, as airframe.ts takes a shell for an incendiary) */
      if (s.kind === V.fuel) lightTank(sim, ac, s.P.id, 'a burst has torn it open');
    }
    if (!w.everHit) { w.everHit = sim.time; say(sim, ac, 'a burst beside it.'); }
    if (wh) { const n = beltNear(sim, ac, p, at, shapes, wh); return { strikes: WS.stats.strikes - s0, flown: n, frags: wh.n || 0 }; }
    /* the fragments: the cone its reach fills from the burst (all of the sphere from inside it), each flown on its own line */
    const EX = Sim.explosionModel, N = EX ? EX.fragments(k) : 900 * Math.pow(Math.max(.15, k), 1.6);
    const cx = at[0] - b.cgx, cy = at[1] - b.cgy, cz = at[2] - b.cgz, D = Math.hypot(cx, cy, cz), R = reachOf(b);
    const cosC = D > R ? Math.sqrt(1 - (R / D) * (R / D)) : -1, share = (1 - cosC) / 2;
    const S = w.stream || (w.stream = { rng: FL.seedOf(sim, 'wings-struck:' + ac.id) });
    const n = Math.min(AF.fragCap, AFX.poisson(S, N * share));
    const ax = D > 1e-6 ? [-cx / D, -cy / D, -cz / D] : [0, 0, 1];
    const e1 = Math.abs(ax[2]) < .9 ? unit([ax[1], -ax[0], 0]) : unit([0, ax[2], -ax[1]]);
    const e2 = [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]];
    const draw = () => FL.rand(S), Lr = D + R + 2, kf = Math.pow(AF.fragCal / AF.d0, 1.5);
    for (let i = 0; i < n; i++) {
      const c = 1 - FL.rand(S) * (1 - cosC), sn = Math.sqrt(Math.max(0, 1 - c * c)), ph = 2 * Math.PI * FL.rand(S), cp = DM.cos(ph), sp = DM.sin(ph);
      const dir = [ax[0] * c + (e1[0] * cp + e2[0] * sp) * sn, ax[1] * c + (e1[1] * cp + e2[1] * sp) * sn, ax[2] * c + (e1[2] * cp + e2[2] * sp) * sn];
      const ev        = [];
      for (const s of shapes) {
        if (gone(b, s) || !AR.cross(s, at[0], at[1], at[2], at[0] + dir[0] * Lr, at[1] + dir[1] * Lr, at[2] + dir[2] * Lr)) continue;
        const t1 = AR.XO.t1, t2 = AR.XO.t2, cos = AR.XO.cos;
        if (t1 >= 0 && t1 <= 1) ev.push({ s, t: t1, dir: 'in', cos, len: (Math.min(t2, 1) - t1) * Lr });
        if (t2 >= 0 && t2 <= 1) ev.push({ s, t: t2, dir: 'out', cos, len: 0 });
      }
      if (w.seats) for (const q of w.seats) { if (q.u == null) continue; const t = seatCross(q, at[0], at[1], at[2], dir[0] * Lr, dir[1] * Lr, dir[2] * Lr); if (t >= 0) ev.push({ seat: q, t, dir: 'in', cos: 1, len: 0 }); }
      if (!ev.length) continue;
      ev.sort((x, y) => x.t - y.t);
      /* still dangerous where it arrives (explosions.js's reach), and with what energy */
      const d3 = Math.max(.05, ev[0].t * Lr);
      if (FL.rand(S) > DM.exp(-d3 / Ls)) continue;
      const E = sim.burstFragmentEnergy ? sim.burstFragmentEnergy(draw, k, d3, 0) : (600 + 2600 * draw()) * Math.cbrt(clamp(k, .15, 6)) * DM.exp(-.064 * d3);
      const fr      = { kind: 'fragment', energy: E, mass: AF.fragMass, cal: AF.fragCal, calK: kf, owner: p.owner };
      WS.stats.fragments++;
      for (const e of ev) {
        if (!(fr.energy > 1)) break;
        const pt = [at[0] + dir[0] * e.t * Lr, at[1] + dir[1] * e.t * Lr, at[2] + dir[2] * e.t * Lr], vs = Math.sqrt(2 * fr.energy / fr.mass);
        const g      = { s: e.s, seat: e.seat, dir: e.dir, cos: e.cos, len: e.len, wet: 0, p: pt, v: [dir[0] * vs, dir[1] * vs, dir[2] * vs], speed: vs, tau: 0 };
        if (e.seat) { fr.energy -= strikeMan(sim, ac, g, fr); continue; }
        if (e.s.kind === V.fuel && e.dir === 'in') { const lv = levelOf(b, e.s); g.wet = pt[2] > lv.z ? e.len : 0; }
        const cost = costOf(sim, fr, e.s, g);
        strikeShape(sim, ac, e.s, g, fr, cost);
        fr.energy -= cost;
      }
    }
    return { strikes: WS.stats.strikes - s0, flown: WS.stats.fragments - f0, frags: n };
  }
  /* (Up at the transports) A missile's belt through the aircraft: the missile's velocity and the aircraft's taken into its
     axes (as refOf takes a point: north, east and down, then the body's), the belt turned by a draw from the aircraft's
     own stream, and each fragment flown on its line relative to the aircraft through every shape and seat it crosses, in
     order, paying for each as a round does (costOf, strikeShape, strikeMan) with the energy heat.ts says it arrives with
     at that distance. How many met it. */
  function beltNear(sim     , ac     , p     , at          , shapes       , wh     )         {
    const w = ac.w, b = w.b, R = reachOf(b);
    const inAxes = (vn        , ve        , vd        ) => [C9[0] * vn + C9[3] * ve + C9[6] * vd, C9[1] * vn + C9[4] * ve + C9[7] * vd, C9[2] * vn + C9[5] * ve + C9[8] * vd];
    const vm = inAxes(-(p.vy || 0), p.vx || 0, -(p.vz || 0)), vj = inAxes(b.vn, b.ve, b.vd);
    const S = w.stream || (w.stream = { rng: FL.seedOf(sim, 'wings-struck:' + ac.id) });
    const B = wh.make(vm, vj, 2 * Math.PI * FL.rand(S)), F      = {};
    const cx = at[0] - b.cgx, cy = at[1] - b.cgy, cz = at[2] - b.cgz, Lr = Math.hypot(cx, cy, cz) + R + 2;
    let into = 0;
    for (let i = 0; i < B.n; i++) {
      B.frag(i, F);
      const dir = F.dir, ev        = [];
      for (const s of shapes) {
        if (gone(b, s) || !AR.cross(s, at[0], at[1], at[2], at[0] + dir[0] * Lr, at[1] + dir[1] * Lr, at[2] + dir[2] * Lr)) continue;
        const t1 = AR.XO.t1, t2 = AR.XO.t2, cos = AR.XO.cos;
        if (t1 >= 0 && t1 <= 1) ev.push({ s, t: t1, dir: 'in', cos, len: (Math.min(t2, 1) - t1) * Lr });
        if (t2 >= 0 && t2 <= 1) ev.push({ s, t: t2, dir: 'out', cos, len: 0 });
      }
      if (w.seats) for (const q of w.seats) { if (q.u == null) continue; const t = seatCross(q, at[0], at[1], at[2], dir[0] * Lr, dir[1] * Lr, dir[2] * Lr); if (t >= 0) ev.push({ seat: q, t, dir: 'in', cos: 1, len: 0 }); }
      if (!ev.length) continue;
      ev.sort((x, y) => x.t - y.t);
      const fr      = { kind: 'fragment', energy: F.E(Math.max(.05, ev[0].t * Lr)), mass: B.mf, cal: B.cal, calK: B.calK, owner: p.owner, round: 'fragment' };
      WS.stats.fragments++; into++;
      for (const e of ev) {
        if (!(fr.energy > 1)) break;
        const pt = [at[0] + dir[0] * e.t * Lr, at[1] + dir[1] * e.t * Lr, at[2] + dir[2] * e.t * Lr], vs = Math.sqrt(2 * fr.energy / fr.mass);
        const g      = { s: e.s, seat: e.seat, dir: e.dir, cos: e.cos, len: e.len, wet: 0, p: pt, v: [dir[0] * vs, dir[1] * vs, dir[2] * vs], speed: vs, tau: 0 };
        if (e.seat) { fr.energy -= strikeMan(sim, ac, g, fr); continue; }
        if (e.s.kind === V.fuel && e.dir === 'in') { const lv = levelOf(b, e.s); g.wet = pt[2] > lv.z ? e.len : 0; }
        const cost = costOf(sim, fr, e.s, g);
        strikeShape(sim, ac, e.s, g, fr, cost);
        fr.energy -= cost;
      }
    }
    return into;
  }
  function unit(v          )           { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }

  /* ---- fire, step by step ------------------------------------------------------------------------------------------- */

  /* each shape's box in the reference axes (its oval's or plate's bounds), by part index; for a wing's panel and a tank,
     the tanks whose floors lie on its cover (their spans overlapping) */
  function boxesOf(b     )        {
    const L        = [];
    for (const s of W.shapesOf(b.af)) {
      const M = s.R, e = [0, 1, 2].map((i) => Math.abs(M[i]) * s.h[0] + Math.abs(M[3 + i]) * s.h[1] + Math.abs(M[6 + i]) * s.h[2]);
      L.push({ s, i: W.partIndex(b.af, s.P), x: [s.c[0] - e[0], s.c[0] + e[0]], y: [s.c[1] - e[1], s.c[1] + e[1]], z: [s.c[2] - e[2], s.c[2] + e[2]], tanks: []          });
    }
    for (const q of L) {
      if (!(q.s.P.kind === 'wing' || q.s.kind === V.fuel)) continue;
      for (const t of L) if (t.s.kind === V.fuel && fxOf(t.s.P, 'tank') && Math.min(q.y[1], t.y[1]) - Math.max(q.y[0], t.y[0]) > .5 * Math.min(q.y[1] - q.y[0], t.y[1] - t.y[0])) q.tanks.push(t.s);
    }
    return L;
  }
  const ENGS = ['eng1', 'eng2', 'eng3', 'eng4'];
  /* the smoke, EST: a kerosene fire's soot some 5 % of the fuel it burns (JP-8 pool and spray fires 3 to 8 %), soot
     dimming 8 m^2 a gramme (aloft.ts's own figure for it); laid as wide as the flame's wake behind the part (s0, m) and
     mixed by the aircraft's own wake (k0, m^2/s, against a falling flare's 0.3); an engine's fire fed at its fuel flow
     (kg/s, a T56's at cruise); its colour a soot's black */
  const SMOKE = { soot: .05, kappa: 8, s0: 1.5, k0: 1, engine: .2, colour: [38, 36, 34] };
  function fireStep(sim     , ac     , dt        ) {
    const w = ac.w, b = w.b, af = b.af, F = WS.fig, amb = AFX.dayC(sim), t = sim.time;
    const boxes = w.boxes || (w.boxes = boxesOf(b));
    if (!b.heat) { b.heat = new Float64Array(af.parts.length); b.heat.fill(amb); }
    const fires = w.fires || (w.fires = {});
    /* the engines: which run, which burn, which torch through a holed turbine case; the crew's drill for each */
    const run                      = {}, torch                         = {};
    for (let k = 0; k < ENGS.length; k++) {
      const id = ENGS[k], T = WL.turbineOf(b, id);
      if (!T || W.isGone(b, id)) continue;
      const D = (w.drill || (w.drill = {}))[id] || (w.drill[id] = { seen: -1, shut: -1, bottle: -1 });
      run[id] = !T.shut && !T.seized ? T : null;
      if (T.torch && T.burning && run[id]) torch[id] = F.torchC;
      if (T.fire >= 0 && !fires[id]) { fires[id] = { t: T.fire, why: 'its fuel manifold is cut' }; WS.stats.fires++; say(sim, ac, 'fire in ' + nameOf(id) + ': its fuel manifold is cut and sprays on its hot case.'); }
      /* the light: a fire, or the nacelle's detector at its heat; or the engine's own gauges, seized or losing its oil */
      const bx = boxes.find((x     ) => x.s.P.id === id), hot = !!bx && b.heat[bx.i] >= F.detect;
      if (!fires[id] && !hot && !(T.seized || T.oil < T.oil0 / 3)) continue;
      /* after their time to see it and act, the engine is shut down, its propeller feathered, and for a fire light its
         bottle fired: by the flight engineer at his panel, or by a pilot as well as flying it (twice the time, EST), or by
         nobody when none of them can */
      if (D.seen < 0) D.seen = t;
      const react = able(sim, w, 'flight engineer') ? F.react : able(sim, w, 'pilot') || able(sim, w, 'co-pilot') ? 2 * F.react : Infinity;
      if (D.shut < 0 && t - D.seen >= react) {
        D.shut = t; WL.shutDown(b, id); W.feather(b, k); WS.stats.shut++;
        if (fires[id] || hot) D.bottle = t;
        say(sim, ac, fires[id] || hot ? 'fire light, ' + nameOf(id) + ': shut down, feathered, the bottle fired.' : nameOf(id) + (T.seized ? ' has seized' : ' is losing its oil') + ': shut down and feathered.');
      }
      /* a fire fed from the engine's own lines goes out with its fuel off and the bottle in it */
      if (fires[id] && D.bottle >= 0 && t - D.bottle > AF.bottle) { delete fires[id]; WL.fireOut(b, id); say(sim, ac, 'the fire in ' + nameOf(id) + ' is out.'); }
    }
    /* the tanks: fuel running from a hole within a nacelle's half-width of a running engine runs back under the wing into
       its hot bay and over the exhaust at the nacelle's tail, and lights there (airframe.ts: a leak into a hot bay) */
    const wet = b.wet || {};
    for (const P0 of af.parts) {
      const L = wet[P0.id];
      if (!L || fires[P0.id]) continue;
      const te = fxOf(P0, 'tank'), ve = fxOf(P0, 'vital');
      if (!te || !ve) continue;
      const depth = clamp(b.s[te.off] / te.fig.cap, 0, 1) * ve.fig.lz;
      for (let i = 0; i < L.z.length; i++) {
        const hd = depth - L.z[i];
        if (!(hd > 0) || L.y == null) continue;
        const q = te.fig.Cd * L.A[i] * te.fig.rho * Math.sqrt(2 * 9.80665 * hd);
        if (q <= AF.leakLights || L.z[i] > ve.fig.lz / 2) continue;
        const near = ENGS.find((id) => { const E = run[id]; if (!E) return false; const Pe = af.parts.find((x     ) => x.id === id); return Pe && Math.abs(Pe.at[1] - L.y[i]) <= F.nacelle; });
        if (near) { lightTank(sim, ac, P0.id, 'its fuel runs back into the nacelle of ' + nameOf(near) + ' and lights'); break; }
      }
    }
    /* what burns: a burning tank its own fuel (airframe.ts's rate), until it is dry */
    const src        = [];
    for (const id of Object.keys(fires)) {
      const P0 = af.parts.find((x     ) => x.id === id);
      if (!P0 || W.isGone(b, id)) { delete fires[id]; continue; }
      const te = fxOf(P0, 'tank');
      if (te) {
        const m = b.s[te.off], burn = Math.min(Math.max(0, m), AF.cellBurn * dt);
        b.s[te.off] = m - burn; w.burnt = (w.burnt || 0) + burn;
        if (b.s[te.off] <= 0) { delete fires[id]; say(sim, ac, nameOf(id) + ' has burnt itself out.'); continue; }
      }
      const bx = boxes.find((x     ) => x.s.P.id === id);
      if (bx) src.push(bx);
    }
    w.burning = src.length > 0;
    /* for the picture (river-fx.ts): where each fire's flame leaves its part, in the battle. A tank's streams off the wing
       under it, an engine's out of its nacelle's tail; a turbine's torch, while its engine runs, there too */
    if (ac.look) {
      const out        = [];
      const put = (id        , part        , k        , under         ) => {
        const q = boxes.find((x     ) => x.s.P.id === part);
        if (!q) return;
        const at = worldOf(b, [q.x[0], (q.y[0] + q.y[1]) / 2, under ? q.z[1] : (q.z[0] + q.z[1]) / 2]);
        out.push({ id, x: at.x, y: at.y, z: at.z, k });
      };
      for (const id of Object.keys(fires)) put(id, id, /^tank/.test(id) ? 1 : .7, /^tank/.test(id));
      for (const id of Object.keys(torch)) if (!fires[id]) put(id + ':torch', id, .25, false);
      ac.look.fires = out;
    }
    /* THE SMOKE each fire leaves where it passed: the battle's smoke aloft (aloft.ts), so it drifts on the battle's wind,
       spreads by the air's own stirring and thins as it spreads, as any smoke over the field does, and is drawn with it
       (a rope that goes to haze). Its grams: the fuel the fire burns times the soot that fuel makes. A tank's fire burns
       airframe.ts's rate for a burning cell; an engine's its fuel flow until it is shut off; a turbine's torch is hot gas
       and leaves no soot to speak of. */
    const AL2 = root.CinderAloft;
    if (AL2 && AL2.lay && ac.look && ac.look.fires) {
      const sm = w.smoke || (w.smoke = {});
      for (const f of ac.look.fires) {
        const kgs = /^tank/.test(f.id) ? AF.cellBurn : /:torch$/.test(f.id) ? 0 : SMOKE.engine;
        const o = sm[f.id] || (sm[f.id] = { tr: null, x: f.x, y: f.y, z: f.z });
        if (kgs > 0) AL2.lay(sim, o, 'fire', o.x, o.y, o.z, f.x, f.y, f.z, kgs * SMOKE.soot * 1000 * dt, dt, { s0: SMOKE.s0, k0: SMOKE.k0, kappa: SMOKE.kappa, colour: SMOKE.colour });
        o.x = f.x; o.y = f.y; o.z = f.z;
      }
    }
    /* the heat each part is given, and how it comes to it: the flame's at the fire, falling with the distance (laid aft by
       the air going by); a wing's structure its spar's time, a control run its cable's, an engine its lines' */
    for (const q of boxes) {
      const i = q.i;
      if (i < 0 || (b.gone && b.gone[i])) continue;
      let heat = 0;
      for (const s of src) {
        if (s === q) { heat = 1; break; }
        const dx = Math.max(s.x[0] - q.x[1], q.x[0] - s.x[1], 0), dy = Math.max(s.y[0] - q.y[1], q.y[0] - s.y[1], 0), dz = Math.max(s.z[0] - q.z[1], q.z[0] - s.z[1], 0);
        const aft = q.x[1] <= s.x[1] ? AF.aftReach : AF.reach;
        heat = Math.max(heat, DM.exp(-Math.hypot(dx, dy, dz) / aft));
      }
      const kind = q.s.kind === V.cable ? 'ctl' : q.s.kind === V.engine ? 'line' : 'spar', tau = AF.tau[kind] || 30;
      /* (an engine's own torch on its nacelle's lines, where it is hotter than the fire's reach) */
      let target = amb + (AF.flame - amb) * heat;
      const tq = q.s.kind === V.engine ? torch[q.s.P.id] || 0 : 0;
      if (tq > target) target = tq;
      /* (a cover with fuel on it: held at the fuel's boiling while the fuel is there) */
      for (const t of q.tanks) if (!W.isGone(b, t.P.id) && levelOf(b, t).depth > .05) { if (target > F.boil) target = F.boil; break; }
      const T0 = b.heat[i];
      if (!(target > amb + .5) && T0 <= amb + .5) continue;
      b.heat[i] = T0 + (target - T0) * Math.min(1, dt / (target > T0 ? tau : tau * 3));
      const T1 = b.heat[i];
      /* a control run in the fire: its cables fail (airframe.ts's ruin for a steel cable) */
      if (q.s.kind === V.cable && T1 > AF.ruin.ctl && fxOf(q.s.P, 'vital')) {
        const ch = fxOf(q.s.P, 'vital').fig.ch;
        if (ch >= 0 && !(b.cut && b.cut[ch])) { if (!b.cut) b.cut = new Float64Array(16); b.cut[ch] = 1; say(sim, ac, nameOf(q.s.P.id) + ' fail in the fire.'); }
      }
      /* an engine in the fire, or torching: its fuel and oil lines burn through (airframe.ts's ruin for a line), and it
         stops; burnt through by its own torch, the fuel its lines still bring from the tank lights there */
      const eid = q.s.P.id;
      if (q.s.kind === V.engine && T1 > AF.ruin.line && run[eid]) {
        WL.shutDown(b, eid); run[eid] = null;
        if (torch[eid] && !fires[eid]) { fires[eid] = { t: sim.time, why: 'its lines burnt through' }; WL.lightEngine(b, eid); WS.stats.fires++; say(sim, ac, 'fire in ' + nameOf(eid) + ': the torch from its turbine has burnt through its fuel lines.'); }
        else say(sim, ac, 'the fire has burnt through the lines of ' + nameOf(eid) + ': it stops.');
      }
    }
  }

  /* ---- the crew, the loss, the ground ------------------------------------------------------------------------------- */

  /* a man aboard in his place who can still do his work (not dead, not put down) */
  function able(sim     , w     , role        )          {
    if (!w.seats) return true;
    for (const q of w.seats) if (q.role === role && q.u != null) { const u = sim.unitById(q.u); if (u && !u.dead && !u.incapacitated) return true; }
    return false;
  }
  /* LOST: nobody at the controls (both pilots dead or down: Wings' own pilot out, its controls let go), or a wing or a
     tailplane gone. The jumpmaster's call when it is lost, or when a wing burns that no bottle reaches (a tank's fire): the
     stick out now, wherever it is, while there is height for a canopy to open (the rig's least height, else 90 m: EST,
     some 300 ft).
     ON THE TAB. A control's cables cut (the elevator's, the ailerons' or the rudder's), its surface floats where its trim
     tab holds it, and the tab has a motor and a wire of its own: the pilot flies that axis on the trim switch, slowly
     (WS.fig.tab's rate) and only as far as the tab can float it. So cut, the aircraft is not lost by that alone; whether
     the crew can hold it on the tab is its flight's business (wings.ts controls: b.tab). Without the tab, an aileron run
     cut let the ailerons go to neutral, and the turn of four propellers all one way rolled a transport over on its way
     home, 32 to 84 degrees in 14 s, until the pull out of its dive bent a wing. */
  const LOST_PARTS = /^(wing[LR]\d|tail[LR]|fin)$/, TABBED = ['elevator', 'aileron', 'rudder'];
  function crewStep(sim     , ac     , dt        ) {
    const w = ac.w, b = w.b;
    if (!w.lost) {
      let why = '';
      if (w.seats && w.seats.length && !able(sim, w, 'pilot') && !able(sim, w, 'co-pilot')) { b.out = 1; why = 'both its pilots are hit'; }
      else if (b.gone) { for (const P0 of b.af.parts) if (LOST_PARTS.test(P0.id) && W.isGone(b, P0.id)) { why = nameOf(P0.id) + ' is gone'; break; } }
      if (why) { w.lost = why; w.lostAt = sim.time; say(sim, ac, 'it is going down: ' + why + '.'); }
    }
    const T = WS.fig.tab;
    if (b.cut && T) for (const nm of TABBED) {
      const ch = W.CH[nm];
      if (!b.cut[ch]) continue;
      if (!b.tab) b.tab = new Float64Array(b.cmd.length).fill(NaN);
      /* the surface floats where the tab last trimmed it: about where it stood, the crew having trimmed it there */
      if (b.tab[ch] !== b.tab[ch]) { b.tab[ch] = clamp(b.ctl[ch], T.lo, T.hi); say(sim, ac, 'its ' + nm + (nm === 'aileron' ? 's\'' : '\'s') + ' cables are cut: the pilot flies it on the trim tab.'); }
      /* and the pilot winds the trim toward the deflection he wants, at the motor's pace, while he can */
      if (!w.lost && (able(sim, w, 'pilot') || able(sim, w, 'co-pilot'))) {
        const want = clamp(b.cmd[ch], T.lo, T.hi), r = T.rate * dt;
        b.tab[ch] += clamp(want - b.tab[ch], -r, r);
      }
    }
    if (ac.remaining > 0 && !w.bail && ac.kind !== 'bundle') {
      let tank = false;
      for (const id of Object.keys(w.fires || {})) if (/^tank/.test(id) && sim.time - w.fires[id].t >= WS.fig.bailFire) tank = true;
      if (w.lost || tank) {
        const R = root.CinderCanopies && root.CinderCanopies.RIGS ? root.CinderCanopies.RIGS[ac.rig] : null, least = R && R.low > 0 ? R.low : WS.fig.bailLow;
        const over = ac.z - groundAt(sim, clamp(ac.x, 0, sim.map.w), clamp(ac.y, 0, sim.map.h));
        if (over >= least) {
          w.bail = sim.time;
          if (ac.state === 'RUN-IN') { ac.state = 'DROPPING'; ac.nextAt = sim.time; }
          say(sim, ac, 'bail out: the stick is going out at ' + Math.round(over) + ' m' + (w.lost ? '' : ', a wing on fire') + '.');
        } else if (!w.ride) { w.ride = sim.time; say(sim, ac, 'too low to jump (' + Math.round(over) + ' m): the stick rides it down.'); }
      }
    }
  }
  /* THE GROUND. Each step it is low, every shape's corners are put where the body has them, and the first to meet the
     ground meets it. The men aboard meet it as a body meets the ground (the battle's one law for that: rotors.ts, S.fallModel)
     at the speed the aircraft sinks into it, the airframe going on along the ground over it; or, when a wing's tip or an
     engine meets it first, at the whole of its speed, for a wing that digs in throws the aircraft over. What the crash
     does on the ground is airframe.ts's for a jet: the fireball its fuel makes (5.8 m across by the cube root of the
     share that burns at once), the blow of a share of its energy, the men in the fireball burnt, and the fire of the
     fuel left. */
  const CORN = [-1, 1];
  function groundStep(sim     , ac     ) {
    const w = ac.w, b = w.b, g = groundAt(sim, clamp(ac.x, 0, sim.map.w), clamp(ac.y, 0, sim.map.h));
    if (ac.z - g > 45) return;
    const boxes = w.boxes || (w.boxes = boxesOf(b));
    W.dcm(b, C9W);
    let low = Infinity, first      = null;
    for (const q of boxes) {
      if (q.i >= 0 && b.gone && b.gone[q.i]) continue;
      for (const i of CORN) for (const j of CORN) for (const k of CORN) {
        const rx = (i < 0 ? q.x[0] : q.x[1]) - b.cgx, ry = (j < 0 ? q.y[0] : q.y[1]) - b.cgy, rz = (k < 0 ? q.z[0] : q.z[1]) - b.cgz;
        const z = -(b.d + C9W[6] * rx + C9W[7] * ry + C9W[8] * rz) - g;
        if (z < low) { low = z; first = q; }
      }
    }
    if (low <= 0 && first) crash(sim, ac, first);
  }
  /* (the law as a landing takes it, paratroopers.ts fallLaw: the part that meets it first, then past 10 m/s his back,
     past 12 his head; a man in a hold has no arms out ahead of him and no choice of how he lands) */
  function fallBlow(sim     , u     , s        ) {
    const F = Sim.fallModel;
    if (!F || !sim.addWound || u.dead || s < F.safe) return;
    sim.addWound(u, 'legs', clamp((s - F.first[0]) / F.first[1], .1, F.first[2]), 'blunt', s * s * 22, null);
    if (s > F.next[0]) sim.addWound(u, 'chest', clamp((s - F.next[0]) / F.next[1], .1, F.next[2]), 'blunt', s * s * 18, null);
    if (s > F.head[0]) sim.addWound(u, 'brain', clamp((s - F.head[0]) / F.head[1], .1, F.head[2]), 'blunt', s * s * 18, null);
  }
  /* WHAT THE BLOW BREAKS. The hull is stopped in the depth it crushes (d), so all of it is pressed up at a = s^2 / 2d past
     its weight, and what hangs out on a wing or a tail bends it down by its mass times that, at its arm from each station.
     Whether that breaks it is the battle's strength rules' (strength.ts: each station bears 0.4 of the pull it is built
     for downwards, and breaks at half as much again; less a fire's heat there). The masses: each tank's fuel as the
     battle has it now; each engine's installed mass, and the wing's and the tail's own structure (EST below). The Stork's
     body keeps all its mass at its centre (its parts carry none), so these are reckoned here for the blow alone. Along
     its body's own z: an approximation for one that strikes nose down or banked. A fin is not bent by a blow from below. */
  const BLOW = { engine: 1800, wing: 2400, tail: 350 };      // kg, EST: a T56 with its gearbox, propeller and nacelle; a
  //                                                             C-130 outer wing's structure a side; a tailplane half's
  function blowBreaks(sim     , ac     , a        ) {
    const w = ac.w, b = w.b, STR = root.CinderStrength;
    if (!STR || !STR.planOf) return;
    const ps = b.af.parts, plan = STR.planOf(w.mark, b.af), m = new Float64Array(ps.length);
    let Sw = 0;
    const area = (P     ) => { const f = fxOf(P, 'panel'); return f && f.fig && f.fig.S > 0 ? f.fig.S : 0; };
    for (const P of ps) if (P.kind === 'wing') Sw += area(P);
    for (let i = 0; i < ps.length; i++) {
      const P = ps[i], te = P.kind === 'tank' ? fxOf(P, 'tank') : null;
      m[i] = P.kind === 'wing' ? (Sw > 0 ? 2 * BLOW.wing * area(P) / Sw : 0) : P.kind === 'engine' ? BLOW.engine : te ? Math.max(0, b.s[te.off]) : P.kind === 'tailplane' ? BLOW.tail : 0;
    }
    for (const s of plan.structs) {
      if (s.axis !== 'z') continue;
      for (let j = 0; j < s.stations.length; j++) {
        const st = s.stations[j], carried = st.out.concat(st.rides || []);
        let M = 0;
        for (const i of carried) {
          if (b.gone && b.gone[i]) continue;
          const arm = s.centre ? s.r[0] : Math.abs(ps[i].at[1]) - st.r;
          if (arm > 0) M += m[i] * a * arm;
        }
        const i0 = s.parts[j], i1 = j > 0 ? s.parts[j - 1] : i0, T = b.heat ? Math.max(b.heat[i0] || 0, b.heat[i1] || 0) : 0;
        const ratio = M / (st.limDown * (AFX.hotK && T ? AFX.hotK(T) : 1));
        if (ratio > STR.RULE.safety) {
          W.breakOff(b, carried);
          say(sim, ac, 'the blow breaks off its ' + s.name + ' ' + st.r.toFixed(1) + ' m out (' + Math.round(ratio * 100) + ' % of the load it is built to bear down).');
          break;
        }
      }
    }
  }
  const WRECK_IDS = ['wingL1', 'wingL2', 'wingL3', 'wingL4', 'wingL5', 'wingR1', 'wingR2', 'wingR3', 'wingR4', 'wingR5', 'tailL', 'tailR', 'fin', 'eng1', 'eng2', 'eng3', 'eng4'];
  const goneOf = (b     ) => WRECK_IDS.filter((id) => W.isGone(b, id));
  function crash(sim     , ac     , first     ) {
    const w = ac.w, b = w.b, v = Math.hypot(b.vn, b.ve, b.vd), sink = Math.max(0, b.vd), fuel = Math.max(0, WL.fuelOf(b) || 0);
    const cart = /^(wing|eng|tank)/.test(first.s.P.id), blow = cart ? v : sink;
    const inAir = goneOf(b), a = sink * sink / (2 * WS.fig.crush) + 9.80665;
    blowBreaks(sim, ac, a);
    const KE = .5 * b.m * v * v, ball = .3 * fuel, D = 5.8 * Math.cbrt(Math.max(1, ball)), tb = .45 * Math.cbrt(Math.max(1, ball));
    const tnt = AF.crashShare * KE / AF.tntJ, k = clamp(Math.pow(Math.max(.01, tnt) / .8, 1 / 2.2), .15, 6);
    const edge = Math.max(-ac.x, ac.x - sim.map.w, -ac.y, ac.y - sim.map.h, 0), x = clamp(ac.x, .5, sim.map.w - .5), y = clamp(ac.y, .5, sim.map.h - .5), g = groundAt(sim, x, y);
    /* the men aboard: the blow, then out where they were, the living and the dead; beyond the battle's ground they are
       beyond it, as a jet's pilot is (airframe.ts) */
    let aboard = 0, dead = 0;
    for (const q of w.seats || []) {
      if (q.u == null) continue;
      const u = sim.unitById(q.u);
      if (!u) continue;
      aboard++;
      fallBlow(sim, u, blow);
      if (u.dead) dead++;
      u.aboard = null; q.u = null; u.path = []; u.goal = null;
      if (edge > 40) { u.intent = 'Went down with ' + ac.id + ', beyond the battle'; continue; }
      const at = worldOf(b, [q.x, q.y, q.z - q.h / 2]);
      u.x = clamp(at.x, 1, sim.map.w - 1); u.y = clamp(at.y, 1, sim.map.h - 1); u.z = 0;
      u.editorRemoved = false; u.alive = !u.dead; u.posture = 'crouch';
      u.intent = u.dead ? 'Killed in the crash of ' + ac.id : 'Out of the wreck of ' + ac.id;
    }
    if (CS.menMoved) CS.menMoved();
    w.crashed = { t: sim.time, x, y, v, sink, fuel, KE, D, tb, tnt, k, cart, first: first.s.P.id, aboard, dead, inBattle: edge <= 40 };
    ac.state = 'DOWN';
    WS.stats.crashed = (WS.stats.crashed || 0) + 1;
    say(sim, ac, (cart ? nameOf(first.s.P.id) + ' meets the ground first and throws it over' : 'it meets the ground') + ' at ' + Math.round(v) + ' m/s, sinking ' + Math.round(sink) + ', with ' + Math.round(fuel) + ' kg of fuel in it'
      + (aboard ? '; of the ' + aboard + ' aboard, ' + dead + ' killed.' : '.'));
    if (ac.look) ac.look.fires = [];
    if (edge > 40) return;
    /* the wreck where it lies, for the picture (battle-air.ts): on its belly along the way it went, what broke off it in
       the air gone, and when a wing met the ground first, that wing from there out */
    const gone = goneOf(b);
    if (cart) {
      const mid = (first.y[0] + first.y[1]) / 2, S = mid < 0 ? 'L' : 'R';
      let from = 0;
      for (const q of w.boxes || []) { const m = /^wing([LR])(\d)$/.exec(q.s.P.id); if (m && m[1] === S && mid >= q.y[0] && mid <= q.y[1]) from = +m[2]; }
      if (from) for (let i = from; i <= 5; i++) if (gone.indexOf('wing' + S + i) < 0) gone.push('wing' + S + i);
    }
    const props      = {}, LP = (ac.look && ac.look.props) || {};
    for (const id of Object.keys(LP)) props[id] = { ang: .7 * (id.charCodeAt(3) - 48), rpm: 0, feathered: !!LP[id].feathered };
    /* the pieces it broke into as it struck (what broke off in the air fell where it fell, and is not here) */
    const pieces        = [], now = gone.filter((id) => inAir.indexOf(id) < 0);
    const take = (kind        , side        , re        ) => { const ids = now.filter((id) => re.test(id)); if (ids.length) pieces.push({ kind, side, ids }); };
    take('wing', -1, /^(wingL\d|eng[12])$/); take('wing', 1, /^(wingR\d|eng[34])$/); take('tail', -1, /^tailL$/); take('tail', 1, /^tailR$/); take('fin', 0, /^fin$/);
    (sim.airborne.wrecks || (sim.airborne.wrecks = [])).push({ id: ac.id, team: ac.team, x, y, z: g, angle: ac.angle || 0, gone, pieces, props, at: sim.time, n: a / 9.80665 });
    sim.effects.push({ x, y, z: g + D / 3, type: 'fireball', life: tb, max: tb, scale: D / 2, r: D / 2 });
    if (sim.blast) sim.blast({ x, y, z: g + .5, blastScale: k, fragments: 2, owner: null, team: ac.team, crash: ac.id, round: 'the crash of ' + ac.id });
    for (const u of sim.units || []) {
      if (!u.alive || u.dead || u.vehicle) continue;
      const d = Math.hypot(u.x - x, u.y - y);
      if (d < D / 2 && sim.addWound) { const s2 = 1.4 * (1 - d / (D / 2)) + .2; sim.addWound(u, 'chest', s2 * .6, 'burn', 0, null); sim.addWound(u, 'arms', s2 * .4, 'burn', 0, null); }
    }
    if (sim.startFire) {
      const f = sim.startFire(x, y, null, 'the fuel of ' + ac.id);
      if (f) { f.fuel = Math.max(60, (fuel - ball) / 1.5); f.intensity = .7; f.smokeKind = 'fuelFire'; f.r = Math.max(3, Math.sqrt(Math.max(1, fuel - ball) / 40)); w.crashed.fire = f.id; }
    }
    if (sim.smokeAdd) sim.smokeAdd('blastDust', x, y, { scale: Math.PI * D * D / 4, radius: D / 2, team: null });
  }

  /* ---- seen from the ground ------------------------------------------------------------------------------------------ */

  /* How a man on the ground sees a transport to shoot at it (rotors.ts rotorGroundFire, which has the helicopters and the
     jets in the same list): its middle, its velocity, how high it is over the ground under it. To him it is a jet: the
     slant to it, a machine gunner at it within his weapon's reach, a rifleman only when it is low and close, a rocket
     launcher never, and his lead judged as he takes it on and held as he swings with it (the same judgement, the same
     spread from the untrained to the elite). None once its crew have lost it: it is falling, and the men are coming out. */
  function sight(sim     , ac     )      {
    if (WS.on !== true || !flying(ac) || ac.w.lost) return null;
    const b = ac.w.b, x = b.e, y = -b.n, z = -b.d;
    const g = sim.heightAt ? sim.heightAt(clamp(x, 0, sim.map.w), clamp(y, 0, sim.map.h)) || 0 : 0;
    const vx = b.ve, vy = -b.vn, vz = -b.vd;
    return { c: ac, id: ac.id, team: ac.team, jet: true, wings: true, mid: { x, y, z }, v: [vx, vy, vz], speed: Math.hypot(vx, vy, vz), h: z - g, slow: false };
  }
  /* (Up at the transports) A flying one as a missile's fuze meets it (heat.ts fuzeTargets): where it is (its centre of
     gravity), its velocity and its reach in the battle; its outline, points over the surface of each shape a fuze's beam
     can see (its wings, tail, fuselage and nacelles: not what lies inside them), in its reference axes, kept per
     airframe and per set of parts gone; the way between the battle and its axes as it stands now; and where a missile's
     own path this step first enters one of those shapes (0 to 1 along it; Infinity if it does not), for a contact. The
     outline's points: each shape's surface along lines out of its middle (airrounds.ts cross, so a box, an oval and the
     fuselage's own profile alike), the lines spread evenly over the shape by a Fibonacci lattice on the sphere stretched
     to the shape, about one for every 0.4 m^2 of it. */
  const OUT = new WeakMap                                 ();
  const seenByBeam = (s     ) => s.kind === V.structure || s.kind === V.engine;
  function outlineOf(b     )             {
    const shapes = W.shapesOf(b.af), left = shapes.filter((s     ) => seenByBeam(s) && !gone(b, s));
    const key = left.length === shapes.filter(seenByBeam).length ? 'all' : left.map((s     ) => s.name).join(',');
    let C = OUT.get(b.af);
    if (!C) OUT.set(b.af, C = {});
    if (C[key]) return C[key];
    const pts             = [], gold = Math.PI * (3 - Math.sqrt(5));
    for (const s of left) {
      const h = s.h, M = s.R, p = 1.6, ab = Math.pow(h[0] * h[1], p), ac = Math.pow(h[0] * h[2], p), bc = Math.pow(h[1] * h[2], p);
      const area = 4 * Math.PI * Math.pow((ab + ac + bc) / 3, 1 / p), N = Math.max(12, Math.min(2000, Math.ceil(area / .4)));
      for (let i = 0; i < N; i++) {
        const uz = 1 - 2 * (i + .5) / N, r = Math.sqrt(Math.max(0, 1 - uz * uz)), ph = i * gold;
        const l = [h[0] * r * DM.cos(ph), h[1] * r * DM.sin(ph), h[2] * uz];
        const d = [M[0] * l[0] + M[3] * l[1] + M[6] * l[2], M[1] * l[0] + M[4] * l[1] + M[7] * l[2], M[2] * l[0] + M[5] * l[1] + M[8] * l[2]];
        if (!AR.cross(s, s.c[0], s.c[1], s.c[2], s.c[0] + d[0], s.c[1] + d[1], s.c[2] + d[2]) || !(AR.XO.t2 > 0)) continue;
        const t = AR.XO.t2;
        pts.push([s.c[0] + d[0] * t, s.c[1] + d[1] * t, s.c[2] + d[2] * t]);
      }
    }
    return C[key] = pts;
  }
  function frameOf(ac     )      {
    if (WS.on !== true || !flying(ac)) return null;
    const b = ac.w.b, M = new Float64Array(9);
    W.dcm(b, M);
    const shapes = W.shapesOf(b.af).filter((s     ) => seenByBeam(s) && !gone(b, s));
    return {
      o: [b.e, -b.n, -b.d], vel: [b.ve, -b.vn, -b.vd], R: reachOf(b), pts: outlineOf(b),
      toW: (l          ) => { const rx = l[0] - b.cgx, ry = l[1] - b.cgy, rz = l[2] - b.cgz; return [b.e + M[3] * rx + M[4] * ry + M[5] * rz, -(b.n + M[0] * rx + M[1] * ry + M[2] * rz), -(b.d + M[6] * rx + M[7] * ry + M[8] * rz)]; },
      toL: (w          ) => { const rn = -w[1] - b.n, re = w[0] - b.e, rd = -w[2] - b.d; return [M[0] * rn + M[3] * re + M[6] * rd + b.cgx, M[1] * rn + M[4] * re + M[7] * rd + b.cgy, M[2] * rn + M[5] * re + M[8] * rd + b.cgz]; },
      touch: (a          , e          ) => {
        let first = Infinity;
        for (const s of shapes) if (AR.cross(s, a[0], a[1], a[2], e[0], e[1], e[2]) && AR.XO.t2 >= 0 && AR.XO.t1 <= 1) first = Math.min(first, Math.max(0, AR.XO.t1));
        return first;
      },
      /* each engine's tailpipe, its turboprop's id and the back of its case where its vital has it, for the heat */
      engines: enginesOf(b.af),
      M,
    };
  }
  const ENG = new WeakMap            ();
  function enginesOf(af     )        {
    let L = ENG.get(af);
    if (L) return L;
    L = [];
    for (const P of af.parts) {
      let tp      = null, v      = null;
      for (const e of P.fx) { if (e.def.name === 'turboprop') tp = e; else if (e.def.name === 'vital') v = e.fig; }
      if (tp && v) L.push({ id: P.id, off: tp.off, at: [v.x - v.lx / 2, v.y, v.z] });
    }
    ENG.set(af, L);
    return L;
  }
  /* is the ground's fire at aircraft asked for this step by another (rotors.ts's when helicopters fly, airframe.ts's when
     jets do), or must it be asked here */
  function askedElsewhere(sim     )          {
    const RT = Sim.rotorModel;
    return !!(RT && RT.on === true && sim.rotors && sim.rotors.length) || !!(AFX.on && AFX.on() && sim.aircraft && sim.aircraft.length);
  }

  const E = root.CinderEngine;
  if (E) E.system({
    /* (it flies the crew's drills and the fires, brings a lost one to the ground and what is aboard out of it, lays its
       smoke, and asks the men on the ground to fire at it when nothing else does, which makes rounds) */
    name: 'wings.struck', reads: ['airborne', 'units', 'ground'], writes: ['airborne', 'units.wounds', 'fires', 'smoke', 'effects', 'aloft', 'projectiles'],
    phase: 'end', after: ['airborne'],
    when: (sim     ) => WS.on === true && !!(sim.airborne && sim.airborne.aircraft && sim.airborne.aircraft.length),
    run(sim     , dt        ) {
      let any = false;
      for (const ac of sim.airborne.aircraft) {
        if (!flying(ac)) continue;
        if (ac.w.hit) fireStep(sim, ac, dt);
        crewStep(sim, ac, dt);
        groundStep(sim, ac);
        if (sight(sim, ac)) any = true;
      }
      if (any && sim.rotorGroundFire && !askedElsewhere(sim)) sim.rotorGroundFire(dt);
    },
  });

  root.CinderWingsStruck = { model: WS, refOf, costOf, flammable, strikeShape, burstNear, fireStep, boxesOf, seatCross, nameOf, sight, frameOf, outlineOf, enginesOf, worldOf };
  if (typeof module !== 'undefined') module.exports = root.CinderWingsStruck;
})(typeof globalThis !== 'undefined' ? globalThis : this);
