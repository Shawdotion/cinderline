/* GENERATED from src/cry.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The wheat 7.30.2, piece 1 — the cry is the battle's.

   Until now a wounded man's cry was the page's: casualty-fx.js threw the presentation dice when he was hit, when he
   went down and every twenty-two seconds he lay conscious, and played what came up to the player's ears and nobody
   else's. The battle never heard a casualty. His mates could not find him by his voice, the enemy could not place men
   by it, and a man the corn hid was as well hidden screaming as silent. Its own note said the question was the
   battle's to decide. This file decides it, in every battle, headless or watched, with no dice:

     WHO CRIES      a conscious man whose pain is past what he masks (melee-sound.js's mask, now one rule for every cry:
                    pain .5 and fear .65 for an untrained man of middling composure, raised by training and composure).
                    His pain is the body's (injuries.js: the bones, the wounds, morphine taking its share off); his fear
                    counts only once he is hurt (a man grabbed by the dead screams from fear alone; that is melee's).
     HOW            by his breath and his blood. Past his mask, a scream: one breath pushed through folds held tight, as
                    The cry 7.30.1 voices it. Under it but hurting, a call for help, if he believes a mate is near enough
                    to hear; otherwise a moan. A chest wound leaves no breath to scream or shout with: a gasp. The push
                    falls as blood is lost (a man near the end of his blood has no pressure behind his voice) and as his
                    voice tires; under his consciousness's line he is silent.
     HOW LOUD       at a metre, the voice's level at full push, less 9 dB for each halving of the push (loudness rises
                    about 9 dB a doubling of the pressure under the folds, Titze and Sundberg 1992): L1 = L + 30 log10 p.
     WHEN           a scream lasts the breath it is (his air at the rate a pressed voice spends it), then he breathes in,
                    then he rests for a while that shortens the harder it hurts. Never within melee's breath of a scream.
     WHO HEARS      every man whose ear it reaches 6 dB over the din where he stands (sound-level.js: the one level
                    function, round the buildings when Stage 2's field is on, the country quieter than a town), through the
                    gaps in the firing: each report near him drowns a quarter of a second, and a cry heard for less than
                    0.4 s of itself is not heard. A deafened man hears 16 dB less (the battle's deaf factor, 0.15 of the
                    reach, as a level).
     WHAT IT TELLS  a mate: that a man of theirs is down and alive, and about where (the ear places a voice to a few
                    degrees and judges its distance badly: 7 degrees and a quarter of the range, EST); kept as u.cries.
                    An enemy: men, about there (his memory, as a heard footstep or report is). The living (the infected,
                    the town) hear it through P.soundEvent, as they hear a melee scream.

   The page plays what the battle decided (onSound 'scream', with the battle's voice and push): the dice in
   casualty-fx.js stand down while this runs. A call for help is spoken by voices-out.js, wrapping P.cryCall.

   S.cryModel.on is the switch (S.crySwitches). Off, the battle is deaf to casualties and the page throws its dice.

   7.36.2, Braced. As built above, a man past his mask screamed, breathed, rested four seconds and screamed again for as
   long as the pain lasted: in a trench fight one man screamed 35 times in four minutes, and the fight as a whole 36
   times a minute, which is a horror film and not a battlefield. Three things a real voice does were missing:

     FEAR CALLS     fear made him scream as surely as pain (the shooter's fear, which a firefight pins at its top). A
                    frightened wounded man shouts for help; the scream is pain's. Fear now raises a call, never a scream.
     HE BRACES      a scream answers pain that is new: the hit, a second wound, a bone moved. Pain he has borne a while he
                    grits his teeth against and groans through. What he holds in rises with the share of his pain he has
                    already borne (followed up over half a minute, EST, and down at once when the pain falls).
     THE VOICE TIRES a scream is a breath forced through folds held tight; a man who has screamed for twenty seconds in
                    the last minute (the push's own measure of a tired voice, EST) needs twice the pain to scream again,
                    so the worst hurt scream in bouts with moans and calls between, as a hoarse man does, rather than
                    on a clock.

   7.37.1, Hold on. A call for help is for bringing help. A man who knows it is coming (he heard a mate shout MAN DOWN
   about him, a mate is beside him, or he can see one on his way, treating him or dragging him) tries his best to keep
   quiet: he holds the call in as he holds a scream, as far as his whole mask, and what he holds of a call of pain comes
   out as a moan. Fear past his mask still calls (a green man's best is not as good), and help he heard of but does not
   see come runs out after half a minute, when he calls again.

   7.37.2, Nobody came. A call he makes and nothing follows is news: perhaps nobody heard. He learns it as anyone learns
   from what does not happen, by Bayes' rule on what calls in this battle are like (most are lost in the din; one a mate
   hears is mostly followed by a sign of help before he would call again; one nobody hears is sometimes followed by one
   anyway). Each call with no sign takes his belief that he is heard down by the same odds, and a call is worth to him
   his drive times that belief over the one he began with; under a call he moans, or says nothing. His belief comes back
   as the ground around him changes, and at once with any sign of help. Calling also spends his voice, as screaming does,
   at a call's pressure, a third of a scream's: a minute of calling is two seconds of screaming, so calling barely tires
   the voice. What quiets a man nobody comes for is that nobody came.

   7.404, Through his teeth. The scream was still the only sound a man had for pain past what he holds in, so every bad
   wound was two or three seconds of it, and the worst hurt gave three or four in a row; while four in ten of the men who
   could make a sound said nothing at all when they were hit (28 battles). It is the other way about. A hit drives out the
   breath that is already in the chest, at once, short and low; a scream needs a breath drawn for it and pain that nobody
   bears.

     AT THE HURT    he answers it at once with the breath he has: a yelp if his pain is past his mask, a grunt if he can
                    hold it in. A round that opens his chest does not take the air already in it (a lung comes down over
                    some breaths, not at the hit), so he answers that one the same way and is short of breath from the next;
                    hit again, he has only a gasp. It breaks into his rest between cries, not into a sound he is making. A
                    hurt is pain new since the last look by as much as the quietest cry takes (`moan`).
     HANDLED        a dressing pulled tight, a tourniquet wound up or a broken bone set, by his own hand or another's, is a
                    hurt too, and he answers it the same way (P.cryHandled), if he has the breath: short of it, he spares
                    none. At a hit his voice is mostly lost under the echo of the shot; this comes in a lull, for that is
                    when men see to wounds.
     AFTER IT       past his mask he groans through his teeth, and after each groan he has his voice back for a moment and
                    calls for help with it, or moans if there is nobody to call.
     THE SCREAM     is for pain half as much again as he holds in (`scream`). For a regular that is .98, where injuries.ts
                    has pain past bearing (fight.pain .95, at which no man fights on): a smashed pelvis, a foot blown off,
                    two or three bad wounds together. Hoarseness and bracing raise it as they did. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM) return;
  const S = SIM.Simulation, P = S.prototype;
  const clamp = (v        , a        , b        ) => Math.max(a, Math.min(b, v));
  const DM = root.CinderDMath || Math;
  const log10 = (v        ) => DM.log10 ? DM.log10(v) : Math.log(v) / Math.LN10;

  const CRY = S.cryModel = S.cryModel || { on: true };
  Object.assign(CRY, {
    every: .25,                       // s between looks at who is crying
    /* The voices: the level at a metre at his full push (dB), and how long one lasts (s). The scream is sound-level.js's
       (EST there), its length one breath (The cry 7.30.1: 0.75-1.15 L of air at 0.45 L/s, 1.7-2.6 s; the recordings it
       was set against sound 2.1-2.5 s). The call is a shouted voice (Pearsons et al., about 89 dB(A) at a metre, as
       sound-level.js has it), "medic" or "help" about 0.9 s. The gasp and the moan EST: a breathy cry well under a raised
       voice, and a low voiced moan about a conversational voice's level. (7.404) The yelp a bark a little over a shout, the
       grunt the effort's own (below), the groan a raised voice held behind his teeth, all EST. */
    voices: {
      scream: { L1: 105, air: [.75, 1.15], flow: .45 },
      yelp: { L1: 94, len: .4 },
      grunt: { L1: 84, len: .35 },
      groan: { L1: 80, len: 1.2 },
      call: { L1: 90, len: .9 },
      gasp: { L1: 72, len: .6 },
      moan: { L1: 66, len: 1.6 },
    },
    /* What he masks: melee-sound.js's numbers (S.meleeSoundModel.scream) are the rule; these stand in only if it is
       not loaded. */
    mask: { pain: .5, fear: .65, train: .3, composure: .3 },
    /* The ladder, in units of his mask: past `scream` of it he screams; past it he groans; over `call` of it he calls (or
       moans with nobody near); over `moan` of it, lying hurt, he moans. Fear counts in full once his pain is `fearFrom`
       (EST). (7.404) `scream`: a regular's mask is .65, and 1.5 of it is pain .98, about where injuries.ts puts pain past
       bearing (.95). A hurt he could not answer within `fresh` seconds (he was making a sound) has passed. */
    scream: 1.5, call: .55, moan: .3, fearFrom: .3, fresh: 1,
    friends: 60,                      // m: a mate he believes within a shout's carry (EST; he knows where his section was)
    /* The push: his blood above the line where he cannot keep conscious (medical.js .62), over a voice's reach of it
       (EST: from .55 he has nothing behind it, by full blood all of it); a chest open to the air leaves a third; a voice
       used hard tires, a third off after `tire` seconds of screaming in the last minute (EST). */
    push: { from: .55, span: .45, chest: .35, least: .12, tire: 20, tireTau: 60 },
    breathIn: .9,                     // s: the gasp before the next cry (EST)
    /* The rest after a cry, at a drive of 1 (s): shorter the harder it hurts (the rest over the drive), with his own
       spread of a quarter either way (EST; a man in agony cries in bouts, breath after breath). After what a hurt drove out
       of him, little more than the breath in (7.404). */
    rest: { scream: 4, yelp: 1, grunt: 1, groan: 5, call: 6, gasp: 3, moan: 8 },
    /* The ear (EST): a man awake and listening notices a voice about 6 dB over the din where he stands (sound-level.js's
       20 dB, a tuning knob, is what wakes a sleeper or draws the dead, not what an attentive ear takes in); a voice's
       bearing to 7 degrees and its range to a quarter; a report or a burst near him drowns a quarter or eight-tenths of
       a second; a cry must be heard for 0.4 s of itself to be taken in. */
    ear: { margin: 6, bearing: 7 * Math.PI / 180, range: .25, report: .25, burst: .8, need: .4, deaf: 16, keep: 120, faint: 12,
      /* (Overheard 7.254) the effort voices are heard by the soldiers as a cry is (a switch); and the ear listens over the
         wind at it as well as the place's din (wind: S.windNoise, senses.ts's law; a switch) */
      effort: true, wind: true },
    /* 7.36.2: he braces (what he holds in grows to 1 + k of itself as the pain becomes pain he has borne, over `tau`
       seconds, EST). His voice tires by the push's own measure: each `push.tire` seconds screamed in the last minute
       (`push.tireTau`) takes a third off his push and adds his whole mask again to what it takes to scream. */
    brace: { tau: 30, k: 1 },
    /* 7.37.1: knowing help is coming, he holds a call in up to his whole mask (`hold`, in units of it, as a scream is
       held); a MAN DOWN he heard about himself holds him `keep` seconds unless he sees help come (EST). */
    help: { keep: 30, hold: 1 },
    /* 7.37.2: what he believes of being heard, from what calls are like in this battle (measured on 7.37.1 in five
       fights, the wheat, two trench and two 360 m skirmishes: of 367 calls a mate heard 41; of those 41, 32 had a sign
       of help by the end of the caller's rest; of the 326 nobody heard, 105 had one anyway). `heard` is the chance a
       mate hears a call, `sign` the chance of a sign when one does, `signAnyway` when none does. His belief comes back
       over `tau` seconds as the ground around him changes (EST: about as long as a man walking takes to come into a
       shout's reach). */
    hope: { heard: .11, sign: .78, signAnyway: .32, tau: 45 },
    /* (Struggle 7.236) THE EFFORT'S VOICE. `line`: the share of his best past which a man's effort is voiced, his own between
       these (EST: lifters brace, the throat shut against the breath, from about three quarters of their best). The voices,
       the level at a metre at his full push (dB) and how long (s), all EST: a grunt as a lift goes (a hard effort grunt is
       near a shout; tennis players' grunts are measured in the high 80s and 90s dB at the court side), a groan held through
       a lift that grinds or a hold that is going, a breath let out hard (blown under a load, or let go when it is down: near
       a quiet voice), a startled cry as a hold is torn from him (the hurt voice). `gap`: the least between his sounds (s). */
    effort: {
      line: [.6, .85],
      grunt: { L1: 84, len: .35 }, strain: { L1: 78, len: 1.4 }, breath: { L1: 62, len: .8 }, yelp: { L1: 86, len: .3 },
      gap: .4,
    },
    stats: { looks: 0, cries: 0, scream: 0, yelp: 0, grunt: 0, groan: 0, call: 0, gasp: 0, moan: 0, heardFriend: 0, heardEnemy: 0, masked: 0, held: 0, heardHelp: 0,
      answered: 0, unanswered: 0, hushed: 0 },
  });
  {
    const L = S.crySwitches || (S.crySwitches = []);
    if (!L.includes('cryModel')) L.push('cryModel');
  }
  const on = () => CRY.on === true;

  /* His own spread (a stand-in for the human variation it names: how much air he gulps, how long he rests), from his
     id and the count of his cries; never the battle's random stream. */
  function h(u     , k        )         {
    let n = (typeof u.id === 'number' ? u.id : 0) * 2654435761 ^ (k * 40503 + 0x9e3779b9);
    n = Math.imul(n ^ (n >>> 15), 2246822507) >>> 0;
    n = Math.imul(n ^ (n >>> 13), 3266489909) >>> 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  /* ---- who cries ------------------------------------------------------------------------------------------------ */

  /* The pain he feels now, 0..1.5: the body's (injuries.js), or a blow's own, or what shock does. */
  P.painNow = function (           u     , hurt         )         {
    const v = u.vitals || {}, I = u.injury;
    return clamp(Math.max(hurt || 0, u.pain || 0, v.pain || 0, I && I.pain || 0, (v.shock || 0) * .8), 0, 1.5);
  };
  /* What he masks, of pain and of fear: his training and composure (melee-sound.js's rule). */
  P.cryMask = function (           u     )                                 {
    const M = (S.meleeSoundModel && S.meleeSoundModel.scream) || CRY.mask, p = u.person;
    const comp = clamp(p && p.traits && p.traits.composure != null ? p.traits.composure : p && p.skills && p.skills.composure != null ? p.skills.composure : .5, 0, 1);
    const train = clamp(u.police ? .6 : u.civilian || u.townPerson ? .05 : p && p.training != null ? p.training : .5, 0, 1);
    let kid = 1;
    try { const age = S.bodyOf ? S.bodyOf(u, this).age : null; if (age != null && age < 12) kid = 1 - (M.child || .33); } catch (e) { kid = 1; }
    return {
      pain: Math.max(.05, (M.pain + M.train * train + M.composure * (comp - .5)) * kid),
      fear: Math.max(.05, (M.fear + M.train * train + M.composure * (comp - .5)) * kid),
    };
  };
  /* melee-sound.js's drive, on the one pain and the one mask (it read the blow and shock, not the body's pain). */
  if (P.meleeScreamDrive) P.meleeScreamDrive = function (           u     , hurt        )         {
    const m = this.cryMask(u), pain = this.painNow(u, hurt);
    const fear = clamp(this.fearNow ? this.fearNow(u) : u.suppression || 0, 0, 1);
    return Math.max(pain / m.pain, fear / m.fear);
  };
  /* What a man's crying is kept in, made the first time he has any: his cries so far (n), when the next may come, how much
     of his voice he has spent, his last, the pain he has borne (as of bt); and (7.404) the pain at the last look (felt) and
     whether he was short of breath at it (short), when a hurt last came on top of that (hurtAt), and whether he had his
     breath until it came (air). A man hurt before his battle began has felt that already. */
  const cryOf = (u     , now        , pain = 0)      =>
    u._cry || (u._cry = { n: 0, next: 0, spent: 0, last: null, borne: 0, bt: now, felt: now > CRY.every ? 0 : pain, short: false,
      hurtAt: -1e9, air: true });
  /* What he has braced against (7.36.2): the pain he has borne, following his pain up over `brace.tau` seconds and down
     with it at once (morphine, a splint, a wound dressed). Kept every look, crying or not. */
  P.cryBorne = function (           u     )         {
    const pain = this.painNow(u);
    if (!u._cry && !(pain > .02)) return 0;
    const c = cryOf(u, this.time, pain);
    /* (7.404) a hurt: pain new since the last look by as much as finds the quietest voice */
    if (pain > c.felt && pain - c.felt >= CRY.moan * this.cryMask(u).pain) { c.hurtAt = this.time; c.air = !c.short; }
    c.felt = pain; c.short = this.cryBreathless(u);
    const b = c.borne || 0, dt = Math.max(0, this.time - (c.bt ?? this.time));
    c.bt = this.time;
    c.borne = pain <= b ? pain : b + (pain - b) * (1 - Math.exp(-dt / CRY.brace.tau));
    return c.borne;
  };
  /* (7.404) A hand on the wound: he answers it there and then, before the care has eased it; if he is making a sound, at the
     first look after it (cryFresh). */
  P.cryHandled = function (           u     )       {
    if (!on() || !u || !u.vitals || this.cryBreathless(u)) return;
    const pain = this.painNow(u), c = cryOf(u, this.time, pain);
    c.hurtAt = this.time; c.air = true; c.felt = pain;
    const v = sounding(u, this.time) ? null : this.cryVoice(u);
    if (v) this.cryRaise(u, v);
  };
  const care = P.applyCare, special = P.finishSpecialCare;
  if (care) P.applyCare = function (           u     , tier     , wound     )      {
    if (wound) this.cryHandled(u);
    return care.apply(this, arguments);
  };
  if (special) P.finishSpecialCare = function (           by     , u     , need     )      {
    if (need === 'splint' || need === 'traction' || need === 'binder') this.cryHandled(u);
    return special.apply(this, arguments);
  };
  /* His pain over what he holds in: his mask, raised by the share of the pain he has already borne. */
  P.cryPainDrive = function (           u     )         {
    const m = this.cryMask(u), pain = this.painNow(u);
    if (!(pain > .02)) return 0;
    const borne = Math.min(pain, (u._cry && u._cry.borne) || 0);
    return pain / (m.pain * (1 + CRY.brace.k * borne / pain));
  };
  /* His fear over its mask, once he is hurt enough to be afraid for it. It raises a call; it does not scream. */
  P.cryFearDrive = function (           u     )         {
    const m = this.cryMask(u), pain = this.painNow(u);
    if (!(pain > .02)) return 0;
    const fear = clamp(this.fearNow ? this.fearNow(u) : u.suppression || 0, 0, 1.4);
    return clamp(pain / CRY.fearFrom, 0, 1) * fear / m.fear;
  };
  /* A wounded man's drive, the larger of the two (kept for what reads it). */
  P.cryDrive = function (           u     )         {
    return Math.max(this.cryPainDrive(u), this.cryFearDrive(u));
  };
  /* Whether he has the breath to raise his voice: a chest open to the air, or one filling, leaves none. */
  P.cryBreathless = function (           u     )          {
    const I = u.injury, c = I && I.chest, v = u.vitals || {};
    return !!(c && (!c.sealed || c.tension && !c.decompressed)) || (v.chest || 0) > .35;
  };
  /* What is behind his voice, 0..1; `short`, whether he is short of breath, if it is not what cryBreathless says. */
  P.cryPush = function (           u     , short          )         {
    const C = CRY.push, v = u.vitals || {}, me = u._cry;
    let p = clamp(((v.blood == null ? 1 : v.blood) - C.from) / C.span, 0, 1);
    if (short ?? this.cryBreathless(u)) p *= C.chest;
    if (me && me.spent > 0) p /= 1 + me.spent / C.tire / 2;
    return p;
  };
  /* 7.37.2: his belief that a mate hears his calls, kept as log-odds (`_cry.hope`; none yet is the belief he began
     with). What a call is worth to him is his drive times this: his belief over the one he began with, 1 until a call
     goes unanswered. */
  const logit = (p        ) => Math.log(p / (1 - p));
  P.cryHope = function (           u     )         {
    const me = u._cry, H = CRY.hope, L0 = logit(H.heard);
    if (!me || me.hope == null || me.hope >= L0) return 1;
    return 1 / (1 + Math.exp(-me.hope)) / H.heard;
  };
  /* His rest after a cry is over and he looks about him. A sign of help (cryHelpComing) gives him back the belief he
     began with; a call of his that nothing followed is evidence nobody heard it, and Bayes' rule in odds says by how
     much: the odds he is heard, times the chance of no sign if he was heard over the chance of none if he was not. */
  P.cryListen = function (           u     )       {
    const me = u._cry, H = CRY.hope, L0 = logit(H.heard);
    if (!me || !(me.callOpen || me.hope != null && me.hope < L0)) return;
    const asked = me.callOpen;
    me.callOpen = false;
    if (this.cryHelpComing(u)) { me.hope = L0; if (asked) CRY.stats.answered++; }
    else if (asked) { me.hope = (me.hope ?? L0) + Math.log((1 - H.sign) / (1 - H.signAnyway)); CRY.stats.unanswered++; }
  };
  /* (7.404) A hurt he has not answered: within the last `fresh` seconds, and since he last made a sound (one that came
     while he was yelping or screaming is answered by that). */
  P.cryFresh = function (           u     )          {
    const me = u._cry, L = me && me.last;
    if (!me || !(this.time - me.hurtAt < CRY.fresh)) return false;
    return !L || me.hurtAt > L.t + (L.kind === 'yelp' || L.kind === 'scream' ? L.len : 0);
  };
  /* Whether he is making a sound now, a cry or an effort's: a man has one voice. */
  const sounding = (u     , now        )          => {
    const L = u._cry && u._cry.last, E = u._eff && u._eff.last;
    return !!(L && now < L.t + L.len || E && now < E.t + E.len);
  };
  /* What he does now, or null: {kind, push, L1, len, drive}. */
  P.cryVoice = function (           u     )      {
    /* a man down is not `alive` (that is fighting, in this battle) but he has a voice while he is conscious */
    if (!u || !(u.alive || u.incapacitated) || u.dead || u.zombie || u.mech || u.isRow || u.editorRemoved || !u.vitals) return null;
    if (this.conscious && !this.conscious(u)) return null;
    const pd = this.cryPainDrive(u), fd = this.cryFearDrive(u);
    let drive = Math.max(pd, fd);
    if (drive < CRY.moan) return null;
    /* 7.404: a hurt he has yet to answer, and the breath he answers it with: what he had before it */
    const fresh = this.cryFresh(u), breathless = this.cryBreathless(u) && !(fresh && u._cry.air);
    const push = this.cryPush(u, breathless);
    if (push < CRY.push.least) return null;
    /* a scream is pain's, and takes more the more of it his voice has given in the last minute */
    const hoarse = 1 + ((u._cry && u._cry.spent) || 0) / CRY.push.tire;
    let kind                = null;
    /* 7.37.2: what a call is worth to him, his drive times his belief he is heard over the one he began with */
    const hope = this.cryHope(u), worth = drive * hope;
    if (fresh) { kind = breathless ? 'gasp' : pd >= 1 ? 'yelp' : 'grunt'; drive = pd; }
    else if (breathless && pd >= 1) { kind = 'gasp'; drive = pd; }
    else if (pd >= CRY.scream * hoarse) { kind = 'scream'; drive = pd; }
    /* past his mask the sound is the pain's, a groan through his teeth; the one after it is his own (a call, below) */
    else if (pd >= 1 && !(u._cry && u._cry.last && u._cry.last.kind === 'groan')) { kind = 'groan'; drive = pd; }
    else if (drive >= CRY.call) {
      if (!breathless && worth < CRY.call) CRY.stats.hushed++;
      kind = !breathless && worth >= CRY.call && this.cryFriendNear(u) ? 'call' : pd >= CRY.call ? 'moan' : null;
    }
    else if (u.incapacitated && pd >= CRY.moan) kind = 'moan';
    /* 7.37.1: help is coming and he knows it; he holds the call in as he holds a scream, as far as his whole mask. Fear
       past that calls anyway; a call of pain he holds comes out as a moan (pain past it is a groan already, 7.404). */
    if (kind === 'call' && fd < CRY.help.hold && this.cryHelpComing(u)) {
      kind = pd >= CRY.call ? 'moan' : null;
      CRY.stats.held++;
    }
    if (!kind) return null;
    const V = CRY.voices[kind], n = (u._cry && u._cry.n) || 0;
    const len = kind === 'scream'
      ? clamp((V.air[0] + (V.air[1] - V.air[0]) * h(u, n * 2 + 1)) / (V.flow * Math.sqrt(push)), 1, 3.5)
      : V.len;
    /* a call rests by what it is worth to him: the less he believes he is heard, the longer he listens before the next */
    return { kind, push, L1: V.L1 + 30 * log10(push), len, drive: kind === 'call' ? worth : drive, pd, fd, hope };
  };
  /* A mate he believes near enough to hear him call. */
  P.cryFriendNear = function (           u     )          {
    const R = CRY.friends;
    for (const v of this.units) {
      if (v === u || !v.alive || v.zombie || v.team !== u.team || v.incapacitated || v.editorRemoved) continue;
      const dx = v.x - u.x, dy = v.y - u.y;
      if (dx * dx + dy * dy <= R * R) return true;
    }
    return false;
  };
  /* 7.37.1, Hold on: whether he knows help is coming, and how ('heard', 'beside', 'seen'), or null. Only what his own
     senses give him: he heard a mate shout MAN DOWN about him in the last `help.keep` seconds (cryHear); a mate is
     within arm's reach (CRY.touch, where every mate knows him whatever else is true); or he can see, with the battle's
     eye (seeMate), a mate on his way to him, treating him or dragging him. Help he heard of and does not see come runs
     out, and then he calls again. */
  P.cryHelpComing = function (           u     )                {
    const now = this.time, me = u._cry;
    if (me && now - (me.toldAt ?? -1e9) <= CRY.help.keep) return 'heard';
    for (const v of this.units) {
      if (v === u || !v.alive || v.incapacitated || v.dead || v.zombie || v.mech || v.isRow || v.editorRemoved || v.team !== u.team) continue;
      if (Math.hypot(v.x - u.x, v.y - u.y) <= CRY.touch) return 'beside';
      const E = v.errand;
      if ((E && E.care === u.id && now < E.until || v.treating === u.id || v.dragging === u.id) && this.seeMate(u, v)) return 'seen';
    }
    return null;
  };

  /* ---- the cry ---------------------------------------------------------------------------------------------------- */

  P.cryStep = function (         )       {
    if (!on()) return;
    CRY.stats.looks++;
    const now = this.time;
    for (const u of this.units) {
      if (!(u.alive || u.incapacitated) || u.dead || u.zombie || !u.vitals) continue;
      this.cryBorne(u);
      const me = u._cry;
      if (me) {
        if (me.spent > 0) me.spent *= Math.exp(-CRY.every / CRY.push.tireTau);
        /* 7.37.2: his belief he is heard comes back, in log-odds, toward the one he began with */
        if (me.hope != null) {
          const L0 = logit(CRY.hope.heard);
          if (me.hope < L0) me.hope = L0 + (me.hope - L0) * Math.exp(-CRY.every / CRY.hope.tau);
        }
        /* 7.404: a hurt breaks into his rest, not into a sound he is making */
        if (now < me.next) { if (!this.cryFresh(u) || sounding(u, now)) continue; }
        else this.cryListen(u);
      }
      /* melee's scream is a breath too: not over it (but the blow it came with is answered: that yelp is the scream melee
         told the living of, as the ear has it) */
      if (now - (u._scrAt ?? -99) < ((S.meleeSoundModel && S.meleeSoundModel.scream && S.meleeSoundModel.scream.again) || 3) && !this.cryFresh(u)) continue;
      const c = this.cryVoice(u);
      if (!c) continue;
      this.cryRaise(u, c);
    }
  };
  P.cryRaise = function (           u     , c     )       {
    const now = this.time, me = cryOf(u, now);
    me.n++;
    const rest = (CRY.rest[c.kind] || 6) / clamp(c.drive, .6, 3) * (.75 + .5 * h(u, me.n * 2));
    me.next = now + c.len + CRY.breathIn + rest;
    /* every cry spends his voice, at its pressure over a scream's (7.37.2; the push's own law, a level of 30 log10 of the
       pressure, so a call 15 dB under a scream is a third of its pressure and a moan a twentieth) */
    me.spent += c.len * Math.pow(10, (CRY.voices[c.kind].L1 - CRY.voices.scream.L1) / 30);
    if (c.kind === 'scream') u._scrAt = now;
    if (c.kind === 'call') me.callOpen = true;
    me.last = { t: now, kind: c.kind, L1: c.L1, push: c.push, len: c.len };
    CRY.stats.cries++;
    CRY.stats[c.kind] = (CRY.stats[c.kind] || 0) + 1;
    const indoor = !!(u.vehicle || u.mounted || this.indoors && this.indoors(u));
    const ev = { kind: c.kind, x: u.x, y: u.y, L1: c.L1, single: c.L1, indoor, t: now, by: u.id, len: c.len };
    this.cryHear(u, ev);
    /* the living hear it as they hear any scream or shout, or a grunt under a load (the infected, the town); a gasp and a
       moan are too quiet to reach them */
    const as = c.kind === 'scream' ? 'scream' : c.kind === 'call' || c.kind === 'yelp' ? 'shout' : c.kind === 'grunt' || c.kind === 'groan' ? 'grunt' : null;
    if (as && this.soundEvent && S.soundLevelModel && S.soundLevelModel.on) this.soundEvent(as, u.x, u.y, { L1: c.L1, indoor, by: u.id });
    if (c.kind === 'call') this.cryCall(u, c);
    /* the page plays the battle's cry; the call is spoken (voices-out.js wraps cryCall) */
    else if (this.onSound) {
      const voice = c.kind === 'scream' ? 'male' : c.kind === 'yelp' ? 'hurt' : c.kind;      // gunaudio.ts VOICES
      const base = c.kind === 'gasp' ? .62 : c.kind === 'moan' ? .4 : 1;
      this.onSound('scream', {
        x: u.x, y: u.y, indoor, weaponId: null, soundKey: 'scream', size: 1, speed: null,
        volume: clamp(base * Math.pow(c.push, 1.5), .05, 1), angle: null, material: null, voice,
        rate: this.voiceRate(u), suppressed: false,
        by: u.id,                                 // (Cut off 7.347) whose, to be stopped if he can no longer make it
      });
    }
    if (this.cryLog) this.cryLog(u, c);
  };
  /* A call for help: the battle's part is the sound above; the words are the page's (voices-out.js). */
  P.cryCall = function (           u     , c     )      { return c; };
  /* A man's voice is his own: a playback rate fixed by his id, 0.90 to 1.08, so the same man sounds the same each time he
     cries out (it was casualty-fx.js's until One way 7.247, and the battle's cry asked the page for it). */
  P.voiceRate = function (           u     )         { return .9 + ((u.id * 2654435761 >>> 0) % 19) / 100; };

  /* ---- (Cut off 7.347) a voice lasts while the body making it can ------------------------------------------------
     A cry was the battle's from the moment it was raised to its end, whatever became of the man: a call for help went on
     after the round that killed him, a moan after he had fainted, a call after his chest was opened and his breath gone
     (in 8 rounds of Section against section, 14 cries of 206 and 9.7 s of them; in 20 of the gauntlet, 5 of 21 and 4.1 s).
     Now his voice is what his body can make at each moment of it, by the cry's own rules (cryVoice), looked at every step:
       KILLED   nothing: his breath and his throat go slack at once
       OUT      knocked out (a blow, a wound to the head): nothing, at once
       FAINT    out from the blood or the shock: nothing, his voice going with him
       BREATH   his chest open to the air or filling (cryBreathless): no breath to scream, call or shout with; what is left
                him is a gasp or a moan (cryVoice gives him nothing else)
     The moment it worsens his cry stops where it was: what it did not say is not spent from his voice, and his next is
     timed from where it stopped (a man shot through the chest mid-call gasps after his breath in, not after the call's
     rest). The battle says so (onSound 'hush': who and why), and the page stops every voice of his still sounding, his
     cries and his words, as the moment reaches each ear (sound-tap.ts hushVoices). The check runs whether or not anything
     listens, so a battle is the same headless and watched. CRY.hush.on is the switch. */
  CRY.hush = { on: true };
  CRY.stats.hush = { killed: 0, out: 0, faint: 0, breath: 0, cries: 0 };
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('_vs');
  const WORSE      = { ok: 0, breath: 1, faint: 2, out: 2, killed: 3 };
  /* What his body can voice now: 'ok', or what has taken it ('breath' leaves him a gasp or a moan; the rest nothing). */
  P.voiceLeft = function (           u     )         {
    if (!u || u.dead) return 'killed';
    if (this.conscious && !this.conscious(u)) { const I = u.injury; return I && I.out && this.time < I.out.until ? 'out' : 'faint'; }
    return this.cryBreathless(u) ? 'breath' : 'ok';
  };
  /* His cry and his effort's voice, stopped where they are if `why` takes them (BREATH all but a gasp and a moan). */
  P.cryStop = function (           u     , why        )         {
    const now = this.time, all = why !== 'breath';
    let n = 0;
    const me = u._cry, L = me && me.last;
    if (L && !L.cut && now < L.t + L.len && (all || L.kind !== 'gasp' && L.kind !== 'moan')) {
      const at = Math.max(0, now - L.t), left = L.len - at, V = CRY.voices[L.kind];
      if (V) me.spent = Math.max(0, me.spent - left * Math.pow(10, (V.L1 - CRY.voices.scream.L1) / 30));
      me.next -= left; L.len = at; L.cut = why; n++;
    }
    const ef = u._eff, E = ef && ef.last;
    if (E && !E.cut && now < E.t + E.len && (all || E.kind !== 'breath')) {
      const at = Math.max(0, now - E.t);
      ef.until -= E.len - at; E.len = at; E.cut = why; n++;
    }
    CRY.stats.hush.cries += n;
    return n;
  };
  /* Every man whose voice has just worsened: his sounds stopped, and the page told. */
  P.cryHushStep = function (         )       {
    for (const u of this.units) {
      if (!u || u.zombie || u.mech || u.isRow || u.editorRemoved || !u.vitals && !u.dead) continue;
      const was = u._vs || 'ok';
      if (was === 'killed') continue;
      const is = this.voiceLeft(u);
      if (is === was) continue;
      u._vs = is;
      if (WORSE[is] <= WORSE[was]) continue;           // he came round, or his chest was sealed: nothing of his to stop
      this.cryStop(u, is);
      CRY.stats.hush[is]++;
      if (this.onSound) this.onSound('hush', { x: u.x, y: u.y, by: u.id, why: is, indoor: !!(u.vehicle || u.mounted || this.indoors && this.indoors(u)) });
    }
  };

  /* ---- (Struggle 7.236) the effort's voice ------------------------------------------------------------------------------
     A man straining at a load braces: he shuts his throat and pushes his breath against it, so that his trunk is stiff to
     lift with (the Valsalva manoeuvre, which lifters make unbidden near their best). What is heard is that breath let past
     folds held tight: a grunt as the lift goes, a groan held through it if it grinds, breath blown hard under a load his
     hold is losing, a breath let go when it is down. Nobody rolls for it: what voices it is the effort (a share of his best,
     which the work he is at reckons: grasp.ts) past his own line. His voice is one: not while a cry of pain has his breath,
     and not within his last effort's sound. */
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('_eff');
  /* his own line (from his id, as his other spreads are) */
  P.effortLine = function (           u     )         {
    const E = CRY.effort;
    return E.line[0] + (E.line[1] - E.line[0]) * h(u, 77);
  };
  /* He voices it: kind 'grunt', 'strain', 'breath' or 'yelp', at a push 0..1. Heard by the living as any voice (P.soundEvent:
     not a breath, too quiet to reach them), by the player's ears through the page (onSound 'scream' with the voice, which the
     tap counts among effort, not cries). Returns whether he did. */
  P.effortVoice = function (           u     , kind        , push        )          {
    if (!on() || !u || !u.alive || u.dead || u.zombie || u.mech || u.isRow || u.editorRemoved) return false;
    if (this.conscious && !this.conscious(u)) return false;
    const E = CRY.effort, V = E[kind];
    if (!V || !(V.L1 > 0)) return false;
    const now = this.time, me = u._cry, ef = u._eff || (u._eff = { n: 0, until: -1e9, last: null });
    if (me && me.last && now < me.last.t + me.last.len + CRY.breathIn) return false;
    if (now < ef.until) return false;
    const p = clamp(push, .2, 1), L1 = V.L1 + 30 * log10(p);
    const len = kind === 'strain' ? V.len * (.7 + .6 * h(u, ef.n * 3 + 5)) : V.len;
    ef.n++; ef.until = now + len + E.gap; ef.last = { t: now, kind, L1, len };
    const st = CRY.stats.effort || (CRY.stats.effort = {});
    st[kind] = (st[kind] || 0) + 1;
    const indoor = !!(u.vehicle || u.mounted || this.indoors && this.indoors(u));
    if (kind !== 'breath' && this.soundEvent && S.soundLevelModel && S.soundLevelModel.on) this.soundEvent('grunt', u.x, u.y, { L1, indoor, by: u.id });
    if (this.onSound) this.onSound('scream', {
      x: u.x, y: u.y, indoor, weaponId: null, soundKey: 'scream', size: 1, speed: null, volume: clamp(Math.pow(p, 1.5), .05, 1),
      angle: null, material: null, voice: kind === 'yelp' ? 'hurt' : kind, cat: 'effort',
      rate: this.voiceRate(u), suppressed: false, by: u.id,    // (Cut off 7.347) whose (cryHushStep)
    });
    /* (Overheard 7.254) and by the soldiers, by the ear a cry is heard by (cryHear: its level over the din and the wind
       where each man stands, through the gaps in the firing). A friend takes no news from it; a foe has a voice to place.
       A hard breath too: quiet, so only near */
    if (CRY.ear.effort) this.cryHear(u, { kind: 'effort', voice: kind, x: u.x, y: u.y, L1, single: L1, indoor, t: now, by: u.id, len });
    if (this.effortLog) this.effortLog(u, kind, L1, p);
    return true;
  };

  /* ---- who hears ------------------------------------------------------------------------------------------------ */

  /* Reports and bursts of the last seconds, for the gaps a cry is heard through. */
  function note(sim     , x        , y        , L1        , drown        )       {
    const R = sim._cryReports || (sim._cryReports = []);
    R.push({ x, y, L1, t: sim.time, drown });
    if (R.length > 256 || (R.length > 32 && sim.time - R[0].t > 4)) {
      let k = 0;
      while (k < R.length && (sim.time - R[k].t > 4 || R.length - k > 256)) k++;
      R.splice(0, k);
    }
  }
  const baseHearShot = P.hearShot;
  P.hearShot = function (           u     , spec     ) {
    if (on() && u) {
      const s = this.soundSourceLevel ? this.soundSourceLevel(u.weapon === 'MG' ? 'mg' : 'rifle', u) : null;
      /* the report's own tenth of a second, not its second's average */
      if (s) note(this, u.x, u.y, s.L1 + ((S.soundLevelModel && S.soundLevelModel.shortReport) || 13), CRY.ear.report);
    }
    return baseHearShot ? baseHearShot.apply(this, arguments) : undefined;
  };
  const baseBlastHeard = P.blastHeard;
  if (baseBlastHeard) P.blastHeard = function (           p     ) {
    if (on() && p) {
      const Lb = (S.soundLevelModel && S.soundLevelModel.levels && S.soundLevelModel.levels.blast) || 165;
      note(this, p.x, p.y, Lb + 10 * log10(clamp(p.blastScale || 1, .2, 8)), CRY.ear.burst);
    }
    return baseBlastHeard.apply(this, arguments);
  };
  /* How much of a cry of `len` seconds heard at L dB at (x, y) is left in the gaps of the firing there, s. */
  P.cryHeardFor = function (           x        , y        , L        , len        , t0        )         {
    const R = this._cryReports;
    if (!R || !R.length) return len;
    let drowned = 0;
    for (let i = R.length - 1; i >= 0; i--) {
      const r = R[i];
      if (t0 - r.t > 1) break;                              // a second before it began, or since
      const Lr = S.receivedLevel ? S.receivedLevel(r.L1, Math.hypot(x - r.x, y - r.y), this.soundBAt ? this.soundBAt(r.x, r.y) : 0) : 0;
      if (Lr > L) drowned += r.drown;
    }
    return Math.max(0, len - drowned);
  };
  /* What a hearer must have, dB: the din where he stands and the margin to stand out, more if he is deafened. */
  P.cryThreshold = function (           v     )         {
    let din = this.soundBackground ? this.soundBackground(v.x, v.y) : 40;
    /* (Overheard 7.254) and the wind at his ear (senses.ts's law, S.windNoise: N = a + b log10(1 + v) dB, v the battle's one
       wind at his ear's height, gusts and all), the two added as energies: in a breeze at night the wind is most of what he
       hears over, and a voice must be the louder for it */
    /* (At the ear) heard by pitch: the wind by its own law at his ear (senses.ts S.windNoise.spec) lifts what a voice
       must have by as many dB as it takes off a voice's best margin over the din there (S.earPitch.drop): a breeze's
       rumble lies under a voice and takes little, a gale's takes much */
    const WN = S.windNoise, EP = S.earPitch;
    if (CRY.ear.wind && WN && WN.on && WN.spec && EP && this.windAt) {
      const z = v.posture === 'prone' || v.posture === 'crouch' || !v.alive ? 1 : 1.6, w = this.windAt(v.x, v.y, z), W = WN.spec(Math.hypot(w.x, w.y), z);
      din += EP.drop('voice', din, W.LA, W.fx);
    }
    const deaf = v.deafUntil && this.time < v.deafUntil ? CRY.ear.deaf : 0;
    /* (Muffs 7.267) in silence his own floor: the faintest voice he can hear (EST 20 dB), raised by what is in or over his
       ears and by the shift his fire has left him (ear-defence.ts) */
    const floor = this.hearFloor ? 20 + this.hearFloor(v, 1000) : -Infinity;
    return Math.max(din, floor) + CRY.ear.margin + deaf;
  };
  P.cryHear = function (           u     , ev     )       {
    const now = this.time, E = CRY.ear;
    /* nobody past the reach of a hearer in the quietest country at night */
    const quiet = Math.min((S.soundLevelModel && S.soundLevelModel.backgroundCountry && S.soundLevelModel.backgroundCountry.night) || 30, 30) + E.margin;
    const R = S.soundReach ? S.soundReach(ev.L1, 0, quiet) : 400;
    if (!(R > 0)) return;
    const level = this.eventLevelAt ? (x        , y        , ind         ) => this.eventLevelAt(ev, x, y, ind)
      : (x        , y        ) => (S.receivedLevel ? S.receivedLevel(ev.L1, Math.hypot(x - ev.x, y - ev.y), 0) : -1e9);
    let heardBy = 0, newsTo      = null, newsD = Infinity, newsAt      = null;
    for (const v of this.units) {
      /* 7.37.1: the man a MAN DOWN is about hears it too, lying down (not `alive`) as long as he is conscious */
      const toHim = ev.kind === 'tell' && v.id === ev.about;
      if (v === u || !(v.alive || toHim && v.incapacitated) || v.dead || v.zombie || v.mech || v.isRow || v.editorRemoved) continue;
      if (Math.abs(v.x - ev.x) > R || Math.abs(v.y - ev.y) > R) continue;
      if (this.conscious && v.vitals && !this.conscious(v)) continue;
      const ind = !!(v.vehicle || v.mounted || this.indoors && this.indoors(v));
      const L = level(v.x, v.y, ind), T = this.cryThreshold(v);
      if (!(L >= T)) continue;
      const foe = !(v.team === u.team || v.custody === u.team);
      if (foe) CRY.stats.reachEnemy++;
      /* (Overheard 7.254) a voice shorter than need (a grunt) must be clear for the whole of its own length */
      if (this.cryHeardFor(v.x, v.y, L, ev.len, now) < Math.min(E.need, ev.len || E.need)) { CRY.stats.masked++; if (foe) CRY.stats.maskedEnemy++; continue; }
      heardBy++;
      /* where the ear puts it: a bearing a few degrees out, a range a quarter either way (his own error, by the pair
         and the cry, not the battle's dice) */
      /* 7.33: and worse the nearer the voice is to the din: a cry only just over it is placed half as well again,
         one at the margin twice as badly (EST, E.faint) */
      const n = (ev.kind === 'effort' ? u._eff && u._eff.n : u._cry && u._cry.n) || 0, d = Math.hypot(ev.x - v.x, ev.y - v.y);
      const faint = 1 + Math.max(0, E.faint - (L - T)) / E.faint;
      const a = DM.atan2(ev.y - v.y, ev.x - v.x) + (h(v, n * 7 + (u.id | 0) * 13) * 2 - 1) * E.bearing * faint;
      const r = d * (1 + (h(u, n * 11 + (v.id | 0) * 17) * 2 - 1) * E.range * faint);
      const W = this.map ? this.map.w : 1e9, H = this.map ? this.map.h : 1e9;
      const bx = clamp(v.x + DM.cos(a) * r, 1, W - 1), by = clamp(v.y + DM.sin(a) * r, 1, H - 1);
      if (v.team === u.team || v.custody === u.team) {
        if (ev.kind === 'tell') {
          /* the words: who is down and where the man saying it believes he is; to the man himself, that they know */
          if (!toHim) knowOf(this, v, ev.about, ev.at.x, ev.at.y, 'told');
          else {
            cryOf(v, now).toldAt = now;
            CRY.stats.heardHelp++;
          }
          CRY.stats.told++;
          continue;
        }
        /* (Overheard 7.254) a mate's grunt under a load is no news; nor is one at a hit he can hold in (7.404) */
        if (ev.kind === 'effort' || ev.kind === 'grunt') continue;
        const C = v.cries || (v.cries = {});
        const fresh = !this.knewCasualty(v, u.id);
        C[u.id] = { x: bx, y: by, t: now, kind: ev.kind, over: L - T, err: d * Math.max(E.range, E.bearing) * faint };
        for (const k in C) if (now - C[k].t > E.keep) delete C[k];
        CRY.stats.heardFriend++;
        /* news to him: the nearest who did not know passes it on */
        if (fresh && !v.incapacitated && d < newsD) { newsD = d; newsTo = v; newsAt = { x: bx, y: by }; }
      } else {
        if (v.seen && v.seen.includes(u.id)) continue;
        if (v.memory && v.memory.source === 'sight' && now - v.memory.time < 4) continue;
        const eff = ev.kind === 'effort';
        v.memory = { x: bx, y: by, time: now, id: null, source: 'sound', heard: eff ? 'effort' : 'cry' };
        v._stim = { x: bx, y: by, t: now, kind: eff ? 'voice' : 'cry' };
        if (eff) CRY.stats.heardEffort = (CRY.stats.heardEffort || 0) + 1; else CRY.stats.heardEnemy++;
      }
    }
    ev.heardBy = heardBy;
    if (newsTo && ev.kind !== 'tell') this.cryTell(newsTo, u, newsAt);
  };

  /* ---- piece 2: a mate down is known, not sensed -------------------------------------------------------------------

     The casualty searches (medical.js, injuries.js) weighed every man of his side within 26 m who was down or
     bleeding, wherever he lay and whatever lay between, and scored him by the rate he was bleeding, which nobody can
     see from twenty metres. Now a man goes only to a mate he knows is down: one he saw go down (the battle's ray from
     his eye to the man, through the corn and the leaves as every look is, inside what the light lets him see), one he
     sees lying there now, one he heard (piece 1), or one he was told of; and one within arm's reach, whom nobody can
     miss. What he knows of the bleeding is what he can see: within `bleedSeen` metres and in sight, the blood; heard,
     how he cries. A man who first learns of a casualty and is on his feet says so to his mates, "MAN DOWN" in a shout
     (90 dB at a metre, heard by the same ear), not again for the same man within `tellGap` seconds. */
  Object.assign(CRY, {
    know: true,
    touch: 4,                         // m: within it he knows, whatever else is true
    seeDay: 150,                      // m a man lying still is picked out in full daylight (EST), less as the light goes
    eye: { stand: 1.62, crouch: 1.1, prone: .35, down: .3 },
    remember: 300,                    // s a man seen down or told of is kept in mind
    bleedSeen: 20,                    // m: near enough and in sight, he sees the blood
    tellGap: 15, tellL1: 90, tellLen: 1.1,
    urgency: { scream: 6, yelp: 5, groan: 5, gasp: 5, call: 4, moan: 2 },
  });
  Object.assign(CRY.stats, { seenDown: 0, told: 0, tells: 0, known: 0, unknown: 0, reachEnemy: 0, maskedEnemy: 0 });

  function knowOf(sim     , u     , id     , x        , y        , how        )       {
    const K = u.knowDown || (u.knowDown = {});
    const was = K[id];
    if (was && how === 'told' && was.how !== 'told' && sim.time - was.t < CRY.remember) return;   // his own eyes beat words
    K[id] = { x, y, t: sim.time, how };
    for (const k in K) if (sim.time - K[k].t > CRY.remember) delete K[k];
  }
  /* A man as another sees him with a thing or two of him otherwise (as he stood when he fell; lying): read and written
     as Object.create(man) was, his own accessors run on it (a posture written to it is written as his would be), but
     through a Proxy of him with no handler, so that he himself is never a prototype. The engine gives an object used as
     a prototype a layout of its own, which it never shares again: every man who went down in sight of a mate left the
     battle's one layout, and one knocked out and up again was counted with his own (test-layout-7402, found 2026-12-20
     when men began to fire on sight and a round on a helmet put a man out inside the test's forty seconds). */
  const VIEW = new WeakMap          ();
  const standIn = (man     , change     )      => {
    let p = VIEW.get(man);
    if (!p) { p = new Proxy(man, {}); VIEW.set(man, p); }
    return Object.assign(Object.create(p), change);
  };
  /* Whether he can see his mate lying there now: inside the light's reach, a clear line from his eye to the man's
     height, and through the corn and the leaves (foliageSee, the look's own). */
  P.seeMate = function (           u     , v     )          {
    const d = Math.hypot(v.x - u.x, v.y - u.y);
    if (d <= CRY.touch) return true;
    let light = 1;
    try { light = this.levelAtCached ? clamp(this.levelAtCached(v), 0, 1) : 1; } catch (e) { light = 1; }
    if (d > CRY.seeDay * Math.sqrt(Math.max(.02, light))) return false;
    const E = CRY.eye, g0 = this.heightAt ? this.heightAt(u.x, u.y) || 0 : 0, g1 = this.heightAt ? this.heightAt(v.x, v.y) || 0 : 0;
    const zu = g0 + (u.posture === 'prone' || u.incapacitated ? E.prone : u.posture === 'crouch' ? E.crouch : E.stand);
    const down = v.incapacitated || v.posture === 'prone';
    const zv = g1 + (down ? E.down : v.posture === 'crouch' ? E.crouch * .8 : 1.3);
    if (this.ray && this.ray({ x: u.x, y: u.y, z: zu }, { x: v.x, y: v.y, z: zv })) return false;
    if (this.foliageSee) {
      const look = down && v.posture !== 'prone' ? standIn(v, { posture: 'prone' }) : v;
      if (this.foliageSee(u, look) < .25) return false;
    }
    return true;
  };
  /* What he has in mind of that man being down, from before now (heard, seen down, told), or null. */
  P.knewCasualty = function (           u     , id     )      {
    const now = this.time, C = u.cries && u.cries[id], K = u.knowDown && u.knowDown[id];
    if (C && now - C.t <= CRY.ear.keep) return C;
    if (K && now - K.t <= CRY.remember) return K;
    return null;
  };
  /* Whether he knows the man is down, now: in mind, or in sight. */
  P.knowsCasualty = function (           u     , v     )          {
    if (!on() || CRY.know !== true) return true;
    if (this.knewCasualty(u, v.id)) { CRY.stats.known++; return true; }
    /* a look that found nothing is not asked again within the second (the searches ask every second or two) */
    const miss = u._unseenAt || (u._unseenAt = {}), now = this.time;
    if (now - (miss[v.id] ?? -9) < 1) { CRY.stats.unknown++; return false; }
    if (this.seeMate(u, v)) { delete miss[v.id]; knowOf(this, u, v.id, v.x, v.y, 'seen'); CRY.stats.known++; return true; }
    miss[v.id] = now;
    CRY.stats.unknown++;
    return false;
  };
  /* What he can know of how badly: the blood, if he is near and sees it; how the man cries, if he hears him. Stands in
     the searches' score where the bleeding rate itself stood. */
  P.casualtyBleedSeen = function (           u     , v     )         {
    if (!on() || CRY.know !== true) return v.vitals ? v.vitals.bleed || 0 : 0;
    const d = Math.hypot(v.x - u.x, v.y - u.y);
    return d <= CRY.bleedSeen && this.seeMate(u, v) && v.vitals ? v.vitals.bleed || 0 : 0;
  };
  P.casualtyHeardUrgency = function (           u     , v     )         {
    if (!on() || CRY.know !== true) return 0;
    const C = u.cries && u.cries[v.id];
    return C && this.time - C.t <= 30 ? CRY.urgency[C.kind] || 0 : 0;
  };
  /* ---- 7.33: he goes where he believes the man is, not where the man is -------------------------------------------

     Until now a man who knew of a casualty by ear or by word walked to the casualty's true place, as if the cry had
     drawn him a map. Now he goes where he believes the man lies: seen, where he saw him (today's behaviour, the true
     place, kept while he can see him); heard, where his ear put the voice (the bearing and range as he heard them, his
     error growing with the distance and as the voice nears the din, cryHear above); told, where the words put him.
     Getting there and not seeing him, he searches: a spiral out from the place, its turns `seek.pitch` apart (inside
     twice the reach at which the corn gives a man lying in it away, CRY.touch), out to twice the error he heard it with,
     looking every second with the battle's eye (seeMate). He finds the man when he sees him or hears him again (a new
     hearing is a new place, nearer and so truer, and the search begins again from it); out to its end and not found,
     he gives the man up until he learns of him again. */
  Object.assign(CRY, { seek: { arrive: 3, pitch: 6, arc: 5, least: 6, told: 6, most: 40 } });
  Object.assign(CRY.stats, { seek: 0, seekFound: 0, seekGaveUp: 0, placeSeen: 0, placeBelieved: 0 });
  P.casualtyPlace = function (           u     , v     )      {
    if (!on() || CRY.know !== true || !u || !v) return v;
    const now = this.time, K = u.knowDown && u.knowDown[v.id], C = u.cries && u.cries[v.id];
    const Kf = K && now - K.t <= CRY.remember ? K : null, Cf = C && now - C.t <= CRY.ear.keep ? C : null;
    if (Kf && Kf.how === 'seen') { CRY.stats.placeSeen++; return v; }
    if (!Kf && !Cf) return v;            // within arm's reach or seen just now, by knowsCasualty: he is where he is
    /* in sight now: a seen man, and the true place (a look a second at most, as knowsCasualty's) */
    const miss = u._unseenAt || (u._unseenAt = {});
    if (now - (miss[v.id] ?? -9) >= 1) {
      if (this.seeMate(u, v)) {
        delete miss[v.id]; knowOf(this, u, v.id, v.x, v.y, 'seen'); CRY.stats.placeSeen++;
        if (u._seek && u._seek[v.id]) { CRY.stats.seekFound++; delete u._seek[v.id]; }
        return v;
      }
      miss[v.id] = now;
    }
    /* what he believes: the newer of his ear and the words */
    const B = Cf && (!Kf || Cf.t >= Kf.t) ? Cf : Kf, Q = CRY.seek;
    CRY.stats.placeBelieved++;
    const Z = u._seek || (u._seek = {});
    let G = Z[v.id];
    if (!G || G.t !== B.t) {
      const err = B === Cf ? (Cf.err || 0) : Q.told;
      G = Z[v.id] = { t: B.t, cx: B.x, cy: B.y, i: -1, th: 0, out: clamp(2 * err, Q.least, Q.most) };
    }
    const at = G.i < 0 ? { x: G.cx, y: G.cy } : { x: G.cx + DM.cos(G.th) * G.r, y: G.cy + DM.sin(G.th) * G.r };
    if (Math.hypot(at.x - u.x, at.y - u.y) > Q.arrive) return { x: at.x, y: at.y, searching: G.i >= 0 };
    /* there, and nobody: the next point of the spiral (Archimedes': r = pitch theta / 2 pi, points `arc` metres apart) */
    if (G.i < 0) CRY.stats.seek++;
    G.i++;
    G.th = G.th === 0 ? 2 * Math.PI * Q.arc / Q.pitch * .5 : G.th + Q.arc / Math.max(1, G.r);
    G.r = Q.pitch * G.th / (2 * Math.PI);
    if (G.r > G.out) {
      /* out to the end of it: he gives the man up until he hears or is told of him again */
      CRY.stats.seekGaveUp++;
      if (u.cries) delete u.cries[v.id];
      if (u.knowDown && u.knowDown[v.id] && u.knowDown[v.id].how !== 'seen') delete u.knowDown[v.id];
      delete Z[v.id];
      return null;
    }
    const W = this.map ? this.map.w : 1e9, H = this.map ? this.map.h : 1e9;
    return { x: clamp(G.cx + DM.cos(G.th) * G.r, 1, W - 1), y: clamp(G.cy + DM.sin(G.th) * G.r, 1, H - 1), searching: true };
  };
  /* A point of his search he cannot get to (a wall, a hedge with no gap near): the next one. */
  P.casualtySeekSkip = function (           u     , v     )       {
    const G = u && v && u._seek && u._seek[v.id];
    if (!G) return;
    if (G.i < 0) { G.i = 0; G.th = 2 * Math.PI * CRY.seek.arc / CRY.seek.pitch * .5; }
    else G.th += CRY.seek.arc / Math.max(1, G.r);
    G.r = CRY.seek.pitch * G.th / (2 * Math.PI);
  };

  /* "MAN DOWN": the words go out from him in a shout, and every mate whose ear it reaches learns who and where. */
  P.cryTell = function (           teller     , v     , at     )      {
    if (!on() || CRY.know !== true || !teller || !v || !teller.alive || teller.incapacitated) return null;
    if (this.cryBreathless && this.cryBreathless(teller)) return null;
    const now = this.time;
    if (now - (v._toldAt ?? -1e9) < CRY.tellGap) return null;
    v._toldAt = now;
    knowOf(this, teller, v.id, at.x, at.y, (teller.knowDown && teller.knowDown[v.id] && teller.knowDown[v.id].how) || 'heard');
    CRY.stats.tells++;
    const indoor = !!(teller.vehicle || teller.mounted || this.indoors && this.indoors(teller));
    const ev = { kind: 'tell', x: teller.x, y: teller.y, L1: CRY.tellL1, single: CRY.tellL1, indoor, t: now, by: teller.id, len: CRY.tellLen, about: v.id, at: { x: at.x, y: at.y } };
    this.cryHear(teller, ev);
    if (this.soundEvent && S.soundLevelModel && S.soundLevelModel.on) this.soundEvent('shout', teller.x, teller.y, { L1: CRY.tellL1, indoor, by: teller.id });
    if (this.cryLog) this.cryLog(teller, { kind: 'tell', L1: CRY.tellL1, push: 1, len: CRY.tellLen, drive: 0, about: v.id });
    return ev;
  };
  /* Who saw him go down: every mate in sight of him at that moment. The nearest of them on his feet says so. */
  const baseIncap = P.incapacitate;
  P.incapacitate = function (           u     , dead         , reason     ) {
    const was = !!(u && u.alive && !u.incapacitated), stood = u && u.posture;
    const r = baseIncap.apply(this, arguments);
    if (!on() || CRY.know !== true || !was || !u || u.zombie || u.mech || u.isRow || !u.incapacitated || u.dead) return r;
    let teller      = null, best = Infinity;
    for (const v of this.units) {
      if (v === u || !v.alive || v.dead || v.zombie || v.mech || v.isRow || v.editorRemoved) continue;
      if (v.team !== u.team && v.custody !== u.team) continue;
      const d = Math.hypot(v.x - u.x, v.y - u.y);
      if (d > CRY.seeDay) continue;
      if (this.conscious && !this.conscious(v)) continue;
      /* seen as he was when it happened, on his feet or kneeling, not lying where the corn has him now */
      const fell = standIn(u, { posture: stood || 'stand', incapacitated: false });
      if (!this.seeMate(v, fell)) continue;
      knowOf(this, v, u.id, u.x, u.y, 'seen');
      CRY.stats.seenDown++;
      if (!v.incapacitated && d < best) { best = d; teller = v; }
    }
    if (teller) this.cryTell(teller, u, { x: u.x, y: u.y });
    return r;
  };

  /* ---- on the step frame ----------------------------------------------------------------------------------------- */
  /* (Cut off 7.347) every step, before the cries: a man who can no longer make a sound raises none (cryVoice) */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'cry.hush', reads: ['units', 'injury', 'vitals'], writes: ['units.cries', 'sound'],
    phase: 'end', before: ['cry.voice'],
    when: () => on() && CRY.hush.on === true,
    run(sim     ) { sim.cryHushStep(); },
  });
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'cry.voice', reads: ['units', 'injury', 'vitals'], writes: ['units.memory', 'units.cries', 'sound'],
    phase: 'end', every: CRY.every,
    when: () => on(),
    run(sim     ) { sim.cryStep(); },
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
