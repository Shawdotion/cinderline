/* GENERATED from src/strength.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* strength.ts (Breaking point 7.198): what an aeroplane's structure carries, and where it breaks.

   Until now an aeroplane of Wings could be holed, cut and set alight, but no load broke it: a gust of any strength, a
   pull of any g, a push of any force bent nothing. A real aeroplane is built to carry what its rules say it must, with a
   margin, and no more; past that it bends, and past the margin it breaks. Here each of its lifting structures (each half
   of the wing, each half of the tailplane, the fin) carries what its own parts make of the air, what is pressed on them,
   and their own mass's share of the aeroplane's acceleration; where the bending that makes at a station passes what the
   structure was built to carry there, it bends (it is booked, and flies on), and past one and a half times that it breaks:
   everything outboard of the station leaves the airframe (wings.ts breakOff: its lift, its mass, its inertia).

     THE LOAD      at a station of a structure (the inboard edge of each of its panels, from its root out), the bending
                   moment of every panel outboard of it: M = sum of F_j (r_j - r), F_j the panel's force square to its
                   surface (its own air's, wings.ts keeps it by part, pf; any load pressed on it; less its mass times the
                   acceleration a man there would feel, feltAt: the wing's own weight relieving its lift), r_j its place
                   out along the span (a wing's or a tailplane's |y|, a fin's height).
     THE STRENGTH  the design rules' (CS-23, the normal category: a 172, a trainer, a light fighter of the old school are
                   near it). The wing's limit is n1 = 2.1 + 24,000 / (W + 10,000), W the greatest weight in lb, at most 3.8
                   (CS-23.337), the battle's own wing carrying n1 times its weight at its greatest weight, its lift spread
                   along its span as the battle's own panels spread it at the manoeuvring speed: the bending each station
                   carries then is the most it was built for; downward, 0.4 n1 of it (CS-23.337(b)). A tailplane's half and
                   the fin are built for the sudden full control at the manoeuvring speed V_A (CS-23.423, .441): the surface
                   at its greatest lift, C_L 1.2 (EST: a symmetric section with its elevator or rudder hard over), at V_A's
                   dynamic pressure, both ways. Ultimate, where it breaks, is 1.5 times limit (CS-23.303, the factor of
                   safety); between, it is bent (set: booked; its shape left as it was, EST).
     ITS FIGURES   each type's greatest weight and V_A where its own book gives them (the 172RG's handbook: 2,650 lb, 105
                   KIAS); for any other, its weight as built and V_A = V_S sqrt(n1) (CS-23.335(c)), V_S from its wing's
                   area and a greatest lift coefficient of 1.4 (EST).
   The aeroplane flies on with what is left of it, by its own forces: a tailplane half gone leaves a pitch and a roll its
   pilot may or may not hold; a wing gone, nothing can.

   Battle code: system 'planes.strength' after 'planes.fly'; nothing here draws the battle's dice. S.strengthModel.on is
   the switch. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation;
  const W = root.CinderWings, AIR = root.CinderAir;
  if (!W || !AIR) return;
  const ST      = Sim.strengthModel || (Sim.strengthModel = {});
  if (ST.on === undefined) ST.on = true;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('strengthModel')) L.push('strengthModel');
  }
  const G = 9.80665, KT = 0.514444, LB = 0.45359237;
  /* the rules: the factor of safety, the downward share of the limit, a tail's or fin's greatest lift coefficient, where
     along a fin its lift acts (a share of its height from its root), a wing's greatest lift coefficient for V_S */
  const RULE = ST.rule = { safety: 1.5, neg: 0.4, clTail: 1.2, finArm: 0.42, clWing: 1.4 };
  /* the types' own figures: greatest weight (kg), manoeuvring speed (m/s, equivalent) */
  const TYPEFIG                                                             = ST.types = {
    c172rg: { mtow: 2650 * LB, VA: 105 * KT, note: 'POH D1174-13: 2,650 lb; V_A 105 KIAS at it (EST: its table not transcribed here)' },
  };

                                                                                                 
                                                                                                                                           
                                                                                                             

  const PLANS = new Map              ();
  /* the limit load factor the rules its kind is built to give it: a light aeroplane's by its greatest weight (CS-23.337,
     at most 3.8); a transport's the same but never under 2.5 (CS-25.337); a sailplane's 5.3 (CS-22.337, EST its utility
     class); a fighter of the 1930s eight (EST: the RAF's fighters were stressed for eight g, twelve ultimate); an airship
     has no wing to size, only its tail and fins */
  function n1Of(mark        , Wlb        )         {
    const n = Math.min(3.8, 2.1 + 24000 / (Wlb + 10000));
    if (/^stork/.test(mark)) return Math.max(2.5, n);
    if (/^glider/.test(mark)) return 5.3;
    if (/fighter|spitfire/.test(mark)) return 8;
    return n;
  }
  const panelOf = (P     ) => { for (const e of P.fx) if (e.def.name === 'panel') return e.fig; return null; };

  /* A type's structures and their strength, worked out once from the type itself. */
  function planOf(mark        , af     )       {
    let pl = PLANS.get(mark);
    if (pl) return pl;
    const ps = af.parts;
    const fig = TYPEFIG[mark];
    /* its greatest weight, and its wing's area */
    let Sw = 0;
    for (const P of ps) if (P.kind === 'wing') { const f = panelOf(P); if (f) Sw += f.S; }
    const mtow = fig ? fig.mtow : af.m;
    const Wlb = mtow / LB, n1 = n1Of(mark, Wlb);
    const VS = Sw > 0 ? Math.sqrt(2 * mtow * G / (1.225 * Sw * RULE.clWing)) : 30;
    const VA = fig ? fig.VA : VS * Math.sqrt(n1);
    const qA = 0.5 * 1.225 * VA * VA;
    /* the wing's force square to it, panel by panel, as the battle's own panels make it at V_A in still air at the angle of
       attack that makes n times its greatest weight: the pull the rules size the wing for (a pull, not the 1 g spread
       scaled up: a washed-out wing's tips carry little at 1 g, and the more of the pull's added lift for their slope) */
    const designV = [VA, VA];
    const spreadAt = (n        )               => {
      const out = new Float64Array(ps.length), want = n * mtow * G;
      try {
        const b = W.body(mark, { n: 0, e: 0, d: 0, psi: 0, theta: 0, phi: 0, vn: VA, ve: 0, vd: 0 });
        b.pf = new Float64Array(3 * ps.length);
        let V = VA;
        const wingN = (al        ) => {
          W.quat(0, al, 0, b);
          b.vn = V; b.ve = 0; b.vd = 0;
          W.wrench(b, { datum: 0, dT: 0, steady: true }, 0);
          let N = 0;
          for (let i = 0; i < ps.length; i++) if (ps[i].kind === 'wing') N -= b.pf[3 * i + 2];
          return N;
        };
        /* the angle that makes the pull, found going out from level until the wing makes it, before it stalls; a wing that
           stalls first makes it at the speed it can (V_A >= V_S sqrt(n1), CS-23.335(c): the pull at V_A is the stall's) */
        const sg = n >= 0 ? 1 : -1, step = 0.25 * Math.PI / 180;
        let al = 0, at = NaN;
        for (let pass = 0; pass < 2 && !(at === at); pass++) {
          let best = -Infinity, bestAl = 0, prev = -Infinity;
          for (al = 0; Math.abs(al) < 0.5; al += sg * step) {
            const N = sg * wingN(al);
            if (N >= sg * want) { at = al; break; }
            if (N > best) { best = N; bestAl = al; }
            if (N < prev - 1e-6 && Math.abs(al) > 0.05) break;
            prev = N;
          }
          if (!(at === at)) { void bestAl; V *= Math.sqrt(Math.abs(want) / (0.95 * Math.max(1, best))); }
        }
        if (!(at === at)) throw new Error('no pull');
        /* (then the angle between the last two looked at, closely) */
        let lo = at - sg * step, hi = at;
        for (let k = 0; k < 20; k++) { const mid = (lo + hi) / 2; if (sg * wingN(mid) < sg * want) lo = mid; else hi = mid; }
        wingN(hi);
        for (let i = 0; i < ps.length; i++) out[i] = -b.pf[3 * i + 2];
        designV[n >= 0 ? 0 : 1] = V;
      } catch (e) {
        /* (a type the battle cannot set in its air: its wing's share of the pull by each panel's area) */
        for (let i = 0; i < ps.length; i++) if (ps[i].kind === 'wing') { const f = panelOf(ps[i]); out[i] = f && Sw > 0 ? want * f.S / Sw : 0; }
      }
      return out;
    };
    const up = spreadAt(n1), down = spreadAt(-RULE.neg * n1);
    const structs              = [];
    const chain = (name        , axis           , idx          , rOf                    , root0                         , carried          , rides           ) => {
      if (!idx.length) return;
      idx.sort((a, b) => rOf(ps[a]) - rOf(ps[b]));
      const r = idx.map((i) => rOf(ps[i]));
      const st            = [];
      for (let k = 0; k < idx.length; k++) {
        const rin = k === 0 ? root0(r) : (r[k - 1] + r[k]) / 2;
        const out = idx.slice(k).concat(carried.filter((i) => rOf(ps[i]) >= rin));
        st.push({ r: rin, out, limUp: 0, limDown: 0, rides: (rides || []).filter((i) => rOf(ps[i]) >= rin) });
      }
      structs.push({ name, axis, parts: idx, r, stations: st, centre: false });
    };
    /* a surface on the centre line, both halves one part (a glider's tailplane): bent at the middle by each half's share,
       half its force at a quarter of its span out */
    const middle = (name        , i        ) => {
      const f = panelOf(ps[i]), span = f && f.c > 0 ? f.S / f.c : 2;
      structs.push({ name, axis: 'z', parts: [i], r: [span / 8], stations: [{ r: 0, out: [i], limUp: 0, limDown: 0, rides: [] }], centre: true });
    };
    const ofKind = (kind        , side        ) => ps.map((P     , i        ) => (P.kind === kind && (side === 0 ? Math.abs(P.at[1]) < 0.05 : Math.abs(P.at[1]) >= 0.05 && Math.sign(P.at[1]) === side) ? i : -1)).filter((i        ) => i >= 0);
    for (const side of [-1, 1]) {
      const nm = side < 0 ? 'left' : 'right';
      const wing = ofKind('wing', side);
      const tanks = ps.map((P     , i        ) => (P.kind === 'tank' && Math.sign(P.at[1]) === side ? i : -1)).filter((i        ) => i >= 0);
      /* (a wing's root: half a panel's spacing in from its first panel) */
      /* (Brought down 7.363) the engines hung on it go with what breaks off outboard of them (their weight is not yet
         reckoned in its bending: it would relieve it, as the tanks' does) */
      const engines = ps.map((P     , i        ) => (P.kind === 'engine' && Math.sign(P.at[1]) === side ? i : -1)).filter((i        ) => i >= 0);
      chain(nm + ' wing', 'z', wing, (P) => Math.abs(P.at[1]), (r) => Math.max(0, r[0] - (r.length > 1 ? (r[1] - r[0]) / 2 : r[0] / 2)), tanks, engines);
      chain(nm + ' tailplane', 'z', ofKind('tailplane', side), (P) => Math.abs(P.at[1]), () => 0, []);
    }
    for (const i of ofKind('tailplane', 0)) middle('tailplane', i);
    /* each fin its own (an airship's two, a twin-finned aeroplane's), from its root up */
    for (const side of [0, -1, 1]) {
      const all = ofKind('fin', side);
      if (!all.length) continue;
      /* (on the centre line, the fins above the centre of gravity and those below it apart: an airship's upper and lower) */
      const groups = side !== 0 ? [[all, 1]] : [[all.filter((i        ) => ps[i].at[2] <= af.cg[2]), 1], [all.filter((i        ) => ps[i].at[2] > af.cg[2]), -1]];
      for (const [fins, up] of groups                             ) {
        if (!fins.length) continue;
        const nm = side !== 0 ? (side < 0 ? 'left' : 'right') + ' fin' : up > 0 ? 'fin' : 'lower fin';
        chain(nm, 'y', fins, (P) => -up * P.at[2], (r) => { const f = panelOf(ps[fins[0]]), h = f && f.c > 0 ? f.S / f.c : 1; return r[0] - RULE.finArm * h; }, []);
        structs[structs.length - 1].down = up < 0;
      }
    }
    /* the strength at each station */
    for (const s of structs) {
      const wing = s.name.indexOf('wing') >= 0;
      for (const st of s.stations) {
        let Mu = 0, Md = 0;
        for (const i of st.out) {
          const P = ps[i], f = panelOf(P), r = s.axis === 'z' ? Math.abs(P.at[1]) : s.down ? P.at[2] : -P.at[2], arm = s.centre ? s.r[0] : r - st.r;
          if (!f || !(arm > 0)) continue;
          /* the wing: its panels' force in the pull, less their own weight at that pull (up n1, down 0.4 n1); a tail half or
             the fin: its greatest lift at V_A, either way */
          if (wing) { Mu += (up[i] - n1 * (P.mass || 0) * G) * arm; Md += (down[i] + RULE.neg * n1 * (P.mass || 0) * G) * arm; }
          else { Mu += qA * f.S * RULE.clTail * arm; Md -= qA * f.S * RULE.clTail * arm; }
        }
        st.limUp = Math.max(1, Mu); st.limDown = Math.max(1, -Md);
      }
    }
    pl = { structs, n1, VA, mtow, Vpull: designV[0], Vpush: designV[1] };
    PLANS.set(mark, pl);
    return pl;
  }

  /* What each structure carries now, and whether it bends or breaks. */
  const C9 = new Float64Array(9), FR = [0, 0, 0];
  /* the acceleration a point r of the body feels (all but its weight: what an accelerometer there reads), body axes, at the
     last reckoning: the forces on it over its mass at the centre, and the turning's alpha x r + w x (w x r), alpha from
     its moments (the same reckoning its parts' forces were kept from, wings.ts pf) */
  function feltNow(b     , rx        , ry        , rz        , o          )       {
    const Gm = b.Ixx * b.Izz - b.Ixz * b.Ixz;
    const ax = (b.Izz * b.Mx + b.Ixz * b.Mz) / Gm, ay = b.My / b.Iyy, az = (b.Ixz * b.Mx + b.Ixx * b.Mz) / Gm;
    const p = b.p, q = b.q, r = b.r, cx = q * rz - r * ry, cy = r * rx - p * rz, cz = p * ry - q * rx;
    o[0] = b.Fx / b.m + ay * rz - az * ry + q * cz - r * cy;
    o[1] = b.Fy / b.m + az * rx - ax * rz + r * cx - p * cz;
    o[2] = b.Fz / b.m + ax * ry - ay * rx + p * cy - q * cx;
  }
  function check(sim     , rec     )       {
    const b = rec.b, af = b.af, ps = af.parts;
    if (!b.pf || b.pf.length !== 3 * ps.length) { b.pf = new Float64Array(3 * ps.length); rec.strength = null; return; }
    const plan = planOf(rec.mark, af);
    /* (each aeroplane's own: which of its stations have bent and broken) */
    const S = rec.strength || (rec.strength = { t: 0, structs: plan.structs.map((s) => ({ name: s.name, ratio: 0, most: 0, M: 0, at: 0, bent: s.stations.map(() => false), broke: s.stations.map(() => false) })) });
    S.t = sim.time || 0;
    /* the loads pressed on it now, in the body's axes, each on its nearest panel */
    const pressed = new Map                  ();
    if (b.loads && b.loads.length) {
      W.dcm(b, C9);
      const t = sim.time || 0;
      for (const a of b.loads) {
        if (!(t >= a.t0 && t < a.t1)) continue;
        let fx = a.f[0], fy = a.f[1], fz = a.f[2];
        if (a.earth) { const fn = -fy, fe = fx, fd = -fz; fx = C9[0] * fn + C9[3] * fe + C9[6] * fd; fy = C9[1] * fn + C9[4] * fe + C9[7] * fd; fz = C9[2] * fn + C9[5] * fe + C9[8] * fd; }
        let best = -1, bd = 1.5;
        for (const s of plan.structs) for (const i of s.parts) { const P = ps[i], d = Math.hypot(P.at[0] - a.at[0], P.at[1] - a.at[1], P.at[2] - a.at[2]); if (d < bd) { bd = d; best = i; } }
        if (best >= 0) { const q = pressed.get(best) || [0, 0, 0]; q[0] += fx; q[1] += fy; q[2] += fz; pressed.set(best, q); }
      }
    }
    for (let k = 0; k < plan.structs.length; k++) {
      const s = plan.structs[k], out = S.structs[k];
      let worst = 0, wM = 0, wSt                 = null;
      for (let j = 0; j < s.stations.length; j++) {
        const st = s.stations[j];
        if (out.broke[j]) continue;
        let M = 0;
        for (const i of st.out) {
          if (b.gone && b.gone[i]) continue;
          const P = ps[i], r = s.axis === 'z' ? Math.abs(P.at[1]) : s.down ? P.at[2] : -P.at[2], arm = s.centre ? s.r[0] : r - st.r;
          if (!(arm > 0)) continue;
          feltNow(b, P.at[0] - b.cgx, P.at[1] - b.cgy, P.at[2] - b.cgz, FR);
          const q = pressed.get(i), m = P.mass || 0;
          /* the force square to it, up (z) or to the right (y): its air's and what is pressed on it, less its mass times what
             that point feels (body axes, z down) */
          const F = s.axis === 'z' ? -(b.pf[3 * i + 2] + (q ? q[2] : 0) - m * FR[2]) : (b.pf[3 * i + 1] + (q ? q[1] : 0) - m * FR[1]);
          M += F * arm;
        }
        /* (Brought down 7.363) what a fire has left of the structure there: the hotter of the two panels either side of the
           station (b.heat, C, kept by whatever burns: wings-struck.ts), its alloy's strength at that heat (airframe.ts hotK) */
        const k = hotAt(b, s, j), ratio = M >= 0 ? M / (st.limUp * k) : -M / (st.limDown * k);
        if (ratio > worst) { worst = ratio; wM = M; wSt = st; }
        if (ratio > 1 && !out.bent[j]) {
          out.bent[j] = true;
          rec.book.push({ t: sim.time || 0, what: 'bent', part: s.name, at: st.r, M, limit: M >= 0 ? st.limUp : -st.limDown });
          if (sim.log) sim.log('THE ' + String(rec.mark).toUpperCase(), rec.id + ': its ' + s.name + ' bent ' + st.r.toFixed(2) + ' m out (' + (ratio * 100).toFixed(0) + ' % of its limit load).');
        }
        if (ratio > RULE.safety) {
          for (let j2 = 0; j2 < s.stations.length; j2++) if (s.stations[j2].r >= st.r) out.broke[j2] = true;
          const mp = W.breakOff(b, st.rides.length ? st.out.concat(st.rides) : st.out);
          rec.book.push({ t: sim.time || 0, what: 'broke', part: s.name, at: st.r, M, limit: M >= 0 ? st.limUp : -st.limDown, mass: mp });
          if (sim.log) sim.log('THE ' + String(rec.mark).toUpperCase(), rec.id + ': its ' + s.name + ' broke off ' + st.r.toFixed(2) + ' m out (' + (ratio * 100).toFixed(0) + ' % of its limit load).');
          break;
        }
      }
      out.ratio = worst; out.M = wM; out.at = wSt ? wSt.r : 0;
      if (worst > out.most) out.most = worst;
    }
  }
  /* (every aircraft) each body of parts the battle flies: its aeroplanes (planes.ts) and its airborne radar aircraft
     (aew.ts), each with a book of what befell it */
  function holders(sim     )        {
    const out        = [];
    for (const r of sim.planes || []) out.push(r);
    for (const r of sim.aew || []) { if (!r.book) r.book = []; out.push(r); }
    /* (Brought down 7.363) and the transports flying a drop (paratroopers.ts: each one's crew record holds its body) */
    const A = sim.airborne;
    if (A && A.aircraft) for (const ac of A.aircraft) { const w = ac.w; if (w && w.b) { if (!w.book) w.book = []; out.push(w); } }
    return out;
  }
  /* (Brought down 7.363) the share of its strength a structure keeps at station j, by the heat in the panels either side of
     it */
  function hotAt(b     , s           , j        )         {
    const H = b.heat, AF = root.CinderAirframe;
    if (!H || !AF || !AF.hotK) return 1;
    const i0 = s.parts[j], i1 = j > 0 ? s.parts[j - 1] : i0, T = Math.max(H[i0] || 0, H[i1] || 0);
    return AF.hotK(T);
  }
  /* Its plates (the rules' figures and each station's strength), for the station's readouts and the checks. */
  function figuresOf(rec     )              { return rec && rec.b ? planOf(rec.mark, rec.b.af) : null; }

  const E = root.CinderEngine;
  if (E) E.system({
    name: 'planes.strength', reads: ['planes', 'airborne'], writes: ['planes.parts'], phase: 'end', after: ['planes.fly'],
    when: (sim     ) => ST.on === true && !!((sim.planes && sim.planes.length) || (sim.aew && sim.aew.length) || (sim.airborne && sim.airborne.aircraft && sim.airborne.aircraft.length)),
    run(sim     ) { for (const rec of holders(sim)) if (!rec.gone && !rec.crashed && rec.b) check(sim, rec); },
  });

  root.CinderStrength = { model: ST, RULE, TYPEFIG, planOf, figuresOf, check, holders, n1Of };
  if (typeof module !== 'undefined') module.exports = root.CinderStrength;
})(typeof globalThis !== 'undefined' ? globalThis : this);
