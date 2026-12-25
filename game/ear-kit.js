/* GENERATED from src/ear-kit.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Ear kit 7.284: HIS EAR PROTECTION AS A THING: WHERE IT IS, AND HIS HANDS MOVING IT.

   Muffs 7.267 gave every man what is in or over his ears and what he hears through it. What he carried was a list of kinds
   and the one in was a word, put in a couple of seconds after the rule asked for it, from nowhere in particular; on a range a
   pair of ear defenders came to any shooter who had brought none. Here each pair is a thing with a place, and his hands move
   it from one place to another:

     ON HIS EARS     in them or over them: what he hears through (ear-defence.ts)
     KEPT ON HIM     cups round his neck, the band behind it (ear defenders, an electronic set); plugs in their case in his belt
                     pouch (foam, flanged, level-dependent, an in-ear set)
     IN HIS PACK     with whatever else is in it: on his back out of his own reach until the pack comes off (kit-use.ts's pack:
                     off, opened, closed, on again); put down for an assault, there with it; lost with it
     IN HIS HAND     between one place and another
     LYING           on a bench, a table, the ground (kit.ts's ground items): anybody's to take up

   One act of his hands (hands.ts) moves a pair from any of these to any other, its steps timed by his own reaches as every
   act is: cups spread and set over his ears and an electronic set switched on; a foam plug rolled tight between finger and
   thumb, his ear pulled up and back by the other hand over his head, pushed home, held while it swells; a flanged plug pushed
   and turned; a plug out by a twist; cups down round his neck; plugs into his pouch; his pack off, opened, closed and on
   again; a pair down on a bench or the ground where he looks, as low as he must bend or kneel for it. The pair is off his
   ears from the step that lifts it off and on from the step that seats it: what he hears changes there, nowhere else.

   WHO MOVES IT  the player, through the man he is (first person: 3, SHIFT 3, E; ears-ui.ts) or a man he has selected (his
                 outfit panel's EARS); and every man by Muffs' own rule (ear-defence.ts wants), reaching now for his pair where
                 it is: round his neck or in his pouch, a few seconds; in his pack, only with the quiet for the pack's own
                 handling; lying, not at all (it is nobody's until it is taken up). A man the player has told keeps to it
                 until he is told it is his own call again.
   THE RANGE     a drill on a range hands its ear defenders out at the start to each shooter who brought none (into his
                 hand, then his own rule puts them on); the range's own ground lays them on its benches and at its
                 ammunition point (firing-range.ts). No pair comes from nowhere.

   THE CONTRACT
     S.earKitModel                         its times and switch (on false: Muffs 7.267's list and count, as 7.283)
     e.at[kind]                            where each pair of his is: 'ears' | 'kept' | 'pack' | 'hand' | 'helmet' (a crewman's
                                           or an aircrew's cups are his helmet's: worn with it, never handled apart)
     e.told                                the player's word on him ({what, at}) or null: his own rule waits while it stands
     sim.playerEars(u, what, arg)          'toggle' | 'on' | 'off' | 'pack' | 'down' {at} | 'take' {item, wear} | 'own'
                                           -> {ok, words}: the player's hand on it, through the man
     sim.earMoves(u, moves)                the act itself: moves [{kind, from, to, at?, item?}] -> its time, 0 if it cannot
     S.earPairLay(sim, kind, at, o)        a pair lying at at {x, y, z, yaw}: a ground item {kind: 'ears', ears: {kind, ...}}
     sim.earSpot(u, L)                     where a pair would be put down for a look's hit (handle.ts lookHit), or null
     sim.earItemLookedAt(u, eye, dir)      the pair his look falls on within his reach, or null
     S.earKitWhere(sim, u)                 [{kind, label, where, worn}]: for the panel and the line over the view
   EST unless a source is named. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype, HEAR = S.earDefenceModel, HM = S.handlingModel;
  if (!HEAR || !S.earsOf || !HM || !HM.registerAct) return;
  const KINDS = HEAR.kinds;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  const EK      = S.earKitModel = S.earKitModel || { on: true,
    /* the hands' own holds (s, EST): a muff's cups settled over his ears and its band set on his crown; an electronic set's
       knob turned on; cups let down round his neck; a foam plug rolled tight between finger and thumb (the makers' own
       instruction, done briskly), pushed home with the ear pulled up and back, held while it swells (the makers ask for
       twenty seconds or more, which nobody gives it on a range); a flanged or level-dependent plug pushed and turned; one
       eased out by a twist; a pouch's flap; a pair set down */
    t: { seat: 0.45, knob: 0.3, neck: 0.35, roll: 1.6, insert: 0.5, flange: 0.7, hold: 0.8, twist: 0.45, flap: 0.3, set: 0.15, oneHand: 0.35 },
    /* how small the targets are (m): the cup over his ear, the canal for a plug's tip, the case's mouth */
    tol: { cup: 0.02, canal: 0.006, pouch: 0.03, set: 0.04 },
    near: 1.25,        // m: a pair lying within his reach from where he stands (his arm and a lean: the gun's 1.15 and a little)
    quiet: 1,          // the quiet a man wants before he goes into his pack for his: this many times the act's own length
    stats: { acts: 0, on: 0, off: 0, kept: 0, packed: 0, out: 0, down: 0, up: 0, told: 0, laid: 0, cut: 0, refused: 0 } };
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('earKitModel')) L.push('earKitModel'); }
  const on = () => EK.on === true && HEAR.on === true && HM.on === true;
  const lookOf = (k        ) => (KINDS[k] ? KINDS[k].look : null);
  const isCup = (k        ) => { const L = lookOf(k); return L === 'cups' || L === 'muff'; };
  const isHelmet = (k        ) => lookOf(k) === 'helmet';
  const ALWAYS      = { electronic: 1, inear: 1, level: 1 };
  const labelOf = (k        ) => (KINDS[k] ? KINDS[k].label : k);
  /* his words for a pair: "his ear defenders", "his foam earplugs" */
  const theirs = (k        ) => 'his ' + labelOf(k).replace(/^a /, '').replace(/^an /, '');
  const WAYPK = () => (S.doorWayModel && S.doorWayModel.pack) || [1.1, 1.4];
  const KU = () => S.kitUseModel || { open: 0.8, close: 1, feel: 0.4, near: 1.8 };

  /* the sites his hands go to for it, on the standard man ([joint, forward, left, up] as hands.ts's table): his right ear
     (hands.ts has the left, for a handset), each side of his neck where cups hang, and a bench's top before him (guns.ts's,
     where it has not been made yet) */
  {
    const NEW                        = { earR: ['head', 0.04, -0.09, -0.04], neckL: ['head', -0.01, 0.075, -0.17], neckR: ['head', -0.01, -0.075, -0.17],
      bench: ['chest', 0.5, -0.12, -0.55], benchL: ['chest', 0.5, 0.12, -0.55] };
    const SITE = S.handsSites;
    for (const k in NEW) {
      if (HM.sites[k]) continue;
      const s = NEW[k], j = HM.joint0[s[0]];
      HM.sites[k] = s; if (SITE && j) SITE[k] = [j[0] + s[1], j[1] + s[2], j[2] + s[3]];
    }
  }

  /* ---- where each pair of his is --------------------------------------------------------------------------------------- */
  /* At issue (ear-defence.ts S.earsOf calls this for a new record): a crewman's or an aircrew's cups are his helmet's and on
     with it; an electronic set, an in-ear set or level-dependent plugs he comes to the fight with in (they are made to be worn
     there: the first of them); everything else kept on him, plugs in his pouch, ear defenders round his neck. */
  S.earKitPlace = function (u     , e     , sim      ) {
    if (!on() || !e) return;
    const at = e.at || (e.at = {});
    for (const k of e.carry) {
      if (at[k]) continue;
      if (isHelmet(k)) { at[k] = 'helmet'; if (!e.worn) e.worn = k; continue; }
      if (ALWAYS[k] && !e.worn && !(u && (u.pw || u.campKit || u.civilian || u.civ))) { at[k] = 'ears'; e.worn = k; continue; }
      at[k] = 'kept';
    }
  };
  /* his pack for his hands: on his back, or lying within his reach ({d}); else null (none, lost, on his lap in a seat, or
     lying further off: he would have to go for it) */
  function packReach(sim     , u     )      {
    if (!S.packOf || !S.packOf(u) || !S.kitUsePackAt) return null;
    const w = S.kitUsePackAt(sim, u);
    if (!w || w.lap) return null;
    if (w.on) return w;
    return w.d != null && w.d <= KU().near ? w : null;
  }
  /* can he get at this pair of his now (Muffs' rule asks before it chooses) */
  S.earKitUsable = function (sim     , u     , e     , k        ) {
    if (!on() || !e || !e.at) return true;
    const w = e.at[k];
    if (w === 'ears' || w === 'kept' || w === 'hand' || w === 'helmet') return true;
    if (w === 'pack') return !!packReach(sim, u);
    return false;
  };
  /* a pack lost (a blast, a fire: kit-use.ts) takes what was in it */
  function packLost(sim     , u     , e     ) {
    if (!e.at) return;
    const o = u.packOff;
    if (!(o && o.where === 'lost')) return;
    for (const k of Object.keys(e.at)) if (e.at[k] === 'pack') gone(e, k);
  }
  /* a pair no longer his (put down, lost): out of what he carries, and kept out of it when his record is made again */
  function gone(e     , k        ) {
    e.v = (e.v | 0) + 1;
    const i = e.carry.indexOf(k); if (i >= 0) e.carry.splice(i, 1);
    delete e.at[k];
    if (e.worn === k) e.worn = null;
    const g = e.got || (e.got = []), j = g.indexOf(k);
    if (j >= 0) g.splice(j, 1); else (e.gone || (e.gone = [])).includes(k) || e.gone.push(k);
    if (e.own) delete e.own[k];
  }
  /* a pair that has come to him (taken up, handed out): his, wherever it came from (whose it was is kept with it) */
  function got(e     , k        , owner     ) {
    e.v = (e.v | 0) + 1;
    if (!e.carry.includes(k)) e.carry.push(k);
    const g = e.gone || (e.gone = []), j = g.indexOf(k);
    if (j >= 0) g.splice(j, 1); else (e.got || (e.got = [])).includes(k) || e.got.push(k);
    (e.own || (e.own = {}))[k] = owner == null ? null : owner;
  }

  /* ---- a pair lying ---------------------------------------------------------------------------------------------------- */
  S.earPairLay = function (sim     , kind        , at     , o      ) {
    if (!on() || !sim || !KINDS[kind] || !at) return null;      // switched off, nothing lies about (as before)
    const L = sim.groundItems || (sim.groundItems = []);
    const z = at.z != null ? at.z : (sim.heightAt ? sim.heightAt(at.x, at.y) || 0 : 0);
    const it      = { kind: 'ears', ears: { kind, owner: o && o.owner != null ? o.owner : null, whose: (o && o.whose) || null }, look: lookOf(kind),
      weaponId: null, n: 1, size: 0, from: o && o.owner != null ? o.owner : null, state: 'lying', why: 'ears', keep: true,
      x: at.x, y: at.y, z, angle: at.yaw || 0 };
    it.id = sim._giN = (sim._giN || 0) + 1; it.t = sim.time || 0;
    L.push(it);
    return it;
  };
  const lying = (sim     , it     ) => !!it && it.kind === 'ears' && !it.held && !!(sim.groundItems && sim.groundItems.includes(it));
  function takeUp(sim     , it     ) { const L = sim.groundItems, i = L ? L.indexOf(it) : -1; if (i < 0) return false; L.splice(i, 1); return true; }
  /* the pairs lying within r of him */
  P.earItemsNear = function (           x        , y        , r        )        {
    const out        = [];
    for (const it of this.groundItems || []) if (it.kind === 'ears' && !it.held && (it.x - x) ** 2 + (it.y - y) ** 2 <= r * r) out.push(it);
    return out;
  };
  /* the pair his look falls on, of those within his reach: the one whose middle lies nearest his eye's line (a pair is too
     small to be one of the battle's boxes; the ray stops at the bench under it) */
  P.earItemLookedAt = function (           u     , eye     , dir     )      {
    if (!u || !eye || !dir) return null;
    let best      = null, bd = 0.1;
    for (const it of this.earItemsNear(u.x, u.y, EK.near + 0.35)) {
      const cx = it.x, cy = it.y, cz = (it.z || 0) + 0.04, wx = cx - eye.x, wy = cy - eye.y, wz = cz - eye.z;
      const t = clamp(wx * dir.x + wy * dir.y + wz * dir.z, 0, 2.6), d = Math.hypot(wx - dir.x * t, wy - dir.y * t, wz - dir.z * t);
      if (d < bd) { bd = d; best = it; }
    }
    return best;
  };
  /* Where a pair would go down for a look (handle.ts lookHit): a top he looks down onto (a bench, a table, a crate, a sill) or
     the ground, within his reach from where he stands; nowhere else (not up a wall, not out of reach). */
  P.earSpot = function (           u     , L     )      {
    if (!u || !L || !L.down) return null;
    if (!(L.ground || L.axis === 'z')) return null;
    if (Math.hypot(L.x - u.x, L.y - u.y) > EK.near) return null;
    const gz = this.heightAt ? this.heightAt(L.x, L.y) || 0 : 0, z = L.ground ? gz : L.z;
    if (z - gz > 2) return null;
    const on = L.ground ? 'the ground' : L.o && L.o.label ? 'the ' + String(L.o.label).toLowerCase() : 'there';
    return { x: L.x, y: L.y, z, yaw: (u.angle || 0) + Math.PI / 2, on };
  };

  /* ---- the act ----------------------------------------------------------------------------------------------------------- */
  /* how low a thing at z is for him: 0 a bench at his belt, .5 bent, 1 on a knee (guns.ts's rule) */
  function lowOf(sim     , u     , z        )         {
    const g = sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0, rise = z - g;
    return rise < 0.45 ? 1 : rise < 0.72 ? 0.5 : 0;
  }
  /* the moves, checked against where each pair will be when its move comes: [{kind, from, to, at, item}] */
  function checkMoves(sim     , u     , e     , moves       )                {
    const at      = Object.assign({}, e.at || {}), worn0 = e.worn;
    let worn = worn0;
    for (const mv of moves) {
      const k = mv.kind;
      if (!KINDS[k] || isHelmet(k)) return 'not a thing his hands take off';
      if (mv.from === 'ground') {
        if (!lying(sim, mv.item) || mv.item.ears.kind !== k) return 'nothing lying there';
        if (at[k]) return 'he has a pair of those already';
        if (Math.hypot(mv.item.x - u.x, mv.item.y - u.y) > EK.near) return 'out of his reach: a step closer';
      } else if (at[k] !== mv.from) return 'not where it would have to be';
      if (mv.from === 'pack' || mv.to === 'pack') { if (!packReach(sim, u)) return S.packOf && S.packOf(u) ? 'his pack is not within his reach' : 'he has no pack'; }
      if (mv.to === 'ground' && !mv.at) return 'nowhere to put it down';
      if (mv.to === 'ears' && worn && worn !== k) return 'something is on his ears already';
      if (mv.from === 'ears') worn = null;
      if (mv.to === 'ears') worn = k;
      if (mv.to === 'ground') delete at[k]; else at[k] = mv.to;
    }
    return null;
  }
  function plan(sim     , u     , m     , arg     , A     )               {
    const moves = arg && arg.moves;
    if (!moves || !moves.length) return null;
    const e = S.earsOf(u, sim);
    if (!e) return null;
    if (!e.at) S.earKitPlace(u, e, sim);
    if (checkMoves(sim, u, e, moves)) return null;
    const H = A.held(u), T = EK.t, Tl = EK.tol, K = A.K();
    /* a range's gun in his hands (guns.ts, no sling on it): kept in his right hand, his left alone does it, and only what one
       hand can (cups over his ears, round his neck) */
    const rangeGun = !!(u.gun && H.long === 'hand');
    if (rangeGun && moves.some((mv     ) => !isCup(mv.kind) || mv.from === 'pack' || mv.to === 'pack' || mv.from === 'ground' || mv.to === 'ground')) return null;
    const steps        = [];
    const hadGun = H.long === 'hand' && !rangeGun;
    let r        , l        , gun        ;
    if (rangeGun) { r = 'grip'; l = 'guard'; gun = 'hold'; }
    else { const L0 = A.lead(u, m, steps); r = L0[0]; l = L0[1]; gun = L0[2]; }
    const G = [gun, gun];
    /* how far down he is (0 standing, .5 bent, 1 knelt): a man lying on his front has the ground at his hand already, and
       gets up from it for nothing here */
    const low0 = u.posture === 'prone' ? 1 : 0;
    let low = low0;
    let packOpen = false, packOffHere = false;      // his pack open before him; taken off his back in this act
    const go = (ph        , t        , R          , L          , x      ) => { steps.push(A.kstep(ph, t, R, L, G, Object.assign({ stoop0: low, stoop: low }, x || {}))); r = R[1]; l = L[1]; };
    const both = (a        , b        , tol         ) => { const x = A.motor2(m, r, a, tol), y = A.motor2(m, l, b, tol); return { T: Math.max(x.T, y.T), n: Math.max(x.n, y.n), e: Math.max(x.e, y.e) }; };
    const down = (to        , x      ) => {
      if (to <= low) return;
      const t = A.bodyT(u, m, to >= 1 ? 'kneel' : 'bend');
      steps.push(A.kstep(to >= 1 ? 'kneel' : 'stoop', t, [r, r], [l, l], G, Object.assign({ body: true, stoop0: low, stoop: to }, x || {})));
      low = to;
    };
    const rise = () => {
      if (low <= low0) return;
      steps.push(A.kstep('rise', A.bodyT(u, m, 'rise'), [r, r], [l, l], G, { body: true, stoop0: low, stoop: low0 }));
      low = low0;
    };
    /* his pack before him, open: off his back first if it is on it (kit-use.ts's pack off), knelt to it */
    const openPack = (mi        ) => {
      if (packOpen) return;
      const w = packReach(sim, u);
      down(1);
      if (w && w.on) { go('packOff', WAYPK()[0], [r, 'side'], [l, 'side'], { body: true, fx: 'packOff', mv: mi }); packOffHere = true; }
      const a = both('ground', 'ground');
      go('open', a.T + KU().open, [r, 'ground'], [l, 'ground'], { look: true, mv: mi });
      packOpen = true;
    };
    const closePack = () => {
      if (!packOpen) return;
      go('close', KU().close, [r, 'ground'], [l, 'ground'], { look: true });
      if (packOffHere) go('packOn', WAYPK()[1], [r, 'side'], [l, 'side'], { body: true, fx: 'packOn' });
      packOpen = false;
    };
    moves.forEach((mv     , i        ) => {
      const k = mv.kind, cup = isCup(k), look = lookOf(k), item      = { kind: 'ears', look, ek: k, n: 1 };
      if (mv.from === 'ground' && mv.item) item.id = mv.item.id;
      const X = (o     ) => Object.assign({ item, mv: i }, o);
      /* ---- into his hands, from where it is ---- */
      if (mv.from === 'ears') {
        if (cup && rangeGun) {
          const a = A.motor2(m, l, 'ear');
          go('reach', a.T, [r, r], [l, 'ear'], { mv: i, nh: 'L' });
          go('off', HM.grasp + T.oneHand, [r, r], ['ear', 'over'], X({ fx: 'earsOff', nh: 'L' }));
        } else if (cup) {
          const a = both('earR', 'ear', Tl.cup);
          go('reach', a.T, [r, 'earR'], [l, 'ear'], { mv: i });
          go('off', HM.grasp + 0.1, ['earR', 'earR'], ['ear', 'ear'], X({ fx: 'earsOff' }));
        } else {
          /* a plug out by a twist, each ear in turn: the first out and he is open */
          const a = A.motor2(m, r, 'earR', Tl.canal * 2);
          go('reach', a.T, [r, 'earR'], [l, l], { mv: i });
          go('twist', T.twist + a.n * HM.correct, ['earR', 'earR'], [l, l], X({ fx: 'earsOff' }));
          const b = A.motor2(m, l, 'ear', Tl.canal * 2);
          go('twist', Math.max(b.T, A.motor2(m, 'earR', 'compress').T) + T.twist + b.n * HM.correct, ['earR', 'compress'], [l, 'ear'], X({ nh: 'L' }));
          go('join', A.motor2(m, 'ear', 'compress').T, ['compress', 'compress'], ['ear', 'compress'], X({}));
        }
      } else if (mv.from === 'kept') {
        if (cup) {
          if (rangeGun) {
            const a = A.motor2(m, l, 'neckL');
            go('reach', a.T, [r, r], [l, 'neckL'], { mv: i, nh: 'L' });
            go('take', HM.grasp, [r, r], ['neckL', 'neckL'], X({ fx: 'earsTaken', nh: 'L' }));
          } else {
            const a = both('neckR', 'neckL');
            go('reach', a.T, [r, 'neckR'], [l, 'neckL'], { mv: i });
            go('take', HM.grasp, ['neckR', 'neckR'], ['neckL', 'neckL'], X({ fx: 'earsTaken' }));
          }
        } else {
          const a = A.motor2(m, r, 'pouchBelt', Tl.pouch);
          go('reach', a.T, [r, 'pouchBelt'], [l, l], { mv: i });
          go('out', T.flap + HM.grasp + a.n * HM.correct, ['pouchBelt', 'pouchBelt'], [l, l], X({ look: a.n > 0, fx: 'earsTaken' }));
          go('up', A.motor2(m, 'pouchBelt', 'compress').T, ['pouchBelt', 'compress'], [l, 'compress'], X({}));
        }
      } else if (mv.from === 'pack') {
        openPack(i);
        go('feel', A.motor2(m, r, 'ground').T + KU().feel, [r, 'ground'], [l, 'ground'], { look: true, mv: i });
        go('out', HM.grasp, ['ground', 'ground'], ['ground', 'ground'], X({ look: true, fx: 'earsTaken' }));
      } else if (mv.from === 'ground') {
        const z = mv.item.z != null ? mv.item.z : 0, lo = lowOf(sim, u, z), site = lo > 0 ? 'low' : 'bench';
        down(lo);
        const a = A.motor2(m, r, site, Tl.set);
        go('reach', a.T, [r, 'ground'], [l, l], { look: true, mv: i });
        go('grip', HM.grasp + a.n * HM.correct, ['ground', 'ground'], [l, l], X({ look: true, n: a.n, e: a.e, fx: 'earsUp' }));
        if (!(mv.to === 'ground' || mv.to === 'pack')) rise();
      }
      /* ---- out of his hands, to where it goes ---- */
      if (mv.to === 'ears') {
        if (mv.from === 'pack') closePack();
        if (cup && rangeGun) {
          const a = A.motor2(m, l, 'over', Tl.cup);
          go('over', a.T + a.n * HM.correct, [r, r], [l, 'over'], X({ nh: 'L' }));
          go('seat', T.seat + T.oneHand, [r, r], ['over', 'ear'], X({ fx: 'earsOn', nh: 'L' }));
          if (look === 'cups') go('knob', T.knob, [r, r], ['ear', 'ear'], { mv: i, nh: 'L' });
        } else if (cup) {
          /* spread, up over his head and down onto his ears */
          const a = both('earR', 'ear', Tl.cup);
          go('up', a.T + a.n * HM.correct, [r, 'earR'], [l, 'ear'], X({}));
          go('seat', T.seat, ['earR', 'earR'], ['ear', 'ear'], X({ fx: 'earsOn' }));
          if (look === 'cups') go('knob', T.knob, ['earR', 'earR'], ['ear', 'ear'], { mv: i });
        } else {
          /* each plug: a foam one rolled first; his other hand over his head pulls the ear up and back; pushed home */
          const foam = k === 'foam', push = foam ? T.insert : T.flange;
          if (r !== 'compress' || l !== 'compress') { const a = both('compress', 'compress'); go('ready', a.T, [r, 'compress'], [l, 'compress'], X({})); }
          if (foam) go('roll', T.roll, ['compress', 'compress'], ['compress', 'compress'], X({ look: true }));
          const a = A.motor2(m, 'compress', 'earR', Tl.canal), o = A.motor2(m, 'compress', 'over');
          go('to', Math.max(a.T, o.T), ['compress', 'earR'], ['compress', 'over'], X({}));
          go('push', push + a.n * HM.correct, ['earR', 'earR'], ['over', 'over'], X({ n: a.n, e: a.e }));
          if (foam) go('roll', Math.max(A.motor2(m, 'earR', 'compress').T, A.motor2(m, 'over', 'compress').T) + T.roll, ['earR', 'compress'], ['over', 'compress'], X({ look: true, nh: 'L' }));
          const b = A.motor2(m, l === 'over' ? 'over' : 'compress', 'ear', Tl.canal), c = A.motor2(m, r, 'over');
          go('to', Math.max(b.T, c.T), [r, 'over'], [l, 'ear'], X({ nh: 'L' }));
          go('push', push + b.n * HM.correct, ['over', 'over'], ['ear', 'ear'], X({ n: b.n, e: b.e, nh: 'L', fx: foam ? null : 'earsOn' }));
          if (foam) go('hold', T.hold, ['over', 'earR'], ['ear', 'ear'], X({ fx: 'earsOn' }));
        }
      } else if (mv.to === 'kept') {
        if (mv.from === 'pack') closePack();
        if (cup && rangeGun) {
          go('down', A.motor2(m, l, 'neckL').T, [r, r], [l, 'neckL'], X({ nh: 'L' }));
          go('let', T.neck, [r, r], ['neckL', 'neckL'], X({ fx: 'earsKept', nh: 'L' }));
        } else if (cup) {
          const a = both('neckR', 'neckL');
          go('down', a.T, [r, 'neckR'], [l, 'neckL'], X({}));
          go('let', T.neck, ['neckR', 'neckR'], ['neckL', 'neckL'], X({ fx: 'earsKept' }));
        } else {
          const a = A.motor2(m, r, 'pouchBelt', Tl.pouch);
          go('stow', a.T + T.flap + a.n * HM.correct, [r, 'pouchBelt'], [l, l === 'ear' || l === 'over' || l === 'compress' ? 'side' : l], X({ look: a.n > 0, n: a.n, e: a.e, fx: 'earsKept' }));
        }
      } else if (mv.to === 'pack') {
        openPack(i);
        const a = both('ground', 'ground');
        go('stow', a.T + HM.grasp + KU().feel * 0.5, [r, 'ground'], [l, 'ground'], X({ look: true, fx: 'earsPacked' }));
      } else if (mv.to === 'ground') {
        const lo = lowOf(sim, u, mv.at.z != null ? mv.at.z : 0), site = lo > 0 ? 'low' : 'bench';
        closePack();
        if (lo > low) down(lo); else if (lo < low && !packOpen) rise();
        const a = A.motor2(m, r, site, Tl.set);
        go('lower', a.T, [r, 'ground'], [l, l === 'ground' ? 'side' : l], X({ look: true }));
        go('set', HM.grasp + T.set + a.n * HM.correct, ['ground', 'ground'], [l, l], X({ look: true, n: a.n, e: a.e, fx: 'earsLaid' }));
      }
    });
    closePack();
    /* his hands back to his sides (or his left to the gun's fore-end), up off his knee, and his rifle up into them */
    if (rangeGun) { if (l !== 'guard') go('back', A.motor2(m, l, 'guard').T, [r, r], [l, 'guard'], { nh: 'L' }); }
    else if (r !== 'side' || l !== 'side') { const a = A.motor2(m, r, 'side'), b = A.motor2(m, l, 'sideL'); go('back', Math.max(a.T, b.T), [r, 'side'], [l, 'side'], {}); }
    rise();
    if (hadGun) A.mount(m, steps, 'side', gun);
    return steps;
  }
  HM.registerAct('ears', plan, 'His ear protection');

  /* the act's words over him while he does it */
  function wordsOf(moves       )         {
    const mv = moves[moves.length - 1], k = mv.kind, cup = isCup(k), first = moves.length > 1 ? moves[0] : null;
    const what = cup ? labelOf(k).replace('electronic hearing protection', 'electronic ear defenders') : labelOf(k);
    let s = '';
    if (mv.to === 'ears') s = mv.from === 'pack' ? 'Getting his ' + what + ' out of his pack and ' + (cup ? 'on' : 'in') : mv.from === 'ground' ? 'Taking up the ' + what + ' and putting them ' + (cup ? 'on' : 'in') : (cup ? 'Putting his ' + what + ' on' : 'Putting his ' + what + ' in');
    else if (mv.to === 'kept') s = mv.from === 'ears' ? (cup ? 'Taking his ' + what + ' off, round his neck' : 'Taking his ' + what + ' out, into his pouch') : mv.from === 'pack' ? 'Getting his ' + what + ' out of his pack' : 'Taking up the ' + what;
    else if (mv.to === 'pack') s = (mv.from === 'ears' ? (cup ? 'Taking his ' + what + ' off' : 'Taking his ' + what + ' out') + ' and into his pack' : 'Putting his ' + what + ' away in his pack');
    else if (mv.to === 'ground') s = (mv.from === 'ears' ? (cup ? 'Taking his ' + what + ' off' : 'Taking his ' + what + ' out') + ' and putting them down' : 'Putting his ' + what + ' down');
    if (first && first.kind !== k && first.from === 'ears') s = (isCup(first.kind) ? 'His ' + labelOf(first.kind) + ' off; ' : 'His ' + labelOf(first.kind) + ' out; ') + s.charAt(0).toLowerCase() + s.slice(1);
    return s;
  }
  /* the act, with its words: its time, or 0 */
  P.earMoves = function (           u     , moves       )         {
    if (!on() || !u || !moves || !moves.length) return 0;
    const T = this.handsStart(u, 'ears', { moves });
    if (T > 0) { u.intent = wordsOf(moves); EK.stats.acts++; }
    return T;
  };

  /* ---- each step's own change: the pair where his hands have put it ---------------------------------------------------- */
  const baseStepEnd = P.kitStepEnd, baseDone = P.kitDone, baseAbort = P.kitAbort;
  P.kitStepEnd = function (           u     , h     , s     ) {
    if (h.act !== 'ears') return baseStepEnd ? baseStepEnd.apply(this, arguments) : undefined;
    const e = S.earsOf(u, this), moves = h.arg && h.arg.moves, mv = moves && s.mv != null ? moves[s.mv] : null;
    if (!e || !e.at) return;
    if (s.fx === 'packOff') { if (S.kitUsePackDown) S.kitUsePackDown(this, u, 'ears'); return; }
    if (s.fx === 'packOn') { if (S.kitUsePackUp) S.kitUsePackUp(this, u); return; }
    if (!mv) return;
    const k = mv.kind;
    e.v = (e.v | 0) + 1; e.last = k;      // the pair his hands last had: what "put it down" means after he took it off
    switch (s.fx) {
      case 'earsOff': if (e.worn === k) e.worn = null; e.at[k] = 'hand'; EK.stats.off++; break;
      case 'earsTaken': if (e.at[k]) { e.at[k] = 'hand'; if (mv.from === 'pack') EK.stats.out++; } break;
      case 'earsUp': {
        const it = mv.item;
        if (!lying(this, it) || e.at[k]) { h.failed = true; EK.stats.refused++; return; }
        takeUp(this, it); got(e, k, it.ears.owner != null ? it.ears.owner : it.ears.whose); e.at[k] = 'hand'; EK.stats.up++;
        break;
      }
      case 'earsOn': if (!e.worn || e.worn === k) { e.worn = k; e.at[k] = 'ears'; HEAR.stats.worn++; EK.stats.on++; } break;
      case 'earsKept': e.at[k] = 'kept'; EK.stats.kept++; break;
      case 'earsPacked': e.at[k] = 'pack'; EK.stats.packed++; break;
      case 'earsLaid': {
        const own = e.own && e.own[k] !== undefined ? e.own[k] : u.id;
        S.earPairLay(this, k, mv.at, { owner: own === u.id || own == null ? u.id : own, whose: own === u.id || own == null ? null : own });
        gone(e, k); EK.stats.down++;
        break;
      }
    }
  };
  P.kitDone = function (           u     , h     ) {
    if (h.act !== 'ears') return baseDone ? baseDone.apply(this, arguments) : undefined;
    const e = S.earsOf(u, this);
    if (e && e.at) for (const k of Object.keys(e.at)) if (e.at[k] === 'hand') { e.at[k] = 'kept'; e.v = (e.v | 0) + 1; }
  };
  /* Cut short: what is in his hand he stuffs away where it lives on him (cups round his neck, plugs into his pouch); a pack
     he had taken off is left lying beside him, to be put on again by kit-use.ts's own look when he has the quiet */
  P.kitAbort = function (           u     , h     ) {
    if (h.act !== 'ears') return baseAbort ? baseAbort.apply(this, arguments) : undefined;
    const e = S.earsOf(u, this);
    if (e && e.at) for (const k of Object.keys(e.at)) if (e.at[k] === 'hand') { e.at[k] = 'kept'; e.v = (e.v | 0) + 1; }
    EK.stats.cut++;
  };

  /* ---- his own rule (ear-defence.ts wants), reaching for the pair where it is ------------------------------------------- */
  const rangeDrill = (sim     ) => !!(sim.drill && (sim.drill.kind === 'range' || sim.drill.kind === 'lane'));
  /* the cups go over his ears where nothing on his head is over them (ear-defence.ts's own test, by the helmet's rim) */
  function cupsFit(sim     , u     ) {
    const Hm = S.helmetOf ? S.helmetOf(u, sim) : null, M = S.helmetModel, E = S.headShape && S.headShape.ear;
    if (!Hm || !M || !E) return !(u.headgear === 'helmet');
    return M.shellOf(Hm.type, Hm.k).rim(Math.PI / 2) > E.z + E.h / 2 + 0.02;
  }
  /* A DRILL'S PAIRS: the range lays its own out once, when the detail is on its places (drills.ts setupRange puts each man
     prone at his firing point; battle-lane.ts the lane's man at its start), one for each man who brought nothing for his
     ears, a step ahead of him and to his right (Right-handed 7.234: his left is (sin f, -cos f)); the range's ear defenders,
     plugs for a man whose helmet comes down over his ears. They had been handed to him out of nothing (Muffs 7.267). */
  function layDrillPairs(sim     ) {
    const d = sim.drill;
    if (!d || d.earsLaid) return;
    d.earsLaid = true;
    for (const v of sim.units) {
      if (!v || !v.alive || v.zombie || !v.drillMan) continue;
      const e = S.earsOf(v, sim);
      if (!e || e.carry.some((k        ) => !isHelmet(k))) continue;
      const k = cupsFit(sim, v) ? 'muffs' : 'foam', f = v.angle || 0, c = Math.cos(f), s = Math.sin(f);
      if (S.earPairLay(sim, k, { x: v.x + c * 0.32 - s * 0.3, y: v.y + s * 0.32 + c * 0.3, yaw: f + Math.PI / 2 }, { whose: 'range', owner: v.id })) EK.stats.laid++;
    }
  }
  /* his own pair of them if it lies within his reach, else any of the range's that does, nearest first */
  function drillPairFor(sim     , u     )      {
    let best      = null, bd = EK.near;
    for (const it of sim.earItemsNear(u.x, u.y, EK.near)) {
      if (it.ears.whose !== 'range' || it.ears.owner != null && it.ears.owner !== u.id) continue;
      const d = Math.hypot(it.x - u.x, it.y - u.y) - (it.ears.owner === u.id ? 1 : 0);
      if (d < bd) { bd = d; best = it; }
    }
    return best;
  }
  /* Called by ear-defence.ts's 'hearing.worn' once a second for each man, with what his rule wants in (w, or null). Returns
     true when this file has dealt with him. */
  S.earKitDecide = function (sim     , u     , e     , w               )          {
    if (!on()) return false;
    if (!e.at) S.earKitPlace(u, e, sim);
    packLost(sim, u, e);
    /* a drill on a range or a lane: the range's pairs lie at the men's places (layDrillPairs), and a shooter who brought
       nothing for his ears takes his up from where he is and puts it on (below, when his hands are free) */
    const drill = rangeDrill(sim);
    if (drill) layDrillPairs(sim);
    const bare = drill && !e.carry.some((k        ) => !isHelmet(k));
    /* the man the player is: his hands are the player's (a drill's men, conducted, are still their own about their ears) */
    if (u.possessed || e.told) return true;
    if (w === e.worn && !bare) return true;
    /* a crewman's or an aircrew's cups are on with his helmet */
    if (w && e.at[w] === 'helmet') { e.worn = w; e.v = (e.v | 0) + 1; HEAR.stats.worn++; return true; }
    if (e.worn && e.at[e.worn] === 'helmet') { e.worn = null; e.v = (e.v | 0) + 1; return true; }
    if (u.hands || u.carry || u.incapacitated || u.vehicle || u.board || u.aboardHost || u.mounted != null || u.pw) return true;
    if ((u.downUntil || 0) > sim.time || u.melee && u.melee.grappledBy != null) return true;
    if (bare) {
      const it = drillPairFor(sim, u);
      if (it) sim.earMoves(u, [{ kind: it.ears.kind, from: 'ground', item: it, to: 'ears' }]);
      return true;                                // none in his reach: he fires as he came
    }
    /* what is on and is not wanted comes off first (round his neck, into his pouch) */
    if (e.worn && e.worn !== w) { sim.earMoves(u, [{ kind: e.worn, from: 'ears', to: 'kept' }]); return true; }
    if (!w) return true;
    const from = e.at[w];
    if (from === 'pack') {
      /* in his pack: only with the quiet for the pack's handling, and nothing of the enemy in sight (on a range, at once) */
      const moves = [{ kind: w, from: 'pack', to: 'ears' }], T = sim.handsPlanT(u, 'ears', { moves });
      const quiet = S.kitUseQuiet ? S.kitUseQuiet(sim, u) : 1e9;
      if (!(T > 0)) return true;
      if (!rangeDrill(sim) && (u.seen && u.seen.length || quiet < EK.quiet * T)) return true;
      sim.earMoves(u, moves); return true;
    }
    /* (Quarters 7.424) a man who has just taken up a loud gun off the floor does not stop for his ears with one of theirs in
       sight: everywhere else his ears were seen to before the fight */
    if (sim.scatter && u.seen && u.seen.length) return true;
    if (from === 'kept' || from === 'hand') sim.earMoves(u, [{ kind: w, from: 'kept', to: 'ears' }]);
    return true;
  };

  /* ---- the player's hand on it, through the man ------------------------------------------------------------------------ */
  /* which pair: the one asked for; else the one on his ears; else one kept on him, the one his hands last had first (the muffs
     he has just taken off, not the plugs in his pouch), then an electronic set or plugs that are worn in the fight, then the
     rest; else one in his pack */
  function pick(e     , where          )                {
    const ks = e.carry.filter((k        ) => !isHelmet(k) && where.includes(e.at[k]));
    if (!ks.length) return null;
    const rank = (k        ) => (k === e.last ? 2 : 0) + (ALWAYS[k] ? 1 : 0);
    ks.sort((a        , b        ) => rank(b) - rank(a));
    return ks[0];
  }
  const cap = (s        ) => s.charAt(0).toUpperCase() + s.slice(1);
  P.playerEars = function (           u     , what        , arg      )      {
    if (!on()) return { ok: false, words: '' };
    if (!u || !u.alive || u.incapacitated) return { ok: false, words: '' };
    const e = S.earsOf(u, this);
    if (!e) return { ok: false, words: 'Nothing for his ears' };
    if (!e.at) S.earKitPlace(u, e, this);
    arg = arg || {};
    const theirMan = !u.possessed;
    if (what === 'own') { const was = !!e.told; e.told = null; return { ok: was, words: was ? 'His ears his own call again' : 'His ears are his own call' }; }
    if (u.hands) return { ok: false, words: 'His hands are busy' };
    if (u.carry) return { ok: false, words: 'His hands are full' };
    const helm = e.worn && isHelmet(e.worn) ? e.worn : null;
    const act = (moves       , words         ) => {
      const why = checkMoves(this, u, e, moves);
      if (why) return { ok: false, words: cap(why) };
      const T = this.earMoves(u, moves);
      if (!(T > 0)) {
        if (u.gun && moves.some((mv     ) => !isCup(mv.kind) || mv.from === 'pack' || mv.to === 'pack' || mv.from === 'ground' || mv.to === 'ground'))
          return { ok: false, words: 'That wants both hands: lay the gun down first' };
        return { ok: false, words: 'His hands cannot do that now' };
      }
      if (theirMan) { e.told = { what, at: this.time }; EK.stats.told++; }
      return { ok: true, words: words || wordsOf(moves) };
    };
    if (what === 'toggle') what = e.worn && !helm ? 'off' : 'on';
    if (what === 'on') {
      if (helm) return { ok: false, words: 'His ears are under his ' + labelOf(helm).replace(/^a /, '') };
      if (arg.item) {
        const k = arg.item.ears && arg.item.ears.kind;
        const first        = e.worn && e.worn !== k ? [{ kind: e.worn, from: 'ears', to: 'kept' }] : [];
        return act(first.concat([{ kind: k, from: 'ground', item: arg.item, to: 'ears' }]));
      }
      if (e.worn) return { ok: false, words: cap(theirs(e.worn)) + ' are on already' };
      const k = arg.kind || pick(e, ['kept', 'hand']) || pick(e, ['pack']);
      if (!k) return { ok: false, words: 'He has nothing for his ears: look at a pair (E takes it up)' };
      return act([{ kind: k, from: e.at[k] === 'hand' ? 'kept' : e.at[k], to: 'ears' }]);
    }
    if (what === 'off') {
      if (helm) return { ok: false, words: 'Those are his helmet\'s' };
      if (!e.worn) return { ok: false, words: 'Nothing on his ears' };
      return act([{ kind: e.worn, from: 'ears', to: 'kept' }]);
    }
    if (what === 'pack') {
      const k = arg.kind || (e.worn && !helm ? e.worn : null) || pick(e, ['kept']);
      if (k) return act([{ kind: k, from: e.at[k], to: 'pack' }]);
      const kp = pick(e, ['pack']);
      if (kp) return act([{ kind: kp, from: 'pack', to: 'kept' }]);
      return { ok: false, words: 'Nothing for his ears to put away' };
    }
    if (what === 'down') {
      if (!arg.at) return { ok: false, words: 'Nowhere to put them down' };
      const k = arg.kind || (e.worn && !helm ? e.worn : null) || pick(e, ['kept']);
      if (!k) return { ok: false, words: 'Nothing for his ears to put down' };
      return act([{ kind: k, from: e.at[k], to: 'ground', at: arg.at }], 'Putting ' + theirs(k) + ' down on ' + (arg.at.on || 'it'));
    }
    if (what === 'take') {
      const it = arg.item;
      if (!it || it.kind !== 'ears') return { ok: false, words: '' };
      const k = it.ears.kind;
      if (arg.wear) return this.playerEars(u, 'on', { item: it });
      return act([{ kind: k, from: 'ground', item: it, to: 'kept' }]);
    }
    return { ok: false, words: '' };
  };

  /* what he has and where, for the panel and the line over the view */
  const WHERE      = { ears: 'on', kept: '', pack: 'in his pack', hand: 'in his hand', helmet: 'in his helmet' };
  S.earKitWhere = function (sim     , u     )        {
    const e = u && S.earsOf ? S.earsOf(u, sim) : null;
    if (!e) return [];
    if (!e.at && on()) S.earKitPlace(u, e, sim);
    const out        = [];
    for (const k of e.carry) {
      const w = e.at ? e.at[k] : e.worn === k ? 'ears' : 'kept';
      const where = w === 'kept' ? (isCup(k) ? 'round his neck' : 'in his pouch') : WHERE[w] || w;
      out.push({ kind: k, label: labelOf(k), look: lookOf(k), where, at: w, worn: e.worn === k, range: !!(e.own && e.own[k] === 'range'), helmet: isHelmet(k) });
    }
    return out;
  };
  S.earKitIsCup = isCup;
  if (typeof module !== 'undefined') module.exports = EK;
})(typeof globalThis !== 'undefined' ? globalThis : this);
