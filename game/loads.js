/* GENERATED from src/loads.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Marching order 7.386: THE ORDER HE IS IN, AND SO WHAT HE CARRIES.

   Every man carried the same daysack with the same things in it, whatever the battle was: the section holding a hamlet,
   the patrol walking into it and the men dropped from the air beside it alike. An army sends its men out in one of three
   orders, and its drill names them (EST, from issue lists as recalled):

     FIGHTING ORDER   what he fights in and no more: his carrier or belt kit, his weapon and its ammunition, his water
                      bottle, his aid kit. His pack is not on him. A man holding ground lives out of a bergen at his post;
                      an ambush leaves its packs at its rendezvous behind it and lies up light.
     PATROL ORDER     that and a daysack: the day's water and rations, a poncho and its liner, a warm layer, waterproofs,
                      batteries and cord.
     MARCHING ORDER   that and a bergen: all he lives on for days. Three days' rations, a sleeping bag and a bivvy bag, a
                      stove, spare clothes and socks.

   The order a man is in is what is on his back (S.loadsOrderOf). A man in patrol order who puts his daysack down before an
   assault (kit-use.ts, "PACKS OFF!") goes in in fighting order, as the drill means him to. What each side starts with is the
   battle's own case:
     - the side that holds ground fights from bergens at its posts: an encounter's defender (encounters.ts
       sim.encounter.defend), a campaign operation's (campaign-ops.ts), an exercise's (academy-exercises.ts);
     - an ambush lies up light, its packs left behind;
     - men dropped from the air carry bergens, let down on their lowering lines before they land (paratroopers.ts);
     - any other side goes in patrol order, as every man did before.
   A battle or a tool may set a side's order (sim.kitOrders, or the kitOrders of the settings it is built under:
   {0: 'marching', 1: 'fighting'}; 'light' is fighting order with the packs left out of the battle) or a man's bag
   (u.kitPack: 'daysack', 'bergen' or 'none').

   What is in his pack is weighed with the rest of him (outfit.ts tally), and so is his load: his push off the ground
   (locomotion.ts), what each step costs him (effort.ts), what goes down his lowering line. Its size is what it holds
   (S.packOf below: a daysack as deep as its contents fill it, a bergen taller and deeper), so the drawing, his seat aboard
   and the clearance all have the pack he carries.

   S.loadsModel.on false: the daysack, and what was always in it, on every man who has a pack, as before. EST unless a
   source is named. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim, S = CS && CS.Simulation;
  if (!S || !S.packOf) return;
  const P = S.prototype;

  const LD      = S.loadsModel = S.loadsModel || {
    on: true,
    /* THE BAGS. Empty (kg); what each holds (l: by its width, a daysack's width being his role's, kit.ts); how far up his
       back it reaches, in shares of his trunk from his pelvis (a daysack as kit.ts has always drawn it: from .45 of his
       trunk less half its width to 1.02 of it and half its width more; a bergen from his belt to the back of his head);
       and what its frame, back panel and lid add to its depth (m). */
    bags: {
      daysack: { kg: { 0.25: 1.3, 0.28: 1.6, 0.32: 2 }, l: { 0.25: 30, 0.28: 35, 0.32: 40 }, pad: 0.03 },
      bergen: { kg: 2.6, l: 80, w: 0.34, lo: 0.04, hi: 1.6, pad: 0.035 },
    },
    /* WHAT IS IN THEM, AS ISSUED: [what, kind, kg, l]. A 24-hour ration's box is some 1.8 kg and 3 l; a sleeping bag for
       the cold 1.8 kg, 12 l in its compression sack; the roll mat rides strapped on outside, so it fills nothing. The
       daysack's water, poncho and odds are what it always held; its food was one meal's weight (0.65 kg) under the name
       of a day's, and it had no warm layer and no waterproofs. */
    contents: {
      daysack: [['water (pack)', 'water', 2, 2], ["the day's rations", 'food', 1.8, 3], ['poncho and liner', 'poncho', 0.9, 4],
        ['warm layer', 'layer', 0.6, 5], ['waterproofs', 'wet', 0.8, 3], ['batteries, cord, odds', 'misc', 0.8, 2]],
      bergen: [['water (pack)', 'water', 3, 3], ["three days' rations", 'food', 5.4, 9], ['sleeping bag', 'sleep', 1.8, 12],
        ['bivvy bag', 'sleep', 0.6, 2], ['poncho and liner', 'poncho', 0.9, 4], ['stove, fuel, mess tins', 'stove', 0.8, 2.5],
        ['spare clothes and socks', 'spare', 1, 5], ['warm layer', 'layer', 0.6, 5], ['waterproofs', 'wet', 0.8, 3],
        ['wash kit', 'wash', 0.4, 1.5], ['batteries, cord, odds', 'misc', 1, 2.5], ['roll mat (strapped on)', 'mat', 0.4, 0]],
    },
    medicL: 8,     // l: a medic's bag, which outfit.ts puts in his pack while he has one on
    trunk: 0.47,   // m: the standard man's trunk, pelvis to chest (ragdoll.ts standFigure), that a pack's shape is reckoned on
    /* HIS LEAN UNDER IT (below): his head, arms and trunk's share of him and where their middle is (a share of the way from
       his hip to his shoulder, itself a share of his stature: Winter's anthropometric tables, as recalled); where what rides
       on his carrier's front and back is (m before his trunk's line and over his hip, EST: a pouch's middle before a plate);
       how fast he takes a load's lean (s: handle.ts's brace figure) and the most he leans (rad); how often it is reckoned (s) */
    lean: { on: true, hat: 0.678, hatAt: 0.626, hipToShoulder: 0.288, front: 0.17, frontZ: 0.3, backZ: 0.35, tau: 0.35, most: 0.35, every: 0.2 },
    /* HIS WARM LAYER (below): what it adds to his clothes' insulation (clo: a fleece or a smock's liner under his coat, EST
       0.7; one clo is 0.155 m2 K/W) against the whole of the uniform's path from his core to the air (m2 K/W: 1.9 m2 of him
       over cold.ts's 5.4 W/K, the same path his tissue, his uniform and the still air round him make in series); what it
       weighs; the heat balance under which he wants it on (W); how long he must have stood halted (s) and his section been
       quiet (s) before he stops to put it on; and how long that takes him, his coat off and on again (s, EST) */
    layer: { on: true, clo: 0.7, path: 0.352, kg: 0.6, l: 5, cold: -25, halt: 180, quiet: 120, change: 35 },
    stats: { patrol: 0, marching: 0, fighting: 0, posted: 0, light: 0, layerWorn: 0, layerPacked: 0, layerOn: 0 },
  };
  if (S.soldierShape && S.soldierShape.fields) for (const f of ['kitPack', 'packLean', 'layerOn', '_haltAt'])
    if (!S.soldierShape.fields.includes(f) && !(S.soldierShape.later || []).includes(f)) S.soldierShape.fields.push(f);

  /* what each bag's contents fill (l) and weigh (kg), summed once */
  const FILL      = {}, HOLDS      = {};
  for (const k in LD.contents) { let l = 0, kg = 0; for (const it of LD.contents[k]) { l += it[3]; kg += it[2]; } FILL[k] = l; HOLDS[k] = kg; }
  const on = () => LD.on === true;
  const byWidth = (t     , w        ) => (typeof t === 'number' ? t : t[w] ?? t[0.25]);

  /* ---- HIS PACK'S SHAPE: the bag his order gives him, as deep as what is in it fills it ------------------------------------
     A pack is drawn as a box on his back: its width w, its height h on his back, and its depth (out) what its contents'
     volume V spreads to over that face, V / (w h), with its frame and back panel on top, and never past what the bag holds.
     kit.ts gave every pack half its width and 4.5 cm deep (17 cm for a rifleman's), whatever was in it. */
  const basePackOf = S.packOf;
  S.packOf = function (u     ) {
    const p = basePackOf(u);
    if (!p || !on()) return p;
    const k = u.kitPack;
    if (k === 'none') return null;
    const bag = k === 'bergen' ? 'bergen' : 'daysack', B = LD.bags[bag], tl = LD.trunk;
    const w = B.w || p.w, lo = B.lo != null ? B.lo * tl : 0.45 * tl - w / 2, hi = B.hi != null ? B.hi * tl : 1.02 * tl + w / 2, h = hi - lo;
    /* (his warm layer on him is out of his pack, and the pack the slimmer for it) */
    const V = (FILL[bag] + (u.weapon === 'MEDIC' ? LD.medicL : 0) - (u.layerOn ? LD.layer.l : 0)) / 1000, cap = byWidth(B.l, p.w) / 1000;
    p.w = w; p.out = Math.min(V, cap) / (w * h) + B.pad; p.bag = bag; p.h = h;
    if (B.lo != null) { p.lo = B.lo; p.hi = B.hi; p.len = h; }
    return p;
  };
  /* the order he is in: what is on his back */
  S.loadsOrderOf = function (u     )         {
    const p = S.packOn ? S.packOn(u) : null;
    return !p ? 'fighting' : p.bag === 'bergen' ? 'marching' : 'patrol';
  };
  /* WHAT IS IN HIS PACK (outfit.ts tally, while it is on him): the bag and its contents as issued, [what, kind, kg] */
  S.packLoad = function (u     , pack     )               {
    if (!on() || !pack || !pack.bag) return null;
    const B = LD.bags[pack.bag], out        = [[pack.bag, 'pack', byWidth(B.kg, pack.bag === 'bergen' ? 0.25 : pack.w)]];
    for (const it of LD.contents[pack.bag]) if (!(it[1] === 'layer' && u.layerOn)) out.push([it[0], it[1], it[2]]);
    return out;
  };

  /* ---- HIS WARM LAYER: worn or in his pack, by what the cold does to him ---------------------------------------------------
     Insulation adds as resistances in series do: his core's heat passes his tissue, his clothes and the still air about him
     one after another, and a layer adds its own resistance to the path (0.155 m2 K/W a clo). So the share of the uniform's
     conductance he keeps with it on is path / (path + 0.155 clo): 0.352 / 0.4605, 0.76 for a 0.7 clo fleece. What decides it
     is his own heat balance (cold.ts S.coldAirBalance: what he makes less what the air takes), not a calendar: a man who
     sits at his post makes some 90 W and a man marching under a bergen four or five times that, so the same morning is cold
     to one and warm to the other. */
  S.layerShare = function (u     )         {
    return on() && LD.layer.on && u && u.layerOn ? LD.layer.path / (LD.layer.path + 0.155 * LD.layer.clo) : 1;
  };
  /* at issue, he dresses for what his order has him doing: at his post or waiting in his ambush, sitting (the heat he makes at
     rest); else on the move (at rest and walking, cold.ts's own pair). On only if that would still leave him cooling. */
  function layerAtIssue(sim     , u     , sits         )          {
    if (!LD.layer.on || !S.coldLandOn || !S.coldLandOn(sim) || !S.coldAirBalance) return false;
    const Hm = S.coldHeatModel, made = sits ? Hm.met : Hm.met + Hm.walk;
    return S.coldAirBalance(u, sim, made, 1) < LD.layer.cold;
  }
  /* later, at a halt: he has stood a while, nothing has come near his section for a while, his pack is on his back with the
     layer in it, and at the work he is doing now (effort.ts's power) the air is taking more than he makes (kit-use.ts's look
     asks this, and his hands do it: kneel, pack off, coat off, layer on, coat on, pack on) */
  S.layerDue = function (sim     , u     , quiet        )          {
    if (!on() || !LD.layer.on || u.layerOn || !u.alive || u.incapacitated || !S.coldLandOn || !S.coldLandOn(sim)) return false;
    const pk = u.kitPack;
    if (pk !== 'daysack' && pk !== 'bergen') return false;
    if (u.path && u.path.length) { u._haltAt = null; return false; }
    if (u._haltAt == null) { u._haltAt = sim.time; return false; }
    if (sim.time - u._haltAt < LD.layer.halt || quiet < LD.layer.quiet) return false;
    /* half his section at most at it at once: the rest keep watch while they change, and take their turn after */
    const mates = sim.sectionMembers && u.squad ? sim.sectionMembers(u.squad) : null;
    if (mates && mates.length > 1) {
      let at = 0, up = 0;
      for (const v of mates) if (v.alive && !v.incapacitated) { up++; if (v.hands && v.hands.act === 'layerOn') at++; }
      if (at * 2 >= up) return false;
    }
    const made = u._effortW > 0 ? u._effortW : S.coldHeatModel.met;
    return S.coldAirBalance(u, sim, made, 1) < LD.layer.cold;
  };
  S.layerPut = function (u     )       { if (!u.layerOn) { u.layerOn = true; LD.stats.layerOn++; } };
  S.loadsHolds = (bag        ) => ({ l: FILL[bag] || 0, kg: HOLDS[bag] || 0 });

  /* ---- THE BATTLE'S CASE: which order each side starts in ------------------------------------------------------------------ */
  /* {pack: his bag ('none': not on the battle), post: it lies at his post} */
  function caseOf(sim     , u     )      {
    /* the battle's own word first: set on it, or in the settings it was built under */
    const O = sim.kitOrders || (S.settings && S.settings.kitOrders), set = O && O[u.team];
    if (set) return set === 'marching' ? { pack: 'bergen' } : set === 'fighting' ? { pack: 'bergen', post: true } : set === 'light' ? { pack: 'none' } : { pack: 'daysack' };
    if (u.airborneReserve || /AIRBORNE/.test(u.squad || '')) return { pack: 'bergen' };
    const E = sim.encounter, op = sim.campaignOp, ex = sim.exercise;
    const holds = E ? !!(E.defend && E.defend.team === u.team) : op ? op.defender === u.team : ex && ex.attacker != null ? ex.attacker !== u.team : false;
    if (!holds) return { pack: 'daysack' };
    if (E && E.kind === 'ambush') return { pack: 'none', sits: true };
    return { pack: 'bergen', post: true };
  }
  function issue(sim     , u     , late          )       {
    if (!u || u.vehicle || u.zombie || u.kitPack != null || !basePackOf(u)) return;
    let c = caseOf(sim, u);
    /* a man come up once the battle is under way comes up carrying his own (a reinforcement has no post yet) */
    if (late && c.post) c = { pack: 'daysack' };
    u.kitPack = c.pack;
    /* at his post: put down beside him where he stands (kit-use.ts, a thing on the ground with what is in it), lived out
       of and not taken up again while he holds there. Not a man in a seat: it rides with him (aboard.ts). */
    if (c.post && u.mounted == null && !u.aboard && S.kitUsePackDown && S.kitUsePackDown(sim, u, 'post')) LD.stats.posted++;
    const o = S.loadsOrderOf(u);
    if (c.pack === 'none') LD.stats.light++; else LD.stats[o]++;
    /* dressed for the day's air and what he will be doing in it */
    if (S.coldLandOn && S.coldLandOn(sim)) {
      u.layerOn = layerAtIssue(sim, u, !!(c.post || c.sits));
      if (u.layerOn) LD.stats.layerWorn++; else LD.stats.layerPacked++;
    }
  }
  function issueAll(sim     )       {
    const told      = {};
    for (const u of sim.units || []) {
      issue(sim, u);
      if (u.kitPack != null && u.team != null) { const k = u.team + ':' + (u.kitPack === 'none' ? 'light' : S.loadsOrderOf(u)); told[k] = (told[k] || 0) + 1; }
    }
    if (sim.log) for (const k in told) {
      const [t, o] = k.split(':');
      sim.log('KIT', (+t ? 'Red' : 'Blue') + ': ' + told[k] + ' men in ' + (o === 'light' ? 'fighting order, packs left behind' : o === 'fighting' ? 'fighting order, bergens at their posts' : o + ' order'));
    }
  }
  /* once the battle is laid and its men are where they start (country-scale.ts deploys them in its setup, which this
     wraps): a post is where a man stands then, not where he was made */
  const baseSetup = P.setup;
  P.setup = function (         ) {
    const r = baseSetup.apply(this, arguments);
    this._loadsSet = true;
    if (on()) issueAll(this);
    return r;
  };
  /* a man made once the battle is under way: a drop's, in marching order; any other as his side's case has it */
  const baseNew = P.newInfantry;
  if (baseNew) P.newInfantry = function (         ) {
    const u = baseNew.apply(this, arguments);
    if (u && on() && this._loadsSet) issue(this, u, true);
    return u;
  };
  S.loadsIssue = (sim     , u     ) => { if (u) { u.kitPack = null; issue(sim, u); } };

  /* ---- HIS LEAN UNDER IT --------------------------------------------------------------------------------------------------
     What rides on his upper body pulls his weight off the line of his feet: a pack behind him, his pouches before him. He
     keeps the whole of himself over his feet, where it was with nothing on him, by leaning his trunk at his hips; his legs
     stand as they stood, and what rides on him turns with what leans. His head, arms and trunk are Mu = 0.678 of his mass M,
     their middle ru = 0.626 of the way up from his hip to his shoulder, and that is 0.288 of his stature H. A load m at x
     before his trunk's line (behind it: less than nought) and z over his hip, leaned forward by phi, moves to
     x cos(phi) + z sin(phi); everything over his hips is over his hip again when
         Mu ru sin(phi) + sum m (x cos(phi) + z sin(phi)) = 0,   so   tan(phi) = -sum(m x) / (Mu ru + sum(m z)).
     A pack's middle is half its depth behind his back (kit.ts KM.pack.back, S.packOf), halfway up it; what rides on his
     carrier's front and back as LD.lean has it; what hangs at his belt and his sides is about his hips' own line, and what
     is in his hands his arms hold where his pose has it. Settled toward over lean.tau, never past lean.most; lying, sat,
     afloat, in the air or carried he does not lean so, and comes upright. The drawing leans him (ragdoll.ts leanPose),
     except on his sights: there his arms hold the rifle on his aim. */
  S.packLeanOf = function (u     , sim      )         {
    const L = LD.lean;
    if (!on() || L.on !== true || !S.outfitPlacesKg || !u) return 0;
    const pl = S.outfitPlacesKg(u, sim), b = sim && sim.bodyOf ? sim.bodyOf(u) : null;
    const M = (b && b.mass) || 80, H = (b && b.stature) || 1.75, Mu = L.hat * M, ru = L.hatAt * L.hipToShoulder * H;
    const KMp = S.kitModel && S.kitModel.pack, back = KMp ? KMp.back : 0.156, trunk = KMp ? KMp.trunk : 0.111;
    let mx = 0, mz = 0;
    const pk = pl.pack || 0, p = pk > 0 && S.packOn ? S.packOn(u) : null;
    if (p) {
      const tl = LD.trunk * H / 1.75, z = (p.lo != null ? (p.lo + p.hi) / 2 : 0.735) * tl;
      mx -= pk * (back + p.out / 2); mz += pk * z;
    }
    const f = pl.front || 0, bk = pl.back || 0;
    mx += f * L.front; mz += f * L.frontZ;
    mx -= bk * (trunk + 0.05); mz += bk * L.backZ;
    const phi = Math.atan(-mx / (Mu * ru + mz));
    return phi > L.most ? L.most : phi < -L.most ? -L.most : phi;
  };
  /* every man, each lean.every seconds: toward his lean (u.packLean, rad, forward), upright where he does not lean so */
  function leanAll(sim     , dt        )       {
    const L = LD.lean, k = 1 - Math.exp(-(dt > 0 ? dt : L.every) / L.tau);
    for (const u of sim.units) {
      if (u.vehicle || u.zombie) continue;
      const up = u.alive && !u.dead && !u.incapacitated && u.posture !== 'prone' && u.mounted == null && !u.aboard && !u.swimming
        && !u.inAir && u.carriedBy == null && u.draggedBy == null;
      const want = up ? S.packLeanOf(u, sim) : 0, was = u.packLean || 0;
      if (want === 0 && was === 0) continue;
      let v = was + (want - was) * k;
      if (want === 0 && Math.abs(v) < 0.002) v = 0;
      u.packLean = v;
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'loads.lean', reads: ['men.kit', 'men.posture', 'things'], writes: ['men.packLean'],
    every: LD.lean.every, phase: 'end',
    when: (sim     ) => on() && LD.lean.on === true && !!sim.units,
    run(sim     , dt        ) { leanAll(sim, dt); },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
