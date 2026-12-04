/* GENERATED from src/inseat.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* inseat.ts (the rotor road, piece 5: In the seat): a helicopter's crew are the battle's soldiers, in their seats, and the
   pilot flies by what his wounds leave him.

   A crewman was a record on his aircraft (rotors.ts h.crew: a role, a number for how hurt, whether out): a round through
   the cockpit added its energy over 1,400 to the number, he was out at one, and until then he flew as well as ever. A
   vehicle's crew have been the battle's soldiers since Aboard 7.37.16 (crewmen.ts); an aircraft's are made the same way
   here, one model of a man:

     HIS SOLDIER   each seat's man a soldier of the battle (sim.newInfantry), the man rotorCrewOut made of him at a crash
                   (Every man aboard 7.109: the same squad, the same dress and the same seed), made now when the aircraft
                   is, and seated in it as a vehicle's crewman is (alive false, kept off the field, with it wherever it
                   goes). He bleeds in his seat by the battle's wound model (wounds.js, medical.js: the vessel, its rate,
                   its clot, the shock), and is out when the battle says he is unconscious or worse.
     HIS WOUNDS    a round through the cockpit (rotors.ts, after its glass, its skin and the plates where there are plates)
                   meets the man in the seat it is heading for at the height it reaches him: over his seat's pan his head
                   above 0.62 m, his chest above 0.3 (an arm, a hand's breadth or more to the side), his belly above 0.05,
                   his legs below (EST: a seated man, his eye 0.8 m over the pan). What it does there is the battle's own
                   rule for a round in a man (wounds.js applyProjectileHit: the share of its energy that region takes, a
                   severity of that over 900 J). A burst in the cockpit is a blast on him.
     HIS HANDS     the pilot flying has the cyclic in his right hand and the collective in his left: an arm's injury
                   (injuries.js limbs, 0 to 1) makes its hand shake more (three times as much at its worst), answer later
                   (half as late again) and correct less (half as hard); the blood he has lost slows his hands and his
                   judgement of distance and height (by twice what he has lost: EST). rotor-pilot.ts and flight.ts read
                   them through h.hurtHands; unhurt, every factor is one and he flies exactly as before.
     THE CONTROLS  when the man flying is out, the other pilot takes the controls once he knows it, in his own time (EST
                   3 s untrained, 1 s the best); until then, and for good if there is nobody left to take them, nobody
                   flies it: the collective stays where the last hand left it and the cyclic holds the attitude it had
                   (the stability augmentation of every type here, EST), so it goes on where its speed, its power and the
                   air take it until it meets the ground. Until now every crewman but the engineer counted as a pilot:
                   an H-60 whose pilots were both out flew on with its door gunner at the controls, and one with
                   nobody but its engineer left fell out of the sky by rule.

   S.rotorSeatModel off: no soldier is made, and everything is as it was. Deterministic: the battle's own wounds and its
   maths kit; no dice. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;

  const SEAT      = Sim.rotorSeatModel || (Sim.rotorSeatModel = {});
  if (SEAT.on === undefined) SEAT.on = true;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('rotorSeatModel')) L.push('rotorSeatModel');
  }
  Object.assign(SEAT, {
    /* a seated man by height over his seat's pan (m), his eye over it (EST) */
    body: { head: .62, chest: .3, belly: .05, arm: .18, eye: .8 },
    /* how long the other pilot takes to know and take the controls (s), untrained and the best (EST) */
    takeover: [3, 1],
    /* a hand's loss by its arm's injury: on its tremor, its lag and its gain; the blood lost on the hands and the read (EST) */
    hurt: { shake: 3, lag: 1.5, gain: .5, blood: 2 },
    stats: { made: 0, wounds: 0, takeovers: 0, unflown: 0 },
  });
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const lerp = (a        , b        , t        ) => a + (b - a) * t;
  const on = () => SEAT.on === true;
  const PILOT                          = { commander: true, pilot: true, operator: true };
  const AIR                          = { ENROUTE: true, APPROACH: true, HOVER: true, HOLDING: true, LIFTING: true, ORBIT: true, ATTACK: true, CLEAR: true, GO: true, DEPLOY: true };
  /* who flies it: a transport's pilot (the second seat), a gunship's pilot (the first) */
  function flierOf(h     )         { return h.type && h.type.role === 'gunship' ? 0 : 1; }
  function soldierOf(sim     , c     )      { return c && c.unit != null && sim.unitById ? sim.unitById(c.unit) : null; }
  /* his body can still fly: alive, conscious (medical.js), not out of the fight */
  function able(sim     , u     )          {
    if (!u || u.dead || u.incapacitated) return false;
    return sim.conscious ? !!sim.conscious(u) : true;
  }

  /* ---- his soldier, seated ------------------------------------------------------------------------------------------- */

  function seat(sim     , h     )       {
    const key = h.callsign + ' CREW';
    if (sim.squads && !sim.squads.some((q     ) => q.key === key))
      sim.squads.push({ key, team: h.team, type: 'ASSAULT', initial: h.crew.length, index: sim.squads.filter((q     ) => q.team === h.team).length, aggression: .6, flankSign: 1, vehicleCrew: true, aircrewOf: h.id, noMerge: true, campaignName: 'the crew of ' + h.callsign });
    const s0 = (parseInt(String(h.id).replace(/\D+/g, ''), 10) || 0);
    h.crew.forEach((c     , i        ) => {
      if (c.unit != null || !sim.newInfantry) return;
      const u = sim.newInfantry(h.team, 'RIFLE', key, { x: h.x, y: h.y });
      if (!u) return;
      c.unit = u.id;
      /* (the man rotorCrewOut made of him at a crash: the same dress and seed) */
      if (h.team === 0 && sim.tradeDress) sim.tradeDress(u, 'aircrew', 'RIFLE', 700 + s0 * 8 + i, { lead: i === 0, name: 'the crew of ' + h.callsign });
      u.rotorCrewOf = h.id; u.crewRole = c.role; u.rotorSeated = h.id;
      u.alive = false; u.editorRemoved = true; u.path = []; u.goal = null; u.x = h.x; u.y = h.y;
      u.intent = (PILOT[c.role] ? 'Flying ' : 'Aboard ') + h.callsign;
      SEAT.stats.made++;
    });
    if (h.flyingSeat == null) h.flyingSeat = flierOf(h);
  }

  /* ---- his wounds: a round through the cockpit meets him where it reaches him ----------------------------------------- */

  /* `at` the round's point in the aircraft's own frame ({x, y, z}, z over its base), `E` its energy left (J), `he` a burst */
  P.rotorWoundCrew = function (h     , who        , at     , E        , he         , p     )          {
    const c = h.crew[who], u = soldierOf(this, c);
    if (!on() || !u || u.dead) return false;
    const B = SEAT.body, pan = (c.seat ? c.seat[2] : 1.6) - B.eye, zs = at.z - pan, side = Math.abs(at.y - (c.seat ? c.seat[1] : 0));
    const region = zs > B.head ? 'brain' : zs > B.chest ? (side > B.arm ? 'arms' : 'chest') : zs > B.belly ? 'abdomen' : 'legs';
    if (he) { if (this.addWound) this.addWound(u, region, clamp(1.2 * (p && p.blastScale || 1), .2, 2), 'blast', 0, p && p.owner); }
    else if (this.applyProjectileHit) this.applyProjectileHit(u, { energy: E, owner: p && p.owner, hitRegion: region });
    SEAT.stats.wounds++;
    mirror(this, h, c, u);
    return true;
  };
  /* the record says what the man is: out when his body is (unconscious, incapacitated or dead) */
  function mirror(sim     , h     , c     , u     )       {
    const v = u.vitals || {}, wasOut = c.out;
    c.hurt = u.dead ? 2 : u.incapacitated ? 1 : clamp(1 - (v.blood ?? 1), 0, .99);
    c.out = !able(sim, u);
    if (c.out && !wasOut) {
      if (sim.rotorSay) sim.rotorSay(h, 'The ' + c.role + ' is hit' + (u.dead ? ' and killed.' : ' and is out.'));
      controls(sim, h);
    }
  }

  /* ---- the controls ------------------------------------------------------------------------------------------------ */

  /* The man flying is out: the other pilot takes the controls in his own time, or nobody does. */
  function controls(sim     , h     )       {
    const f = h.flyingSeat ?? flierOf(h), c = h.crew[f];
    if (c && !c.out) return;
    const other = h.crew.findIndex((x     , i        ) => i !== f && PILOT[x.role] && !x.out);
    h.handsOff = true;
    if (other >= 0) {
      const sk = clamp(h.skill ?? .75, 0, 1);
      h.takeoverAt = sim.time + lerp(SEAT.takeover[0], SEAT.takeover[1], sk); h.takeoverBy = other;
    } else { h.takeoverAt = null; h.takeoverBy = null; }
    SEAT.stats.unflown++;
  }
  P.rotorControls = function (h     ) { controls(this, h); };

  /* ---- his hands by his wounds -------------------------------------------------------------------------------------- */

  function hands(sim     , h     )       {
    const c = h.crew[h.flyingSeat ?? flierOf(h)], u = soldierOf(sim, c);
    if (!u || h.handsOff) { h.hurtHands = undefined; return; }
    const I = u.injury && u.injury.limbs, v = u.vitals || {}, H = SEAT.hurt;
    const rA = I ? clamp(I.rArm || 0, 0, 1) : 0, lA = I ? clamp(I.lArm || 0, 0, 1) : 0, lost = clamp(1 - (v.blood ?? 1), 0, 1);
    if (!rA && !lA && !lost) { h.hurtHands = undefined; return; }
    h.hurtHands = {
      /* the cyclic, his right hand */
      shake: (1 + H.shake * rA) * (1 + H.blood * lost), gain: (1 - H.gain * rA) / (1 + H.blood * lost),
      /* the collective, his left */
      colLag: (1 + H.lag * lA) * (1 + H.blood * lost), colGain: (1 - H.gain * lA) / (1 + H.blood * lost), colShake: (1 + H.shake * lA) * (1 + H.blood * lost),
      /* his judgement of distance and height */
      read: 1 + H.blood * lost,
    };
  }

  /* ---- nobody flying it -------------------------------------------------------------------------------------------- */

  /* The collective where the last hand left it, the cyclic holding the attitude it had: flown by nobody, it goes on as its
     speed, its power and the air take it, and meets the ground as it meets it. */
  P.rotorUnflown = function (h     , dt        )          {
    const FL = root.CinderFlight, RP = root.CinderRotorPilot;
    if (!FL || !FL.rotorStep || !h.fm || h.fm.owner !== h || !AIR[h.state]) return false;
    const F = h.fm, air = RP && RP.windAt ? RP.windAt(this, F, this.time) : null;
    FL.rotorStep(this, h, { vx: F.vx, vy: F.vy, vz: F.vz, yaw: null, air, col: h.hand ? h.hand.col : undefined }, dt);
    h.x = F.x; h.y = F.y; h.h = F.z - (this.heightAt ? this.heightAt(F.x, F.y) : 0); h.speed = Math.hypot(F.vx, F.vy); h.vz = F.vz;
    if (F.touch && RP && RP.touchdown) { if (RP.touchdown(this, h, F) !== 'crash') { h.state = 'LANDED'; h.speed = 0; } }
    return true;
  };

  /* ---- each step ---------------------------------------------------------------------------------------------------- */

  function step(sim     )       {
    for (const h of sim.rotors || []) {
      if (h.state === 'GONE' || h.state === 'DOWN' || !h.crew) continue;
      seat(sim, h);
      for (const c of h.crew) {
        const u = soldierOf(sim, c);
        if (!u || u.rotorSeated !== h.id) continue;
        u.x = h.x; u.y = h.y;
        mirror(sim, h, c, u);
      }
      /* the other pilot takes the controls when he knows */
      if (h.handsOff && h.takeoverAt != null && sim.time >= h.takeoverAt) {
        const c = h.crew[h.takeoverBy];
        if (c && !c.out) {
          h.flyingSeat = h.takeoverBy; h.handsOff = false; h.takeoverAt = null; h.takeoverBy = null; SEAT.stats.takeovers++;
          if (sim.rotorSay) sim.rotorSay(h, 'The ' + c.role + ' has the controls.');
        } else controls(sim, h);
      }
      hands(sim, h);
    }
  }
  const E = root.CinderEngine;
  if (E) E.system({
    name: 'rotors.seat',
    reads: ['rotors', 'units.body'], writes: ['units', 'rotors'],
    phase: 'end', after: ['rotors.fly'],
    when: (sim     ) => on() && !!sim.rotors && sim.rotors.length > 0,
    run(sim     ) { step(sim); },
  });

  root.CinderInSeat = { SEAT, seat, hands, controls, flierOf, able };
  if (typeof module !== 'undefined') module.exports = root.CinderInSeat;
})(typeof globalThis !== 'undefined' ? globalThis : this);
