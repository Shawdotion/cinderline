/* GENERATED from src/crew-intercom.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* crew-intercom.ts (Keyed 7.116): a fighting vehicle's crew on their intercom, by hand.

   The crew of a tank or a carrier wear their headsets in their helmets (crewmen.ts CREW_KIT: the crewman's helmet with its
   earphones and boom, the padded tanker's helmet, the 1944 tank helmet, the headphones over a side cap) and talk on one
   intercom, the switch on each man's cord (forward for the radio, back for the intercom). Before this edition they said
   nothing to each other: the vehicle chose a target and its gun went off when the lay was done, and it drove off the moment
   it had a route. Here the commander's orders are words, and the words are his hands' (headset.ts, on the battle's hands):

     THE FIRE COMMAND   when the vehicle's gun takes a new target (vehicles.js vehicleTarget: v.gunTarget), the commander,
                        his override already slewing the turret onto it, gives the fire command: the alert, the
                        ammunition, what it is ("GUNNER, SABOT, TANK"; "GUNNER, HE, TROOPS"). When the turret is on it and
                        it is in the crew's sight the gunner answers "IDENTIFIED"; the commander, "FIRE"; the gunner, "ON
                        THE WAY", and the round goes when he has said it. The gunner lays while the words are said (weapons.js
                        aimReady, his sight picture, is his own, untouched): what is held is only the round's release, so a
                        round leaves at the later of his lay and the last word. Later rounds at the same target are his
                        own, as a drilled crew's are.
     MOVE OUT           a vehicle stood still that is given a route: the commander's "DRIVER, MOVE OUT" ("BACK UP" for a route
                        that begins behind the hull), and the driver moves off when he has heard it (vehicle-drive.js
                        driveBody asks crewDriveHold).
     BY HAND            every call waits for the speaker's hand to have his switch down (the reach and the press, some 0.4 to
                        0.6 s: headset.ts ptt), then lasts as its words do; one man speaks at a time, the next when the loop
                        is free. A man whose hands are at something else (tending a mate) speaks when they are free; settling
                        his headset he puts down at once. After a long silence a man with a boom sets it to his lips first
                        (a throat microphone needs no setting).
     HIS HEADSET        worn, it presses, and each man settles it when it has pressed longer than he bears (6 to 20 minutes,
                        his own by his name: the airborne crew's figure, aew-crew.ts); a jolt the ride reports (aboard.ts: the
                        force his seat feels off its last second's mean) shifts it, by less inside a helmet than over a cap,
                        and he puts it right when his hands are free. Never a driver's hand off his controls while the hull
                        moves; nobody's for the long wear while the vehicle is in a fight.
     NOT THERE          with no able commander, or one man in both seats, the gunner fires and the driver drives on their own,
                        as before; (Off his ears 7.291) so with a man whose helmet is off his head, who hears nothing on the
                        loop and whose words go to nobody (headset.ts S.helmetAct: his hands take it off and put it on); a call that cannot be said in so long (CI.callMax) is given up and the man acts without it
                        (counted); a vehicle with no crew helmets (a lorry, a gun truck) has no intercom.

   Every figure EST. Nothing here draws the battle's dice. S.crewIntercomModel.on false: no call is made, nothing is held,
   and every vehicle fights and drives as it did. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const clamp = (x        , a        , b        ) => (x < a ? a : x > b ? b : x);
  function hash(s        )         { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; }
  const h01 = (s        ) => hash(s) / 4294967296;

  const CI      = S.crewIntercomModel = {
    on: true, every: .1,
    /* a drilled call: s a word and s besides, and the least a call takes (a crew's words are clipped, quicker than the
       airborne crew's procedure, EST); the gap after it */
    word: .3, call: .2, least: .4, gap: .1,
    /* a call not said in so long (s, from when it was due) is given up, and the man acts without it */
    callMax: 6,
    /* a target lost from sight for so long and seen again is a new engagement, and a new fire command (s, EST) */
    keep: 10,
    /* a man who is to answer reaches for his switch so long before the words he answers end (s, EST: a drilled crewman
       knows the end of an order coming) */
    lead: .6,
    /* stood still (m/s) */
    still: .3,
    /* the headset: borne so long before he settles it (s, his own by his name); a jolt that shifts it (m/s^2 off the last
       second's mean), headphones over a cap and earphones in a helmet; not again inside so long (s); his boom set to his
       lips after so long silent (s) */
    wear: [360, 1200], jolt: { phones: 2.5, helmet: 5.9 }, joltAgain: 20, micQuiet: 600,
    /* which heads hold the earphones in a helmet, and which have a boom (the rest a throat microphone) */
    helmet: { crewhelm: true, padded: true, tanker44: true }, boom: { crewhelm: true },
    stats: { commands: 0, identified: 0, fires: 0, ways: 0, own: 0, moveOuts: 0, driveOwn: 0, calls: 0, keyed: 0, settles: 0, jolts: 0, mics: 0, waitS: 0, letGo: 0, ready: 0 },
  };

  const HSM = () => { const H = S.headsetModel; return H && H.on === true ? H : null; };
  const soldierOf = (sim     , c     ) => (c && c.unitId != null && sim.unitById ? sim.unitById(c.unitId) : null);
  /* the crew have an intercom: a fighting vehicle whose army issues its crews helmets (crewmen.ts crewKitOf) */
  function hasIntercom(sim     , v     )          {
    if (!v || !v.vehicle || v.editorRemoved || v.destroyed || !(v.crew && v.crew.length)) return false;
    if (v._icKit === undefined) v._icKit = sim.crewKitOf ? !!sim.crewKitOf(v) : false;
    return v._icKit;
  }
  /* (Off his ears 7.291) his helmet off his head: its earphones and microphone with it, so off the loop both ways */
  const offHead = (sim     , c     ) => { const u = soldierOf(sim, c); return !!(u && u.helm && S.headsetOff && S.headsetOff(u, sim.time)); };
  /* the man in a station, able, with a soldier of his own if the battle made one, and on the loop */
  function man(sim     , v     , station        )      {
    const c = sim.stationCrew ? sim.stationCrew(v, station) : null;
    return c && sim.crewAble && sim.crewAble(c) && !c.passenger && !offHead(sim, c) ? c : null;
  }
  function icOf(v     )      { return v.ic || (v.ic = { q: [], busyUntil: 0, log: [], done: [], fc: null, had: false, serial: 0 }); }

  /* ---- the loop ----------------------------------------------------------------------------------------------------- */
  /* A call for the loop: from a station, its words, and o: then (what is to happen when it has been heard), still (whether
     it is still to be said), own (what the men do if it cannot be said: they act without it), next (who answers it, his
     words, and whether he will: he reaches for his switch as these words end), rank (In the hull 7.286: 'priority' for the
     fire command's calls, said crisply as a drilled crew says them; else routine, and the record carries it for the voice). */
  function say(sim     , v     , from        , text        , o      )       {
    const ic = icOf(v);
    ic.q.push({ from, text, then: (o && o.then) || null, still: (o && o.still) || null, own: (o && o.own) || null, next: (o && o.next) || null, rank: (o && o.rank) || 'routine', made: sim.time, after: sim.time, n: ic.serial++ });
  }
  const secsOf = (text        ) => Math.max(CI.least, text.trim().split(/\s+/).length * CI.word + CI.call);
  /* an act long past its planned end holds nothing (the airborne crew's guard: a hand nobody steps any more) */
  const stale = (sim     , h     ) => h.T1 < sim.time - 2;
  function handsBusy(sim     , u     )          {
    const h = u && u.hands; if (!h) return false;
    if (h.act === 'headset' || h.act === 'mic' || stale(sim, h)) { if (sim.handsAbort) sim.handsAbort(u); return !!u.hands; }
    return true;
  }
  /* His hand to the switch on his cord and the press (headset.ts ptt): when it is down (s), or null if his hands are at
     something he must finish. A boom set to his lips first after a long silence. */
  function reach(sim     , v     , c     , u     , secs        )                {
    const H = HSM(), t = sim.time;
    if (handsBusy(sim, u)) return null;
    /* (Off his ears 7.291) told to see to his helmet, he does that first (headsetStep) */
    if (c.hs && c.hs.ask) return null;
    const hs = hsOf(sim, v, c, u), nudge = !!CI.boom[u.headgear] && t - hs.lastSaid > CI.micQuiet;
    const T = sim.handsStart(u, 'ptt', { talk: secs, nudge, rest: hs.rest, shake: shakeOf(c) });
    if (!(T > 0)) return null;
    if (nudge) CI.stats.mics++;
    CI.stats.keyed++;
    const at = S.keyedAt ? S.keyedAt(u) : null;
    return at != null ? at : t + H.key;
  }
  /* When his switch is down: already, for a man who reached for it ready to answer; else his hand's (reach), or the press
     alone where the battle has no hand for him; null while his hands are at something he must finish. */
  function keyFor(sim     , v     , c     , secs        )                {
    const H = HSM(), t = sim.time; if (!H) return t;
    const u = soldierOf(sim, c);
    if (!u || u.mounted !== v.id) return t + H.key;
    const ic = v.ic, pre = ic.pre;
    if (pre && pre.u === u) { ic.pre = null; const h = u.hands; if (h && h.act === 'ptt' && !stale(sim, h)) { const k = S.keyedAt(u); if (k != null) return k; } }
    return reach(sim, v, c, u, secs);
  }
  /* The call his switch is down for, said when its words begin: the switch held through them (headset.ts keyHold), the
     answer's man told to be ready; or, if it is no longer wanted, his hand let go and nothing said. */
  function commit(sim     , v     , C     )       {
    const ic = v.ic, q = C.q, u = C.u, at = Math.max(C.at, C.from);
    if (u && S.keyHold) S.keyHold(u, at + C.secs);
    ic.busyUntil = at + C.secs + CI.gap;
    const hs = hsOf(sim, v, C.c, u); hs.lastSaid = at + C.secs;
    const rec = { id: ic.log.length ? ic.log[ic.log.length - 1].id + 1 : 0, time: at, made: q.made, due: q.after, net: 'INTERCOM:' + v.id, team: v.team, from: u ? u.id : null,
      fromCall: q.from, fromName: C.c.name || q.from, text: q.text, seconds: C.secs, kind: 'intercom', channel: 'intercom', priority: q.rank, voiceId: (u && u.person && u.person.id) || 'crew:' + v.id + ':' + q.from };
    ic.log.push(rec); if (ic.log.length > 120) ic.log.shift();
    ic.done.push({ at: at + C.secs, then: q.then });
    ic.next = q.next ? { from: q.next.from, text: q.next.text, ok: q.next.ok, at: at + C.secs } : null;
    CI.stats.calls++; CI.stats.waitS += Math.max(0, at - q.after);
  }
  function loop(sim     , v     )       {
    const ic = v.ic, t = sim.time;
    for (let i = ic.done.length - 1; i >= 0; i--) { const d = ic.done[i]; if (t >= d.at) { ic.done.splice(i, 1); if (d.then) d.then(); } }
    for (let i = ic.q.length - 1; i >= 0; i--) {
      const q = ic.q[i];
      if (q.still && !q.still()) { ic.q.splice(i, 1); continue; }
      /* (given up: a man who cannot get the word out in time acts without it) */
      if (t - q.after > CI.callMax) { ic.q.splice(i, 1); CI.stats.own++; if (q.own) q.own(); }
    }
    /* a switch going down: its words when it is, unless what they were for has gone */
    const C = ic.cur;
    if (C) {
      if (C.q.still && !C.q.still()) { ic.cur = null; ic.busyUntil = t; if (C.u && C.u.hands && C.u.hands.act === 'ptt' && sim.handsAbort) sim.handsAbort(C.u); CI.stats.letGo++; }
      else if (t + 1e-9 >= C.at) { ic.cur = null; commit(sim, v, C); }
      else return;
    }
    /* the man who is to answer reaches for his switch as the words he answers end */
    const N = ic.next;
    if (N && t >= N.at - CI.lead) {
      ic.next = null;
      const c = N.ok() ? man(sim, v, N.from) : null, u = c ? soldierOf(sim, c) : null;
      if (u && u.mounted === v.id && HSM() && !u.hands && reach(sim, v, c, u, secsOf(N.text)) != null) { ic.pre = { u, t }; CI.stats.ready++; }
    }
    if (t < ic.busyUntil || !ic.q.length) return;
    for (let i = 0; i < ic.q.length; i++) {
      const q = ic.q[i]; if (q.after > t) continue;
      const c = man(sim, v, q.from);
      if (!c) { ic.q.splice(i, 1); i--; CI.stats.own++; if (q.own) q.own(); continue; }
      const secs = secsOf(q.text), at = keyFor(sim, v, c, secs);
      if (at == null) continue;
      ic.q.splice(i, 1);
      const K = { q, c, u: soldierOf(sim, c), at, from: t, secs };
      ic.busyUntil = Math.max(at, t) + secs + CI.gap;
      if (t + 1e-9 >= at) commit(sim, v, K); else ic.cur = K;
      return;
    }
  }

  /* ---- the fire command --------------------------------------------------------------------------------------------- */
  const KIND                         = { tank: 'TANK', carrier: 'PC', recce: 'PC', guntruck: 'TRUCK', utility: 'TRUCK' };
  function describe(sim     , T     )         {
    if (!T || !T.vehicle) return 'TROOPS';
    const cls = sim.vehicleClass ? sim.vehicleClass(T) : null;
    return (cls && (KIND[cls.key] || (cls.ship ? 'BOAT' : null))) || 'VEHICLE';
  }
  /* the gunner has it in his sight: the turret on it and the crew seeing it, or his lay on it begun (weapons.js: the
     gunner's sight picture is being taken, which is the gun's own word that he sees it; the crew's eye, gaze-limited,
     may have lost it while the gunner's sight has it) */
  const sightOn = (sim     , v     , T     ) => !!(T && sim.turretOnTarget && sim.turretOnTarget(v, T) && ((v.seen && v.seen.includes(T.id)) || v.aimTarget === T.id));
  function natureWord(sim     , v     , T     )         {
    const w = sim.ensureWeapon ? sim.ensureWeapon(v) : null, key = sim.selectNature ? sim.selectNature(v, T) : null;
    const n = w && w.natures && key ? w.natures[key] : null;
    if (!n) return 'GUN';
    return n.round === 'apfsds' ? 'SABOT' : n.round === 'heat' ? 'HEAT' : n.explosive ? 'HE' : String(n.label || key).toUpperCase();
  }
  /* A fire command for target T: given (the chain below) where there is a commander and a gunner apart, else none to
     give, and the gun is the gunner's (an open command) */
  function command(sim     , v     , T     )      {
    const ic = icOf(v), t = sim.time, cdr = man(sim, v, 'Commander'), gnr = man(sim, v, 'Gunner');
    const fc      = { tid: T.id, made: t, state: 'open', calls: [] };
    ic.fc = fc;
    if (!CI.on || !cdr || !gnr || cdr === gnr) return fc;
    fc.state = 'command'; CI.stats.commands++;
    const mine = () => ic.fc === fc, own = () => { if (mine()) { fc.state = 'open'; fc.own = true; } };
    fc.ownFn = own;
    say(sim, v, 'Commander', 'GUNNER, ' + natureWord(sim, v, T) + ', ' + describe(sim, T) + '.', { rank: 'priority', then: () => { if (mine() && fc.state === 'command') fc.state = 'identify'; }, still: mine, own,
      next: { from: 'Gunner', text: 'IDENTIFIED.', ok: () => mine() && sightOn(sim, v, T) } });
    return fc;
  }
  /* the chain on: the gunner identifies it once the turret is on it and the crew can see it; then the word to fire, and his
     answer, and the round may go */
  function chain(sim     , v     )       {
    const ic = v.ic, fc = ic && ic.fc; if (!fc || fc.state !== 'identify') return;
    const T = sim.entity ? sim.entity(fc.tid) : null;
    if (!T || T.alive === false) { ic.fc = null; return; }
    if (!sightOn(sim, v, T)) return;
    fc.state = 'words';
    const mine = () => ic.fc === fc, own = fc.ownFn;
    say(sim, v, 'Gunner', 'IDENTIFIED.', { rank: 'priority', still: mine, own, next: { from: 'Commander', text: 'FIRE.', ok: mine }, then: () => {
      if (!mine()) return; CI.stats.identified++;
      say(sim, v, 'Commander', 'FIRE.', { rank: 'priority', still: mine, own, next: { from: 'Gunner', text: 'ON THE WAY.', ok: mine }, then: () => {
        if (!mine()) return; CI.stats.fires++;
        say(sim, v, 'Gunner', 'ON THE WAY.', { rank: 'priority', still: mine, own, then: () => { if (mine()) { fc.state = 'open'; fc.openAt = sim.time; CI.stats.ways++; } } });
      } });
    } });
  }
  /* Is the gun's round held for the words? (weapons.js shoot, once the gunner's lay is done.) A new target is the fire
     command's at once, whenever the battle's step first asks. */
  P.crewFireHold = function (           v     , T     )          {
    if (!CI.on || !T || !hasIntercom(this, v) || v.possessed) return false;
    const ic = icOf(v);
    if (!same(this, ic, T.id)) command(this, v, T);
    const fc = ic.fc;
    if (fc.state === 'identify') chain(this, v);
    if (fc.state === 'open') return false;
    v.intent = fc.state === 'command' ? 'Fire command: ' + describe(this, T).toLowerCase() : fc.state === 'identify' ? 'Gunner: identifying the target' : 'Fire command: the word to fire';
    return true;
  };
  /* the command in hand is for this target (seen again within CI.keep of being lost, it is the same engagement) */
  function same(sim     , ic     , id     )          {
    const fc = ic.fc; if (!fc || fc.tid !== id) return false;
    if (fc.lost != null) { if (sim.time - fc.lost > CI.keep) return false; fc.lost = null; }
    return true;
  }
  function gunStep(sim     , v     )       {
    const ic = icOf(v), id = v.gunTarget;
    /* a target out of sight for a moment is still the engagement the command was given for: kept CI.keep s, then given up */
    if (id == null) { const fc = ic.fc; if (fc && fc.lost == null) fc.lost = sim.time; if (fc && sim.time - fc.lost > CI.keep) ic.fc = null; return; }
    if (!same(sim, ic, id)) { const T = sim.entity ? sim.entity(id) : null; if (T && T.alive !== false) command(sim, v, T); }
    chain(sim, v);
  }

  /* ---- move out ----------------------------------------------------------------------------------------------------- */
  /* Is the driver waiting for the word? Asked by the drive with a route in hand: a hull stood still that was not under way
     is given "DRIVER, MOVE OUT" first. */
  P.crewDriveHold = function (           v     )          {
    if (!CI.on || !hasIntercom(this, v) || v.possessed) return false;
    const ic = icOf(v), t = this.time;
    if (v.driveHold != null) return true;
    if (ic.had) return false;
    ic.had = true;
    if ((v.speedNow || 0) > CI.still) return false;
    const cdr = man(this, v, 'Commander'), drv = man(this, v, 'Driver');
    if (!cdr || !drv || cdr === drv) return false;
    v.driveHold = t; CI.stats.moveOuts++;
    /* (a route that begins behind the hull, backing into a fire position: "back up") */
    const p0 = v.path[0], DM = root.CinderDMath, off = p0 && DM ? Math.abs(DM.atan2(DM.sin(DM.atan2(p0.y - v.y, p0.x - v.x) - (v.angle || 0)), DM.cos(DM.atan2(p0.y - v.y, p0.x - v.x) - (v.angle || 0)))) : 0;
    const words = off > 1.9 ? 'DRIVER, BACK UP.' : 'DRIVER, MOVE OUT.', was = v.intent, said = 'Commander: ' + words.slice(0, -1).toLowerCase();
    v.intent = said;
    const go = () => { v.driveHold = null; if (v.intent === said) v.intent = was; };
    say(this, v, 'Commander', words, { then: go, still: () => v.driveHold != null, own: () => { CI.stats.driveOwn++; go(); } });
    return true;
  };
  function driveStep(sim     , v     )       {
    const ic = icOf(v), has = !!(v.path && v.path.length);
    if (!has) { if (v.driveHold != null) v.driveHold = null; if ((v.speedNow || 0) <= CI.still) ic.had = false; }
  }

  /* ---- his headset ---------------------------------------------------------------------------------------------------- */
  function hsOf(sim     , v     , c     , u     )      {
    if (c.hs) return c.hs;
    const key = String(v.id) + ':' + String(c.name || c.station), t = sim.time, tol = CI.wear[0] + (CI.wear[1] - CI.wear[0]) * h01(key + ':wear');
    return (c.hs = { tol, at: t - h01(key + ':cup') * tol, lastSaid: t - h01(key + ':said') * CI.micQuiet, joltAt: -1e9, shift: false, rest: { R: 'deskR', L: 'deskL' } });
  }
  const shakeOf = (c     ) => (c.ride && c.ride.r2 > 0 ? Math.sqrt(c.ride.r2) : 0);
  /* (Off his ears 7.291) His ears' record follows his helmet: its cups (ear-defence.ts, Ear kit 7.284: a crewman's are 'at'
     his helmet, never handled apart) off his ears from the end of the lift and on from the end of the seating. The battle's
     own rule for what is on a man's ears passes a man held in his seat by, so it is done here, where his helmet is. */
  const CUPS                          = { crew: true, padded: true, aircrew: true };
  function cupsOf(sim     , u     )       {
    const e = S.earsOf ? S.earsOf(u, sim) : null; if (!e || !e.carry) return;
    const k = e.carry.find((x        ) => CUPS[x]); if (!k) return;
    const off = !!u.helm && S.headsetOff(u, sim.time);
    if (off && e.worn === k) { e.worn = null; e.v = (e.v | 0) + 1; }
    else if (!off && !e.worn) { e.worn = k; e.v = (e.v | 0) + 1; }
  }
  function headsetStep(sim     , v     , fight         )       {
    const H = HSM(); if (!H) return;
    const t = sim.time, moving = (v.speedNow || 0) > CI.still;
    for (const c of v.crew) {
      /* (Off his ears 7.291) a man out of his seat has his helmet on his head: he put it on to get out (EST: none goes
         without it, and none leaves it behind) */
      if (c.dismounted) { const u0 = soldierOf(sim, c); if (u0 && u0.helm) { u0.helm = null; cupsOf(sim, u0); } continue; }
      if (c.passenger || c.climb || !(sim.crewAble && sim.crewAble(c))) continue;
      const u = soldierOf(sim, c); if (!u || u.mounted !== v.id) continue;
      const hs = hsOf(sim, v, c, u), R = c.ride;
      if (u.helm) cupsOf(sim, u);
      const off = !!u.helm && S.headsetOff(u, t);
      /* a jolt shifts it: by the ride's felt force off its own mean (on his head, not in his lap) */
      if (!off && R && R.fu != null) {
        const thr = CI.helmet[u.headgear] ? CI.jolt.helmet : CI.jolt.phones;
        if ((Math.abs(R.fu - R.mu) > thr || Math.hypot(R.ff - R.mf, R.fr - R.mr) > thr) && t - hs.joltAt > CI.joltAgain) { hs.shift = true; hs.joltAt = t; CI.stats.jolts++; }
      }
      if (u.hands || c.aid) continue;
      if (c.station === 'Driver' && moving) continue;
      /* (Off his ears 7.291) his own call is to wear it at his station: off (and not told to keep it off), he puts it on
         again when his hands are free; a fresh fit, so the wear begins again */
      /* the player's word that waited for his hands (P.playerHelmet) */
      if (hs.ask) { const a = hs.ask; hs.ask = null; if (S.helmetAct(sim, u, a.off, { rest: hs.rest, told: a.off }) > 0 && !a.off) { hs.at = t; hs.shift = false; } continue; }
      if (off) { if (!u.helm.told && S.helmetAct(sim, u, false, { rest: hs.rest }) > 0) { hs.at = t; hs.shift = false; } continue; }
      const ic = v.ic; if (ic && ic.q.some((q     ) => q.from === c.station)) continue;
      const worn = t - hs.at > hs.tol && !fight;
      if (!worn && !hs.shift) continue;
      if (sim.handsStart(u, 'headset', { side: 'L', rest: hs.rest }) > 0) { hs.at = t; hs.shift = false; CI.stats.settles++; }
    }
  }

  /* (Off his ears 7.291) The player's word to a crewman (the man in the seat his view is in, seat-intercom.ts): his helmet
     off ('off'), on ('on'), the one or the other ('toggle'), or his own call again ('own', given back when the view leaves
     his seat: he wears it). Told to take it off he keeps it off; told to put it on, or given his own call, he wears it. A
     word while his hands are at something he must finish waits for them (before any call of his); a word while his hands
     are already at his helmet stops them, and it stays as it was (headset.ts kitAbort). Never a driver's
     hands off his controls while the hull moves. {ok, words, T} */
  P.playerHelmet = function (           u     , what        )      {
    const HS = S.headsetModel;
    if (!u || !HSM() || !S.helmetAct) return { ok: false, words: '' };
    if (!HS.earphoned[u.headgear]) return { ok: false, words: 'He has no headset on him' };
    const t = this.time, off = !!u.helm && S.headsetOff(u, t), h = u.hands;
    const v = u.mounted != null && this.vehicles ? this.vehicles.find((x     ) => x.id === u.mounted) : null;
    const c = v && v.crew ? v.crew.find((x     ) => x.unitId === u.id) : null, hs = v && c ? hsOf(this, v, c, u) : null;
    if (what === 'own') { if (u.helm) u.helm.told = false; if (hs) hs.ask = null; return { ok: true, words: off ? 'He will put his helmet back on' : '' }; }
    /* a second word while the first waits for his hands: neither */
    if (hs && hs.ask && what === 'toggle') { hs.ask = null; return { ok: true, words: off ? 'Leaving his helmet off' : 'Leaving his helmet on' }; }
    if (hs) hs.ask = null;
    if (h && (h.act === 'doff' || h.act === 'don') && u.helm && t < u.helm.t) {
      if (this.handsAbort) this.handsAbort(u);
      const now = !!u.helm && S.headsetOff(u, t);
      if (u.helm) u.helm.told = now;
      return { ok: true, words: now ? 'Leaving his helmet off' : 'Leaving his helmet on' };
    }
    const want = what === 'toggle' ? !off : what === 'off';
    if (want === off) { if (u.helm) u.helm.told = want; return { ok: true, words: off ? 'His helmet is off' : 'His helmet is on' }; }
    if (c && c.station === 'Driver' && v && (v.speedNow || 0) > CI.still) return { ok: false, words: 'Not while he drives: his hands are on the controls' };
    /* his hands at something he must finish (a call keyed, a mate tended): the word waits for them */
    if (h && h.act !== 'headset' && h.act !== 'mic' && !stale(this, h)) {
      if (!hs) return { ok: false, words: 'His hands are busy' };
      hs.ask = { off: want, at: t };
      return { ok: true, later: true, words: want ? 'He will take his helmet off when his hands are free' : 'He will put his helmet on when his hands are free' };
    }
    if (h && this.handsAbort) this.handsAbort(u);
    const T = S.helmetAct(this, u, want, { rest: hs ? hs.rest : null, told: want });
    return T > 0 ? { ok: true, words: want ? 'Taking his helmet off' : 'Putting his helmet on', T } : { ok: false, words: 'He cannot just now' };
  };

  P.stepCrewIntercom = function (         )       {
    if (!CI.on) return;
    const AB = S.aboardModel;
    for (const v of this.vehicles || []) {
      if (!hasIntercom(this, v)) continue;
      gunStep(this, v); driveStep(this, v);
      if (v.ic) loop(this, v);
      headsetStep(this, v, !!(AB && AB.ready && AB.ready(this, v)));
    }
  };
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'crew.intercom', reads: ['vehicles', 'vehicles.crew', 'vehicles.ride', 'units'], writes: ['vehicles.ic', 'units.hands'],
    phase: 'end', every: CI.every, after: ['crew.men', 'aboard'],
    when: (sim     ) => CI.on === true && !!(sim.vehicles && sim.vehicles.length),
    run(sim     ) { sim.stepCrewIntercom(); },
  });
  root.CinderCrewIntercom = { model: CI, say, loop, command, chain, describe, natureWord, hasIntercom, secsOf, man, offHead };
})(typeof window !== 'undefined' ? window : globalThis);
