/* GENERATED from src/towbar.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The towbar 7.24 — a vehicle of the battle draws a wheeled body behind it.

   An aircraft that cannot move herself is moved by a tug: a bar is pinned to the tug's hitch at one end and clamped to
   her nose wheel's axle at the other, and she follows on her own wheels. The battle had one tow before this, the
   recovery tow (field-repair.js stepTow), and it is a placement rather than a tow: every step the dead vehicle is set a
   fixed distance behind the tower with the tower's own heading, so it swings round a corner like the hand of a clock.
   That is left exactly as it was (the proof battles are fought through it). This is the mechanism it stands for, kept
   in the battle where anything can use it; the recovery tow could be brought onto it later by hitching at its 'tow'
   phase (the dead vehicle as the body, `nose` the distance from its centre to its towing eye, `bar` the cable) and
   casting off where it now drops, with nothing here needing to change. (With the chassis on, the recovery tow is a
   cable between the two bodies instead: chassis.ts chassisJoin, from field-repair.js.)

     THE BAR      a rigid link of length `bar` (m) from the tug's hitch, a point `back` metres behind the tug's centre
                  on its centre line, to the body's steering axle. Pinned at the hitch, it can pull or push along its
                  own length and do nothing else. At the axle it holds the wheel, so the wheel points along the bar,
                  and a wheel rolls the way it points: the axle moves only along the bar, and stays the bar's length
                  from the hitch.
     THE BODY     her steering axle is `nose` metres ahead of her reference point (for a jet the mid-point of her main
                  wheels, as flight.ts keeps her, and `nose` is her wheelbase). Her main wheels do not slide sideways
                  either: the reference point moves only along her own length, and stays `nose` from the axle.

   Two links, hitch to axle to reference point, each keeping its length and swinging toward what pulls it. A step,
   after the tug has been driven:

       H  = tug - back * (cos, sin)(tug's heading)          the hitch, where the tug now has it
       A' = H  + len  * (A - H ) / |A - H |                 the axle, drawn along the line from where it was toward H
       R' = A' + nose * (R - A') / |R - A'|                 the reference point, drawn the same way after the axle
       heading = the direction from R' to A'                she points from her main wheels to her nose wheel
       steer   = the angle from her heading to the bar      what her nose wheel is turned to

   A is made afresh each step from her own record (where she is, how she is turned, and `nose`): the battle's record
   of her is the only one, so whoever else moves her is followed, and both lengths are set anew every step rather than
   carried, and cannot drift (1e-13 m over a tow of 230 m, measured).

   What comes out of it, none of it put in: she comes round to the tug's heading with a lag (the curve is a tractrix);
   her main wheels cut inside the tug's track; and in a steady turn the nose wheel settles at the angle whose tangent
   is her wheelbase over the radius her main wheels run at, which is flight.ts's own rule for a jet steering herself
   ("the path's radius is the wheelbase over the tangent of its angle") arrived at from the other end. Pushed (a tug
   backing with her on the bar) the same two lines hold and the chain folds, as a pushed trailer does: nothing here
   prevents it.

   What it does not do: the towed body is not tested against walls or hulls (the tug's driver is, and the way he is
   given must leave her room); the bar carries no load figure (a tug is assumed able to draw what it is hitched to);
   and past the nose wheel's stops, where a real bar shears its pin, it only says so (`over`).

     THE BAR ALONE  a tug goes out with its bar on its hitch and nothing on the bar (towCarry): the bar trails on its
                  own two small wheels, which is the first of the two links by itself. Its free end is where a man has
                  to be to clamp it to a nose wheel, and where it is seen to be. Backed, a bar alone folds to one side
                  as any pushed trailer does, and the man swings its head across to the wheel by hand: that is what
                  towHitch's "distance found" is.

   Inert until something is hitched: no state on a battle, no dice at all, and the engine's system does not run. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;

                                       
  /* What is asked for at the hitch: the bar's length, the body's reference point to its steering axle, the tug's centre
     to its hitch (m; omitted, the tug's tail), and the steering axle's stops each side (rad; omitted, a jet's own from
     flight.ts, and none for anything else). */
                                                                                
  /* A tow. `len` is the bar's working length (m): the distance found at the hitch, taken up to `bar` as the tug moves.
     `steer` (rad) is the angle from the body's heading to the bar, positive the way the battle's angles grow; `over`,
     that it is beyond the stops. `hitch` and `axle` are where the bar's two ends were last put (for whoever draws it);
     the body's own record is the only keeper of where she is. */
                 
                                                                                                            
                                                                                          
   

  /* speed: the pace of a tug with an aircraft on the bar, m/s: 2.2, the five miles an hour that ground-handling
            rules give as the most (a walking pace: men walk at her wing tips). It is the pace of the tug's centre,
            which is what the battle's driving
            moves: the hitch behind it swings as the tug turns (by `back` times its rate of turn, across its track),
            and she is drawn by the hitch. Measured in the base, a lorry hitched at its tail (3.6 m) had its hitch
            at 3.6 m/s in its sharpest turns and her at 3.5; hitched 1.6 m behind its centre, 2.7 and 2.7.
     take:  how fast a bar found longer or shorter than its length is taken up, as a share of what the hitch travels
            (EST). The tug is never stood exactly a bar's length from the nose wheel; in life a man swings the bar's
            eye onto the hitch. Here the difference is closed over the tug's first metre or two, so she is never
            jumped, and at a half she moves at no more than half as fast again as the tug while it closes. */
  const TOW      = { speed: 2.2, take: .5, reach: 3 };          /* reach: m a man swings the bar's head (EST) */
  S.towModel = TOW;

  /* The tug by its id, among the battle's hulls: its vehicles, and the lorries of its convoys. */
  function tugOf(sim     , id     )      {
    const V = sim.vehicles, L = sim.transports;
    if (V) for (let i = 0; i < V.length; i++) if (V[i].id === id) return V[i];
    if (L) for (let i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return null;
  }
  /* The hitch behind a tug's centre when nobody says: its tail (a hull's length is its `w`; 4 m, EST, for a tug that
     does not say how long it is). */
  const tailOf = (tug     )         => (tug && tug.w || 4) / 2;
  /* A jet's own stops, for a body flight.ts has on its wheels: the same test, and the same table, by which she is
     kept whole below. Anything else that has a flight state (a helicopter's has no wheels in it) has no stops here
     unless the caller gives them. */
  function stopsOf(body     )                {
    const FL = root.CinderFlight;
    return body.fm && body.fm.gnd && FL && FL.GEAR ? (FL.GEAR[body.model] || FL.GEAR.hog).steer : null;
  }
  /* The angle from a heading (ux, uy) to the bar, whose direction from the hitch to the axle is (nx, ny): the bar is
     read from the axle toward the hitch, the way the wheel it holds rolls when she is drawn. */
  function steerOf(ux        , uy        , nx        , ny        )         {
    return DM.atan2(uy * nx - ux * ny, -(ux * nx + uy * ny));
  }

  /* Where a tug stands to be hitched with the bar straight: its centre on her centre line ahead of her nose wheel,
     facing the way she faces, its hitch one bar's length from her axle. (`tug` only for its tail, when `back` is not
     said.) */
  P.towSpot = function (           body     , o         , tug      )                                          {
    const a = body.angle || 0, d = o.nose + o.bar + (o.back != null ? o.back : tailOf(tug));
    return { x: body.x + DM.cos(a) * d, y: body.y + DM.sin(a) * d, angle: a };
  };

  /* The bar is made fast, from where the two of them are: the axle is where her heading and `nose` put it, the hitch
     where the tug's heading and `back` put it, and the distance between them is the bar's working length to begin
     with. Nothing is moved. The tug keeps to the towing pace until it casts off (vehicle-drive.js reads speedCap), or
     to a slower pace of its own if it already had one.
     Null when it cannot be: a tug already drawing something, or a body already on a bar or a tow; or a tug with no id,
     which the record could not find again among the battle's hulls. */
  P.towHitch = function (           tug     , body     , o         )             {
    if (!tug || !body || tug === body || tug.id == null || !o || !(o.bar > 0) || !(o.nose > 0)) return null;
    const T        = this.tows || (this.tows = []);
    if (body.towedBy != null || T.some((r) => r.tug === tug.id && r.body || r.body === body)) return null;
    const back = o.back != null ? o.back : tailOf(tug);
    const ta = tug.angle || 0, ba = body.angle || 0, ux = DM.cos(ba), uy = DM.sin(ba);
    const hitch = { x: tug.x - DM.cos(ta) * back, y: tug.y - DM.sin(ta) * back };
    const axle = { x: body.x + ux * o.nose, y: body.y + uy * o.nose };
    const len = Math.hypot(axle.x - hitch.x, axle.y - hitch.y);
    /* A bar reaches its own length and what a man can swing its head across (TOW.reach): from further off it is not
       put on. (With no such limit a tug that never got near her "hitched" from 800 m, and she was reeled in across
       the field as the bar was taken up.) */
    if (len > o.bar + TOW.reach) return null;
    /* the bar the tug came with is the bar that goes on her: its record gives way to the tow's */
    { const i = T.findIndex((r) => r.tug === tug.id && !r.body); if (i >= 0) T.splice(i, 1); }
    const rec      = { tug: tug.id, body, bar: o.bar, nose: o.nose, back, hitch, axle, over: false,
      len, steer: 0, stops: o.stops != null ? o.stops : stopsOf(body), capWas: tug.speedCap != null ? tug.speedCap : null };
    if (len > 1e-6) rec.steer = steerOf(ux, uy, (axle.x - hitch.x) / len, (axle.y - hitch.y) / len);
    rec.over = rec.stops != null && Math.abs(rec.steer) > rec.stops;
    /* a cap is a ceiling: a tug held slower than the towing pace for a reason of its own is not sped up by a load.
       While a bar found long is being taken up she moves faster than the tug by the share `take`, so until it is
       the tug creeps at that much less than the towing pace, and she is never drawn faster than it. */
    const cap = rec.capWas != null && rec.capWas > 0 && rec.capWas < TOW.speed ? rec.capWas : TOW.speed;
    rec.cap = cap; tug.speedCap = len !== o.bar ? cap / (1 + TOW.take) : cap;
    body.towedBy = tug.id;
    T.push(rec);
    forceOn();
    return rec;
  };

  /* A tug takes its bar with it, nothing on it yet: pinned at the hitch and lying straight behind. Null if the tug is
     already on a record (it has one bar). No pace is set: a bar alone is no load. */
  P.towCarry = function (           tug     , o                                )             {
    if (!tug || tug.id == null || !o || !(o.bar > 0)) return null;
    const T        = this.tows || (this.tows = []);
    if (T.some((r) => r.tug === tug.id)) return null;
    const back = o.back != null ? o.back : tailOf(tug), ta = tug.angle || 0, c = DM.cos(ta), sn = DM.sin(ta);
    const hitch = { x: tug.x - c * back, y: tug.y - sn * back };
    const rec      = { tug: tug.id, body: null, bar: o.bar, nose: 0, back, hitch, axle: { x: hitch.x - c * o.bar, y: hitch.y - sn * o.bar }, over: false,
      len: o.bar, steer: 0, stops: null, capWas: null };
    T.push(rec);
    return rec;
  };

  /* The pin is drawn (by the tug, or its id): the tow's record is taken off the list and returned, the tug has its
     own pace again, and she stands where she is, turned as she is. Her speeds are left as the last step measured
     them: nought when the tug has stopped, which is when a bar is cast off. With `keep`, it is her nose wheel that is
     let go and not the hitch: the bar stays on the tug, lying as it lay, with nothing on it (towCarry's record). */
  P.towCast = function (           tug     , keep          )             {
    const T                    = this.tows;
    if (!T || tug == null) return null;
    const id = typeof tug === 'object' ? tug.id : tug;
    const i = T.findIndex((r) => r.tug === id);
    if (i < 0) return null;
    const rec = T[i];
    T.splice(i, 1);
    const t = typeof tug === 'object' ? tug : tugOf(this, id);
    if (t && rec.body) { if (rec.capWas == null) delete t.speedCap; else t.speedCap = rec.capWas; }
    if (rec.body && rec.body.towedBy === rec.tug) rec.body.towedBy = null;
    if (keep && rec.body) T.push({ tug: rec.tug, body: null, bar: rec.bar, nose: 0, back: rec.back, hitch: { x: rec.hitch.x, y: rec.hitch.y }, axle: { x: rec.axle.x, y: rec.axle.y },
      over: false, len: rec.bar, steer: 0, stops: null, capWas: null });
    return rec;
  };

  /* The tow a thing is part of, as its tug or as its body; null if it is on no bar. */
  P.towOf = function (           thing     )             {
    const T                    = this.tows;
    if (!T || !thing) return null;
    for (const r of T) if (r.body === thing || r.tug === thing.id) return r;
    return null;
  };

  /* She is kept whole: what the battle reads of her, and what flight.ts keeps of a jet on her wheels, say the same
     thing. v is signed along her heading (less than nought when she is pushed backwards). */
  function put(sim     , rec     , x        , y        , ux        , uy        , v        )       {
    const body = rec.body, F = body.fm, FL = root.CinderFlight, psi = DM.atan2(uy, ux);
    body.x = x; body.y = y; body.angle = psi; body.speed = v; body.vx = ux * v; body.vy = uy * v;
    if (F && F.gnd && FL) {
      const K = FL.GEAR[body.model] || FL.GEAR.hog;
      F.x = x; F.y = y; F.z = FL.ground(sim, x, y) + K.h;            /* on the ground under her, as wingRoll has her */
      F.psi = psi; F.v = v; F.vx = body.vx; F.vy = body.vy; F.vz = 0; F.steer = rec.steer; F.rgt = [-uy, ux, 0];
      body.z = F.z; body.vz = 0;
    }
  }
  function rest(body     )       {
    const F = body.fm;
    body.speed = 0; body.vx = 0; body.vy = 0;
    if (F && F.gnd) { F.v = 0; F.vx = 0; F.vy = 0; }
  }

  /* ---- (the chassis 7.26) the load on the bar, felt by the tug's body --------------------------------------------------

     With the chassis on, the tug is a body driven through its pedals (driver.ts), and what it draws has to be drawn:
     her weight on her tyres and her inertia. She stays where the chain above puts her, but along the bar she is a mass
     M (her type's, flight.ts WING, times what she carries, massK) rolling on her tyres (flight.ts MU.roll: 0.02 on a
     made surface), and the bar a stiff spring between her and the tug's hitch. A substep at a time, inside the tug's own
     step (the chassis's contacts):
         q' = u_hitch - s                    the bar's stretch (m), u_hitch the hitch's speed away from her along it
         T  = k q + c q'                     its force (N, + pulling): on the tug at its hitch, toward her
         M s' = T - R,  |R| <= MU.roll M g   her speed along the bar (m/s); her tyres' resistance, solved implicitly
                                             (it holds her at a stand up to its whole value and never pushes her back)
     The spring rings at 3 Hz with the pair's reduced mass on it, half critical (EST: a bar and its pins give a little;
     she lags the hitch by millimetres). So a tug feels her start (her inertia), her rolling (3 kN for a 15.5 t jet on
     concrete) and draws her no faster than it can. And the ground's grade along the bar under her (the battle's
     heightAt, a metre either side of her axle, once a step): on a rise toward the tug her weight's share along it,
         M s' = T - M g gz - R,              gz the rise toward the tug per metre
     holds her back, and down one it runs her on (review-movers: before, an airfield was taken as level).
     (wave 3) Where flight.ts keeps her on her wheels (body.fm, gnd), the load is read from her own ground state, as her
     own roll is worked out there (flight.ts wingRoll), and nothing of it is written back:
         N      the weight on her wheels, F.N (m g less her lift: at a walking pace the lift is nothing, 140 N of 152 kN
                for an A-10 at 2.2 m/s); m g where she has not yet rolled (wingPark leaves it nought)
         R      her tyres, |R| <= MU.roll N
         Te     her engines, where they are running (F.eng, at no less than their idle, F.thr): their thrust along her
                heading, with the air's density at her height (flight.ts rho, the type's lapse), toward the tug along the
                bar as her heading lies to it; a jet towed with her engines turning pushes on the bar, or pulls back on it
         M s' = T - M g gz + Te - R
     Her wheel brakes (F.wb) are still not in it: a tow is taken with them off, but her record keeps what her last roll
     left (a jet stopped by a cable keeps them on), and the crash drill that puts the bar on does not release them in it
     (airbase.ts: a request); read as they stand, every crash tow would drag her on locked wheels. Without her state (a
     body that is not a jet on her wheels), the figures above with N = M g and no engines. Off, nothing. */
  const LOAD      = { f: 3, zeta: 0.5, hz: 0.5 };
  TOW.load = LOAD;
  function loadOn(sim     , b     , v     , h        )       {
    const T                    = sim.tows;
    if (!T || !T.length || v.id == null) return;
    const CH = S.chassisModel, A = CH && CH.api;
    if (!A) return;
    for (const rec of T) {
      if (rec.tug !== v.id || !rec.body) continue;
      const body = rec.body, FL = root.CinderFlight, Wg = FL && FL.WING ? FL.WING[body.model] : null, L      = rec;
      const M = Math.max(500, (Wg ? Wg.mass : body.mass || 10000) * (body.massK != null ? body.massK : 1));
      const p = A.pointOf(b, -rec.back, 0, LOAD.hz), px = p.x, py = p.y, pz = p.z, pvx = p.vx, pvy = p.vy;
      let nx = rec.axle.x - px, ny = rec.axle.y - py;
      const d = Math.hypot(nx, ny);
      if (d < 1e-6) continue;
      nx /= d; ny /= d;
      if (L.ls == null) { L.ls = 0; L.lq = 0; L.T = 0; }
      const uH = -(pvx * nx + pvy * ny);
      if (L.gzT !== sim.time) { L.gzT = sim.time; L.gz = sim.heightAt ? (sim.heightAt(rec.axle.x - nx, rec.axle.y - ny) - sim.heightAt(rec.axle.x + nx, rec.axle.y + ny)) / 2 : 0; }
      /* (wave 3) her own ground state, where flight.ts keeps one: the weight on her wheels and her engines, read once a
         step (below) */
      if (L.stT !== sim.time) { L.stT = sim.time; stateOf(sim, rec, body, M, nx, ny, L); }
      const mu = M * b.m / (M + b.m), w = 2 * Math.PI * LOAD.f, k = mu * w * w, c = 2 * LOAD.zeta * Math.sqrt(k * mu);
      L.lq += h * (uH - L.ls);
      const Tn = k * L.lq + c * (uH - L.ls);
      A.addAt(b, px, py, pz, Tn * nx, Tn * ny, 0);
      const Rmax = (FL && FL.MU ? FL.MU.roll : 0.02) * L.N, sf = L.ls + h * ((Tn + L.Te) / M - 9.81 * L.gz), dv = h * Rmax / M;
      L.ls = Math.abs(sf) <= dv ? 0 : sf - (sf > 0 ? dv : -dv);
      L.T = Tn; L.M = M;
    }
  }
  /* Her ground state for the bar (wave 3): L.N the weight on her wheels (N), L.Te her engines' thrust toward the tug
     along the bar (N). n is the bar's direction from the hitch to her axle. */
  function stateOf(sim     , rec     , body     , M        , nx        , ny        , L     )       {
    const FL = root.CinderFlight, F = body.fm;
    L.N = M * 9.81; L.Te = 0;
    if (!FL || !F || !F.gnd) return;
    if (F.N > 0) L.N = F.N;
    const eng = F.eng != null ? F.eng : 1, Wg = FL.WING ? FL.WING[body.model] || FL.WING.hog : null, K = FL.GEAR ? FL.GEAR[body.model] || FL.GEAR.hog : null;
    if (!(eng > 0) || !Wg || !K || !FL.rho) return;
    const r = FL.rho(F.z != null ? F.z : body.z || 0, sim);
    const Te = eng * Math.max(F.thr || 0, K.idle) * Wg.thrust * DM.exp(Wg.lapse * DM.ln(r / 1.225));
    const psi = F.psi != null ? F.psi : body.angle || 0;
    L.Te = -Te * (DM.cos(psi) * nx + DM.sin(psi) * ny);
  }
  /* (wave 3) the load is one of the chassis's force callbacks (CH.force: run in every substep of every body, after the
     ground's contacts), registered the first time a tow is stepped or made, as chassis.ts loads after this file. She is
     not a body, so this is a force on the tug alone, not a joint (chassisJoin joins two bodies). */
  let forced = false;
  function forceOn()       {
    const CH = S.chassisModel;
    if (!forced && CH && CH.force) { CH.force('towbar', loadOn); forced = true; }
  }

  /* Every towed body is drawn after its tug: run once a step, after the vehicles have been driven. */
  P.towStep = function (           dt        )       {
    const T                    = this.tows;
    if (!T || !T.length) return;
    forceOn();
    for (let i = 0; i < T.length; i++) {
      const rec = T[i], body = rec.body, tug = tugOf(this, rec.tug);
      /* the tug is no longer in the battle: there is nothing on the other end of the bar */
      if (!tug) { T.splice(i--, 1); if (body) { if (body.towedBy === rec.tug) body.towedBy = null; rest(body); } continue; }
      const ta = tug.angle || 0, hx = tug.x - DM.cos(ta) * rec.back, hy = tug.y - DM.sin(ta) * rec.back;
      const run = Math.hypot(hx - rec.hitch.x, hy - rec.hitch.y);
      /* a bar with nothing on it: the first link alone. Its far end comes along the line from where it lay toward
         the hitch, the bar's length from it. */
      if (!body) {
        if (!(run > 1e-9)) continue;
        let nx = rec.axle.x - hx, ny = rec.axle.y - hy, d = Math.hypot(nx, ny);
        if (d < 1e-6) { nx = -DM.cos(ta); ny = -DM.sin(ta); d = 1; }
        rec.hitch.x = hx; rec.hitch.y = hy; rec.axle.x = hx + nx / d * rec.bar; rec.axle.y = hy + ny / d * rec.bar;
        continue;
      }
      /* a rigid bar: while the hitch stands still so does she, and not a bit of her is rewritten */
      if (!(run > 1e-9)) { rest(body); continue; }
      /* the bar's working length closes on its true length, by no more than a share of what the hitch has travelled */
      if (rec.len !== rec.bar) {
        const e = rec.bar - rec.len, m = run * TOW.take;
        rec.len = Math.abs(e) <= m ? rec.bar : rec.len + (e > 0 ? m : -m);
        if (rec.len === rec.bar && rec.cap != null) tug.speedCap = rec.cap;        /* taken up: the towing pace */
      }
      const ba = body.angle || 0, cb = DM.cos(ba), sb = DM.sin(ba);
      /* the axle, from where her heading has it, along the line toward the hitch. (The hitch come onto the axle
         itself, a tug backed the whole length of its own bar, leaves no line: the bar lies as it last lay.) */
      let nx = body.x + cb * rec.nose - hx, ny = body.y + sb * rec.nose - hy, d = Math.hypot(nx, ny);
      if (d < 1e-6) { nx = rec.axle.x - rec.hitch.x; ny = rec.axle.y - rec.hitch.y; d = Math.hypot(nx, ny); }
      if (d < 1e-6) { nx = -cb; ny = -sb; d = 1; }
      nx /= d; ny /= d;
      const ax = hx + nx * rec.len, ay = hy + ny * rec.len;
      /* her reference point after the axle: it has gone `e - nose` along her length (backwards when it is less) */
      let ux = ax - body.x, uy = ay - body.y;
      const e = Math.hypot(ux, uy);
      if (e < 1e-6) { ux = cb; uy = sb; } else { ux /= e; uy /= e; }
      const x = ax - ux * rec.nose, y = ay - uy * rec.nose;
      rec.hitch.x = hx; rec.hitch.y = hy; rec.axle.x = ax; rec.axle.y = ay;
      rec.steer = steerOf(ux, uy, nx, ny);
      rec.over = rec.stops != null && Math.abs(rec.steer) > rec.stops;
      put(this, rec, x, y, ux, uy, dt > 0 ? (e - rec.nose) / dt : 0);
    }
  };

  /* ---- a way a tow can follow -------------------------------------------------------------------------------------- */

  /* The tightest steady turn she can be drawn round without her nose wheel going over its stops, as the radius (m) of
     the tug's own track. From the same two links, standing still in a turn about one centre: each wheel runs square to
     the line from the centre, so the centre, the main wheels and the axle make a right angle at the main wheels, and
     the centre, the axle and the hitch one at the axle:
         main wheels   Rr = nose / tan(stops)
         axle          Ra^2 = Rr^2 + nose^2      ( = (nose / sin(stops))^2 )
         hitch         Rh^2 = Ra^2 + bar^2
         tug           Rt^2 = Rh^2 - back^2      (its hitch swings wide of its own track) */
  TOW.least = function (o                                              , stops        )         {
    const ra = o.nose / DM.sin(stops), back = o.back || 0;
    return Math.sqrt(Math.max(0, ra * ra + o.bar * o.bar - back * back));
  };

  /* A way with its corners rounded, for a tug that has something on the bar: the battle's driving turns a lorry in
     three or four metres, and a jet's nose wheel is over its stops long before that. Each corner of `points` becomes
     an arc of `radius` (m) touching both legs, given as points `every` metres apart (1.5 if not said), which the
     battle's driving follows as it follows any route. A leg too short for the arc asked takes the largest that fits
     in half of it; `least` is the smallest radius the way ended up with (Infinity for a straight one), for the caller
     to hold against TOW.least. A corner left sharp counts as a radius of nought: one that doubles straight back, which
     no arc joins, and every corner when the radius asked is not more than nought. Give the tug's own place as the
     first point, so that the first corner is rounded from where it stands (the battle's driving drops a point it is
     already on). */
  TOW.way = function (points      , radius        , every         )                               {
    const step = every && every > 0 ? every : 1.5, out       = [];
    let least = Infinity;
    /* A point given twice running is one point. Left in, the corner it stands on had a leg of no length on each side
       and was dropped altogether, and the way cut straight across from the point before it to the point after. */
    const pts       = [];
    for (const q of points) { const l = pts[pts.length - 1]; if (!l || Math.hypot(q.x - l.x, q.y - l.y) >= 1e-6) pts.push(q); }
    const n = pts.length;
    if (n) out.push({ x: pts[0].x, y: pts[0].y });
    for (let i = 1; i + 1 < n; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1];
      const l1 = Math.hypot(b.x - a.x, b.y - a.y), l2 = Math.hypot(c.x - b.x, c.y - b.y);
      const ux = (b.x - a.x) / l1, uy = (b.y - a.y) / l1, wx = (c.x - b.x) / l2, wy = (c.y - b.y) / l2;
      const turn = DM.atan2(ux * wy - uy * wx, ux * wx + uy * wy), half = Math.abs(turn) / 2;
      /* straight on: the corner itself, and no turn to speak of */
      if (half < 1e-3) { out.push({ x: b.x, y: b.y }); continue; }
      /* straight back, or no radius to round it with: the corner itself, sharp */
      if (!(radius > 0) || half > Math.PI / 2 - 1e-3) { out.push({ x: b.x, y: b.y }); least = 0; continue; }
      const tan = DM.tan(half), t = Math.min(radius * tan, l1 / 2, l2 / 2), r = t / tan, side = turn > 0 ? 1 : -1;
      if (r < least) least = r;
      /* the arc's centre, off the first leg's end toward the inside of the turn; round it from one leg to the other */
      const cx = b.x - ux * t - uy * side * r, cy = b.y - uy * t + ux * side * r;
      const from = DM.atan2(b.y - uy * t - cy, b.x - ux * t - cx), k = Math.max(1, Math.ceil(r * Math.abs(turn) / step));
      for (let j = 0; j <= k; j++) { const th = from + turn * j / k; out.push({ x: cx + DM.cos(th) * r, y: cy + DM.sin(th) * r }); }
    }
    if (n > 1) out.push({ x: pts[n - 1].x, y: pts[n - 1].y });
    return { pts: out, least };
  };

  /* ---- the engine's system ------------------------------------------------------------------------------------------ */

  /* In the step's end phase, which the step frame runs after the whole of the step: the vehicles have been driven by
     then (operations.js's step), so a body is drawn after its tug in the same step, with no lag of a step between
     them. After the airfield's two systems, which write aircraft too, so that the bar has the last word on where she
     is; and only ever `after`, never `before`: a system that waits on others moves none of them, where one that made
     the tower wait for it would have changed the order every battle's systems run in. Today the body is an aircraft;
     a towed vehicle would add 'vehicles' to what this writes. */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'towbar',
    reads: ['vehicles', 'tows'], writes: ['tows', 'aircraft'],
    phase: 'end', after: ['airbase.fly', 'airbase.tower'],
    when: (sim     ) => !!sim.tows && sim.tows.length > 0,
    run(sim     , dt        ) { sim.towStep(dt); },
  });

  root.CinderTow = { model: TOW };
  if (typeof module !== 'undefined') module.exports = root.CinderTow;
})(typeof globalThis !== 'undefined' ? globalThis : this);
