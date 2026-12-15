/* GENERATED from src/crewmen.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Aboard 7.37.16 — a vehicle's crew are the battle's soldiers.

   A crewman was a record on his vehicle (armor.js v.crew): a name, a station and a condition the damage model moved
   between Able, Wounded, Unconscious and Dead by a number. A passenger was already more: the seat held the soldier who
   got in (embark.js), and the man who got out was that man. The crew are made the same way here, one model of a man:

     HIS SOLDIER   each station's man is a soldier of the battle (sim.newInfantry), seated at his station as embark.js
                   seats a passenger (and each seat the vehicle came with holds its soldier from the start: boarding.js
                   seatSoldier, which made him only at the door). A crewman is seated as a passenger is (alive false,
                   kept off the field, mounted on his vehicle), with the record's person
                   for his own (so his name, face, body and talent are the crewman's). When he gets out (armor.js
                   dismountCrew) it is that soldier who stands beside the hull, with what happened to him inside; a dead
                   man's body stays in the hull, where it was (armor.js made a living rifleman of whoever it was given).
     HIS KIT       what his army issues its vehicle crews (CREW_KIT below, by army and the battle's era), and it is what
                   protects him: a modern crewman's helmet a little against fragments, a tanker's padded helmet or a
                   1944 side cap nothing, and no plate on a man who sits in armour. The drawing reads the same (gl-world.js
                   dressOf: coveralls, gloves, the helmet). A gun truck's or a lorry's crew wear their army's field kit.
     HIS WOUNDS    a hit the damage model gives a man aboard (armor.js injureCrew, which every station and seat hit goes
                   through) is a wound on his soldier at once, on the part of him the hit can reach (above the rim for a
                   man up in his hatch; anywhere for a man inside, where it is fragments and spall: EST shares), its
                   severity the same rule embark.js used when a passenger got out with it. So he bleeds aboard, as the
                   battle's wound model bleeds any man (wounds.js, medical.js: the vessel it opened, its rate, its clot),
                   and loses consciousness and dies of it in his seat.
     HIS SEAT      while he is aboard, being knocked out or killed is his seat's (the record goes Unconscious or Dead and
                   the crew's stations are filled again by crew.js, as for any loss); the ground's way (a body thrown
                   down where he is, the men within 14 m losing heart) is not for a man inside a hull. A man out from
                   loss of blood does not come round on the concussion clock.
     HIS CARE      the battle's first aid (medical.js careTier, applyCare and its tiers' times and supplies), aboard: a man
                   who can, does his own dressing first (not the driver while it moves, nor a man on a gun that is
                   firing); out of a fight a free mate does it for one who cannot (a passenger first, then the loader,
                   the commander, the gunner; never the driver while it moves), in the tier's time, half as long again
                   on a rough ride. A crewman tending a man is off his gun while he does.

   Off (S.crewMenModel.on = false) no soldier is made, and everything is as it was. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const clamp = (x        , a        , b        ) => x < a ? a : x > b ? b : x;

  const CM      = S.crewMenModel = {
    on: true,
    /* the part of him a hit reaches (shares), up in his hatch and inside the armour (EST) */
    region: {
      out: [['brain', 0.2], ['chest', 0.32], ['arms', 0.3], ['abdomen', 0.1], ['legs', 0.08]],
      in: [['brain', 0.06], ['chest', 0.24], ['abdomen', 0.16], ['arms', 0.24], ['legs', 0.3]],
    },
    /* a carer's time on a rough ride, as a share of his time */
    rough: 1.5,
    /* (Alive aboard) A RIDER CHECKING HIS RIFLE (hands.js's act 'check'). When: some time after he sits down (settle, s,
       by his name), then again on an average of mean seconds, sooner the more strung up he is (his stress, times
       nerves) and the more careful (his caution, times care); within soon seconds of a contact his vehicle reports (as
       every soldier is drilled to before he may have to get out), and after a hard jolt (the felt force past jolt g off
       its steady value) if he has not looked in the last half minute. Never in a fight, tending a man, or hurt past
       using his hands. Each time from his name and his count, never the battle's dice. EST: soldiers on a long ride
       check their weapons every few minutes, more when they expect to fight. */
    check: { settle: [15, 60], mean: 180, nerves: 1.5, care: 0.6, soon: [1.5, 6], jolt: 0.9, again: 30,
      weapons: /^(RIFLE|CARBINE|DMR|SNIPER|SMG|MARKSMAN)$/ },
    stats: { made: 0, wounds: 0, deaths: 0, out: 0, aid: 0, selfAid: 0, checks: 0 },
  };
  /* (Alive aboard) A SOLDIER ABOARD IS ABLE when the seat he is in has him so: his record not dead or out, his soldier not
     knocked down. hands.js asks it, so that a man in his seat can work his rifle as he could on foot. */
  S.aboardAble = function (sim     , u     )          {
    if (!u || u.dead || u.incapacitated) return false;
    /* (At the consoles 7.106) a man of an aircraft's crew on station (aew-crew.ts), in his seat while it flies */
    if (u.aboardAew != null) { const w = (sim.aew || []).find((x     ) => x && x.id === u.aboardAew); return !!(w && !w.gone && w.crew && w.crew.some((c     ) => c.unit === u.id)); }
    if (u.mounted == null) return false;
    /* (Tailgate 7.58) a man aboard a convoy's truck (sim.transports) is aboard as one in a vehicle is */
    const v = (sim.vehicles || []).find((x     ) => x && x.id === u.mounted) || (sim.transports || []).find((x     ) => x && x.id === u.mounted);
    const c = v && (v.crew || []).find((x     ) => x && x.unitId === u.id && !x.dismounted);
    return !!c && c.condition !== 'Dead' && c.condition !== 'Unconscious';
  };
  function hashU(s        , n        ) {
    let h = 2166136261; const k = s + ':check:' + n;
    for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return ((h >>> 0) + 0.5) / 4294967297;
  }
  /* each rider of v who carries a rifle: whether this is when he checks it */
  P.stepCrewChecks = function (           v     )       {
    const K = CM.check, t = this.time, AB = S.aboardModel, fight = !!(AB && AB.ready && AB.ready(this, v));
    const cue = !!(v.watch && v.watch.cue && t < (v.watch.until || 0));
    for (const c of v.crew || []) {
      if (!c.passenger || c.dismounted || c.climb || c.aid || !(c.condition === 'Able' || c.condition === 'Wounded')) continue;
      const u = soldierOf(this, c);
      if (!u || u.mounted !== v.id || u.hands || !K.weapons.test(String(u.weapon || ''))) continue;
      const key = String(c.nameKey ?? c.name ?? u.id), ck = c.checks || (c.checks = { n: 0, next: null, cue: false, last: -1e9 });
      if (ck.next == null) ck.next = t + K.settle[0] + (K.settle[1] - K.settle[0]) * hashU(key, 0);
      /* a contact reported: soon, once for it */
      if (cue && !ck.cue) ck.next = Math.min(ck.next, t + K.soon[0] + (K.soon[1] - K.soon[0]) * hashU(key, 1000 + ck.n));
      ck.cue = cue;
      /* a hard jolt: is the magazine still in? */
      const R = c.ride;
      if (R && R.fu != null && Math.abs(R.fu - (R.mu || 9.81)) > K.jolt * 9.81 && t - ck.last > K.again) ck.next = Math.min(ck.next, t + 0.4);
      if (t < ck.next || fight) continue;
      if ((c.injury || 0) > 0.5) { ck.next = t + 30; continue; }
      if (this.handsStart && this.handsStart(u, 'check') > 0) { ck.last = t; CM.stats.checks++; }
      ck.n++;
      const p = c.traits || u.person && u.person.traits || {}, stress = Math.max(c.stress || 0, u.stress || 0, u.suppression || 0);
      const mean = K.mean / (1 + K.nerves * stress + K.care * (p.caution ?? .5));
      ck.next = t + mean * -Math.log(hashU(key, ck.n));
    }
  };

  /* WHAT CREWS WEAR (the drawing's and the battle's): by the battle's era and the side's army. head: what is on his head
     (head-style-toynose.js draws it) and what it stops (a helmet's limit J and cover, as factions.js's; null nothing);
     coverall: the coveralls' colour (null: his own field jacket and trousers); camo: printed in his army's pattern;
     gloves: his share who wear them. EST, after the kinds of crews these armies echo:
       1944     the US tankers' fibre and leather tank helmet over herringbone coveralls; the German black wrap
                uniform and side cap, the headphones over it
       cold     the US combat vehicle crewman's helmet (the "bone dome", its earphones and microphone) and Nomex
                coveralls; the Soviet padded tanker's helmet and black overalls
       modern   the Compact and the Four Valleys: a crewman's helmet and coveralls in their pattern; Zarechye and the
                Basin: the padded helmet, Zarechye's men in dark overalls, the Basin's in what they have; the
                Establishment plain olive */
  const CREW_KIT      = {
    '1944': { 0: { head: 'tanker44', headCol: '#5b4834', helmet: { limit: 60, cover: 0.45 }, coverall: '#5d5b44', camo: false, gloves: 0.4 },
              1: { head: 'sidecap', headCol: '#19191c', helmet: null, coverall: '#1c1c1f', camo: false, gloves: 0.2 } },
    cold:   { 0: { head: 'crewhelm', headCol: '#4c5137', helmet: { limit: 300, cover: 0.5 }, coverall: '#535740', camo: false, gloves: 0.8 },
              1: { head: 'padded', headCol: '#1f2021', helmet: null, coverall: '#232528', camo: false, gloves: 0.3 } },
    modern: { coalition: { head: 'crewhelm', headCol: '#4a4f40', helmet: { limit: 350, cover: 0.5 }, coverall: '#59604b', camo: true, gloves: 1 },
              legion: { head: 'crewhelm', headCol: '#4e5446', helmet: { limit: 350, cover: 0.5 }, coverall: '#5c6250', camo: true, gloves: 0.9 },
              federation: { head: 'padded', headCol: '#26282a', helmet: null, coverall: '#2a2c2a', camo: false, gloves: 0.6 },
              militia: { head: 'padded', headCol: '#2b2a26', helmet: null, coverall: null, camo: false, gloves: 0.2 },
              baseline: { head: 'crewhelm', headCol: '#4f5543', helmet: { limit: 300, cover: 0.5 }, coverall: '#5a6047', camo: false, gloves: 0.7 } },
  };
  CM.kit = CREW_KIT;
  /* An armoured vehicle's crew (a turret's gun: the tanks, carriers, reconnaissance and amphibious fighting vehicles),
     not a gun truck's, a utility vehicle's, an amphibian tractor's or a lorry's. */
  function armourCrew(cls     )          { return !!(cls && cls.guns && cls.guns.length); }
  P.crewKitOf = function (           v     )      {
    const cls = this.vehicleClass ? this.vehicleClass(v) : null;
    if (!armourCrew(cls)) return null;
    const D = this.landingDoctrine ? this.landingDoctrine() : null, era = D && D.era;
    if (era === '1944' || era === 'cold') return CREW_KIT[era][v.team ? 1 : 0];
    const f = this.factionKey ? this.factionKey(v.team) : 'coalition';
    return CREW_KIT.modern[f] || CREW_KIT.modern.baseline;
  };
  /* Which vehicles carry soldiers for crews: those of the battle's fighting and transport classes (a turret, a mount or
     seats), not a rail car, a police car or an airbase's machines (their men are the airbase's own). */
  function crewed(sim     , v     )          {
    if (!v || !v.vehicle || v.editorRemoved || !v.crew || !v.crew.length) return false;
    const cls = sim.vehicleClass ? sim.vehicleClass(v) : null;
    if (!cls || !cls.stations || cls.police || /^rail_/.test(cls.key || '')) return false;
    /* (The fleet) a ship's watch are her crew, whatever she mounts */
    return !!((cls.guns && cls.guns.length) || (cls.mounts && cls.mounts.length) || cls.seats || cls.ship);
  }
  function crewKey(v     )         { return (v.team ? 'RED' : 'BLUE') + ' CREW ' + v.id; }

  /* ---- his soldier ---------------------------------------------------------------------------------------------- */
  P.crewSoldier = function (           v     , c     )      {
    if (!this.newInfantry) return null;
    const key = crewKey(v);
    if (this.squads && !this.squads.some((s     ) => s.key === key))
      this.squads.push({ key, team: v.team, type: 'ASSAULT', initial: (v.crew || []).filter((x     ) => !x.passenger).length,
        index: this.squads.filter((s     ) => s.team === v.team).length, aggression: 0.6, flankSign: 1, vehicleCrew: true, noMerge: true });
    const u = this.newInfantry(v.team, 'RIFLE', key, { x: v.x, y: v.y });
    if (!u) return null;
    /* his person is the crewman's (the record is his person): his name, his face, his body, his talent */
    u.person = c;
    /* his kit: what his army issues its vehicle crews */
    const K = this.crewKitOf(v);
    if (K) {
      u.armour = K.helmet ? { helmet: { limit: K.helmet.limit, cover: K.helmet.cover } } : null;
      u.headgear = K.head;
      u.crewDress = { coverall: K.coverall, camo: K.camo, gloves: K.gloves, headCol: K.headCol };
      u.nightSight = false;
    }
    u.kitRole = 'crew';
    /* (Through the glass 7.345) his binoculars, if his army issues a pair for his station (attach.ts issueBinos) */
    u.binos = this.issueBinos ? this.issueBinos(u, c.station) || null : null;
    /* seated at his station, as a passenger is (embark.js takeSeat) */
    u.alive = false; u.editorRemoved = true; u.mounted = v.id; u.crewOf = v.id; u.seat = null;
    u.path = []; u.goal = null; u.x = v.x; u.y = v.y;
    u.intent = 'Crew of the ' + ((this.vehicleClass && this.vehicleClass(v).name) || 'vehicle') + ': ' + String(c.station).toLowerCase();
    c.unitId = u.id;
    CM.stats.made++;
    if (SIM.menMoved) SIM.menMoved();
    return u;
  };
  function soldierOf(sim     , c     )      {
    if (!c || c.unitId == null || !sim.unitById) return null;
    return sim.unitById(c.unitId) || null;
  }
  function recordOf(sim     , u     )      {
    if (!u || u.mounted == null) return null;
    for (const v of sim.vehicles || []) if (v.id === u.mounted) {
      for (const c of v.crew || []) if (c.unitId === u.id && !c.dismounted) return { v, c };
      return null;
    }
    return null;
  }
  CM.soldierOf = soldierOf;

  /* ---- his wounds: a hit aboard is a wound on him at once ------------------------------------------------------- */
  const injure0 = P.injureCrew;
  if (injure0) P.injureCrew = function (           v     , index        , severity        , cause        , record     )      {
    const c = v && v.crew && v.crew[index];
    const u0 = CM.on && c && severity > 0 ? soldierOf(this, c) : null;
    /* armor.js's small steps: a wounded man's record worsening a little each step ("nobody is dressing them"), which his
       soldier's own bleeding now is (medical.js: a vessel's rate, its clot, what is done for it); and a burning
       compartment's, which add up to burns on him a tenth of a severity at a time */
    if (u0 && !u0.dead && u0.mounted === v.id && severity < 0.01) {
      if (cause !== 'fire in the compartment') return;
      c._burn = (c._burn || 0) + severity;
      if (c._burn < 0.1) return injure0.call(this, v, index, severity, cause, record);
      severity = c._burn; c._burn = 0;
    }
    const r = injure0.call(this, v, index, severity, cause, record);
    if (!CM.on || !c || !(severity > 0)) return r;
    const u = soldierOf(this, c);
    if (!u || u.dead || u.mounted !== v.id || !this.addWound) return r;
    /* (7.310) a round that met him where he stood out of the armour (hatch-shot.js) wounds the part of him it met, by the
       battle's rule for a round in a man (wounds.js: its energy times that part's share, over 900 J), and the wound is
       its shooter's: no dice for the part, and not the lighter hurt of a blow taken inside the hull */
    const struck = c._struck || null, T = c._out ? CM.region.out : CM.region.in;
    let region = struck ? struck.part : T[T.length - 1][0];
    if (!struck) { let x = this.random(); for (const [k, w] of T) { x -= w; if (x <= 0) { region = k; break; } } }
    c.woundsOnSoldier = true;
    CM.stats.wounds++;
    /* (the damage model has counted him wounded or killed already: his soldier's first wound is not counted again) */
    const cs = this.casualtyStats, w0 = cs ? cs.wounded : 0;
    if (struck) this.addWound(u, region, severity, 'projectile', struck.energy, struck.owner ?? null);
    else this.addWound(u, region, clamp(severity * 0.7, 0.1, 1.2), cause || 'hit in the vehicle', 0, null);
    if (cs) cs.wounded = w0;
    /* killed outright by the damage model: the man is dead in his seat (its numbers already counted him) */
    if (c.condition === 'Dead' && !u.dead) { u.dead = true; u.incapacitated = false; u.hp = 0; u.intent = 'Killed in the vehicle: ' + (cause || 'hit'); }
    return r;
  };
  /* (a passenger whose wound was put on him aboard does not get it again at the door: embark.js restoreRider) */
  const restore0 = P.restoreRider;
  if (restore0) P.restoreRider = function (           v     , o     , i        , reason        )      {
    if (!CM.on || !o || !o.woundsOnSoldier) return restore0.call(this, v, o, i, reason);
    const u = soldierOf(this, o), inj = o.injury;
    if (u && u.incapacitated && o.condition === 'Unconscious') { u.incapacitated = false; if (this.casualtyStats) this.casualtyStats.incapacitated--; }
    o.injury = 0;
    try { return restore0.call(this, v, o, i, reason); } finally { o.injury = inj; }
  };

  /* ---- his seat: knocked out or killed aboard ------------------------------------------------------------------- */
  const incap0 = P.incapacitate;
  P.incapacitate = function (           u     , dead         , reason        )      {
    const R = CM.on && u && u.mounted != null ? recordOf(this, u) : null;
    if (!R) return incap0.apply(this, arguments       );
    if (u.dead) return;
    const { v, c } = R, who = c.name || 'A crewman';
    if (dead) {
      u.dead = true; u.incapacitated = false; u.hp = 0; u.intent = 'Killed in the vehicle: ' + reason;
      if (c.condition !== 'Dead') {
        c.condition = 'Dead'; c.cause = reason; c.injury = 2; CM.stats.deaths++;
        if (this.casualtyStats) this.casualtyStats.killed++;
        this.log('ARMOR / CREW', who + ' (' + c.station + ') died of his wounds: ' + reason + '.');
        v.crewSwapAt = this.time + 3;
      }
    } else if (!u.incapacitated) {
      u.incapacitated = true; u.intent = 'Out in the vehicle: ' + reason;
      if (this.casualtyStats) this.casualtyStats.incapacitated++;
      if (c.condition !== 'Dead') {
        if (c.condition !== 'Unconscious') this.log('ARMOR / CREW', who + ' (' + c.station + ') lost consciousness: ' + reason + '.');
        c.condition = 'Unconscious'; c.cause = reason; c.bled = true; c.stunUntil = 1e9; CM.stats.out++;
        v.crewSwapAt = this.time + 3;
      }
    }
    for (const o of v.crew || []) if (o !== c && o.condition !== 'Dead') o.stress = clamp((o.stress || 0) + 0.35, 0, 1);
  };

  /* ---- getting out: his soldier, not a new man ------------------------------------------------------------------ */
  const dismount0 = P.dismountCrew;
  if (dismount0) P.dismountCrew = function (           v     , c     , reason        )      {
    if (!CM.on || !c || c.passenger || c.unitId == null) return dismount0.call(this, v, c, reason);
    const u = soldierOf(this, c);
    if (!u || u.mounted !== v.id) return dismount0.call(this, v, c, reason);
    c.dismounted = true;
    /* a dead man's body stays with the hull */
    if (c.condition === 'Dead' || u.dead) { if (!u.dead) { u.dead = true; u.hp = 0; } return null; }
    const key = crewKey(v);
    if (this.squads && !this.squads.some((s     ) => s.key === key))
      this.squads.push({ key, team: v.team, type: 'ASSAULT', initial: 3, index: this.squads.filter((s     ) => s.team === v.team).length, aggression: 0.6, flankSign: 1 });
    /* beside the hull, as armor.js put a crewman out */
    const w = (this.map && this.map.w) || 50, h = (this.map && this.map.h) || 40, DM = root.CinderDMath;
    let p = { x: clamp(v.x + DM.cos(this.random() * Math.PI * 2) * 3.2, 3, w - 3), y: clamp(v.y + DM.sin(this.random() * Math.PI * 2) * 3.2, 3, h - 3) };
    for (let tries = 0; this.blocked && this.blocked(p.x, p.y, 0.3) && tries < 8; tries++)
      p = { x: clamp(v.x + (this.random() - 0.5) * 7, 3, w - 3), y: clamp(v.y + (this.random() - 0.5) * 7, 3, h - 3) };
    u.x = p.x; u.y = p.y;
    if (this.markPlaced) this.markPlaced(u);
    u._vx = 0; u._vy = 0; u._lx = u.x; u._ly = u.y;
    u.alive = true; u.editorRemoved = false; u.mounted = null; u.crewOf = null;
    u.path = []; u.goal = null; u.posture = 'prone'; u.seen = []; u.suppression = 1; u.role = 'RIFLE';
    u.intent = 'Dismounted crew: clear of the vehicle';
    if (SIM.menMoved) SIM.menMoved();
    /* out cold aboard: the ground's way now (his ragdoll, his mates' sight of him) */
    if (c.condition === 'Unconscious' || u.incapacitated) {
      if (u.incapacitated) { u.incapacitated = false; if (this.casualtyStats) this.casualtyStats.incapacitated--; }
      this.incapacitate(u, false, 'Pulled out of the vehicle unconscious');
    }
    this.log('ARMOR / CREW', (c.name || 'A crewman') + ' dismounted: ' + reason + '.');
    return u;
  };

  /* ---- his care, aboard ----------------------------------------------------------------------------------------- */
  const PRIOR      = { Loader: 1, Commander: 2, Gunner: 3, Driver: 4 };
  function moving(v     )          { return !!(v.chd ? Math.abs(v.chd.kmh) > 3 : v.path && v.path.length); }
  /* a man on a gun that has fired in the last two seconds */
  function onGun(sim     , v     , c     )          {
    for (const m of v.mounts || []) if (m.station === c.station && sim.time - (m.shotAt ?? -99) < 2) return true;
    return c.station === 'Gunner' && sim.time - (v.shotAt ?? -99) < 2;
  }
  P.stepCrewAid = function (           v     , dt        )       {
    const CARE = S.medicalModel && S.medicalModel.care;
    if (!CARE || !this.careTier || !this.applyCare) return;
    const AB = S.aboardModel, fight = AB && AB.ready ? AB.ready(this, v) : false, rough = (c     ) => c.ride && c.ride.rough ? CM.rough : 1;
    const men = (v.crew || []).filter((c     ) => !c.dismounted && c.unitId != null);
    /* the work under way: done, or given up */
    for (const c of men) {
      const A = c.aid;
      if (!A) continue;
      const P0 = A.patient, U = soldierOf(this, P0), me = soldierOf(this, c);
      const bad = !U || U.dead || P0.dismounted || !me || me.dead || me.incapacitated || (A.self ? false : fight && !c.passenger) ||
        (c.station === 'Driver' && moving(v));
      if (bad) { c.aid = null; continue; }
      if (this.time < A.until) continue;
      const wound = A.wound && U.wounds && U.wounds.includes(A.wound) ? A.wound : this.worstWound(U);
      if (wound) {
        this.applyCare(U, A.tier, wound);
        if (!A.self) {
          me.medical = Math.max(0, (me.medical || 0) - 1);
          this.log('MEDICAL', (c.name || 'A crewman') + ' applied a ' + CARE[A.tier].label + ' to ' + (P0.name || 'a crewman') + ' in the vehicle.');
        }
        if (A.self) CM.stats.selfAid++; else CM.stats.aid++;
      }
      c.aid = null;
    }
    /* who needs it, and who does it */
    for (const p of men) {
      const U = soldierOf(this, p);
      if (!U || U.dead || (men.some((c     ) => c.aid && c.aid.patient === p))) continue;
      const w = this.worstWound ? this.worstWound(U) : null;
      if (!w) continue;
      const canSelf = !U.incapacitated && p.condition !== 'Unconscious' && this.conscious && this.conscious(U) &&
        !(p.station === 'Driver' && moving(v)) && !onGun(this, v, p) && !p.aid;
      if (canSelf) {
        const tier = this.careTier('self', U, w);
        if (tier) { p.aid = { patient: p, tier, wound: w, self: true, until: this.time + CARE[tier].seconds * (this.handlingFactor ? this.handlingFactor(U) : 1) * rough(p) }; continue; }
      }
      if (fight) continue;
      let best      = null, bestK = 99;
      for (const c of men) {
        if (c === p || c.aid || !this.crewAble || !this.crewAble(c)) continue;
        const me = soldierOf(this, c);
        if (!me || me.dead || me.incapacitated || (c.station === 'Driver' && moving(v)) || onGun(this, v, c)) continue;
        const k = c.passenger ? 0 : PRIOR[c.station] || 5;
        if (k < bestK) { bestK = k; best = c; }
      }
      if (!best) continue;
      /* (A mate's hands 7.251) a medic's care from his bag, when it is with him (mate-hands.ts) */
      const me = soldierOf(this, best), bag = !S.medicBagWith || S.medicBagWith(this, me);
      const tier = this.careTier(me.weapon === 'MEDIC' && (me.medical || 0) > 0 && bag ? 'medic' : 'buddy', U, w);
      if (tier) best.aid = { patient: p, tier, wound: w, self: false, until: this.time + CARE[tier].seconds * (this.handlingFactor ? this.handlingFactor(me) : 1) * rough(best) };
    }
  };

  /* Every vehicle, a step: its crew's soldiers made where it has none yet, his seat's state kept with his soldier's, and
     the care aboard. */
  P.stepCrewMen = function (           dt        )       {
    if (!CM.on) return;
    for (const v of this.vehicles || []) {
      if (!crewed(this, v) || v.destroyed) continue;
      for (const c of v.crew) {
        if (c.dismounted) continue;
        if (!c.passenger && c.unitId == null && c.condition !== 'Dead') this.crewSoldier(v, c);
        /* a seat the vehicle came with: the soldier sitting in it, from the start (boarding.js seatSoldier made him
           only as he got out), in his army's field kit */
        else if (c.passenger && c.unitId == null && c.condition !== 'Dead' && this.seatSoldier) { this.seatSoldier(v, c); CM.stats.made++; }
        const u = soldierOf(this, c);
        if (!u || u.mounted !== v.id) continue;
        u.x = v.x; u.y = v.y;
        /* the concussion clock's knock-out and its waking, on his soldier (no wound, no count: the record's) */
        if (!c.bled) {
          if (c.condition === 'Unconscious' && !u.incapacitated && !u.dead) u.incapacitated = true;
          else if ((c.condition === 'Able' || c.condition === 'Wounded') && u.incapacitated) u.incapacitated = false;
        }
        if (c.condition === 'Dead' && !u.dead) { u.dead = true; u.incapacitated = false; u.hp = 0; }
      }
      this.stepCrewAid(v, dt);
      /* (Alive aboard) and the riders' rifles */
      this.stepCrewChecks(v);
    }
  };
  /* (mounts.js) a crewman tending a man is not on his gun */
  const crewed0 = P.mountCrewed;
  if (crewed0) P.mountCrewed = function (           v     , mount     )          {
    if (CM.on && mount && this.stationCrew) { const c = this.stationCrew(v, mount.station); if (c && c.aid && !c.aid.self) { mount.intent = mount.label + ': tending a man'; return false; } }
    return crewed0.call(this, v, mount);
  };

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'crew.men',
    reads: ['vehicles', 'vehicles.crew', 'units'], writes: ['units', 'vehicles.crew', 'squads'],
    phase: 'end', after: ['aboard'],
    when: (sim     ) => CM.on && !!(sim.vehicles && sim.vehicles.length),
    run(sim     , dt        ) { sim.stepCrewMen(dt); },
  });
})(typeof window !== 'undefined' ? window : globalThis);
