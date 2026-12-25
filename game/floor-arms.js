/* GENERATED from src/floor-arms.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* floor-arms.ts (Quarters 7.424): weapons and magazines lying about a hall's floor, and men who come in with nothing.

   WHAT THE BATTLE ALREADY HAD, and what this therefore does not make again.
   - A gun or a magazine lying on the ground is one of the battle's things there (kit.ts groundItems): it has a body
     (things.ts), it is drawn, and a man's hands take it up in the time they need (hands.ts 'pickup', 'mags').
   - A blade or a bar on the ground is on the melee's own list (grapple.ts meleeDropped), and has the reach, the weight and
     the edge it has in a hand (melee-objects.ts).
   - A man with no gun is a man whose gun is not on him (kit.ts longDown), with his bare hands to fight with.
   So this file only decides what lies where, and what a man who takes it becomes. How he comes to know of it and whether he
   goes for it are his own (seek-arms.ts).

   WHAT LIES THERE (spec.scatter):
     per     guns and blades a man, both sides counted together: half a one, one, two
     kinds   each kind off (0), a few (.25) or many (1)
     mags    'in'     a full magazine in every gun, and a loose one for each somewhere else
             'apart'  every gun empty, the ones men come in with too, and two magazines for each lying somewhere else
             'few'    the same with one magazine to every other gun
   The kinds are dealt, not drawn one by one: the shares are laid end to end along a line, and the things are picked off at
   even steps along it. So 'a few' is a few in every round, and eight rifles and a pistol never come up as nine rifles.
   Where each lies is by the best of fourteen: fourteen places at random, and it goes to the one furthest from everything
   down already. That is as even as rain is not: thrown down singly, they lie in heaps with bare floor between.

   PLATFORMS. The guns are of several armies, and a magazine goes into the gun it was made for: thirty rounds of 5.45 are
   nothing to a man with an M4. Two rifles of the same family feed each other (an AKM and an AK-103).

   WHAT HE BECOMES. A man is, to the battle, what he has in his hands: a machine gunner with a machine gun, a marksman with
   a marksman's rifle, a pistol man with a pistol (his section's drills and his own standoff read that). A pistol goes into
   his holster when he takes a long gun, and a magazine for a gun he has not got goes into a pocket until he has.

   Switch: S.floorArmsModel.on. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, W = S.weaponProfiles;
  if (!S.kitModel || !P.kitLay || !S.arenaArms || !W) return;
  const FA      = S.floorArmsModel = S.floorArmsModel || {
    on: true,
    clear: .5,           // m from any cover: room to stoop to it
    edge: 1.4,           // m in from the walls
    tries: 14,           // places looked at for each thing
    loose: { in: 1, apart: 2, few: .5 },    // magazines lying loose for each gun lying
    amounts: { few: .5, enough: 1, plenty: 2 },
    levels: { off: 0, few: .25, many: 1 },
    stats: { laid: 0, mags: 0, blades: 0 },
  };
  /* What each kind is made of; a gun this battle has no table for is left out. */
  FA.kinds = FA.kinds || {
    rifle: { label: 'Rifles', role: 'RIFLE', guns: ['m4a1', 'ak74', 'akm', 'g3'] },
    smg: { label: 'Submachine guns', role: 'RIFLE', guns: ['mp5'] },
    shotgun: { label: 'Shotguns', role: 'RIFLE', guns: ['shotgun', 'r870'] },
    mg: { label: 'Machine guns', role: 'MG', guns: ['m249', 'pkm'] },
    marksman: { label: 'Marksmen\'s rifles', role: 'MARKSMAN', guns: ['svd', 'm110'] },
    pistol: { label: 'Pistols', role: 'PISTOL', guns: ['g17', 'm17', 'makarov', 'm1911a1'] },
    hand: { label: 'Blades and bars', role: null, things: ['machete', 'hatchet', 'crowbar', 'combatknife', 'baton', 'katana'] },
  };
  FA.order = ['rifle', 'smg', 'shotgun', 'mg', 'marksman', 'pistol', 'hand'];
  FA.terms = {
    in: { label: 'In the guns', note: 'A full magazine in every gun, and a loose one for each lying somewhere else.' },
    apart: { label: 'Lying apart', note: 'Every gun is empty, the ones they come in with too. Two magazines for each lie somewhere else.' },
    few: { label: 'Apart, and few', note: 'Every gun is empty, and there is one magazine to every other gun.' },
  };
  /* how much, and how much of each kind, as the menus offer it */
  FA.steps = [[0, 'Nothing', 'A bare floor.'], [.5, 'One to two men', 'Half of them will have to do without, or take it off another man.'], [1, 'One a man', 'As many as there are men. Not every one of them is worth having.'], [2, 'Two a man', 'Something within a few steps of anywhere.']];
  FA.parts = [['many', 'Many', 1], ['few', 'A few', .25], ['off', 'None', 0]];
  /* what a round's terms come to, in a few words, for a summary line */
  FA.say = function (s     )         {
    const T = FA.spec(s);
    if (!T) return '';
    const q = FA.steps.find((k     ) => k[0] === T.per), off = FA.order.filter((k        ) => !T.kinds[k]), on = FA.order.filter((k        ) => T.kinds[k]);
    const which = !off.length ? '' : on.length <= 2 ? ', only ' + on.map((k        ) => FA.kinds[k].label.toLowerCase()).join(' and ') : ', no ' + off.map((k        ) => FA.kinds[k].label.toLowerCase()).join(', no ');
    return 'on the floor: ' + (q ? q[1].toLowerCase() : T.per + ' a man') + which + (T.mags === 'in' ? '' : T.mags === 'apart' ? ', magazines apart' : ', magazines apart and few');
  };
  /* what a man may come in with besides what the arena gave him already (arena.ts arenaArm) */
  S.arenaArms.none = { key: 'none', label: 'Nothing', note: 'Empty hands. What he fights with is what he finds on the floor, or takes off another man.' };
  if (S.battleShape && S.battleShape.push) S.battleShape.push('scatter');
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('meleeObj', 'armsLook');

  /* a round's terms made whole: what is not said is the plain thing */
  FA.spec = function (s     )      {
    if (!s || !(s.per > 0)) return null;
    const kinds      = {};
    let any = 0;
    for (const k of FA.order) { const v = s.kinds && s.kinds[k] != null ? +s.kinds[k] : k === 'mg' || k === 'marksman' ? FA.levels.few : 1; kinds[k] = Math.max(0, Math.min(1, v || 0)); any += kinds[k]; }
    return any > 0 ? { per: Math.min(4, +s.per), kinds, mags: FA.terms[s.mags] ? s.mags : 'in' } : null;
  };
  const dice = (seed        ) => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const usable = (id        ) => !!W[id] && W[id].magazine > 0;
  const kindOf      = {};
  for (const k of FA.order) for (const id of FA.kinds[k].guns || []) kindOf[id] = k;
  FA.kindOf = (id        ) => kindOf[id] || (W[id] && W[id].pistol ? 'pistol' : null);

  /* n things dealt out along the shares (above): every kind its part, to within one */
  function deal(share          , n        , r              )           {
    const sum = share.reduce((a, b) => a + b, 0), out           = [], u = r();
    if (!(sum > 0)) return out;
    for (let i = 0, k = 0, c = share[0]; i < n; i++) { const at = (i + u) / n * sum; while (at >= c && k < share.length - 1) c += share[++k]; out.push(k); }
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; }
    return out;
  }
  FA.deal = deal;

  /* Lay them. men: how many the round has; seed: the round's own, so a replay is the same floor. */
  P.scatterArms = function (           spec     , men        , seed        )      {
    const T = FA.on ? FA.spec(spec) : null;
    this.scatter = T;
    if (!T) return null;
    const r = dice((seed ^ 0x5CA77E12) >>> 0), A = this.arena || {}, w = A.w || A.L || this.map.w, h = A.h || A.L || this.map.h, down        = [];
    const place = ()      => {
      let best      = null, bd = -1;
      for (let k = 0, got = 0; k < FA.tries * 8 && got < FA.tries; k++) {
        const x = FA.edge + r() * (w - 2 * FA.edge), y = FA.edge + r() * (h - 2 * FA.edge);
        if (this.blocked && this.blocked(x, y, FA.clear)) continue;
        got++;
        let d = Infinity;
        for (const q of down) { const e = (q.x - x) * (q.x - x) + (q.y - y) * (q.y - y); if (e < d) d = e; }
        if (d > bd) { bd = d; best = { x, y }; }
      }
      if (best) down.push(best);
      return best;
    };
    const n = Math.max(1, Math.round(T.per * men)), guns           = [];
    const pickOf      = {};
    for (const k of deal(FA.order.map((q        ) => T.kinds[q]), n, r)) {
      const kind = FA.order[k], K = FA.kinds[kind], list = (K.guns ? K.guns.filter(usable) : K.things.filter((q        ) => S.meleeObjects && S.meleeObjects[q]));
      if (!list.length) continue;
      /* its own kinds of it by turns, from a start of its own, so that two rifles are of two armies */
      const at = pickOf[kind] = pickOf[kind] == null ? Math.floor(r() * list.length) : (pickOf[kind] + 1) % list.length, id = list[at], p = place();
      if (!p) break;
      const angle = r() * Math.PI * 2;
      if (K.things) { if (this.meleeDrop) this.meleeDrop({ key: id, x: p.x, y: p.y, owner: null, t: this.time || 0, angle }); FA.stats.blades++; continue; }
      const size = W[id].magazine;
      this.kitLay({ kind: kind === 'pistol' ? 'pistol' : 'long', weaponId: id, x: p.x, y: p.y, angle, n: T.mags === 'in' ? size : 0, size, from: null, state: 'lying', why: 'scatter', keep: true });
      guns.push(id); FA.stats.laid++;
    }
    /* the magazines: for the guns that lie there and the ones the men came in with, so that none is for a gun nobody could have */
    const need = guns.slice();
    if (T.mags !== 'in') for (const u of this.units) if (!u.vehicle && u.kit?.longDown == null && usable(u.weaponId)) need.push(u.weaponId);
    if (need.length) {
      const m = Math.max(1, Math.round(need.length * FA.loose[T.mags]));
      for (let i = need.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = need[i]; need[i] = need[j]; need[j] = t; }
      for (let i = 0; i < m; i++) {
        const id = need[i % need.length], p = place();
        if (!p) break;
        this.kitLay({ kind: 'mag', weaponId: id, x: p.x, y: p.y, angle: r() * Math.PI * 2, n: W[id].magazine, size: W[id].magazine, from: null, state: 'lying', why: 'scatter', keep: true });
        FA.stats.mags++;
      }
    }
    return T;
  };

  /* He comes in with nothing: no gun, no knife, no grenade, no magazine. (Not noFirearm: that is a man who has no business
     with a gun, a townsman, and his hands would not take one up.) */
  P.armsNone = function (           u     )       {
    if (u.vehicle || !this.kitInit) return;
    const K = this.kitInit(u);
    K.longDown = -1; K.blade = 0; K.spade = 0;
    u.weapon = 'RIFLE'; u.activeSlot = 'primary'; u.primaryWeapon = null; u.sidearm = false;
    u.rounds = 0; u.magazines = []; u.spareMagazines = [];
    u.noGrenades = true; u.grenadeLoad = {}; u.grenades = 0; u.smokeCharges = 0; u.charges = 0;
    u.meleeArm = 'hands'; u.bayonetFixed = false;
    u._handsHeld = { long: 'none', pistol: 'none' };           // what is in each hand (hands.ts): the picture goes by it, and it is what he would strike with
    if (this.syncReserve) this.syncReserve(u);
  };
  /* The magazines are on the floor, not in the guns: his own too. */
  P.armsEmpty = function (           u     )       {
    if (u.vehicle) return;
    u.rounds = 0; u.magazines = []; u.spareMagazines = [];
    const s = u.activeSlot === 'secondary' ? u.primaryWeapon : u.sidearm;
    if (s) { s.rounds = 0; s.reserveRounds = 0; if (s.magazines) s.magazines = []; if (s.spareMagazines) s.spareMagazines = []; }
    if (this.syncReserve) this.syncReserve(u);
  };

  const same = (a     , b     ) => !!(a && b && a.magazine === b.magazine && a.caliber === b.caliber);
  FA.fits = (a        , b        ) => same(W[a], W[b]);
  /* A gun off the ground is about to be his (kit.ts takeUp calls these two either side of it). A pistol in his hand goes
     into the holster, with its magazines, when what he takes is a long gun. */
  P.armsTaking = function (           u     , it     )       {
    if (!this.scatter || !it) return;
    const K = this.kitInit(u), w = W[u.weaponId], list = u.magazines || [];
    if (K.longDown != null || u.activeSlot === 'secondary' || !w || !w.pistol) return;
    if (!u.sidearm && it.kind !== 'pistol') {
      u.sidearm = { weapon: 'PISTOL', weaponId: u.weaponId, rounds: u.rounds || 0, reserveRounds: u.reserveRounds || 0, magazines: list, spareMagazines: [], reloadUntil: 0, cooldown: 0, stowedAt: this.time };
      u.rounds = 0; u.magazines = [];
      return;
    }
    /* One holster, and it is full (or it is a pistol for a pistol): the one in his hand is left where the other lay. Its
       magazines go with the pistol he wears if they fit it, and into a pocket if they fit neither. */
    this.kitLay({ kind: 'pistol', weaponId: u.weaponId, x: it.x, y: it.y, angle: it.angle || 0, n: u.rounds || 0, size: w.magazine, from: u.id, state: 'lying', why: 'discard', keep: true });
    u.rounds = 0;
    if (same(w, W[it.weaponId])) return;
    const s = u.sidearm;
    if (s && same(W[s.weaponId], w)) { s.magazines = (s.magazines || []).concat(list); s.reserveRounds = s.magazines.reduce((n        , m     ) => n + m.rounds, 0); }
    else for (const m of list) this.armsPocket(u, { weaponId: u.weaponId, n: m.rounds, size: m.size }, true);
    u.magazines = [];
  };
  P.armsTaken = function (           u     , it     )       {
    if (!this.scatter || !it) return;
    const K = this.kitInit(u), kind = FA.kindOf(it.weaponId), role = kind && FA.kinds[kind].role;
    if (role) u.weapon = role;
    const H = u._handsHeld;
    if (H) { H.long = 'hand'; H.pistol = u.sidearm ? 'holster' : 'none'; }
    if (u.meleeArm === 'hands') u.meleeArm = null;
    if (u.meleeObj && this.meleeDrop) { this.meleeDrop({ key: u.meleeObj, x: u.x, y: u.y, owner: u.id, t: this.time, angle: u.angle || 0 }); u.meleeObj = null; u.meleeArm = null; }
    /* what was in his pocket for it */
    const put = K.put;
    if (put && u.magazines) for (let i = put.length - 1; i >= 0; i--) if (same(W[put[i].weaponId], W[it.weaponId])) { for (const m of put[i].list) u.magazines.push(m); put.splice(i, 1); }
    if (this.syncReserve) this.syncReserve(u);
  };
  /* A magazine off the ground for a gun he has not got: into a pocket. -> true if that is where it went (kit.ts 'mag') */
  P.armsPocket = function (           u     , it     , pocket          )          {
    if (!this.scatter || !it || !it.weaponId) return false;
    const K = this.kitInit(u), g = u.activeSlot === 'secondary' && u.primaryWeapon ? u.primaryWeapon : u;
    if (!pocket && K.longDown == null && same(W[g.weaponId], W[it.weaponId])) return false;
    const put = K.put || (K.put = []);
    let q = put.find((p     ) => same(W[p.weaponId], W[it.weaponId]));
    if (!q) put.push(q = { weaponId: it.weaponId, list: [] });
    q.list.push({ rounds: it.n, size: it.size || W[it.weaponId].magazine });
    return true;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
