/* GENERATED from src/lamp-kit.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* lamp-kit.ts (By their own light 7.422): WHO CARRIES A LAMP, WHERE IT IS ON HIM, AND HIS HAND ON ITS SWITCH.

   A man's light had been a word (u.torch) that three files wrote: on for every man of either side who stood in a building at
   night to clear it, whether he had a lamp or not, and out again as he left; out of nowhere, at no cost of time, and always
   the same lamp. Here a lamp is a thing he has or has not, in a place his hand must go to, and he has a reason to light it.

   WHAT HE HAS (S.lampsOf)
     rail, taped   the light on his rifle: attach.ts's, as his army issues it and as he likes it. It looks where the rifle
                   looks, its switch is under his thumb, and it costs him no hand. But the rifle has to come up for it to show him
                   anything, and he points a rifle at whatever he lights.
     ir            the floodlight in his aiming laser's box: nothing to a bare eye, a torch to every man in goggles, theirs too
     head          a headlamp: it looks where he looks and leaves him both hands. A second, red lamp beside the white. For work:
                   the medic's, the engineer's, the leader's over his map. It lights up the face of whoever he talks to, and is
                   level with his eyes: a round sent at it is well sent.
     angle         the old army torch on his webbing, its head at a right angle: on his strap it lights what is before his chest
                   with nobody holding it. A bulb and two fat cells: a sixteenth of the hand torch's light. A red glass under its ring.
     hand          a small torch in a pocket, for his left hand. It goes where he points it, round a corner without the rest of
                   him, or held out from him, away from where he is shot at. It is slow to get out, and he shoots worse with it.
   Issued by his army and his job (ISSUE, EST), drawn once from a hash of his name as his fit is. A watchman, a patrol of a
   garrison, a clerk with a lamp to do his work by have one for the duty.

   HIS HAND ON THE SWITCH. A gun's light is a thumb's press, a sixth of a second, while his hands are on the gun. The others
   are acts of his hands (hands.ts), timed by his reach as every act is: to his brow, to his strap, or into his pocket and out;
   while one runs he cannot shoot.

   WHEN HE WANTS LIGHT (want): the first of
     - his duty has him with one (life.ts torch, coverage.ts slot.light)
     - he is clearing a building and cannot see a man across the room by what light there is: by his eyes a white light, in
       goggles the infrared one, and that only when there is too little for the tube
     - his hands are at work he cannot see: a wound, a wall: red if he has it
     - somebody he has lost sight of is close by in the dark, and he is the kind to go looking with a light
     - it is too dark to walk, and nobody he fears is about
   and he will not, however dark, when the light would be the death of him: a man who knows his work puts it out when he is
   shot at in the open, and will not light one there with an enemy about. A man who has cleared rooms before lights them in
   glances, a second or so, and moves in the dark between (the light is what they shoot at); one who has not leaves it on.

   SEEN FOR IT (P.lampSeen). A lamp turned to an eye is a point of light, and a point is seen by what it puts on the eye
   (Allard 1876): E = I e^(-beta d) / d2, noticed at some two ten-millionths of a lux on a dark night (the lighthouse
   authorities' figure; the law of sight's own threshold for a point, thirty times over for one not looked for). So a
   weapon light's 25,000 candela are noticed out to the horizon by whoever they shine on, its spill's 200 across a valley, and the glow of its
   lit glass from the side for a kilometre: a man lit by nothing is found by it, and shot at.

   THE CONTRACT
     S.lampKitModel      its switch and figures (on false: u.torch written by the three files as before)
     u.lamps             what he has: [{key, at: 'gun' | 'brow' | 'strap' | 'pocket', red}]
     u.torch, u.lamp, u.lampRed   lit, which, through its red
     u.lampHeld          the hand torch is in his left hand (its cord round his wrist: other acts let it hang)
     u.lampSet           the player's word on it {on, key, red}, while the man is his
     sim.playerLamp(u, 'toggle' | 'next' | 'on' | 'off') -> {ok, words}
     S.lampPlace(sim, u, key, out)   where the lamp is and which way it looks now: {x, y, z, a, e}
   Nothing here is random but the issue, which is his name's. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation, DM = root.CinderDMath, EY = root.CinderEyesight;
  if (!S || !DM) return;
  const P = S.prototype, HM = S.handlingModel;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const LK      = S.lampKitModel || (S.lampKitModel = {});
  if (LK.on == null) LK.on = true;
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('lampKitModel')) L.push('lampKitModel'); }
  Object.assign(LK, {
    thumb: 0.17,          // s: a thumb on a gun's light (EST)
    press: 0.22,          // s: a button on his brow found and pressed, a slide pushed on his chest (EST)
    out: 0.45,            // s: a pocket's flap, and the torch out of it (EST)
    think: 0.25,          // s between a man's looks at whether he wants light
    least: 0.6,           // s: a light is not put out sooner than it was worth lighting, nor lit again
    /* m his eye, or his goggles, must reach a man at by the light in a room for him to clear it without his own. What he must
       tell is not a man but what is in the man's hands: a thing 5 cm across, six lines over it (Johnson's figures: one
       pair to find a thing, three or four to know it), at six metres. A man half a metre across is found by two lines, so
       the same eye finds him at 6 x (0.5 / 0.05) x (6 / 2) = 180 m: .04 lux to a bare eye, .00004 to a good tube. */
    room: 180,
    work: 0.08,           // lux on his hands that he can dress a wound or lay a brick by (a full moon's is .16)
    walk: 1.2,            // m/s: he lights his way where he would have to go slower than this without (feet, below)
    look: 45,             // m within which he goes looking for a man he lost
    flash: [1.1, 0.55],   // s on and off, a trained man's light in a house (EST: "light on, look, light off, move")
    drawn: 30,            // how many times the least light seen draws an eye that is not looking for it
    glow: 0.003,          // the share of its light a lamp's own glass scatters every way forward (EST: dust, a thumb's print)
    /* HOW FAST HE GOES IN THE DARK (footPace). A man goes no faster than he can see what he is about to tread on: something `across`
       metres wide, in time to lift his foot over it (`time` s, a look and a stride; `hurry` when he is shot at and takes the
       risk), and by the feel of his boots alone `feel` metres a second, `floor` on a floor (all EST). By the law of sight:
           a half moon and over     any pace         |  starlight             3.6 m/s: he can run, and not sprint
           thin starlight           2.3: a walk      |  cloud and no moon     1.1: slowly
           a wood under it          0.5: feeling his way, unless he has a light, goggles, or somebody's lamp to walk by */
    feet: { on: true, across: 0.15, time: 1.1, hurry: 0.6, feel: 0.5, floor: 0.9 },
    held: 1.25,           // his hold on a rifle with a torch in the hand under it, against his own (EST)
    /* "PUT THAT LIGHT OUT!" A leader who knows his work (fieldcraft over `strict`) has nobody of his show a white light in the open, whether or not
       there is anybody to see it; one who knows less (over `least`) says so once there is. What he says is a call (cqb-calls.ts), so the man
       does it if he heard it, and minds it `good` seconds. m he sees and says it over; s before he says it again (EST, all but the hearing). */
    word: { on: true, least: 0.35, strict: 0.6, far: 40, again: 6, good: 150, fear: 90, moment: [0.5, 1.5] },   // (moment: s to take in what he sees and speak, the best and what the least adds)
    stats: { acts: 0, thumbs: 0, on: 0, off: 0, told: 0, heard: 0 },
  });
  const on = () => LK.on === true && !!(S.beamModel && S.beamModel.on);

  /* ---- what he has ------------------------------------------------------------------------------------------------------
     the share of an army's men who carry each lamp of their own, by job ('*' every other); red: the share whose old torch has its red
     glass in. EST, from what each army is (factions.ts). */
  const ISSUE      = LK.issue = {
    coalition: { head: { '*': 0.45, MEDIC: 1, ENGINEER: 1, BREACHER: 0.8, lead: 0.9 }, hand: { '*': 0.12, lead: 0.4 }, angle: { '*': 0.05 }, red: 0.9 },
    federation: { head: { '*': 0.2, MEDIC: 0.85, ENGINEER: 0.85, lead: 0.6 }, hand: { '*': 0.2, lead: 0.5 }, angle: { '*': 0.12 }, red: 0.6 },
    legion: { head: { '*': 0.3, MEDIC: 0.9, ENGINEER: 0.9, lead: 0.7 }, hand: { '*': 0.2, lead: 0.5 }, angle: { '*': 0.12 }, red: 0.7 },
    militia: { head: { '*': 0.08, MEDIC: 0.4, ENGINEER: 0.3, lead: 0.2 }, hand: { '*': 0.4, lead: 0.6 }, angle: { '*': 0.14 }, red: 0.2 },
    meridian: { head: { '*': 0.75, MEDIC: 1, ENGINEER: 1, lead: 1 }, hand: { '*': 0.4, lead: 0.6 }, angle: { '*': 0 }, red: 1 },
    baseline: { head: { '*': 0.15, MEDIC: 0.8, ENGINEER: 0.8, lead: 0.3 }, hand: { '*': 0.1, lead: 0.3 }, angle: { '*': 0.35, lead: 0.7 }, red: 0.9 },
    '1944': { head: { '*': 0 }, hand: { '*': 0 }, angle: { '*': 0.12, MEDIC: 0.7, ENGINEER: 0.7, lead: 0.9 }, red: 0.6 },
    cold: { head: { '*': 0 }, hand: { '*': 0 }, angle: { '*': 0.25, MEDIC: 0.9, ENGINEER: 0.9, lead: 1 }, red: 0.85 },
    police: { head: { '*': 0.1 }, hand: { '*': 1 }, angle: { '*': 0 }, red: 0 },
    town: { head: { '*': 0.02 }, hand: { '*': 0.22 }, angle: { '*': 0 }, red: 0 },
    any: { head: { '*': 0.2, MEDIC: 0.8, ENGINEER: 0.8 }, hand: { '*': 0.2 }, angle: { '*': 0.1 }, red: 0.6 },
  };
  /* his own number from 0 to 1 for a thing, by his name (as headgear.ts's) */
  function own(u     , salt        )         {
    const p = u.person;
    let h = 2166136261 >>> 0; const s = salt + ':' + (p && (p.nameKey ?? p.name) || '#' + u.id);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  }
  /* men with no electric light about them, or none of their own to work */
  const none = (u     ) => !u || u.vehicle || u.zombie || u.mech || u.harness || u.duelDress || u.meleeObj || u.squad === 'HORDE';
  function armyOf(sim     , u     )         {
    const cq = u.person && u.person.cqb, era = cq && cq.era && cq.era !== 'modern' ? cq.era : null, D = sim.landingDoctrine ? sim.landingDoctrine() : null;
    const e = era || (D && (D.era === '1944' || D.era === 'cold') ? D.era : null);
    if (e && ISSUE[e]) return e;
    if (u.police) return 'police';
    if (u.civ) return 'town';
    const k = u.kitArmy || u.faction || (sim.factionKey ? sim.factionKey(u.team) : null);
    return ISSUE[k] ? k : 'any';
  }
  const leads = (sim     , u     )          => { const n = sim.commandNet && sim.commandNet.squads && sim.commandNet.squads[u.squad]; return !!n && n.leader === u.id; };
  /* whom he has his gun on, or nobody */
  const mark = (sim     , u     )      => { const v = u.aimTarget != null && sim.entity ? sim.entity(u.aimTarget) : null; return v && v.alive !== false && v.x != null ? v : null; };
  /* his lamps, the best for seeing by first; made again when the gun in his hands is another */
  S.lampsOf = function (sim     , u     )        {
    if (none(u)) return NONE;
    const g = u.activeSlot === 'secondary' ? (u.primaryWeapon && u.primaryWeapon.weaponId) : u.weaponId;
    let R = u.lamps;
    if (R && R.g === g && R.d === (u.lampDuty || 0)) return R.list;
    let f      = null; if (u.activeSlot !== 'secondary') { try { f = sim.fitOf ? sim.fitOf(u) : null; } catch (e) { f = null; } } else f = R ? R.f : null;
    const T = ISSUE[armyOf(sim, u)], job = leads(sim, u) ? 'lead' : u.weapon, L        = [];
    const has = (k        ) => { const t = T[k]; return own(u, 'lamp:' + k) < (t[job] ?? t[u.weapon] ?? t['*'] ?? 0); };
    if (f && f.light) L.push({ key: f.light === 'torch' ? 'taped' : 'rail', at: 'gun', red: false });
    /* (a man whose left strap has a radio's handset or a headset's switch on it has no place for the old torch: a small one for it) */
    const TK = S.talkKitOf ? S.talkKitOf(u, sim) : null, taken = u.radio === true || !!TK && (TK.headset || TK.strap), head = has('head'), angle = !head && has('angle');
    if (has('hand') || u.lampDuty || angle && taken) L.push({ key: 'hand', at: 'pocket', red: false });
    if (head) L.push({ key: 'head', at: 'brow', red: true });
    else if (angle && !taken) L.push({ key: 'angle', at: 'strap', red: own(u, 'lamp:red') < T.red });
    if (f && f.laser) L.push({ key: 'ir', at: 'gun', red: false });
    u.lamps = { g, d: u.lampDuty || 0, f, list: L };
    return L;
  };
  const NONE        = [];
  const find = (L       , k        )      => { for (const q of L) if (q.key === k) return q; return null; };
  const GUN      = { rail: 1, taped: 1, ir: 1 };

  /* ---- his hands to it -------------------------------------------------------------------------------------------------- */
  const inHands = (u     )          => u.activeSlot !== 'secondary' && (!u._handsHeld || u._handsHeld.long === 'hand');
  if (HM && HM.registerAct && S.handsSites) {
    const NEW                        = { lampBrow: ['head', 0.11, 0.01, 0.09], lampStrap: ['chest', 0.15, 0.085, -0.02], lampPocket: ['pelvis', 0.1, 0.15, -0.09], lampOut: ['chest', 0.4, 0.13, -0.06] };
    for (const k in NEW) { if (HM.sites[k]) continue; const s = NEW[k], j = HM.joint0[s[0]]; HM.sites[k] = s; if (j) S.handsSites[k] = [j[0] + s[1], j[1] + s[2], j[2] + s[3]]; }
    HM.registerAct('lamp', function (sim     , u     , m     , arg     , A     )        {
      const H = A.held(u), sec = u.activeSlot === 'secondary', gun = sec ? 'hand' : H.long === 'hand' ? 'hold' : H.long, g = [gun, gun];
      const r = sec ? 'compress' : H.long === 'hand' ? 'grip' : 'side', l = sec || H.long !== 'hand' ? 'side' : 'grip', lf = l === 'side' ? 'sideL' : 'guard';
      const site = arg.at === 'brow' ? 'lampBrow' : arg.at === 'strap' ? 'lampStrap' : 'lampPocket', a = A.motor2(m, lf, site), steps        = [], R = [r, r];
      if (arg.at !== 'pocket') {
        steps.push(A.kstep('reach', a.T, R, [l, site], g, {}));
        steps.push(A.kstep('press', LK.press + a.n * HM.correct, R, [site, site], g, { n: a.n, e: a.e, nh: 'L', fx: 'lampFlip' }));
        steps.push(A.kstep('back', A.motor2(m, site, lf).T, R, [site, l], g, {}));
        return steps;
      }
      const item = { kind: 'lamp', key: 'hand', n: 1 };
      if (arg.out) {
        steps.push(A.kstep('reach', a.T, R, [l, site], g, {}));
        steps.push(A.kstep('out', LK.out + HM.grasp + a.n * HM.correct, R, [site, site], g, { n: a.n, e: a.e, nh: 'L', fx: 'lampOut' }));
        steps.push(A.kstep('up', A.motor2(m, site, lf).T, R, [site, l], g, { item, fx: 'lampFlip' }));
      } else if (arg.away) {
        steps.push(A.kstep('down', a.T, R, [l, site], g, { item, fx: 'lampFlip' }));
        steps.push(A.kstep('stow', LK.out + a.n * HM.correct, R, [site, site], g, { n: a.n, e: a.e, nh: 'L', item, fx: 'lampAway' }));
        steps.push(A.kstep('back', A.motor2(m, site, lf).T, R, [site, l], g, {}));
      }
      return steps;
    }, 'His lamp');
    const baseStepEnd = P.kitStepEnd, baseDone = P.kitDone, baseAbort = P.kitAbort;
    P.kitStepEnd = function (           u     , h     , s     ) {
      if (h.act !== 'lamp') return baseStepEnd ? baseStepEnd.apply(this, arguments) : undefined;
      if (s.fx === 'lampOut') u.lampHeld = true;
      else if (s.fx === 'lampAway') u.lampHeld = false;
      else if (s.fx === 'lampFlip') flip(this, u, h.arg);
    };
    P.kitDone = function (           u     , h     ) { if (h.act !== 'lamp') return baseDone ? baseDone.apply(this, arguments) : undefined; };
    P.kitAbort = function (           u     , h     ) { if (h.act !== 'lamp') return baseAbort ? baseAbort.apply(this, arguments) : undefined; };
  }
  /* the switch itself: lit or out, which, through which glass */
  function flip(sim     , u     , w     )       {
    const was = !!u.torch;
    u.torch = !!w.on; if (w.key) u.lamp = w.key; u.lampRed = !!w.red; u._lampT = sim.time;
    if (was !== u.torch) LK.stats[u.torch ? 'on' : 'off']++;
  }
  /* he does it: at once with a thumb already there, else by an act of his hands. Its time, or 0 if he cannot now */
  function work(sim     , u     , w     )         {
    const L = S.lampsOf(sim, u), q = w.key ? find(L, w.key) : null;
    if (w.on && !q) return 0;
    /* another lamp of his lit already: that one out first */
    const cur = u.torch ? find(L, u.lamp) : null;
    if (w.on && cur && cur.key !== w.key) { const T = work(sim, u, { on: false, key: cur.key }); return T > 0 ? T : 0; }
    const it = q || cur; if (!it) { if (u.torch) flip(sim, u, { on: false }); return u.torch ? 0 : 0.01; }
    if (it.at === 'gun') {
      if (u.hands || !inHands(u)) return 0;
      if (!u._lampDo) { u._lampDo = { t: sim.time + LK.thumb, on: !!w.on, key: it.key, red: false }; LK.stats.thumbs++; }
      return LK.thumb;
    }
    /* the hand torch already in his hand: his thumb is on it */
    if (it.at === 'pocket' && u.lampHeld && (w.on || !w.away)) { if (u.hands) return 0; if (!u._lampDo) u._lampDo = { t: sim.time + LK.thumb, on: !!w.on, key: it.key, red: false }; return LK.thumb; }
    if (it.at === 'pocket' && !u.lampHeld && !w.on) { flip(sim, u, { on: false, key: it.key }); return 0.01; }
    const T = sim.handsStart ? sim.handsStart(u, 'lamp', { at: it.at, key: it.key, on: !!w.on, red: !!w.red && !!it.red, out: it.at === 'pocket' && !!w.on, away: it.at === 'pocket' && !w.on }) : 0;
    if (T > 0) { LK.stats.acts++; u.intent = w.on ? (it.at === 'brow' ? 'Switching his headlamp on' : it.at === 'strap' ? 'Switching on the torch on his chest' : 'Getting his torch out') : it.at === 'pocket' ? 'Putting his torch away' : 'Putting his light out'; }
    return T;
  }

  /* ---- whether he wants one --------------------------------------------------------------------------------------------- */
  const W      = { key: null, red: false, why: '', up: false, at: null, glance: false };
  const want = (key        , why        , o      )      => { W.key = key; W.red = !!(o && o.red); W.why = why; W.up = !!(o && o.up); W.at = o && o.at || null; W.glance = !!(o && o.glance); return W; };
  /* the light at a place without his own lamp's (beams.ts leaves out what is his) */
  function luxBut(sim     , u     , p     )         { const BM = S.beamModel, was = BM.skip; BM.skip = u; try { return sim.luxAt ? sim.luxAt(p) : 0; } finally { BM.skip = was; } }
  const best = (L       , ks          )      => { for (const k of ks) { const q = find(L, k); if (q) return q; } return null; };
  const SEEING = ['rail', 'taped', 'hand', 'head', 'angle'], WORKING = ['head', 'angle', 'hand'], WALKING = ['angle', 'hand', 'head', 'taped', 'rail'];
  const HERE = { x: 0, y: 0, posture: 'stand' };
  function wants(sim     , u     )      {
    const dark = !!(sim.isDark && sim.isDark()), s = u.slot;
    /* the plan he is in may keep him dark, or call for light (coverage.ts slot.light); his duty may have him with one (life.ts) */
    const say = dark && sim.torchWanted ? sim.torchWanted(u, true, null) : null;
    if (say === false) return null;
    /* the word of whoever leads him (word-of-command.ts) */
    if (u.lightsOrder === 'out') { if (!(sim.time > u.lightsTill)) return null; u.lightsOrder = u.lightsTill = null; }
    if (u.lightsOrder === 'on' && dark) {
      const L = S.lampsOf(sim, u), q = sim.gogglesOn && sim.gogglesOn(u) ? find(L, 'ir') : best(L, SEEING);
      if (q) return want(q.key, 'Told to have a light on', { up: q.at === 'gun' });
    }
    if (say && u.lifeState && u.lifeState.torch) {
      /* given him for it if he has none of his own (a watchman, a patrol, a clerk) */
      if (!best(S.lampsOf(sim, u), WALKING)) u.lampDuty = 1;
      const q = best(S.lampsOf(sim, u), ['hand', 'angle', 'head', 'taped', 'rail']);
      if (q) return want(q.key, 'His duty has him with a light', { up: q.at === 'gun' });
    }
    const inside = !!(sim.buildingAt && sim.buildingAt(u.x, u.y)), clearing = inside && (!!say || !!(s && s.task === 'cqc' && (s.cqb || s.cqcPosture === 'stand')));
    if (!dark && !clearing) return null;      // (first: what is on his gun is weighed from when it is first asked for, attach.ts, and by day he has no use for it)
    const L = S.lampsOf(sim, u); if (!L.length) return null;
    const nv = !!(sim.gogglesOn && sim.gogglesOn(u)), T = mark(sim, u);
    if (clearing) {
      const a = u.holdFace ?? u.facing ?? u.angle ?? 0; HERE.x = u.x + DM.cos(a) * 3; HERE.y = u.y + DM.sin(a) * 3;
      const E = luxBut(sim, u, sim.buildingAt && sim.buildingAt(HERE.x, HERE.y) ? HERE : u);
      if (nv) { if (EY.tubeReach(E, u.tubeKind) < LK.room && find(L, 'ir')) return want('ir', 'Too dark in here for his goggles', { up: true }); return null; }
      /* (by day the dim house's own rule, interior-light.ts; at night what his eye reaches by) */
      const dim = dark ? EY.reach(E) < LK.room : S.lightLevel && S.interiorLightModel && S.lightLevel(E) < (S.interiorLightModel.torch || { level: 0.74 }).level, q = dim ? best(L, SEEING) : null;
      if (q) return want(q.key, 'Clearing a dark room', { up: q.at === 'gun', glance: q.at === 'gun' && !T && (s && s.light === 'burst' || !(s && s.light === 'constant') && (sim.skill ? sim.skill(u, 'cqb') : 0.5) > 0.55) });
      return null;
    }
    if (nv || !dark) return null;
    /* what he fears: rounds near him, a man of theirs he has seen or been told of in the last half minute */
    const seen = u.memory && sim.time - u.memory.time < 30 ? u.memory : null, fear = (u.suppression || 0) > 0.12 || !!(u.seen && u.seen.length) || !!seen;
    const steady = sim.skill ? sim.skill(u, 'fieldcraft') : 0.5;
    /* his hands at work he cannot see */
    const p = u.treating != null ? (u.treating === u.id ? u : sim.unitById && sim.unitById(u.treating)) : null, B = u.buildSite;
    const job = p && p.x != null ? p : B && B.x != null && B.status !== 'UNDER FIRE' && B.work && Math.hypot(B.work.x - u.x, B.work.y - u.y) < 2 ? B : null;
    if (job && !((u.suppression || 0) > 0.3 && !inside)) {
      const q = best(L, WORKING);
      if (q && luxBut(sim, u, u) < LK.work) { const at = job === u ? null : job; if (q.red || !fear || inside || steady < 0.4) return want(q.key, job === p ? 'Light on the wound' : 'Light on his work', { red: q.red, at: at ? { x: at.x, y: at.y, z: 0.25 } : { x: u.x + DM.cos(u.facing || 0) * 0.4, y: u.y + DM.sin(u.facing || 0) * 0.4, z: 0.3 } }); }
    }
    /* a man he has lost close by: a policeman goes looking with a torch, and so does a man who knows no better */
    if (seen && !(u.seen && u.seen.length) && sim.time - seen.time < 20) {
      const d = Math.hypot(seen.x - u.x, seen.y - u.y);
      if (d < LK.look && (u.police || steady < 0.4 || inside) && !((u.suppression || 0) > 0.3)) {
        HERE.x = seen.x; HERE.y = seen.y;
        const q = best(L, SEEING); if (q && EY.reach(sim.showLux(HERE, luxBut(sim, u, HERE))) < d) return want(q.key, 'Looking for him with a light', { up: q.at === 'gun', at: { x: seen.x, y: seen.y, z: 1 } });
      }
    }
    /* too dark to walk by, and nobody to fear, or not the sense to */
    if (u.path && u.path.length && (u._speed ?? 1) > 0.2 && (u.police || u.civ || (steady < 0.35 && !fear))) {
      const q = best(L, WALKING); if (q && paceBy(sim, u, sim.showLux(u, luxBut(sim, u, u))) < LK.walk) return want(q.key, 'Too dark to walk by', { up: false, red: false });
    }
    return null;
  }
  /* a man who knows his work, in the open and shot at: out with it */
  const outNow = (sim     , u     )          => (u.suppression || 0) > 0.25 && !(sim.buildingAt && sim.buildingAt(u.x, u.y)) && !(sim.gogglesOn && sim.gogglesOn(u)) && (sim.skill ? sim.skill(u, 'fieldcraft') : 0.5) > 0.3;

  /* his hands and his wits his own */
  const able = (u     )          => !u.incapacitated && !u.pw && !u.surrendered && !u.captive && !(u.lifeState && u.lifeState.sleep);
  function consider(sim     , u     )       {
    if (!able(u)) { u._lampWhy = null; u._lampUp = false; u._lampAt = null; return; }
    /* (his light as he had it when the player took him over) */
    if (u.possessed && !u.lampSet) u.lampSet = { on: !!u.torch, key: u.lamp || (S.lampsOf(sim, u)[0] || W).key, red: !!u.lampRed };
    const mine = u.possessed || u.lampSet;
    let w      = null;
    if (mine) { const q = u.lampSet; if (q && q.on) w = want(q.key, 'His own hand', { red: q.red, up: true }); }
    else { w = wants(sim, u); if (w && outNow(sim, u) && w.key !== 'ir') w = null; }
    u._lampWhy = w ? w.why : null; u._lampUp = !!(w && w.up); u._lampAt = w && w.at || null;
    /* in glances: his own beat, each man's his own */
    let lit = !!w;
    if (w && w.glance) { const c = LK.flash[0] + LK.flash[1], t = (sim.time + own(u, 'lamp:beat') * c) % c; lit = t < LK.flash[0]; }
    const same = u.torch === lit && (!lit || u.lamp === w.key && !!u.lampRed === !!w.red);
    if (same || u.torch === undefined && !lit) {
      /* a torch he is done with goes back in his pocket, once his hands are his own */
      if (!lit && u.lampHeld && !u.hands && sim.time - (u._lampT || 0) > 2 && !(u.seen && u.seen.length)) work(sim, u, { on: false, key: 'hand', away: true });
      return;
    }
    if (!(w && w.glance) && !mine && sim.time - (u._lampT ?? -9) < LK.least) return;
    if (u._lampDo) return;
    work(sim, u, lit ? { on: true, key: w.key, red: w.red } : { on: false, key: u.lamp });
  }

  /* a leader and the lights of his men (LK.word) */
  function minds(sim     , u     )       {
    const w = LK.word, t = sim.time; if (!w.on || !(sim._torches && sim._torches.length) || t < u._lampSaid || u.possessed || u.lifeState || !sim.cqbCall || !sim.isDark || !sim.isDark()) return;
    const node = sim.commandNet && sim.commandNet.squads && sim.commandNet.squads[u.squad]; if (!node || node.leader !== u.id) return;
    const f = sim.skill ? sim.skill(u, 'fieldcraft') : 0.5; if (f < w.least) return;
    const fear = (u.suppression || 0) > 0.12 || !!(u.seen && u.seen.length) || !!(u.memory && t - u.memory.time < w.fear); if (f < w.strict && !fear) return;
    for (const v of sim._torches) {
      if (v === u || v.squad !== u.squad || v.team !== u.team || v.lampRed || v.lamp === 'ir' || v.lifeState || !v.torch || t - (v._lampT || 0) < w.moment[0] + (1 - f) * w.moment[1]) continue;
      const d = Math.hypot(v.x - u.x, v.y - u.y); if (d > w.far || sim.buildingAt && sim.buildingAt(v.x, v.y)) continue;   // (a house is cleared by light)
      const g = (m     )         => sim.heightAt ? sim.heightAt(m.x, m.y) : 0;
      if (sim.losBlocked && sim.losBlocked({ x: u.x, y: u.y, z: g(u) + 1.5 }, { x: v.x, y: v.y, z: g(v) + 1.3 }, null)) continue;
      const call = sim.cqbCall(u, fear ? 'Put that light out!' : 'Get that light out.', fear ? {} : { effort: d < 8 ? 'normal' : 'raised' }); if (!call) return;
      (sim._lightCalls || (sim._lightCalls = [])).push({ call, who: v.id }); u._lampSaid = t + w.again; LK.stats.told++; return;
    }
  }
  /* and whoever heard him (cqb-calls.ts delivers it when he has said it) */
  function minded(sim     )       {
    const Q = sim._lightCalls; for (let i = Q.length; i-- > 0;) {
      const c = Q[i]; if (!c.call.done && sim.time < c.call.t1 + 2) continue; Q.splice(i, 1);
      const v = c.call.heard.includes(c.who) && sim.unitById ? sim.unitById(c.who) : null; if (!v || v.lightsOrder === 'out' && v.lightsTill == null) continue;
      v.lightsOrder = 'out'; v.lightsTill = sim.time + LK.word.good; v._lampNext = 0; LK.stats.heard++;
    }
  }
  /* each step: the thumbs that have come down, and who thinks about light now; and the list of the lit, for whoever asks */
  function step(sim     )       {
    if (sim._lightCalls && sim._lightCalls.length) minded(sim);
    const t = sim.time, out        = [], D = sim.lampsDown, dark = LK.feet.on && !!sim.luxOn && !!(S.nightLit && S.nightLit() && sim.isDark && sim.isDark());
    /* (a man on his feet again has the lamp he went down with, lit as it was) */
    if (D && D.length) for (let i = D.length; i-- > 0;) { const q = D[i], u = sim.unitById ? sim.unitById(q.who) : null; if (!u || !u.alive || u.incapacitated) continue; D.splice(i, 1); u.torch = true; u.lamp = q.key; u.lampRed = q.red; if (q.key === 'hand') u.lampHeld = true; }
    for (const u of sim.units) {
      if (!u.alive || u.incapacitated || u.vehicle || u.zombie) { if (u.torch) fallen(sim, u); continue; }
      const d = u._lampDo;
      if (d && t >= d.t) { u._lampDo = null; if (inHands(u) || !GUN[d.key]) flip(sim, u, d); }
      /* a gun's light is a thumb held down: the gun out of his hands, or his wits gone, it is out */
      if (u.torch && GUN[u.lamp] && !inHands(u)) flip(sim, u, { on: false });
      if (!(t < u._lampNext)) { u._lampNext = t + LK.think * (0.9 + 0.2 * ((u.id * 7919 % 97) / 97)); consider(sim, u); minds(sim, u); }
      if (u.torch) out.push(u);
      /* how fast he can go by what he sees underfoot (footPace): looked at four times a second, each man in his own turn */
      if (dark && (sim.tick + u.id) % 8 === 0) u._tread = paceBy(sim, u, sim.showLux(u, sim.luxOn(u)));
    }
    sim._torches = out;
  }
  /* a lit lamp whose man is hit: a thumb's light goes out with him. The torch from his hand burns on where it fell, on its side;
     the lamp on his brow or his strap burns on on him, wherever he lies or is dragged, and shows him to everybody */
  function fallen(sim     , u     )       {
    const held = u.lampHeld; u.torch = false; u._lampDo = null; u.lampHeld = false;
    if (u.vehicle || u.zombie || GUN[u.lamp]) return;
    const a = (u.facing ?? u.angle ?? 0) + (own(u, 'lamp:fell') - 0.5) * 2.4, D = sim.lampsDown || (sim.lampsDown = []), key = u.lamp || 'hand';
    if (key === 'hand' && !held) return;
    D.push({ id: 'f' + u.id, who: u.id, on: key !== 'hand', key, red: !!u.lampRed, x: u.x + DM.cos(a) * 0.5, y: u.y + DM.sin(a) * 0.5, a, e: key === 'head' ? 0.35 : key === 'angle' ? 0.9 : 0.03, t: sim.time });
    if (D.length > 40) D.shift();
  }
  if (S.beamModel) (S.beamModel.sources || (S.beamModel.sources = [])).push((sim     , lamp     ) => {
    const D = sim.lampsDown; if (!D || !D.length || !on()) return;
    for (const q of D) {
      const v = q.on && sim.unitById ? sim.unitById(q.who) : null, x = v ? v.x : q.x, y = v ? v.y : q.y;
      lamp(q.id, null, q.key, x, y, (sim.heightAt ? sim.heightAt(x, y) : 0) + (q.on ? 0.22 : 0.05), q.a, q.e, q.red ? S.beamModel.red : 1, q.red ? { rgb: [1, 0.05, 0.01], sp: 0.06, red: true, down: q } : { down: q });
    }
  });

  /* ---- where it is, and which way it looks ------------------------------------------------------------------------------- */
  const HIGH      = { prone: 0.32, crouch: 1.05, stand: 1.45 }, BROW      = { prone: 0.42, crouch: 1.18, stand: 1.72 };
  S.lampPlace = function (sim     , u     , key        , o     )      {
    const g = sim.heightAt ? sim.heightAt(u.x, u.y) : 0, C = u.possessed && u.ctrl ? u.ctrl : null, body = C ? C.yaw : u.facing ?? u.angle ?? 0, head = u.head ?? body, z1 = HIGH[u.posture] || HIGH.stand;
    const T = C ? null : mark(sim, u), at = C ? null : u._lampAt;
    let a = body, e = -0.04, z = g + z1, f = 0.4, l = 0;
    if (GUN[key]) {
      /* along the gun: at his mark, along his look with it up, or at the ground before him with it down (hands.ts carryOf) */
      const c = C ? 'high' : S.carryOf ? S.carryOf(sim, u, sim.time) : 'high';
      if (C) { a = C.weaponYaw ?? C.yaw; e = C.pitch || 0; }
      else if (T && (c === 'aim' || c === 'high')) { const dx = T.x - u.x, dy = T.y - u.y, d = Math.sqrt(dx * dx + dy * dy); a = DM.atan2(dy, dx); if (d > 1) e = DM.atan2((sim.heightAt ? sim.heightAt(T.x, T.y) : 0) + 1 - z, d); }
      else if (c === 'low' || c === 'patrol' || c === 'act') { e = c === 'patrol' ? -0.85 : -0.6; z -= 0.25; }
      f = 0.55; o.off = C ? (C.ads > 0.3 ? 0.07 : 0.3) : c === 'aim' ? 0.07 : 0.3;      // (his cheek on the stock, the lamp is a hand's breadth under his line of sight)
    } else if (key === 'head') {
      o.off = 0.09; a = head; e = C ? (C.pitch || 0) - 0.03 : -0.11; z = g + (BROW[u.posture] || BROW.stand); f = 0.12;
    } else if (key === 'angle') { o.off = 0.42; a = body; e = C ? clamp((C.pitch || 0) * 0.5 - 0.1, -0.6, 0.3) : -0.13; z = g + z1 - 0.05; f = 0.17; l = 0.085; }
    else {
      const c = C ? (C.ads > 0.3 ? 'aim' : 'low') : S.carryOf ? S.carryOf(sim, u, sim.time) : 'low';
      a = head; e = C ? C.pitch || 0 : -0.1; z = g + z1 - 0.08; f = 0.45; l = 0.13; o.off = 0.38;
      /* (his rifle up, the torch is under its fore-end in the same hand, and looks where the rifle looks) */
      if ((c === 'aim' || c === 'high') && inHands(u)) {
        f = 0.5; l = 0.04; o.off = 0.12; if (C) { a = C.weaponYaw ?? C.yaw; e = C.pitch || 0; }
        else if (T) { const dx = T.x - u.x, dy = T.y - u.y, d = Math.sqrt(dx * dx + dy * dy); a = DM.atan2(dy, dx); if (d > 1) e = DM.atan2((sim.heightAt ? sim.heightAt(T.x, T.y) : 0) + 1 - z, d); }
        else a = body;
      }
      /* his hands at something else, the torch hangs by its cord from his wrist and lights his feet */
      if (u.hands && u.hands.act !== 'lamp') { e = -1.35; z = g + z1 * 0.6; }
    }
    if (at && !GUN[key] && !(u.hands && key === 'hand' && u.hands.act !== 'lamp')) {
      const dx = at.x - u.x, dy = at.y - u.y, d = Math.sqrt(dx * dx + dy * dy), zt = (sim.heightAt ? sim.heightAt(at.x, at.y) : 0) + (at.z || 0);
      if (d > 0.15) { const w = DM.atan2(dy, dx); a = key === 'angle' ? body + clamp(DM.atan2(DM.sin(w - body), DM.cos(w - body)), -0.3, 0.3) : w; }
      e = clamp(DM.atan2(zt - z, Math.max(0.2, d - f)), key === 'angle' ? -0.9 : -1.45, 0.8);
    }
    /* from where he leans to; and never from the far side of the wall he stands against */
    const ca = DM.cos(a), sa = DM.sin(a), x = u.x + (u.leanX || 0), y = u.y + (u.leanY || 0);
    o.x = x + ca * f + sa * l; o.y = y + sa * f - ca * l; o.z = z; o.a = a; o.e = e;
    if (x !== u.x || y !== u.y) { FROM.x = x; FROM.y = y; FROM.z = z; if (S.lampThisSide(sim, u, FROM)) { o.x = FROM.x; o.y = FROM.y; return o; } }
    S.lampThisSide(sim, u, o); return o;
  };
  /* a lamp held out through a wall he stands against (a thin one, at arm's length) is put back to his own side of it, a finger's length
     off its face: from where it was, it lit the next room. True if it was. */
  const FROM = { x: 0, y: 0, z: 0 }, HIM = { x: 0, y: 0, z: 0 };
  S.lampThisSide = function (sim     , u     , o     )          {
    if (!sim.ray) return false;
    HIM.x = u.x; HIM.y = u.y; HIM.z = o.z;
    const r = sim.ray(HIM, o, u); if (!r || r.o && r.o.terrain || !(r.t < 1)) return false;
    const d = Math.sqrt((o.x - u.x) * (o.x - u.x) + (o.y - u.y) * (o.y - u.y)) || 1, t = Math.max(0, r.t - 0.06 / d);
    o.x = u.x + (o.x - u.x) * t; o.y = u.y + (o.y - u.y) * t; return true;
  };
  /* a man who wants his gun's light on what is ahead of him has the gun up for it (hands.ts S.carryOf): lights are aimed */
  const baseCarry = S.carryOf;
  if (baseCarry) S.carryOf = function (sim     , u     , t     ) {
    const c = baseCarry(sim, u, t);
    return (c === 'patrol' || c === 'low') && u.torch && u._lampUp && GUN[u.lamp] && !u._carryLow && on() && !(sim && sim.time < (u.reloadUntil || 0)) ? 'high' : c;
  };

  /* the most he can go at by what he sees of the ground (m/s): by a light E on it, and as he stands */
  function paceBy(sim     , u     , E        )         {
    const F = LK.feet; return EY.tread(E, F.across) / ((u.suppression || 0) > 0.25 ? F.hurry : F.time) + (sim.indoors && sim.indoors(u) ? F.floor : F.feel);
  }
  LK.paceBy = paceBy;      // (Borrowed light 7.425: for whoever weighs lighting his way, searchlight.ts)
  P.footPace = function (           u     )         {
    return u._tread == null || u.torch && u.lamp !== 'ir' || this.gogglesOn && this.gogglesOn(u) ? Infinity : u._tread;
  };
  if (S.soldierShape) S.soldierShape.fields.push('_tread');
  const baseGo = P.movementFactor;
  if (baseGo) P.movementFactor = function (           u     )         {
    const f = baseGo.call(this, u);
    if (!(f > 0.3) || !LK.feet.on || !on() || !u || u.zombie || u.vehicle || u.inAir || u.posture === 'prone' || !(S.nightLit && S.nightLit() && this.isDark && this.isDark())) return f;
    const most = this.footPace(u) / 1.7;      // (a factor of one is a man's walk, 1.7 m/s: locomotion.ts)
    return f > most ? most : f;
  };

  /* a rifle held over a torch in the same hand, or a pistol in one hand: every round he lays goes wider (held) */
  const baseSpread = P.baseSpread;
  if (baseSpread) P.baseSpread = function (           u     , target     , crossing     )         { const s = baseSpread.call(this, u, target, crossing); return u && u.lampHeld === true && on() ? s * LK.held : s; };

  /* ---- seen for it ------------------------------------------------------------------------------------------------------- */
  /* how far off v's lamp would still draw u's eye (m), as it shines now; nought if it does not shine his way */
  P.lampSeen = function (u     , v     )         {
    if (!on() || !this._beamWho || !this._beamWho.has(v)) return 0;
    const B = S.beams, nv = !!(this.gogglesOn && !u.vehicle && this.gogglesOn(u)), gu = this.heightAt ? this.heightAt(u.x, u.y) : 0, ez = gu + (u.vehicle ? 2 : BROW[u.posture] || BROW.stand) - 0.1;
    let E = 0, D = 0;
    for (let b = this._beamWho.get(v); b; b = b.next) {
      if (b.ir && !nv) continue;
      const dx = u.x - b.x, dy = u.y - b.y, dz = ez - b.z, d2 = Math.max(0.25, dx * dx + dy * dy + dz * dz), d = Math.sqrt(d2), c = (dx * b.dx + dy * b.dy + dz * b.dz) / d;
      /* its beam and its spill; and its lit glass, from anywhere it can be seen at all */
      const g = b.ir || c < -0.05 ? 0 : LK.glow * b.L.lm * b.k / 6.283 * (0.3 + 0.7 * Math.max(0, c)) * DM.exp(-B.airOf(this) * d);
      E += ((b.ir ? 5 : 1) * B.toward(this, b, dx, dy, dz, d, B.airOf(this)) + g) / d2; D = Math.max(D, d);
    }
    if (!(E > 0)) return 0;
    /* the law's own least for a point (Ricco: dL a2 is all that counts), at what his eye is used to */
    NP.n = u._eyN ?? -3; NP.p = u._eyP || 0; const p = EY.at(Math.max(1e-5, EY.eyeOver(NP))).p, least = LK.drawn * 0.7854 * p * p / 11818104;
    return D * Math.sqrt(E / least);
  };
  const NP = { n: 0, p: 0 };

  /* ---- the player's hand on it --------------------------------------------------------------------------------------------- */
  const SAY      = { rail: 'the light on his rifle', taped: 'the torch taped to his gun', hand: 'his torch', angle: 'the torch on his chest', head: 'his headlamp', ir: 'his infrared light' };
  const saidOf = (w     ) => SAY[w.key] + (w.red ? ', through red' : '');
  /* the ways he can have light, in turn: each lamp, and its red */
  function ways(sim     , u     )        { const o        = []; for (const q of S.lampsOf(sim, u)) { if (q.key !== 'angle' || !q.red) o.push({ key: q.key, red: false }); if (q.red) o.push({ key: q.key, red: true }); } return o; }
  S.lampWays = ways; S.lampSaid = saidOf;
  P.playerLamp = function (u     , how        )      {
    if (!on()) return { ok: false, words: 'No lamps here' };
    const L = ways(this, u); if (!L.length) return { ok: false, words: 'He has no lamp' };
    const q = u.lampSet || (u.lampSet = { on: !!u.torch, key: u.torch ? u.lamp : L[0].key, red: u.torch ? !!u.lampRed : L[0].red });
    let i = L.findIndex((x) => x.key === q.key && x.red === !!q.red); if (i < 0) { i = 0; q.key = L[0].key; q.red = L[0].red; }
    if (how === 'next') { const w = L[(i + 1) % L.length]; q.key = w.key; q.red = w.red; if (L.length < 2) return { ok: false, words: 'He has only ' + saidOf(q) }; }
    else q.on = how === 'on' ? true : how === 'off' ? false : !q.on;
    u._lampNext = 0;
    const gun = GUN[q.key];
    if (q.on && gun && !inHands(u)) return { ok: false, words: 'His rifle is not in his hands' };
    const w = saidOf(q);
    return { ok: true, words: w.charAt(0).toUpperCase() + w.slice(1) + (q.on ? ': on' : how === 'next' ? ': chosen' : ': out') };
  };
  /* no longer his: the man's own judgement again */
  const baseRelease = P.release;
  if (baseRelease) P.release = function (           u     ) { const r = baseRelease.apply(this, arguments); if (u && u.lampSet) u.lampSet = null; return r; };

  if (S.soldierShape) S.soldierShape.fields.push('tubeKind', 'lamps', 'lampSet', 'lampHeld', 'lampDuty', 'lightsOrder', 'lightsTill', '_lampSaid', '_lampT', '_lampDo', '_lampNext', '_lampWhy', '_lampUp', '_lampAt');
  if (Array.isArray(S.battleShape)) for (const k of ['lampsDown', '_lightCalls']) if (!S.battleShape.includes(k)) S.battleShape.push(k);
  if (root.CinderEngine) root.CinderEngine.system({ name: 'lamps', reads: ['units', 'units.hands', 'light'], writes: ['units.torch', 'units.hands'], phase: 'end', before: ['beams'], when: () => on(), run: step });
  LK.step = step; LK.wants = wants; LK.work = work; LK.flip = flip; LK.own = own; LK.armyOf = armyOf;
  root.CinderLampKit = LK;
  if (typeof module !== 'undefined' && module.exports) module.exports = LK;
})(typeof globalThis !== 'undefined' ? globalThis : this);
