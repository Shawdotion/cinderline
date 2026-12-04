/* GENERATED from src/raise.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* raise.ts (Raise 7.124): the weapon up, as the battle knows it.

   WHAT WAS WRONG. Nothing in the battle said whether a man's weapon was up. His carry (hands.js S.carryOf) turned to "aim"
   when he took a mark or had just fired, and the drawing then swung the weapon up on a spring of its own (gl-world.js
   motionOf) from that moment; the battle fired whenever his aim clock (weapons.js aimReady) or a direct order said so. So
   a round could leave a rifle drawn pointing at the ground: the man under the player's hand most of all (the carry never
   read his aiming at all, so his gun was drawn low until his first round had gone), and a quick man on a near mark, whose
   aim clock was shorter than the drawing's swing. Filmed for the movement baseline of 2026-11-18, and seen there.

   WHAT IT IS NOW. Each man has `raise`, 0 with the weapon at his carry (the low ready, the patrol carry, wherever the
   carry has it), RAISE.high at the high ready (shouldered, the muzzle a little down, his head up), and 1 on the sights
   (his cheek on the stock). Every step (this system, at the start of the step, before anybody decides to fire) it goes
   towards what his carry asks (S.carryOf: the aim for a mark, a shot just fired or cover he is aiming over; the high
   ready for a room he is going into, or a man under the player's hand who is not aiming; the carry otherwise), on a
   critically damped spring: it starts from rest, gathers, and settles without overshooting, as a man's arms bring a
   weapon up (the drawing's own spring before 7.70 had this shape, and the weapon looked the better for it). The spring is
   as quick as brings it from the carry to within 2% of the sights in RAISE.up seconds times his handling (the factor his
   aim clock is held by: experience.js handlingFactor), and down in RAISE.down. Nothing is dice.

   THE SHOT. A man's shot is refused until his weapon is on the sights (RAISE.ready, hands.js handsGate, where the shot
   already waits for his hands), and the refused shot asks for it: a man the battle tells to fire without a mark of his
   own (a rake, a direct order) brings his weapon up and then fires, rather than waiting for ever; a man at the high ready
   has only its last part to go. His aim clock and the raise run together, so the first round waits for the later of
   them. The player's own shot (possess.js) goes when he pulls the trigger, but from the hip until the weapon is up.

   THE DRAWING reads `raise` (gl-world.js motionOf) in place of its spring: what is drawn is where the battle has the
   weapon, the carry turning into the high ready below RAISE.high and the high ready into the sights above it, so the
   rifle comes up first and the head settles onto the stock last, with no jump between the two.

   EST throughout: from the low ready to the sights about a third of a second for a trained man, under half a second to
   lower it. S.raiseModel.on false: no raise, no gate, the drawing's own spring: 7.69's battle. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const RAISE      = S.raiseModel || (S.raiseModel = {
    on: true,
    up: .35,        // s from the carry to within 2% of the sights, before his handling (EST)
    down: .45,      // s back to within 2% of the carry (EST)
    high: .6,       // the high ready, as a share of the way from the carry to the sights (the drawing's join)
    ready: .98,     // on the sights: an aimed round may go
    ask: .6,        // s a refused shot keeps asking for the weapon up
    /* (Rush 7.132) his hands are busy while his body goes down or comes up (locomotion.js, his body height _ph on its
       way to his posture's): below the kneel they break his fall or push him up, and the weapon stays at his carry;
       between the kneel and standing it comes no higher than the high ready. Counted in the footage (cinder-vids): a
       man rushing onto a knee behind a barrel had his rifle in both hands at the ready through the drop and on the
       barrel 0.33 s and 0.92 s after the knee was down (H3, 24 fps, frames 78-86 and 1388-1410); a man lying with his
       rifle down had it in his shoulder and on the mark 0.60 s later (T5c, 25 fps, 885-900). Before, the raise ran
       through the fall, and a quick man fired before his chest reached the ground. */
    busy: true,
    /* the weapon into the shoulder lying down, elbows planted and the cheek brought down to it, against the raise
       standing or kneeling: T5c's 0.60 s over RAISE.up's 0.35 (one man filmed: a share, not a law) */
    proneK: 1.7,
    stats: { refused: 0, asked: 0 },
  });
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('raiseModel')) L.push('raiseModel'); }
  /* a critically damped spring from rest covers 1 - (1 + w t) e^(-w t) of its way: 98% at w t = 5.83 */
  const K98 = 5.834;

  /* whether this man's weapon is one he raises: a man, with a firearm in his hands */
  function raises(u     )          {
    return !!u && u.alive !== false && !u.dead && !u.vehicle && !u.zombie && !u.noFirearm && !u.civilian;
  }
  /* what his carry asks for: the sights for the aim (or a while after a shot was refused for want of them), the high
     ready for the high ready, the carry otherwise */
  function wants(sim     , u     )         {
    const busy = bodyBusy(u);
    if (busy === 2) return 0;
    let w        ;
    if (u.raiseAsk != null && sim.time - u.raiseAsk < RAISE.ask) w = 1;
    else { const c = S.carryOf ? S.carryOf(sim, u, sim.time) : 'aim'; w = c === 'aim' ? 1 : c === 'high' ? RAISE.high : 0; }
    return busy === 1 && w > RAISE.high ? RAISE.high : w;
  }
  /* (Rush 7.132) his body on its way between postures: 0 at rest in one, 1 between the kneel and standing, 2 below the
     kneel (his hands on the ground) */
  function bodyBusy(u     )         {
    const L = S.locomotionModel;
    if (!RAISE.busy || !L || !L.on || u._ph == null) return 0;
    const to = L.post.h[u._pw];
    if (to == null || Math.abs(u._ph - to) < 1e-6) return 0;
    return u._ph < L.post.h.crouch - 1e-6 ? 2 : 1;
  }
  P.raiseBusy = function (           u     )         { return RAISE.on ? bodyBusy(u) : 0; };
  function step(sim     , dt        )       {
    const L = sim.units;
    for (let i = 0; i < L.length; i++) {
      const u = L[i];
      if (!raises(u)) continue;
      const to = wants(sim, u);
      let r = u.raise;
      if (r == null) { u.raise = to; u.raiseV = 0; continue; }   // a man coming into the battle: his weapon as his carry has it
      const v0 = u.raiseV || 0;
      if (r === to && v0 === 0) continue;
      const hf = sim.handlingFactor ? sim.handlingFactor(u) || 1 : 1;
      const w = to > r ? K98 / Math.max(.05, RAISE.up * hf * (u.posture === 'prone' && RAISE.proneK ? RAISE.proneK : 1)) : K98 / RAISE.down;
      /* the spring's own solution over the step (exact, whatever the step) */
      const e0 = r - to, c = v0 + w * e0, ex = Math.exp(-w * dt);
      r = to + (e0 + c * dt) * ex;
      let v = (v0 - w * c * dt) * ex;
      if (Math.abs(r - to) < 1e-4 && Math.abs(v) < 1e-3) { r = to; v = 0; }
      if (r < 0) { r = 0; v = 0; } else if (r > 1) { r = 1; v = 0; }
      u.raise = r; u.raiseV = v;
    }
  }
  /* the shot's gate (hands.js handsGate asks it): true when his weapon is not yet on the sights, and the refusal asks for it */
  P.raiseGate = function (           u     )          {
    if (!RAISE.on || !raises(u) || u.possessed) return false;
    const r = u.raise;
    if (r == null || r >= RAISE.ready) return false;
    if (u.raiseAsk == null || this.time - u.raiseAsk >= RAISE.ask) RAISE.stats.asked++;
    u.raiseAsk = this.time;
    RAISE.stats.refused++;
    return true;
  };
  /* how far up, for the drawing and the player's shot: 1 with the model off or for a man it does not keep */
  P.raiseOf = function (           u     )         {
    if (!RAISE.on || !u || u.raise == null) return 1;
    return u.raise;
  };
  /* whether his weapon is on the sights */
  P.raiseUp = function (           u     )          { return this.raiseOf(u) >= RAISE.ready; };

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'raise',
    reads: ['units', 'units.carry', 'units.hands'], writes: ['units.raise'],
    phase: 'start',
    when: () => RAISE.on,
    run(sim     , dt        ) { step(sim, dt); },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
