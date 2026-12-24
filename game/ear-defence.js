/* GENERATED from src/ear-defence.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Muffs 7.267: WHAT IS IN OR OVER A MAN'S EARS, AND WHAT HE HEARS THROUGH IT.

   His ears had been open or stunned: a blast stunned him (deafUntil, a few seconds), and every rule that asked whether he
   heard something (a shot, a cry, a beep, a footfall, a call on the net) cut his range to 0.15 while it lasted. Nothing was in
   them, nothing over them, and his own rifle never touched his hearing. Here:

     WHAT HE HAS   by his army's issue and his own share (ISSUE): foam plugs; flanged plugs; level-dependent plugs (open to
                   quiet sound, closing on an impulse); ear defenders (passive muffs, the Whistle's from the pits); electronic
                   hearing protection (muffs whose microphones pass quiet sound through, a little louder, and hold it under
                   82 dB at the ear: the high-cut is cut away above the ears for them); a crewman's helmet's cups; an
                   aircrew's. Each by what it takes off a sound in each octave from 125 Hz to 8 kHz (KINDS, `il`: the makers'
                   mean attenuations as remembered, EST), and plugs by how well he puts them in (a trained man nearer the
                   makers' figure, a recruit at half of it: the field's own shortfall).
     WHEN HE WEARS THEM  electronic muffs and level-dependent plugs whenever he is in the fight (they are made to be worn there);
                   plugs and passive muffs for a loud task where he does not need his ears: a machine gun set up, a
                   launcher or a mortar about to fire, a breaching charge, the range; out again when he moves off or goes
                   on watch (a man who has to hear the enemy does not plug his ears). Putting them in takes him a few seconds.
     WHAT REACHES HIM  the threshold of his hearing raised, at each pitch (P.hearLoss): by what is in or over his ears; by the
                   shift his own and his mates' fire leaves (TTS: every report over 140 dB peak at his ear adds to it, by
                   the same law the player's ear has, gunaudio.ts EAR.tts, recovering over a minute or so); by a blast's
                   stun. Electronic muffs give quiet sound back (a few dB better than his own ears, in their band).
                   Every rule that hears reads it: a report (ai-picture.ts hearShot: his reach for it falls 6 dB a halving,
                   as a sound does), a cry, a beep at its own pitch, a man's footfall, the net.
     WHAT HIS FIRE DOES TO HIM  each report and blast (weapons.ts P.sound) reaches the men near it at its peak by spherical
                   spreading from its level at a metre (sound-level.ts's table), louder indoors, less what each man has in or
                   over his ears for an impulse: over 140 dB the shift grows, and from 145 dB he is stunned a moment.

   The player hears through the man he looks through (soundscape.ts, gunaudio.ts Player.protect): his muffs' octaves on
   everything outside, the electronic path's lift and its hold at 82 dB, the threshold his fire has left him.
   `S.earDefenceModel.on` false: open ears, as 7.266. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('_ears');

  const BANDS = [125, 250, 500, 1000, 2000, 4000, 8000];
  /* THE PROTECTORS: mean attenuation in each octave (dB, EST: makers' figures as remembered), and for some what more they do.
       impulse   level-dependent: against an impulse its attenuation rises from `from` dB peak by `per` dB a dB, to `most`
       hear      electronic: the microphones' path to the ear, `gain` dB over the open ear in `lo` to `hi` Hz, held under
                 `limit` dB at the ear, its own hiss `hiss` dB(A)
       fit       plugs: how far his own fit falls short of the makers' (a share of `il` by his training, `fit` [recruit, trained])
       look      how they are drawn (helmet-mesh.ts, head-style-toynose.ts) */
  const KINDS      = {
    foam: { label: 'foam earplugs', il: [30, 32, 35, 35, 34, 43, 44], fit: [0.45, 0.85], look: 'plug', colour: '#e3843b', kg: 0.004, takes: 4 },
    flange: { label: 'flanged earplugs', il: [24, 25, 26, 27, 31, 37, 38], fit: [0.55, 0.9], look: 'plug', colour: '#d9c43c', kg: 0.006, takes: 3 },
    level: { label: 'level-dependent earplugs', il: [1, 2, 3, 5, 10, 15, 14], impulse: { from: 110, per: 0.42, most: 25 }, fit: [0.6, 0.9], look: 'plug', colour: '#c7b22b', kg: 0.006, takes: 3 },
    muffs: { label: 'ear defenders', il: [18, 26, 36, 40, 36, 39, 38], look: 'muff', colour: '#d1a91e', kg: 0.3, takes: 2 },
    electronic: { label: 'electronic hearing protection', il: [13, 18, 26, 33, 33, 36, 35], hear: { gain: 5, lo: 200, hi: 6000, limit: 82, hiss: 24 }, look: 'cups', colour: '#4a4c45', kg: 0.42, takes: 2 },
    /* the same in the ear (an in-ear set: an earpiece's microphone, its speaker and a foam tip), for a helmet cut down over
       the ears, where cups cannot go (helmets.ts: the rim at his side under the top of his ear) */
    inear: { label: 'in-ear electronic protection', il: [20, 22, 24, 27, 30, 34, 35], hear: { gain: 4, lo: 200, hi: 6000, limit: 82, hiss: 26 }, fit: [0.6, 0.9], look: 'inear', colour: '#2c2e2b', kg: 0.09, takes: 3 },
    crew: { label: 'a crewman\'s helmet', il: [12, 18, 27, 33, 35, 39, 37], look: 'helmet', kg: 0, takes: 0 },
    padded: { label: 'a padded tank helmet', il: [3, 5, 8, 12, 15, 18, 18], look: 'helmet', kg: 0, takes: 0 },
    aircrew: { label: 'a flight helmet\'s cups', il: [14, 18, 26, 32, 34, 40, 40], look: 'helmet', kg: 0, takes: 0 },
  };
  /* WHAT EACH ARMY ISSUES (a share of its men, by role where it differs): what he carries; the first he has that is worn
     in the fight is in. Crews by their headgear (crewmen.ts), aircrew by theirs. */
  const ISSUE      = {
    coalition: { electronic: 1 },
    meridian: { electronic: 1 },
    legion: { electronic: { lead: 1, radio: 1, rest: 0.15 }, level: 0.85 },
    federation: { electronic: { lead: 0.6, rest: 0.3 }, foam: 1 },
    baseline: { electronic: { lead: 0.4, rest: 0.1 }, foam: 1 },
    militia: { muffs: 0.08, foam: 0.1 },
    police: { electronic: { swat: 1, rest: 0 } },
    '1944': {}, cold: { foam: 0.25 },
    any: { foam: 0.5 },
  };
  const HEAR = S.earDefenceModel = S.earDefenceModel || { on: true, bands: BANDS, kinds: KINDS, issue: ISSUE,
    /* the shift a report leaves (gunaudio.ts EAR.tts: the player's ear has the same law): over `from` dB peak at the ear,
       `per` dB for every dB over it, `most` at most, recovering over `recover` s; it is deepest at 4 kHz and a share of it
       across the rest (`shape`, by octave) */
    tts: { from: 140, per: 0.4, most: 40, recover: 60, shape: [0.15, 0.2, 0.3, 0.5, 0.8, 1, 0.85] },
    /* a stun: the ear's own blow, from `from` dB peak at the ear, `span` dB over it the most (s), and what it takes off his
       hearing while it lasts (dB: the 0.15 of a report's reach every listener had for a stun, as a level). From a blast's
       level, not a rifle's: a carbine at the firer's own ear (some 157 dB) dulls it, which the shift carries; a grenade a
       few metres off, a launcher's back-blast, a shot beside his ear in a small room knock it out (EST) */
    stun: { from: 160, span: 20, most: 6, loss: 16.5 },
    quiet: 10,             // dB: the faintest sound at the middle of the ear's range a man hears in silence (EST)
    reach: 40,             // m: how far round a report the men it can harm are looked for
    indoors: 8,            // dB a room's walls add to a report at a man in it (EST: a small room's early reflections)
    stats: { doses: 0, stuns: 0, worn: 0 } };
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('earDefenceModel')) L.push('earDefenceModel'); }

  /* his own share of his army's issue (not the battle's dice) */
  function own(u     , salt        ) {
    let h = 2166136261 >>> 0; const s = salt + ':' + (u && u.id != null ? u.id : 0);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  }
  S.ownShare = own;                       // (Press to talk 7.415: a headset's switches are issued the same way, headset.ts)
  function armyOf(u     , sim     ) {
    const cq = u.person && u.person.cqb, era = cq && cq.era && cq.era !== 'modern' ? cq.era : null;
    const D = sim && sim.landingDoctrine ? sim.landingDoctrine() : null, le = D && (D.era === '1944' || D.era === 'cold') ? D.era : null;
    if (era || le) return era || le;
    if (u.police) return 'police';
    return u.kitArmy || u.faction || (sim && sim.factionKey ? sim.factionKey(u.team) : null) || 'any';
  }
  /* can cups go over his ears under his helmet: none on his head, or one cut away above his ears (a high-cut) */
  function cupsFit(u     , sim     ) {
    const H = S.helmetOf ? S.helmetOf(u, sim) : null, M = S.helmetModel, E = S.headShape && S.headShape.ear;
    if (!H || !M || !E) return !(u.headgear === 'helmet');
    return M.shellOf(H.type, H.k).rim(Math.PI / 2) > E.z + E.h / 2 + 0.02;
  }
  const leads = (u     ) => !!(u.rank && /SGT|LT|CPT|CPL|NCO|lead/i.test(u.rank)) || !!u.radio || u.squadLeader === u.id;
  /* HIS EARS: {carry: kinds he has, worn: the one in or on now (or null), fit (0..1 of the makers'), tts (dB at 4 kHz,
     as at ttsAt), pts (dB, his own old loss), wantAt (when he will have them in, putting them in)} */
  S.earsOf = function (u     , sim      ) {
    if (!u || HEAR.on !== true) return null;
    let e = u._ears;
    const key = (u.headgear || '') + '|' + (u.armour && u.armour.helmet ? 1 : 0);
    if (e && e.key === key && (e.army !== 'any' || !sim)) return e;
    const army = armyOf(u, sim || null), I = ISSUE[army] || ISSUE.any, carry           = [];
    const fits = cupsFit(u, sim);
    for (const k of Object.keys(I)) {
      const v = I[k], share = typeof v === 'number' ? v : v ? (u.swat && v.swat != null ? v.swat : leads(u) && v.lead != null ? v.lead : u.radio && v.radio != null ? v.radio : v.rest || 0) : 0;
      /* electronic muffs where cups fit, an in-ear set where his helmet comes down over his ears; ear defenders only where
         nothing on his head is over his ears */
      if (share >= 1 || own(u, 'ears:' + k) < share) carry.push(k === 'electronic' && !fits ? 'inear' : k);
    }
    if (!fits) { const i = carry.indexOf('muffs'); if (i >= 0) carry.splice(i, 1); }
    /* a crewman's helmet's cups, an aircrew's: his headgear's */
    const hg = u.headgear;
    if (hg === 'crewhelm') carry.unshift('crew'); else if (hg === 'padded') carry.unshift('padded'); else if (hg === 'headset') carry.unshift('aircrew');
    const pp = u.person || {}, tr = pp.training != null ? clamp(pp.training, 0, 1) : 0.5;
    /* (his state carried over when what is on his head changes: the shift his fire left him stays) */
    const was = e;
    e = u._ears = { army, key, carry, worn: null, fit: tr, tts: was ? was.tts : 0, ttsAt: was ? was.ttsAt : 0, pts: was ? was.pts : 0, wantAt: 0 };
    /* (Ear kit 7.284) and each pair where his hands left it (ear-kit.ts): what he put down or lost stays gone, what he took
       up stays his, the one on his ears stays on; a new record's pairs placed as issued */
    if (was && was.at) {
      for (const k of was.gone || []) { const i = carry.indexOf(k); if (i >= 0) carry.splice(i, 1); }
      for (const k of was.got || []) if (!carry.includes(k)) carry.push(k);
      e.at = {}; for (const k of carry) if (was.at[k]) e.at[k] = was.at[k];
      e.gone = was.gone; e.got = was.got; e.own = was.own; e.told = was.told; e.last = was.last; e.v = (was.v | 0) + 1;
      if (was.worn && carry.includes(was.worn)) e.worn = was.worn;
    }
    if (S.earKitPlace) S.earKitPlace(u, e, sim);
    return e;
  };
  /* what a kind takes off at octave i for him (his fit for plugs) */
  function ilAt(k     , i        , fit        ) {
    const K = KINDS[k]; if (!K) return 0;
    const f = K.fit ? K.fit[0] + (K.fit[1] - K.fit[0]) * fit : 1;
    return K.il[i] * f;
  }
  const octave = (f        ) => clamp(Math.round(Math.log2(Math.max(60, f) / 125)), 0, 6);
  /* THE SHIFT OF HIS HEARING at f Hz, dB (positive: he hears worse): what is in or over his ears, the shift his fire has
     left, a stun. Electronic muffs give quiet sound back in their band (`gain` over the open ear: negative). */
  P.hearLoss = function (           v     , f = 1000) {
    if (!v || HEAR.on !== true) return v && v.deafUntil && this.time < v.deafUntil ? 16.5 : 0;
    return this.hearFloor(v, f) + (v.deafUntil && this.time < v.deafUntil ? HEAR.stun.loss : 0);
  };
  /* THE QUIET END OF HIS HEARING at f Hz, dB: the shift of the faintest sound he can hear in silence (what is in or over his
     ears, the shift his fire has left, his own old loss), without a stun's blow, which the rules count apart as they did */
  P.hearFloor = function (           v     , f = 1000) {
    if (!v || HEAR.on !== true) return 0;
    const e = S.earsOf(v, this); if (!e) return 0;
    const i = octave(f);
    let L = 0;
    if (e.worn) {
      const K = KINDS[e.worn];
      L = K.hear && f >= K.hear.lo && f <= K.hear.hi ? -K.hear.gain : ilAt(e.worn, i, e.fit);
    }
    const T = HEAR.tts, tts = e.tts > 0 ? e.tts * Math.exp(-Math.max(0, this.time - e.ttsAt) / T.recover) : 0;
    L += (tts + (e.pts || 0)) * T.shape[i];
    return L;
  };
  /* HOW MUCH OF A QUIET SOUND'S REACH HE KEEPS (a footfall, a distant report, a shout, a door): a sound far off is heard
     while it stands out of what masks it, the place's own background (sound-level.ts P.soundBackground) or, in silence,
     the faintest he can hear (`quiet` dB, EST: some 10 dB at the middle of the ear's range, his floor's shift on top). What
     is in his ears lowers the sound and the background alike, so in a noisy place it costs him little; in a quiet one his
     floor is over the background and the sound must be the louder by the difference: its reach shorter by 6 dB a halving.
     An electronic set's lift lowers his floor; the background still masks. */
  P.hearQuiet = function (           v     , f = 1000) {
    if (!v || HEAR.on !== true) return 1;
    const fl = this.hearFloor(v, f); if (Math.abs(fl) < 0.05) return 1;
    const bg = this.soundBackground ? this.soundBackground(v.x, v.y) : 40, q = HEAR.quiet;
    return Math.pow(10, -(Math.max(q + fl, bg) - Math.max(q, bg)) / 20);
  };
  /* how far he hears a sound at f Hz against an open ear: its reach falls 6 dB a halving, as the sound does */
  P.hearReach = function (           v     , f = 1000) { return Math.pow(10, -this.hearLoss(v, f) / 20); };
  /* what his ears take off an impulse of Lpk dB peak (a report's energy is high in the spectrum: 1 to 4 kHz) */
  function impulseIl(e     , Lpk        ) {
    if (!e || !e.worn) return 0;
    const K = KINDS[e.worn];
    let il = (ilAt(e.worn, 3, e.fit) + ilAt(e.worn, 4, e.fit) + ilAt(e.worn, 5, e.fit)) / 3;
    if (K.impulse) il = Math.max(il, Math.min(K.impulse.most, Math.max(0, (Lpk - K.impulse.from) * K.impulse.per)) * (K.fit ? K.fit[0] + (K.fit[1] - K.fit[0]) * e.fit : 1));
    return il;
  }
  S.earImpulseIl = impulseIl;
  S.earKinds = KINDS;                     // (Spoken 7.279) what each takes off, for the noise at a man's ear on the net (voice-live.ts)
  /* WHAT THE PLAYER HEARS THROUGH, looking through him (gunaudio.ts Player.protect): what he has in or on, its octaves as
     his fit has them, its microphones' path; null with nothing in */
  S.earProtectorSpec = function (u     , sim      ) {
    const e = S.earsOf(u, sim); if (!e || !e.worn) return null;
    /* (Off his ears 7.291) a helmet's cups leave his ears with the helmet, at the end of the lift (headset.ts), not at the
       next step of the rule that follows it */
    if (sim && u.helm && S.headsetOff && (e.worn === 'crew' || e.worn === 'padded' || e.worn === 'aircrew') && S.headsetOff(u, sim.time)) return null;
    const K = KINDS[e.worn], f = K.fit ? K.fit[0] + (K.fit[1] - K.fit[0]) * e.fit : 1;
    return { key: e.worn + ':' + f.toFixed(2), kind: e.worn, il: K.il.map((v        ) => v * f), hear: K.hear || null, impulse: K.impulse || null, fit: f };
  };

  /* WHAT A REPORT DOES TO THE MEN ROUND IT: its peak at each man's ear (its level at a metre less 20 log10 r, a room's walls
     adding to it), less what his ears take off an impulse; the shift it leaves, and over 145 dB a stun. Called from
     weapons.ts P.sound for every report and blast. */
  /* peaks at a metre (dB) for what the reports' table (sound-level.ts, the page's soundscape) does not give as a peak: its 165
     for a blast is the level a town hears it by, and an ear meets the peak (EST: a hand grenade some 164 dB at 15 m, so 185 at
     a metre; a launcher's back-blast 180 at its gunner's ear; a tank gun 178) */
  const LOUD      = { rifle: 157, mg: 158, pistol: 154, cannon: 178, rocket: 180, blast: 185 };
  P.earDose = function (           type        , p     , soundKey         ) {
    if (HEAR.on !== true || !p) return;
    const SL = S.soundLevelModel, L1 = type === 'blast' || type === 'rocket' ? LOUD[type] + (p.blastScale > 0 ? 20 * Math.log10(p.blastScale) : 0)
      : SL && SL.peaks && soundKey && SL.peaks[soundKey] || (SL && SL.peakByType && SL.peakByType[type]) || LOUD[type];
    if (!L1) return;
    const quiet = p.suppressor || p.suppressed ? (SL && SL.suppressor || 24) : 0, indoor = this.indoors ? this.indoors(p) : false;
    const T = HEAR.tts, St = HEAR.stun, R = HEAR.reach * Math.pow(10, (L1 - 157) / 20);
    for (const v of this.units) {
      if (!v || !v.alive || v.zombie || v.vehicle || Math.abs(v.x - p.x) > R || Math.abs(v.y - p.y) > R) continue;
      /* the shooter's own ear is about a metre behind his muzzle, where the report is its level at a metre (EST: a 5.56
         carbine some 157 dB at the firer's ear); everyone else by his distance from the gun */
      const d = v === p ? 1 : Math.max(0.5, Math.hypot(v.x - p.x, v.y - p.y)); if (d > R) continue;
      const e = S.earsOf(v, this); if (!e) continue;
      let Lpk = L1 - quiet - 20 * Math.log10(d) + (indoor && this.indoors(v) ? HEAR.indoors : 0);
      Lpk -= impulseIl(e, Lpk);
      if (Lpk > T.from) {
        const was = e.tts > 0 ? e.tts * Math.exp(-Math.max(0, this.time - e.ttsAt) / T.recover) : 0;
        e.tts = Math.min(T.most, was + T.per * (Lpk - T.from)); e.ttsAt = this.time; HEAR.stats.doses++;
      }
      if (Lpk > St.from) { v.deafUntil = Math.max(v.deafUntil || 0, this.time + St.most * clamp((Lpk - St.from) / St.span, 0, 1)); HEAR.stats.stuns++; }
    }
  };

  /* WHETHER HE HAS THEM IN: electronic muffs, a crewman's or an aircrew's cups and level-dependent plugs whenever he is in
     the fight; plugs and passive muffs for a loud task he does from where he is (a machine gun or a launcher set up and
     firing, a mortar, a charge about to go, the range), out when he moves off or is on watch; a few seconds to put in. */
  function wants(sim     , u     , e     ) {
    if (u.pw || u.campKit) return null;
    /* (Ear kit 7.284) of the pairs he can get at now (ear-kit.ts: not one in a pack out of his reach, not one he put down) */
    const has = S.earKitUsable && S.earKitModel && S.earKitModel.on === true ? e.carry.filter((k        ) => S.earKitUsable(sim, u, e, k)) : e.carry;
    /* (Off his ears 7.291) a helmet's cups only while the helmet is on his head (headset.ts S.headsetOff) */
    const bare = !!u.helm && !!S.headsetOff && S.headsetOff(u, sim.time);
    const always = has.find((k        ) => k === 'electronic' || k === 'inear' || k === 'level' || (!bare && (k === 'crew' || k === 'padded' || k === 'aircrew')));
    if (always) return always;
    /* on a range every shooter has something on: the range's own ear defenders where he brought nothing ((Ear kit 7.284) handed
       out at the start, ear-kit.ts: none made here) */
    const range = !!(sim.drill && (sim.drill.kind === 'range' || sim.drill.kind === 'lane'));
    const kit = !!(S.earKitModel && S.earKitModel.on === true && S.earKitDecide);
    const plug = has.find((k        ) => k === 'foam' || k === 'flange' || k === 'muffs') || (range && !kit ? (cupsFit(u, sim) ? 'muffs' : 'foam') : null);
    if (!plug) return null;
    if (range) return plug;
    const still = !(u.path && u.path.length) && !u.board, loud = (u.weapon === 'MG' || u.weapon === 'AT') && (u.posture === 'prone' || u.braced) || !!(u.breach && u.breach.charging) || !!sim.drill;
    const watch = u.behavior === 'sentry' || u.job === 'watch' || u.listening;
    return still && loud && !watch ? plug : null;
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'hearing.worn',
    reads: ['units.position', 'units.path', 'units.weapon'], writes: ['units.ears'],
    phase: 'end',
    when: (sim     ) => HEAR.on === true && (!sim._earsNext || sim.time >= sim._earsNext),
    run(sim     ) {
      sim._earsNext = sim.time + 1;
      for (const u of sim.units) {
        if (!u.alive || u.zombie || u.civilian || u.civ) continue;
        const e = S.earsOf(u, sim); if (!e || !(e.carry.length || e.at)) continue;
        const w = wants(sim, u, e);
        /* (Ear kit 7.284) his hands put it in or take it out, from where it is (ear-kit.ts) */
        if (S.earKitDecide && S.earKitDecide(sim, u, e, w)) continue;
        if (!e.carry.length) continue;
        if (w === e.worn) { e.wantAt = 0; continue; }
        if (!w) { e.worn = null; continue; }
        const K = KINDS[w];
        if (!e.wantAt) { e.wantAt = sim.time + (K.takes || 0); continue; }
        if (sim.time >= e.wantAt) { e.worn = w; e.wantAt = 0; HEAR.stats.worn++; }
      }
    },
  });
  if (typeof module !== 'undefined') module.exports = HEAR;
})(typeof globalThis !== 'undefined' ? globalThis : this);
