/* GENERATED from src/headset.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* headset.ts (At the consoles 7.106): a man at a set, by hand. His headset and its microphone, the press-to-talk on its
   cord, the switches of his panel, his trackball and his keys: each a thing his hands do, as the battle's hands do
   everything else (hands.js: the way a hand goes, timed by his arm and his skill, the miss and its corrections, drawn by
   every view from the same strokes).

   Why. A man on a radio or an intercom does not talk by being said to: his hand finds the switch first, and he speaks
   when it is down. A track is not hooked by wishing: his hand rolls a ball under the cursor to the symbol and presses.
   A headset worn for an hour presses on the head and he settles it; a jolt shifts it and he puts it right; a boom left
   alone drifts off the lips. None of it is scripted here: each act is started by what the man is doing (aew-crew.ts for
   the airborne crew: a call to make, a track to hook, an identity to type, a net to listen to) and takes the time his
   hands take, which is then the battle's time for it.

   THE SITES (m on the standard man, [joint, forward, left, up], as hands.js's): his right earcup (hands.js has the left,
   'ear'), the boom before his lips, the press-to-talk on its cord clipped at his chest, and the things of a console as
   they are before a man sat at a desk 0.75 m high: his keys, the trackball by his right hand, the panel of switches by
   his left (the nets he listens to and talks on), and where his hands rest on the desk. A view puts each on its own
   figure (aew-cabin.ts: on the console in front of him).

   THE ACTS
     ptt       the press-to-talk: the free hand to it, the press, held while he speaks (arg.talk s), let go, back. With
               arg.nudge his hand sets the boom to his lips first.
     hook      the trackball: his hand to it if it is not there, the ball rolled until the cursor is on the symbol, the
               button. The roll takes what Fitts's law gives a pointing hand: MT = a + b log2(D / W + 1), D the cursor's
               travel on the glass and W the target there (arg.D, m); his b by arg.skill.
     keys      both hands to the keys, arg.n keys, back.
     select    a switch on his panel: the hand to it, found and pressed (a button's tolerance: hands.js tolKit.control),
               back.
     headset   a hand to an earcup, the headset settled, back.
     mic       a hand to the boom, nudged to his lips, back.
   arg.rest = {R, L}: where his hands rest at that set (the trackball for a man who watches a scope, else the desk), so an
   act starts and ends where his hands are. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, HM = S.handlingModel;
  if (!HM || !HM.registerAct || !HM.api || !S.handsSites) return;
  const DM = root.CinderDMath;
  const log2 = (x        ) => (DM && DM.log ? DM.log(x) : Math.log(x)) / Math.LN2;

  const HS      = S.headsetModel = {
    on: true,
    /* the press-to-talk's press (s), as a radio's handset's (hands.js RM.key); its tolerance (m): a cord's switch the size
       of a thumb, found by feel (EST) */
    key: .25, cordTol: .02,
    /* a switch on a panel: found and pressed (s); its tolerance is hands.js's for a control (tolKit.control) */
    press: .2,
    /* the trackball (EST: MacKenzie, Sellen and Buxton 1991's trackball, as recalled: some 3 bits a second, so b about
       0.33 s a bit, and a few tenths besides): a and b (s), the target's width on the glass (m: a symbol and the hook's
       reach round it), the button (s); b for a man of no skill and of full skill at it (his acquisition) */
    fitts: { a: .2, b: [.42, .26], W: .012, click: .15 },
    /* a key (s): a man at a keyboard all watch, checking as he goes (EST) */
    keyS: .3,
    /* the headset settled: his hand on the cup (s) */
    settle: .8,
    /* the boom set to his lips (s) */
    nudge: .35,
    /* how the seat's shaking widens his aim: his endpoint error and the trackball's cursor scatter grow by 1 + shake x the
       shaking's root mean square (m/s^2, aboard.ts's ride: the felt force about its own mean over the last second). EST:
       whole-body vibration of about 1 m/s^2 makes a seated man's pointing half as rough again (Griffin's handbook, as
       recalled: manual control's error grows about in proportion to the vibration's magnitude) */
    shake: .5,
    stats: { ptt: 0, hook: 0, keys: 0, select: 0, headset: 0, mic: 0 },
  };

  /* ---- the sites --------------------------------------------------------------------------------------------------- */
  const NEW                        = {
    earR: ['head', .04, -.09, -.04],
    mic: ['head', .11, .045, -.1],
    cord: ['chest', .14, .06, -.14],
    keysL: ['chest', .4, .1, -.34], keysR: ['chest', .4, -.08, -.34],
    ball: ['chest', .4, -.3, -.33],
    panel: ['chest', .34, .34, -.3],
    deskL: ['chest', .3, .16, -.36], deskR: ['chest', .3, -.16, -.36],
  };
  const SITE = S.handsSites;
  for (const k in NEW) {
    if (HM.sites[k]) continue;
    const s = NEW[k], j = HM.joint0[s[0]];
    HM.sites[k] = s; SITE[k] = [j[0] + s[1], j[1] + s[2], j[2] + s[3]];
  }

  /* ---- the plans ----------------------------------------------------------------------------------------------------- */
  const efOf = (arg     ) => 1 + HS.shake * Math.max(0, (arg && arg.shake) || 0);
  const restOf = (arg     ) => ({ R: (arg && arg.rest && arg.rest.R) || 'deskR', L: (arg && arg.rest && arg.rest.L) || 'deskL' });
  const NONE           = ['none', 'none'];
  /* the press-to-talk */
  function planPtt(sim     , u     , m     , arg     , A     )        {
    const r = restOf(arg), steps        = [], T = A.T(), talk = Math.max(.05, arg.talk || .05);
    let from = r.L;
    if (arg.nudge) {
      const a = A.motor2(m, from, 'mic');
      steps.push(A.kstep('toMic', a.T, [r.R, r.R], [from, 'mic'], NONE, {}));
      steps.push(A.kstep('nudge', HS.nudge, [r.R, r.R], ['mic', 'mic'], NONE, {}));
      from = 'mic'; HS.stats.mic++;
    }
    const a = A.motor(m, from, 'cord', HS.cordTol, efOf(arg)), b = A.motor2(m, 'cord', r.L);
    steps.push(A.kstep('reach', a.T, [r.R, r.R], [from, 'cord'], NONE, {}));
    steps.push(A.kstep('key', HS.key + a.n * HM.correct, [r.R, r.R], ['cord', 'cord'], NONE, { n: a.n, e: a.e, nh: 'L', key: true }));
    steps.push(A.kstep('talk', talk, [r.R, r.R], ['cord', 'cord'], NONE, { key: true, talk: true }));
    steps.push(A.kstep('back', b.T, [r.R, r.R], ['cord', r.L], NONE, {}));
    HS.stats.ptt++;
    return steps;
  }
  /* the trackball, by Fitts's law */
  function rollT(arg     )         {
    const F = HS.fitts, sk = Math.max(0, Math.min(1, arg.skill != null ? arg.skill : .5)), b = F.b[0] + (F.b[1] - F.b[0]) * sk;
    /* (the shaking scatters the cursor as it does his hand: the target as good as smaller) */
    return F.a + b * log2(Math.max(0, arg.D || 0) / (F.W / efOf(arg)) + 1);
  }
  function planHook(sim     , u     , m     , arg     , A     )        {
    const r = restOf(arg), steps        = [];
    if (r.R !== 'ball') steps.push(A.kstep('toBall', A.motor2(m, r.R, 'ball').T, [r.R, 'ball'], [r.L, r.L], NONE, {}));
    steps.push(A.kstep('roll', rollT(arg), ['ball', 'ball'], [r.L, r.L], NONE, { roll: true, look: true }));
    steps.push(A.kstep('click', HS.fitts.click, ['ball', 'ball'], [r.L, r.L], NONE, { click: true }));
    if (r.R !== 'ball') steps.push(A.kstep('fromBall', A.motor2(m, 'ball', r.R).T, ['ball', r.R], [r.L, r.L], NONE, {}));
    HS.stats.hook++;
    return steps;
  }
  function planKeys(sim     , u     , m     , arg     , A     )        {
    const r = restOf(arg), n = Math.max(1, arg.n | 0), a = A.motor2(m, r.R, 'keysR'), b = A.motor2(m, r.L, 'keysL');
    const T0 = Math.max(a.T, b.T);
    HS.stats.keys++;
    return [
      A.kstep('toKeys', T0, [r.R, 'keysR'], [r.L, 'keysL'], NONE, {}),
      A.kstep('type', n * HS.keyS, ['keysR', 'keysR'], ['keysL', 'keysL'], NONE, { type: true, look: true }),
      A.kstep('fromKeys', T0, ['keysR', r.R], ['keysL', r.L], NONE, {})];
  }
  function planSelect(sim     , u     , m     , arg     , A     )        {
    const r = restOf(arg), a = A.motor(m, r.L, 'panel', A.T().control, efOf(arg)), b = A.motor2(m, 'panel', r.L);
    HS.stats.select++;
    return [
      A.kstep('reach', a.T, [r.R, r.R], [r.L, 'panel'], NONE, { look: a.n > 0 }),
      A.kstep('press', HS.press + a.n * HM.correct, [r.R, r.R], ['panel', 'panel'], NONE, { n: a.n, e: a.e, nh: 'L', look: a.n > 0, press: true }),
      A.kstep('back', b.T, [r.R, r.R], ['panel', r.L], NONE, {})];
  }
  /* the cup on the side of his free hand: his left, unless it is the right that rests on the desk and the left is busy */
  function planHeadset(sim     , u     , m     , arg     , A     )        {
    const r = restOf(arg), left = arg.side !== 'R', cup = left ? 'ear' : 'earR', from = left ? r.L : r.R;
    const a = A.motor2(m, from, cup), b = A.motor2(m, cup, from);
    HS.stats.headset++;
    const R0 = left ? [r.R, r.R] : [from, cup], L0 = left ? [from, cup] : [r.L, r.L];
    const R1 = left ? [r.R, r.R] : [cup, cup], L1 = left ? [cup, cup] : [r.L, r.L];
    const R2 = left ? [r.R, r.R] : [cup, from], L2 = left ? [cup, from] : [r.L, r.L];
    return [A.kstep('reach', a.T, R0, L0, NONE, {}), A.kstep('settle', HS.settle, R1, L1, NONE, { settle: true }), A.kstep('back', b.T, R2, L2, NONE, {})];
  }
  function planMic(sim     , u     , m     , arg     , A     )        {
    const r = restOf(arg), a = A.motor2(m, r.L, 'mic'), b = A.motor2(m, 'mic', r.L);
    HS.stats.mic++;
    return [A.kstep('reach', a.T, [r.R, r.R], [r.L, 'mic'], NONE, {}), A.kstep('nudge', HS.nudge, [r.R, r.R], ['mic', 'mic'], NONE, {}), A.kstep('back', b.T, [r.R, r.R], ['mic', r.L], NONE, {})];
  }
  HM.registerAct('ptt', planPtt, 'On the intercom');
  HM.registerAct('hook', planHook, 'Hooking a track');
  HM.registerAct('keys', planKeys, 'At his keys');
  HM.registerAct('select', planSelect, 'Selecting a net on his panel');
  HM.registerAct('headset', planHeadset, 'Settling his headset');
  HM.registerAct('mic', planMic, 'Setting his microphone to his lips');

  /* ---- (Off his ears 7.291) his helmet off his head, and on again -------------------------------------------------------
     A crewman's earphones and microphone are in his helmet (crewmen.ts CREW_KIT: the crewman's helmet's cups and boom, the
     padded helmet's earphones and throat microphone, the 1944 tank helmet's, the headphones over a side cap). With it off
     his head he is off his crew's intercom and his vehicle's set both ways, and his ears are open to the hull.
       OFF   both hands to its sides, the strap undone and the helmet lifted (HS.doff, EST), down into his lap (where his
             hands rest at his station: deskL and deskR, the crew's rest), set there
       ON    taken up from his lap, up to his head, pulled on, settled and strapped (HS.don, EST), his hands back
     It is off his ears from the end of the lift and on from the end of the seating, as Ear kit 7.284's pairs are: u.helm
     {off, t, prev, told} is the state from battle time t on, and the other before it (S.headsetOff). A man the player told
     keeps to it (told) until his own call is given back; his own call is to wear it at his station (crew-intercom.ts). */
  HS.doff = 1.4; HS.don = 1.6; HS.lapSet = .2;
  HS.stats.doff = 0; HS.stats.don = 0;
  const EARPHONED                          = { crewhelm: true, padded: true, tanker44: true, sidecap: true, headset: true };
  HS.earphoned = EARPHONED;
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('helm');
  S.headsetOff = function (u     , t        )          { const h = u && u.helm; return !!h && (t >= h.t ? !!h.off : !h.off); };
  function planDoff(sim     , u     , m     , arg     , A     )        {
    const r = restOf(arg), a = A.motor2(m, r.L, 'ear'), b = A.motor2(m, r.R, 'earR'), T1 = Math.max(a.T, b.T);
    const c = A.motor2(m, 'ear', r.L), d = A.motor2(m, 'earR', r.R), T2 = Math.max(c.T, d.T);
    return [A.kstep('reach', T1, [r.R, 'earR'], [r.L, 'ear'], NONE, {}), A.kstep('lift', HS.doff, ['earR', 'earR'], ['ear', 'ear'], NONE, {}),
      A.kstep('down', T2, ['earR', r.R], ['ear', r.L], NONE, {}), A.kstep('set', HS.lapSet, [r.R, r.R], [r.L, r.L], NONE, {})];
  }
  function planDon(sim     , u     , m     , arg     , A     )        {
    const r = restOf(arg), a = A.motor2(m, r.L, 'ear'), b = A.motor2(m, r.R, 'earR'), T1 = Math.max(a.T, b.T);
    const c = A.motor2(m, 'ear', r.L), d = A.motor2(m, 'earR', r.R), T2 = Math.max(c.T, d.T);
    return [A.kstep('take', HS.lapSet, [r.R, r.R], [r.L, r.L], NONE, {}), A.kstep('up', T1, [r.R, 'earR'], [r.L, 'ear'], NONE, {}),
      A.kstep('seat', HS.don, ['earR', 'earR'], ['ear', 'ear'], NONE, {}), A.kstep('back', T2, ['earR', r.R], ['ear', r.L], NONE, {})];
  }
  HM.registerAct('doff', planDoff, 'Taking his helmet off');
  HM.registerAct('don', planDon, 'Putting his helmet on');
  /* His hands to it, off (true) or on: the act's time, 0 if his hands cannot now or it is so already. o: {rest, told} */
  S.helmetAct = function (sim     , u     , off         , o      )         {
    if (!u || !EARPHONED[u.headgear] || S.headsetOff(u, sim.time) === off) return 0;
    const T = sim.handsStart ? sim.handsStart(u, off ? 'doff' : 'don', { rest: o && o.rest }) : 0;
    if (!(T > 0)) return 0;
    /* the turn is at the end of the lift, or of the seating, as the hands model timed his steps (his skill at it and his
       reaction are in them, hands.ts finish) */
    const a = u.hands, st = a && a.act === (off ? 'doff' : 'don') && a.steps ? a.steps.find((x     ) => x.ph === (off ? 'lift' : 'seat')) : null;
    const h = u.helm;
    u.helm = { off, t: st && st.t1 > 0 ? st.t1 : sim.time + T, prev: h ? { off: h.off, t: h.t, told: !!h.told } : null, told: !!(o && o.told) };
    HS.stats[off ? 'doff' : 'don']++;
    return T;
  };
  /* Its earphones heard from his lap. An earphone's diaphragm moving a volume velocity q into the sealed space over his ear
     (volume V) makes p = rho c^2 q / (omega V) there; the same diaphragm in the open air, a source small to the wave, makes
     p = omega rho q / (4 pi r) at r. So what reaches his ears with it in his lap, against what he heard with it on, is
       k^2 V / (4 pi r)     (k = omega / c: 12 dB an octave)
     up to f0 = (c / 2 pi) sqrt(4 pi r / V), where it is as loud as it was on him; above f0 the space over the ear is no
     longer small to the wave and the two are alike (taken as level: the shape is a second-order high-pass at f0, Q 0.5).
     Two earphones, +3 dB. A small earphone on the ear makes its sound with little air moved and so gives the room little:
     the smaller V, the fainter from the lap. In a closed hull its sound comes back off the walls as well: the diffuse
     field over the direct is 16 pi r^2 / R, with R = S a / (1 - a) the hull's room constant, and it dies away in Sabine's
     T60 = 0.161 Vh / (S a). Every figure EST: V a crewman's helmet's cup about 150 cm^3, an earphone on the ear (the
     padded helmet's, the 1944 tank helmet's, headphones over a side cap) about 30, a flight helmet's cup 120; his lap
     0.45 m from his ears; a hull's inside 20 m^2 of wall, absorbing 0.15, of 8 m^3. Nothing in the battle reads it: the
     page plays it (seat-intercom.ts). */
  HS.cupV = { crewhelm: 150e-6, padded: 30e-6, tanker44: 30e-6, sidecap: 30e-6, headset: 120e-6 };
  HS.lap = { r: .45, S: 20, a: .15, Vh: 8, c: 343 };
  HS.leakOf = function (headgear        , inside         )      {
    const L = HS.lap, V = HS.cupV[headgear] || 100e-6, PI = Math.PI;
    const f0 = L.c / (2 * PI) * Math.sqrt(4 * PI * L.r / V), R = L.S * L.a / (1 - L.a);
    return { f0, V, r: L.r, pair: Math.SQRT2, wet: inside ? 16 * PI * L.r * L.r / R : 0, R, t60: .161 * L.Vh / (L.S * L.a) };
  };
  /* what it gives at f (Hz), in dB, against on his ears: the direct sound and, inside, the diffuse field with it */
  HS.leakDb = function (headgear        , inside         , f        )         {
    const L = HS.leakOf(headgear, inside), x = (f / L.f0) * (f / L.f0);
    return 10 * Math.log10(x / (1 + x) * (x / (1 + x)) * 2 * (1 + L.wet));
  };

  const MINE                          = { ptt: true, hook: true, keys: true, select: true, headset: true, mic: true, doff: true, don: true };
  HS.acts = MINE; HS.rollT = rollT;
  /* (kit.js's ends of an act are its own acts' business: these have none, but a helmet's act stopped before it has
     lifted it off, or seated it, leaves it as it was) */
  const baseDone = P.kitDone, baseAbort = P.kitAbort;
  P.kitDone = function (           u     , h     ) { if (MINE[h.act]) return; return baseDone ? baseDone.apply(this, arguments) : undefined; };
  P.kitAbort = function (           u     , h     ) {
    if (MINE[h.act]) {
      if ((h.act === 'doff' || h.act === 'don') && u) {
        if (u.helm && this.time < u.helm.t) u.helm = u.helm.prev;
        if (h.said != null && u.intent === h.said) u.intent = h.was || '';   // (what he was at, as an act done gives back: hands.ts done)
      }
      return;
    }
    return baseAbort ? baseAbort.apply(this, arguments) : undefined;
  };

  /* When the words of a press-to-talk begin, after his hand has the switch down (s from now), or null if he is not in
     one: the call is said from then (aew-crew.ts loop). */
  S.keyedAt = function (u     )                {
    const h = u && u.hands; if (!h || h.act !== 'ptt') return null;
    const k = h.steps.findIndex((s     ) => s.talk);
    return k >= 0 ? h.steps[k].t0 : null;
  };
  /* (Keyed 7.116) When the switch his hand is on its way to on his panel is down (s), or null if he is not pressing one:
     what it does happens then (the tower's crash bell and its runway, airbase.ts panel). */
  S.pressedAt = function (u     )                {
    const h = u && u.hands; if (!h || h.act !== 'select') return null;
    const k = h.steps.findIndex((s     ) => s.press);
    return k >= 0 ? h.steps[k].t1 : null;
  };
  /* (Keyed 7.116) His switch held down until `end`: the talk of the press-to-talk in his hand made to last from its press
     to then (a man who keyed ready to answer holds it while the other man finishes, and lets go when his own words are
     done), every step after it moved on. False if he has none in hand, or it is past its talk. */
  S.keyHold = function (u     , end        )          {
    const h = u && u.hands; if (!h || h.act !== 'ptt') return false;
    const k = h.steps.findIndex((s     ) => s.talk); if (k < 0 || h.i > k) return false;
    const st = h.steps[k], T = Math.max(.05, end - st.t0);
    if (Math.abs(T - st.T) < 1e-9) return true;
    st.T = T; let c = st.t0 + T; st.t1 = c;
    for (let j = k + 1; j < h.steps.length; j++) { const s = h.steps[j]; s.t0 = c; c += s.T; s.t1 = c; }
    h.T1 = c; u.switchUntil = Math.max(u.switchUntil || 0, c);
    return true;
  };

  /* ---- (Press to talk 7.415) A SOLDIER'S HEADSET: WHO TALKS THROUGH WHAT ------------------------------------------------
     Every soldier with a radio took a hand off his rifle for every call, up to a handset at his ear, whoever he was and
     whatever he wore on his ears. That is how a pack set is worked as it comes, and how poor armies and old ones work
     theirs. An army that can pay for it does not. The set a section talks on is made for a headset, an earpiece and a boom
     microphone under the helmet, and what is left for a hand to do is press a switch.

       HEADSET      electronic hearing protection (ear-defence.ts) is made to have a radio wired to it: a man with it on his
                    ears talks and listens through it. Where an army issues the set's own earpiece and boom (`open`: on one
                    ear, and open, so that it takes nothing off what he hears), a man without the electronic kind has that.
       ITS SWITCH   on the cable, clipped high on the left of his chest where a handset would hang, with a button for each of
                    his sets. His left hand goes to it and stays there while he talks. He listens without it.
       ON THE RIFLE a second switch on the fore-end, under his left thumb, by wireless to the first (`rifle`: the share of
                    his army's men with a headset who have one). Neither hand leaves the weapon. They are sold for it, with
                    a rail mount and a button for each of two sets (INVISIO's R30; 3M Peltor's RCU-300 is another).
       THE STRAP    a patrol policeman's microphone and speaker in one on his shoulder strap: his hand to it while he talks.
       A HANDSET    for everybody else: a battle of 1944 or of the cold war, the coal towns' committees, and the Zarechye
                    leader who was given no ears that take a radio.
     Who has what is EST, by what each army is said to be (factions.ts). The two that can buy anything have the switch on
     every such rifle; the exercise army has it on half, as it has everything some armies have and others have not
     (goggles, lights, lasers); a man of the Fifth buys what he likes, and one in three has bought that; Zarechye issues
     none. The switch on the rifle is most of what a headset is worth to a man's hands: a contact report is 8 s of talk,
     and a hand that must hold a switch at his chest is away nearly as long as one that holds a handset (hands.ts, three
     ways to work a radio). */
  const TK      = S.talkKitModel = {
    on: true,
    /* by army, as ear-defence.ts has him in one */
    issue: {
      coalition: { rifle: 1 }, meridian: { rifle: 1 },
      legion: { open: true, rifle: .3 }, baseline: { open: true, rifle: .5 }, any: { open: true, rifle: .5 },
      police: { strap: true },
    }                       ,
  };
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('talkKitModel')) L.push('talkKitModel'); }
  /* what he talks through (headset, or not), what is drawn of it (a boom on his electronic cups, the set's own earpiece and
     boom, or nothing more than the in-ear kind shows), and where its switches are */
  const kit = (headset         , look               , rifle         , strap         )      => Object.freeze({ headset, look, rifle, strap });
  const HANDSET = kit(false, null, false, false), STRAP = kit(false, null, false, true), NO_ISSUE = {};
  const SETS                      = {};
  for (const look of ['boom', 'inear', 'open']) for (const r of [false, true]) SETS[look + r] = kit(true, look, r, false);
  S.talkKitOf = function (u     , sim      )      {
    if (TK.on !== true || !u || u.radio !== true || u.vehicle || u.zombie || !S.earsOf) return HANDSET;
    /* (with no battle to ask, what the battle last found on his ears: the drawing asks so, and must not make him a record of
       its own, which would know no army) */
    const e = sim ? S.earsOf(u, sim) : u._ears; if (!e) return HANDSET;
    const I = TK.issue[e.army] || NO_ISSUE, r = I.rifle >= 1 || I.rifle > 0 && S.ownShare(u, 'rifle switch') < I.rifle;
    if (e.worn === 'electronic') return SETS['boom' + r];
    if (e.worn === 'inear') return SETS['inear' + r];
    /* (a crewman's helmet is wired to his vehicle, and leaves no ear free for an earpiece) */
    if (I.open && !(e.worn === 'crew' || e.worn === 'padded' || e.worn === 'aircrew')) return SETS['open' + r];
    return I.strap ? STRAP : HANDSET;
  };

  /* ---- (Keyed 7.116) THE MEN AT SETS -----------------------------------------------------------------------------------
     A man at a set in a place (places.js, airbase.ts: a console's set in a signals room or an approach room, a position in
     a tower's cab) has its headset on while he is at it, and it hangs on its hook when he is not. He settles it when it has
     pressed longer than he bears (the airborne crew's figure: 6 to 20 minutes, his own by his name, aew-crew.ts M.wear). A
     signaller keeps his set on a net of his side's: one of the busiest of the last five minutes' traffic (comms.js, the battle's
     own) that none of the other men at his room's sets has, kept while it stays among them; when it drops out, or a mate
     has it, he selects another on his set. With no traffic on
     his side's nets he selects nothing. The tower's calls and its panel are airbase.ts's. */
  HS.sets = S.atSetsModel = { on: true, every: .5, wear: [360, 1200], window: 300, rooms: { signals: 'net', approach: 'watch' }, kinds: { console: true, towerpos: true, towerrelief: true } };
  HS.stats.setsMen = 0; HS.stats.setsNet = 0; HS.stats.setsSettle = 0;
  /* the edition's switches (the proofs' SWITCHES_OFF=@keyed): these men at sets and the tower's hands (airbase.ts), and the
     crews' intercom (crew-intercom.ts) */
  S.keyedSwitches = ['atSetsModel', 'crewIntercomModel'];
  function hashS(s        )         { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return (n >>> 0) / 4294967296; }
  const WEARING = new WeakMap          ();
  const REST_DESK = { R: 'deskR', L: 'deskL' }, REST_STAND = { R: 'side', L: 'sideL' };
  HS.sets.rest = { desk: REST_DESK, stand: REST_STAND };
  function setsStep(sim     )       {
    const PL = sim.place, Q = HS.sets; if (!PL || !PL.people || !HS.on || Q.on !== true) return;
    const t = sim.time, net                           = {}, nets = (team        ) => {
      const k = String(team); if (net[k]) return net[k];
      const n = new Map                ();
      for (const r of sim.radioTraffic ? sim.radioTraffic(team, t - Q.window) : []) if (r.net) n.set(r.net, (n.get(r.net) || 0) + 1);
      return (net[k] = [...n.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map((e) => e[0]));
    };
    let men = 0;
    const W = PL._sets || (PL._sets = []);
    const here        = [];
    for (const q of PL.people) {
      const u = q.unit != null && sim.unitById ? sim.unitById(q.unit) : null;
      if (!u || !u.alive || u.possessed) continue;
      const R = u.routine, kind = R && R.station;
      const at = q.state === 'there' && !!kind && !!Q.kinds[kind] && (kind !== 'console' || !!(q.want && q.want.room && Q.rooms[q.want.room]) || !!(PL.stations || []).some((s     ) => s.kind === 'console' && s.busy === q.pid && Q.rooms[s.room]));
      let st = WEARING.get(u);
      if (!at) { if (st && st.on) { u.headgear = st.was; st.on = false; } continue; }
      /* (his own by the name his dice were dealt under, nameKey, since 8 Dec 2026: by the name he is called, the roll of names
         gave the same man another bearing for his headset) */
      if (!st) { const key = String(q.pid ?? q.unit) + ':' + (u.person && (u.person.nameKey ?? u.person.name) || u.id); const tol = Q.wear[0] + (Q.wear[1] - Q.wear[0]) * hashS(key + ':wear'); st = { tol, at: t - hashS(key + ':cup') * tol, was: u.headgear ?? null, on: false, net: null }; WEARING.set(u, st); }
      if (!st.on) { st.was = u.headgear ?? null; st.on = true; u.headgear = 'headset'; if (!W.includes(u)) W.push(u); }
      /* where his hands rest: on the desk at a console he sits at; at his sides at a position he stands at */
      st.rest = kind === 'console' ? REST_DESK : REST_STAND;
      here.push({ q, u, st, room: (q.want && q.want.room) || null });
      men++;
    }
    /* the signallers' nets: each the busiest his mates at the sets have not got */
    for (const h of here) {
      if (h.u.hands) continue;
      if (h.room && Q.rooms[h.room] === 'net') {
        /* his net kept while it is still one of his room's busiest (as many as there are sets) and no mate has it; else the
           busiest nobody has */
        const mates = here.filter((o) => o.room === h.room), top = nets(h.u.team).slice(0, mates.length);
        const taken = new Set(mates.filter((o) => o !== h && o.st.net).map((o) => o.st.net));
        const keep = !!h.st.net && top.includes(h.st.net) && !taken.has(h.st.net);
        const want = keep ? null : top.find((x) => !taken.has(x)) || null;
        if (want && want !== h.st.net && sim.handsStart(h.u, 'select', { rest: h.st.rest }) > 0) { h.st.net = want; HS.stats.setsNet++; continue; }
      }
      if (t - h.st.at > h.st.tol && sim.handsStart(h.u, 'headset', { side: 'L', rest: h.st.rest }) > 0) { h.st.at = t; HS.stats.setsSettle++; }
    }
    HS.stats.setsMen = men;
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'sets.men', reads: ['place', 'units', 'radio'], writes: ['units.hands', 'units.headgear'], phase: 'end', every: HS.sets.every,
    when: (sim     ) => HS.on === true && HS.sets.on === true && !!(sim.place && sim.place.people && sim.place.people.length),
    run(sim     ) { setsStep(sim); },
  });

  /* ---- (Keyed 7.116) the sites on a drawn man (the drawings', read only) ------------------------------------------------
     A resolver for S.handsTrackAt that puts hands.js's sites on a man as a view draws him: P his pose (three numbers a
     joint, indexed by J: the drawing's), face the way he faces (rad), hy the way his head is turned (rad, or null for his
     facing); `at` the view's own places for the names it knows (where his hands rest there: a hatch's rim, a desk), each
     [x, y, z]. A site is [joint, forward, left, up] from one of his joints; a missed reach (hands.js offsetName: the site's
     entry moved by the miss) is put off the nearest of the view's places on the same joint, else off his joint. */
  const SITE_OUT = [0, 0, 0];
  HS.resolverOn = function (P     , J     , face        , hy               , at     )                              {
    const cf = Math.cos(face), sf = Math.sin(face), rx = -sf, ry = cf, h = hy == null ? face : hy, hf = Math.cos(h), hs = Math.sin(h);
    /* his right: the shoulder that lies further along it */
    const rsh = (P[J.lSh * 3] * rx + P[J.lSh * 3 + 1] * ry) > (P[J.rSh * 3] * rx + P[J.rSh * 3 + 1] * ry) ? J.lSh : J.rSh;
    const jointOf = (n        ) => (n === 'head' ? J.head : n === 'pelvis' ? J.pelvis : n === 'shR' ? rsh : n === 'hipR' ? J.pelvis : J.chest);
    const off = (j        , f        , l        , u        , head         ) => {
      const Fx = head ? hf : cf, Fy = head ? hs : sf, Rx = head ? -hs : rx, Ry = head ? hf : ry;
      SITE_OUT[0] = P[j * 3] + Fx * f - Rx * l; SITE_OUT[1] = P[j * 3 + 1] + Fy * f - Ry * l; SITE_OUT[2] = P[j * 3 + 2] + u; return SITE_OUT;
    };
    const table = HM.sites;
    return (n     ) => {
      if (typeof n === 'string') {
        const a = at && at[n]; if (a) { SITE_OUT[0] = a[0]; SITE_OUT[1] = a[1]; SITE_OUT[2] = a[2]; return SITE_OUT; }
        const e = table[n]; return e ? off(jointOf(e[0]), e[1], e[2], e[3], e[0] === 'head') : null;
      }
      if (Array.isArray(n) && typeof n[0] === 'string') {
        let best                = null, bd = .12;
        if (at) for (const k in at) { const e = table[k]; if (!e || e[0] !== n[0]) continue; const d = Math.hypot(n[1] - e[1], n[2] - e[2], n[3] - e[3]); if (d < bd) { bd = d; best = k; } }
        if (best) { const e = table[best], a = at[best]; SITE_OUT[0] = a[0] + cf * (n[1] - e[1]) - rx * (n[2] - e[2]); SITE_OUT[1] = a[1] + sf * (n[1] - e[1]) - ry * (n[2] - e[2]); SITE_OUT[2] = a[2] + n[3] - e[3]; return SITE_OUT; }
        return off(jointOf(n[0]), n[1], n[2], n[3], n[0] === 'head');
      }
      return null;
    };
  };
  /* An arm to a hand's place T: the elbow where an upper arm of L1 and a forearm of L2 meet, bent down and out toward
     (ox, oy) (two bones: a = (L1^2 - L2^2 + d^2) / 2d along the line from the shoulder, the bend's radius sqrt(L1^2 - a^2));
     a place out of reach is reached toward. */
  HS.armTo = function (P     , sh        , el        , ha        , T          , L1        , L2        , ox        , oy        )       {
    const sx = P[sh * 3], sy = P[sh * 3 + 1], sz = P[sh * 3 + 2];
    const dx = T[0] - sx, dy = T[1] - sy, dz = T[2] - sz, d = Math.hypot(dx, dy, dz) || 1e-6;
    const dc = Math.max(Math.abs(L1 - L2) + .02, Math.min(d, (L1 + L2) * .995)), ux = dx / d, uy = dy / d, uz = dz / d;
    const a = (L1 * L1 - L2 * L2 + dc * dc) / (2 * dc), r = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    let px = ox * .55, py = oy * .55, pz = -1; const pu = px * ux + py * uy + pz * uz; px -= pu * ux; py -= pu * uy; pz -= pu * uz;
    const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
    P[el * 3] = sx + ux * a + px * r; P[el * 3 + 1] = sy + uy * a + py * r; P[el * 3 + 2] = sz + uz * a + pz * r;
    P[ha * 3] = sx + ux * dc; P[ha * 3 + 1] = sy + uy * dc; P[ha * 3 + 2] = sz + uz * dc;
  };
  /* Where his two hands are at time t by the act's strokes, the sites put on his drawn figure (resolverOn); each falls back
     to its rest (rest.R, rest.L: the view's own places) where the act gives that hand no way now. Null if he is at none of
     these acts. Out: [right x, y, z, left x, y, z]. */
  HS.handsOn = function (sim     , u     , t        , P     , J     , face        , hy               , at     , out          )                  {
    const h = u && u.hands; if (!h || !MINE[h.act] || !S.handsPoseAt || !S.handsTrackAt) return null;
    const HP = S.handsPoseAt(sim, u, t); if (!HP || !HP.mo) return null;
    const res = HS.resolverOn(P, J, face, hy, at), r = S.handsTrackAt(HP.mo, 'R', t, res, null), l = S.handsTrackAt(HP.mo, 'L', t, res, null);
    const rest = (k        ) => { const p = res(k); return p ? [p[0], p[1], p[2]] : null; };
    const R = r || rest((h.arg && h.arg.rest && h.arg.rest.R) || 'deskR'), L = l || rest((h.arg && h.arg.rest && h.arg.rest.L) || 'deskL');
    if (!R || !L) return null;
    out[0] = R[0]; out[1] = R[1]; out[2] = R[2]; out[3] = L[0]; out[4] = L[1]; out[5] = L[2];
    /* the small motions of the work: the press, the cup pressed (the airborne crew's, aew-cabin.ts) */
    const ph = HP.ph;
    if (ph === 'settle') out[5] += .012 * Math.sin(t * 6);
    else if (ph === 'press' || ph === 'key') out[5] -= Math.sin(Math.max(0, Math.min(1, HP.k)) * Math.PI) * .008;
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
