/* GENERATED from src/radio-net.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* radio-net.ts (The sky wave 7.41, part 3): the battle's net and its drones on CinderRadio (radio.ts). One World: a radio
   link in a battle is radio.ts's link between the two sets over the battle's own ground, never a range of its own.

     THE NET       ai-net.js asks radioLink(from, to) for every report, SITREP and order. With this model on, past the
                   voice range and the battery (ai-net.js's own tests, kept), a link is the best of the nets the two men
                   share: a section's personal role radio (the Wren, 2.4 GHz) or the VHF net (the Kestrel on the man,
                   the Harrier on a vehicle he rides in), worked by radio.ts over the battle's heights, through each wall
                   by its material and over the roofs, through the leaves. The net counts it a link while it is
                   readable with difficulty or better (the voice procedure's 3); read with difficulty, the receiver asks
                   for it again ("say again"). The old 600 m, its weather factor and 0.45 a wall are not read.
     WHO CARRIES   A section commander, a platoon commander and the company commander: a Kestrel and a Wren; a fire team
                   leader: a Wren; a scout, a headquarters' man, an NCO or officer given a set: both; any other man given
                   a set (an army that issues every man one): a Wren (EST, after a British rifle platoon of the Bowman
                   years: the PRR within the section, a VHF manpack for its commander). A man
                   mounted in a vehicle talks on its Harrier from its hull, and on his own PRR from where the vehicle is
                   (the hull round him is not modelled).
                   The antenna's height by his posture (EST: a manpack whip lying near the ground when he is prone).
                   (The G90 7.191) The company commander and a headquarters' men carry an HF set as well, the
                   setting's (S.settings.hfKit, the operation form's HF SET: radio.ts's Merlin, or the Xiegu G90 where
                   the table has it); no net of the battle works on HF yet, so it is heard (the spectrum's waterfall) and
                   changes no link. A set worked from its own station (the G90's wire strung at 5 m) keeps its antenna's
                   height whatever his posture. His battery (ai-net.js's radioBattery, a share drained alike for every
                   set) is still his VHF and PRR sets': the G90's own pack is radio.ts's reckoning (draw, drain), which
                   nothing in the battle spends until a net works on HF.
     ON THE AIR    (The G90 7.191) The set each pair last spoke on, its end and its rebroadcasting stations, kept for the
                   spectrum (spectrum.ts), and the net's parts it reads (Simulation.radioNetParts): read only.
     RELAYS        A headquarters or a built radio (ai-net.js's relays) is a Harrier on a mast; a message goes through
                   them hop by hop, each hop a link, the hops' noise adding (an analogue rebroadcast: 1/SNR = the sum of
                   the hops' 1/SNR).
     QUALITY       comms.js's one number for how a transmission arrives is the link's quality (radio.ts: a logistic of
                   the margin over what the traffic needs), not the distance, the battery and the weather.
     JAMMED        The other side's jammers in a net's band (a trench jammer's or a vehicle's 2.4 GHz barrage covers the
                   section's PRR; nothing here jams the VHF net) are weighed against each link as against a drone's.
     THE ENEMY'S EAR  The headquarters mode's direction finders hear an emission as a radio does (radioNetHeard): the
                   emitter's set to the finder's receiver over the ground and through the walls, its bearing as good as
                   what it hears; the old range by power and 0.45 a wall are read only with the model off.
     THE DRONES    A drone's control link (the crew's mast to the drone, 868 MHz) and its video (the drone to the
                   goggles' patch on the mast, 5.8 GHz) are links. A jammer jams by its power at the victim's receiver
                   against the wanted signal (radio.ts jamToSignal): a trench jammer on a man (omnidirectional), a
                   vehicle's (on its roof), and the drone gun an air guard points at one drone (radio.ts's Shrike, its
                   yagi). Control below what it needs for the failsafe's second (EST, the hobby links' default), the
                   drone does what it is built to: a quad flies home, an FPV flies on as it was pointed; the picture
                   unreadable for longer than an FPV pilot can fly blind (EST 1.5 s), the same. The picture's quality
                   is the drone-view's and the strike's (drone-flight.js's link). In place of drones.js's chance a
                   second and air-guard.js's chance a look.
     CACHES        A link kept per pair (their ids, sets and antenna heights) for ttl (1.5 s) of battle time, per
                   battle, so another battle in the page cannot change when this one's are worked; the terrain profile
                   per pair of 8 m cells is radio.ts's. Nothing kept outlives its battle.

   S.radioLinkModel, in Simulation.livingSwitches: off (or radio.ts's own S.radioModel off), every reader keeps its old
   rule, and every battle is the battle it was before (the proofs say so). Figures marked EST are ours. */
(function (root     ) {
  'use strict';
  const Sim = root.CinderSim;
  if (!Sim) return;
  const S = Sim.Simulation, P = S.prototype;
  /* (radio.ts is read where it also puts itself, Simulation.radio: in the page comms-ui.js, loaded after it, gives the name
     CinderRadio to the radio voice's own API, which has no link) */
  const R = ()      => S.radio || root.CinderRadio;
  const DM = ()      => root.CinderDMath;

  const NETR      = S.radioLinkModel = {
    on: true,
    ttl: 1.5,            /* s a pair's link is kept: the net asks the same pair several times a second */
    readable: 3,         /* the lowest of the voice procedure's grades the net counts as a link */
    sayAgain: 3,         /* s a message read with difficulty takes for its repeat (EST) */
    posture: { prone: 0.25, crouch: 0.65 },   /* a worn set's antenna height against standing (EST) */
    masts: { hq: 6, radio: 9 },                /* relays' masts, m (EST: a headquarters' whip on a pole, a built mast) */
    /* the command post of the headquarters mode, by its power (EST: a telescopic mast; the set's whip on the post; low
       power for restricted emissions) */
    station: { mast: { h: 10, W: 50 }, station: { h: 3, W: 50 }, low: { h: 3, W: 5 } },
    /* the drones: the failsafe (s) on a lost control link, and how long an FPV pilot flies on a picture he cannot read */
    failsafe: { ctl: 1, vid: 1.5 },
    mast: 4.2,           /* a crew's antenna mast (drone-crews.js's) for a drone flown from off the field */
    /* the fixed-wing's ground station (EST, after the published class of small reconnaissance aircraft systems): a
       tracking antenna kept on the aircraft and a couple of watts, not a quad's whip */
    wing: { W: 2, g0: 14 },
    /* the jammers as sets (EST each, in the band of the published kinds): the trench jammer a man carries, omni, 15 W a
       band; a vehicle's on its roof, 50 W a band; the drone gun is radio.ts's Shrike, its yagi pointed */
    trench: { W: 15, h: 1.6 }, vehicle: { W: 50, h: 3 },
    /* the beam of a pointed antenna (EST): a patch of 8 dBi some 70 degrees across, a yagi of 12 dBi some 40; the most a
       side lobe or the back is under the beam */
    beam: { patch: { n: 3.5, floor: -12 }, yagi: { n: 11, floor: -15 } },
    prune: 20,           /* dB under the noise a jammer's free-space bound must reach to be left out (adds < 0.05 dB) */
    measure: false,      /* time each worked link (for the cost measure only) */
  };
  const L = S.livingSwitches || (S.livingSwitches = []);
  if (!L.includes('radioLinkModel')) L.push('radioLinkModel');

  /* on: this switch and radio.ts's own, and the radio model loaded */
  const live = ()          => NETR.on === true && !!R() && typeof R().link === 'function' && !(S.radioModel && S.radioModel.on === false);
  P.radioNetOn = function ()          { return live(); };

  /* ---- what a battle keeps: its links, and what its net and drones did ------------------------------------------ */
  const KEEP = new WeakMap          ();
  function keepOf(sim     )      {
    let k = KEEP.get(sim);
    if (!k) {
      k = { links: new Map(), spoke: new Map(), stats: { asked: 0, worked: 0, kept: 0, ms: 0, direct: 0, relay: 0, none: 0, sayAgain: 0, jammedNet: 0, heard: 0, unheard: 0, byNet: { prr: 0, vhf: 0 },
        drone: { worked: 0, jamWorked: 0, down: 0, jammed: 0, signal: 0, lost: { jammed: 0, signal: 0 } } } };
      KEEP.set(sim, k);
    }
    return k;
  }
  const r1 = (x        )         => Math.round(x * 10) / 10;
  /* the battle's ground ends at the map's edge: an end beyond it (an aircraft coming in, a drone's home) is worked from
     the edge, where the ground is known */
  const onMap = (sim     , x        , w         )         => Math.max(0, Math.min(w ? sim.map.w : sim.map.h, x));
  function edged(sim     , e     )      {
    if (!sim.map || (e.x >= 0 && e.y >= 0 && e.x <= sim.map.w && e.y <= sim.map.h)) return e;
    return { ...e, x: onMap(sim, e.x, true), y: onMap(sim, e.y, false) };
  }

  /* One link, kept for ttl. tx and rx are ends as radio.ts takes them ({id, x, y, set, antH} or {..., alt}); the key is
     their ids, sets and antenna heights, so a man who goes prone asks again. team: the side whose traffic it is, so the
     other side's jammers in its band are weighed against it (netJam). */
  function pairLink(sim     , tx     , rx     , team         )      {
    const k = keepOf(sim), now = sim.time || 0, st = k.stats;
    st.asked++;
    const key = tx.id + '>' + rx.id + ':' + (tx.set.key || tx.set) + ':' + (rx.set.key || rx.set) + ':' + tx.antH + ':' + rx.antH + ':' + (team ?? '');
    const kept = k.links.get(key);
    if (kept && now >= kept.at && now - kept.at < NETR.ttl) { st.kept++; return kept.r; }
    const t0 = NETR.measure ? performance.now() : 0;
    let r = R().link(edged(sim, tx), edged(sim, rx), { sim, cache: false });
    if (team != null) r = netJam(sim, team, edged(sim, tx), edged(sim, rx), r);
    if (NETR.measure) st.ms += performance.now() - t0;
    st.worked++;
    /* (spent links are swept when the table grows: an expired one would be worked again anyway, so sweeping changes
       nothing) */
    if (k.links.size > 4096) for (const [kk, v] of k.links) if (!(now >= v.at && now - v.at < NETR.ttl)) k.links.delete(kk);
    k.links.set(key, { at: now, r });
    return r;
  }

  /* ---- the men's sets ---------------------------------------------------------------------------------------------- */
  const NET_OF                         = { wren: 'prr', kestrel: 'vhf', harrier: 'vhf', merlin: 'hf', g90: 'hf' };
  const COMMANDERS = ['Squad leader', 'Platoon leader', 'Company commander'];
  /* (The G90 7.191) The HF set a side issues: S.settings.hfKit, 'merlin' (radio.ts's HF manpack, the default) or 'g90'
     (the Xiegu G90, where radio.ts's table has it; until it does, the Merlin, so nothing breaks). Read off the battle's
     own settings where it has them, else the setup's, at the moment a man's kit is issued. */
  function hfKitOf(sim     )         {
    const want = (sim && sim.settings && sim.settings.hfKit) || (S.settings && S.settings.hfKit) || 'merlin';
    const X = R();
    return want === 'g90' && X && X.sets && X.sets.g90 ? 'g90' : 'merlin';
  }
  /* a mode's own issue that names the Merlin carries the setting's HF set in its place */
  const hfSwap = (keys          , sim     )           => { const hf = hfKitOf(sim); return hf === 'merlin' || !keys.includes('merlin') ? keys : keys.map((k) => k === 'merlin' ? hf : k); };
  /* A man's sets are his kit: issued the first time the net asks, by what he is then, and his to keep. A scout, a
     headquarters' man and an observation post's are on the commanders' net as well as their own whatever else they are;
     a commander has the VHF manpack and his PRR; a fire team leader his PRR; any NCO or officer an army's roll gives a
     set, both; any other man given a set, his PRR. A man who takes command of a section picks up its VHF set (ai-net.js:
     a leader who hands over keeps his radio, and the man who takes the section picks up the one it had); nothing is taken
     from a man whose role changes. Kept beside the battle, not on the man. */
  const KIT = new WeakMap               ();
  /* (The G90 7.191) the company commander and a headquarters' men carry an HF set as well, the company's link back to
     its battalion beyond the reach of VHF (EST, after a British company headquarters of the Bowman years, as recalled: its
     HF manpack for the rear link); which set is the setting's. No net of this battle's works on HF yet, so the set is
     heard (the spectrum's waterfall) and changes no link. */
  function issue(u     , sim     )           {
    if (u.hqRole) return ['kestrel', 'wren', hfKitOf(sim)];
    if (u.weapon === 'SCOUT' || u.pristanOp) return ['kestrel', 'wren'];
    const role = u.commandRole;
    if (role === 'Company commander') return ['kestrel', 'wren', hfKitOf(sim)];
    if (COMMANDERS.includes(role)) return ['kestrel', 'wren'];
    if (role === 'Fireteam leader') return ['wren'];
    if (u.rank && u.rank !== 'PVT') return ['kestrel', 'wren'];
    return ['wren'];
  }
  /* peek: what he carries without issuing it (a reader in the page must not decide when a man's kit is issued: the first
     time the battle's net asks does) */
  function setsOf(u     , sim      , peek          )           {
    if (Array.isArray(u.radioSets)) return hfSwap(u.radioSets, sim);         /* a mode's own issue */
    if (u.vehicle) return ['harrier'];
    let k = KIT.get(u);
    if (!k) { k = issue(u, sim); if (peek) return k; KIT.set(u, k); }
    if (COMMANDERS.includes(u.commandRole) && !k.includes('kestrel')) { k = ['kestrel', ...k]; if (!peek) KIT.set(u, k); }
    /* (the company's HF set passes to whoever takes the company, as a section's VHF set does) */
    if (u.commandRole === 'Company commander' && !k.some((s) => NET_OF[s] === 'hf')) { k = [...k, hfKitOf(sim)]; if (!peek) KIT.set(u, k); }
    return k;
  }
  function vehicleOf(sim     , id     )      {
    const V = sim.vehicles;
    if (!V) return null;
    for (let i = 0; i < V.length; i++) if (V[i].id === id) return V[i];
    return null;
  }
  const hRound = (h        )         => Math.round(h * 20) / 20;
  /* a vehicle's own set, the Harrier in its hull, its antenna on its roof: the end of every man it carries on the VHF net,
     and (His set 7.289) where its crew's headsets hear the net */
  const harrierEnd = (v     )      => ({ id: 'v' + v.id, x: v.x, y: v.y, set: 'harrier', antH: R().set('harrier').ant.h });
  /* A man's end on one net: his own set where he stands, at its height by his posture; on a vehicle, its Harrier. */
  function manEnd(sim     , u     , net        , peek          )             {
    const keys = setsOf(u, sim, peek);
    let key                = null;
    for (const s of keys) if (NET_OF[s] === net) { key = s; break; }
    if (!key) return null;
    const row = R().set(key);
    if (u.mounted != null && u.mounted !== false && !u.vehicle) {
      const v = vehicleOf(sim, u.mounted);
      if (v) return net === 'vhf' ? harrierEnd(v)
        : { id: u.id, x: v.x, y: v.y, set: key, antH: hRound(row.ant.h || 1.5) };   /* (his own set rides with him; the hull round him is not modelled) */
    }
    /* (The G90 7.191: a set worked from its own station, its wire strung up, keeps its antenna's height whatever the man
       at it does; the posture's is a worn whip's) */
    const k = row.match ? 1 : u.posture === 'prone' ? NETR.posture.prone : u.posture === 'crouch' ? NETR.posture.crouch : 1;
    return { id: u.id, x: u.x, y: u.y, set: key, antH: hRound((row.ant.h || 1.5) * k) };
  }
  /* a relay's end: a Harrier on its mast */
  function stationEnd(o     )      {
    return { id: 'o' + o.id, x: o.x, y: o.y, set: 'harrier', antH: o.fixture === 'radio' ? NETR.masts.radio : NETR.masts.hq };
  }
  const usable = (r     )          => !!r && r.readable >= NETR.readable;
  /* the end-to-end SNR of hops in tandem: each rebroadcast adds its hop's noise (powers of N/S add) */
  function tandem(snrs          )         { let s = 0; for (const x of snrs) s += DM().exp(-x * 0.23025850929940458); return -10 * DM().log10(s); }

  /* The link between two men of a side, with this model on: {kind 'radio' | 'relay', delay, quality, snr, readable, net,
     via, model} or null. ai-net.js has already tested voice range, sets and batteries. */
  P.radioNetLink = function (           from     , to     )      {
    const k = keepOf(this), st = k.stats;
    const d = Math.hypot(to.x - from.x, to.y - from.y);
    let best      = null, bestNet = '', bestEnd      = null;
    for (const net of ['prr', 'vhf']) {
      const a = manEnd(this, from, net), b = a && manEnd(this, to, net);
      if (!a || !b) continue;
      const r = pairLink(this, a, b, from.team);
      if (!best || r.margin > best.margin) { best = r; bestNet = net; bestEnd = a; }
    }
    if (usable(best)) {
      st.direct++; st.byNet[bestNet]++;
      spoke(this, from, to, { net: bestNet, tx: bestEnd, f: best.f, via: null });
      const again = best.readable <= 3;
      if (again) st.sayAgain++;
      return { kind: 'radio', delay: 1.1 + d / 400 + (again ? NETR.sayAgain : 0), quality: best.quality, snr: best.snr, readable: best.readable, net: bestNet, model: true };
    }
    /* Through a relay: a headquarters or a built radio of the side, hop by hop on the VHF net (ai-net.js's relays, in its
       order; the fewest hops first). */
    const A = manEnd(this, from, 'vhf'), B = A && manEnd(this, to, 'vhf');
    if (!A || !B) { st.none++; return null; }
    const ends        = [A, B];
    for (const o of this.objects) if (o.team === from.team && this.relayOnline(o)) ends.push(stationEnd(o));
    const n = ends.length;
    if (n < 3) { st.none++; return null; }
    const R0 = R(), req = R0.set(B.set).req, mode = R0.set(B.set).mode;
    const prev = new Int32Array(n).fill(-1), snr = new Float64Array(n), seen = new Uint8Array(n), queue = [0];
    seen[0] = 1;
    for (let q = 0; q < queue.length; q++) {
      const i = queue[q];
      for (let j = 1; j < n; j++) {
        if (seen[j] || (i === 0 && j === 1)) continue;
        const r = pairLink(this, ends[i], ends[j], from.team);
        if (!usable(r)) continue;
        if (j === 1) {
          /* the hops from the first man to the last: their noise adds */
          const hops = [r.snr]; let at = i;
          while (at > 0) { hops.push(snr[at]); at = prev[at]; }
          const s = tandem(hops), rd = R0.readOf(s - req, mode);
          if (rd.readable < NETR.readable) continue;
          const via        = [], viaEnds        = []; at = i; while (at > 0) { via.unshift(ends[at].id); viaEnds.unshift(ends[at]); at = prev[at]; }
          st.relay++; st.byNet.vhf++;
          spoke(this, from, to, { net: 'vhf', tx: A, f: r.f, via: viaEnds });
          const again = rd.readable <= 3;
          if (again) st.sayAgain++;
          return { kind: 'relay', delay: 1.4 + (hops.length - 2) * 0.3 + d / 400 + (again ? NETR.sayAgain : 0), quality: rd.quality, snr: s, readable: rd.readable,
            net: 'vhf', via, hops: hops.length, model: true };
        }
        seen[j] = 1; prev[j] = i; snr[j] = r.snr; queue.push(j);
      }
    }
    st.none++;
    return null;
  };

  /* The headquarters mode's command post as a relay (mode-hq.js): the first man's set to the station's at the post, on
     its mast or not, at the power its emission control allows, and the station's to the second man's; the hops' noise
     adding. {kind 'relay', quality, snr, readable, again (s of a "say again"), model} or null. */
  P.radioNetStation = function (           from     , to     , site     , power        , team        )      {
    const p = NETR.station[power] || NETR.station.station;
    const row = { ...R().set('harrier'), W: p.W, key: 'harrier' + p.W };
    return this.radioNetVia(from, to, { id: 'cp' + team + ':' + power, x: site.x, y: site.y, set: row, antH: p.h });
  };
  /* Through one station that rebroadcasts (an end as radio.ts takes it: the command post's set, an aircraft's VHF aloft):
     the first man's VHF to it, it to the second man's, the hops' noise adding. */
  P.radioNetVia = function (           from     , to     , b     )      {
    const a = manEnd(this, from, 'vhf'), c = manEnd(this, to, 'vhf');
    if (!a || !c) return null;
    const up = pairLink(this, a, b, from.team), down = usable(up) ? pairLink(this, b, c, from.team) : null;
    if (!usable(down)) return null;
    const R0 = R(), V = R0.set(c.set), s = tandem([up.snr, down.snr]), rd = R0.readOf(s - V.req, V.mode);
    if (rd.readable < NETR.readable) return null;
    const st = keepOf(this).stats;
    st.relay++; st.byNet.vhf++;
    spoke(this, from, to, { net: 'vhf', tx: a, f: up.f, via: [b] });
    if (rd.readable <= 3) st.sayAgain++;
    return { kind: 'relay', quality: rd.quality, snr: s, readable: rd.readable, again: rd.readable <= 3 ? NETR.sayAgain : 0, net: 'vhf', model: true };
  };
  /* (The G90 7.191) the set each pair last spoke on, with its end where it spoke from, and the stations that put it on
     again: what the spectrum (spectrum.ts) records a transmission by. Written here, read only by it; it changes no link.
     (a pair silent a minute is swept, at most once a battle second: a big battle's pairs would otherwise be walked at
     every word once there are more than the table's 2,048) */
  function spoke(sim     , from     , to     , how     )       {
    const K = keepOf(sim), M = K.spoke, now = sim.time || 0;
    how.at = now;
    M.set(from.id + '>' + to.id, how);
    if (M.size > 2048 && !(now - (K.spokeSwept ?? -Infinity) < 1)) { K.spokeSwept = now; for (const [kk, v] of M) if (now - v.at > 60) M.delete(kk); }
  }

  /* The enemy's ear (the headquarters mode's direction finders, mode-hq.js emit): an emission is heard as a radio hears
     it, the emitter's set to the finder's receiver (radio.ts's Owl, in the emitter's own channel: a direct-sequence PRR's
     whole chip band, which it cannot despread) over the battle's ground and through its walls, and heard where it stands
     6 dB over the receiver's noise (the Owl's need). at: the emitter (a man, or the command post's site); power: 'manpack'
     for a man (his set on the net he spoke on: net 'prr' or 'vhf', else his VHF), else the command post's power; site:
     {x, y, kind 'ew' | 'cp', unit}; mast: the finding side's own mast is up (its command post's receiver on it).
     {heard, snr, walls (on the way through), sigma (degrees: the bearing's error from what it hears, EST: a finder's
     thermal error 1 / sqrt(2 SNR) radians over some hundred looks in a transmission)} */
  P.radioNetHeard = function (           at     , power        , net               , site     , mast         )      {
    let tx      = null;
    if (power === 'manpack') tx = (net && manEnd(this, at, net)) || manEnd(this, at, 'vhf') || manEnd(this, at, 'prr');
    else { const p = NETR.station[power] || NETR.station.station; tx = { id: 'cp:' + power + ':' + Math.round(at.x) + ',' + Math.round(at.y), x: at.x, y: at.y, set: { ...R().set('harrier'), W: p.W, key: 'harrier' + p.W }, antH: p.h }; }
    if (!tx) return null;
    const row = typeof tx.set === 'string' ? R().set(tx.set) : tx.set, owl = R().set('owl');
    const k = site.unit ? (site.unit.posture === 'prone' ? NETR.posture.prone : site.unit.posture === 'crouch' ? NETR.posture.crouch : 1) : 1;
    const rx = { id: 'df:' + site.kind + ':' + (site.unit ? site.unit.id : Math.round(site.x) + ',' + Math.round(site.y)), x: site.x, y: site.y,
      set: { ...owl, bw: row.spread > 0 ? row.spread * 1e6 : row.bw, key: 'owl:' + row.key, body: site.unit ? owl.body : 0 },
      antH: site.kind === 'cp' ? (mast ? NETR.station.mast.h : NETR.station.station.h) : hRound(owl.ant.h * k) };
    const r = pairLink(this, tx, rx);
    const thr = r.paths.find((p     ) => Array.isArray(p.walls)), heard = r.margin >= 0, st = keepOf(this).stats;
    if (heard) st.heard++; else st.unheard++;
    return { heard, snr: r.snr, walls: thr ? thr.walls.length : 0, sigma: 57.3 / Math.sqrt(2 * 100 * DM().exp(Math.max(r.snr, -10) * 0.23025850929940458)) };
  };

  /* What the net did, for the measures: counts and the time its links took (with NETR.measure). */
  P.radioNetReport = function (         )      { const s = keepOf(this).stats; return JSON.parse(JSON.stringify(s)); };

  /* (His set 7.289) What a set hears of a transmission on its side's net: the emission the battle made (the net and the
     end it went out from, as the pair last spoke: spoke above; through each station that put it on again, the hops'
     noise adding), received at the listener's own end on that net. For a listener in the page (a crew's headsets on
     their vehicle's set: comms-ui.js), so worked fresh and written nowhere: no kept link, no count, no pair spoken, the
     jammers weighed quietly. A man listening must not change when the battle works its own links, nor what it counts
     (a kept link is keyed by its ends' ids and heights, not where they stand: one kept for a listener would be the
     battle's own answer for that pair for its time to live).
     r: a radio record (comms.js transmit); rx: an end as radio.ts takes it, or a vehicle (its Harrier, where its crew's
     headsets are wired), or a seat {v, u}: the vehicle's Harrier on the VHF net (every station's headset is on it through
     the intercom), and on the personal radios the set of his own the battle gives the man in it, if it gives him one,
     while he is in it (manEnd: it rides with him, where the vehicle is; a man who has got out takes it with him, and
     what it hears where he stands is not in this seat's earphones). null with the model off (the old rule has no ends to hear
     between); else {heard (readable now
     and then or better: under it his squelch keeps it out, radio-chain.js), why ('self': his own set sent it; 'given': a
     station off the field, heard at the quality the battle gives its link, having no place on the map to work one from
     (comms.js transmit: a battery several kilometres back), snr null; not heard: 'face' said face to face, 'net' on a net
     his set is not on (an aircraft's is another band), 'weak'), net, snr (dB: the carrier over the noise in his
     receiver's channel, the best way it reaches him), readable, quality, relay (it came best through a station that put
     it on again)}. */
  P.radioNetHears = function (           r     , rxIn     )      {
    if (!this.radioNetOn()) return null;
    const no = (why        , net                )      => ({ heard: false, why, net: net || null, snr: -Infinity, readable: 1, quality: 0, relay: false });
    if (!r || r.quality === null) return no('face');
    const team = rxIn ? (rxIn.v ? rxIn.v.team : rxIn.team) : null;
    if (team != null && r.team !== team) return no('net');   /* (the other side's net: its own frequencies) */
    /* the listener's end on a net, or none */
    const endOn = (n               )      => {
      if (!rxIn || !n) return null;
      if (rxIn.vehicle) return n === 'vhf' ? harrierEnd(rxIn) : null;
      if (rxIn.v) return n === 'vhf' ? harrierEnd(rxIn.v)
        : rxIn.u && rxIn.u.radio && rxIn.u.mounted === rxIn.v.id ? manEnd(this, rxIn.u, n, true) : null;   /* (his own radio is in the seat only while he is) */
      const k = typeof rxIn.set === 'string' ? rxIn.set : rxIn.set && rxIn.set.key;
      return NET_OF[k] === n ? rxIn : null;
    };
    const how = r.to != null ? keepOf(this).spoke.get(r.from + '>' + r.to) : null;
    let net                = how ? how.net : null, tx      = how ? how.tx : null;
    if (!tx) {
      /* (a call to all stations names no one, so no pair spoke: from where he stands now, on the net the record is on, a
         section's on its personal radios) */
      const from = this.unitById ? this.unitById(r.from) : null;
      if (!from || from.station) {
        if (r.channel === 'aviation') return no('net', 'air');
        if (!endOn('vhf')) return no('net', 'vhf');
        return { heard: true, why: 'given', net: 'vhf', snr: null, readable: null, quality: r.quality, relay: !!r.relay };
      }
      net = /^SQUAD:/.test(r.net || '') ? 'prr' : 'vhf';
      tx = manEnd(this, from, net, true);
      if (!tx) return no('net', net);
    }
    const rx = endOn(net);
    if (!rx) return no('net', net);
    const X = R(), V = typeof rx.set === 'string' ? X.set(rx.set) : rx.set;
    if (tx.id === rx.id) return { heard: true, why: 'self', net, snr: Infinity, readable: 5, quality: 1, relay: false };
    const link = (a     , b     )         => {
      const A = edged(this, a), B = edged(this, b);
      return netJam(this, r.team, A, B, X.link(A, B, { sim: this, cache: false }), true).snr;
    };
    let best = link(tx, rx), relay = false;
    const via        = (how && how.via) || [];
    for (let i = 0, at = tx, up           = []; i < via.length; i++) {
      up.push(link(at, via[i])); at = via[i];
      const s = tandem([...up, link(at, rx)]);
      if (s > best) { best = s; relay = true; }
    }
    const rd = X.readOf(best - V.req, V.mode), heard = rd.readable >= 2;
    return { heard, why: heard ? '' : 'weak', net, snr: r1(best), readable: rd.readable, quality: rd.quality, relay };
  };

  /* (Word of command 7.380) What a man on foot hears of a transmission: the best his own sets make of it, his personal role
     radio and his VHF manpack, whichever he carries (manEnd: none, and he hears no net at all), each worked as a seat's
     set is above, from where he stands, his antenna at his posture's height. Not his side's: its frequencies are not his.
     Said face to face: the world's, not his earpiece's (voices-out.js plays it where it was said). His own: he is saying
     it. With the model off, the old rule: a set, and the net his section's, or his platoon's command net if he leads.
     {heard, why ('face', 'net', 'set': nothing to hear it on, 'self', 'weak', or '' heard), net, snr, readable, quality,
     relay}, the shape radioNetHears answers in. Read by comms-ui.js for the player's ears in a man's body. */
  P.radioManHears = function (           r     , u     )      {
    const no = (why        , net                )      => ({ heard: false, why, net: net || null, snr: -Infinity, readable: 1, quality: 0, relay: false });
    if (!r || !u) return null;
    if (r.quality === null) return no('face');
    if (r.team !== u.team) return no('net');
    if (r.from === u.id) return no('self');
    if (this.radioNetOn()) {
      let best      = null, any = false;
      for (const n of ['prr', 'vhf']) {
        const end = manEnd(this, u, n, true); if (!end) continue; any = true;
        const h = this.radioNetHears(r, end); if (!h) continue;
        if (!best || h.heard && !best.heard || h.heard === best.heard && (h.snr ?? -Infinity) > (best.snr ?? -Infinity)) best = h;
      }
      return best || no(any ? 'net' : 'set');
    }
    if (u.radio !== true) return no('set');
    if (r.net === 'SQUAD:' + u.squad) return { heard: true, why: '', net: 'prr', snr: null, readable: null, quality: r.quality, relay: !!r.relay };
    const CN = this.commandNet, pl = CN && CN.platoons && CN.platoons.find((q     ) => 'COMMAND:' + q.id === r.net);
    const leads = !!pl && (pl.leader === u.id || pl.squads.some((k     ) => CN.squads[k] && CN.squads[k].leader === u.id));
    return leads ? { heard: true, why: '', net: 'vhf', snr: null, readable: null, quality: r.quality, relay: !!r.relay } : no('net');
  };
  /* (Word of command 7.380) Whether a man has a set on a net ('prr', his section's personal radios; 'vhf', his platoon's),
     before he keys it: a man with none says his orders aloud and nowhere else. With the model off, the old rule: a radio. */
  P.radioManSet = function (           u     , net        )          {
    if (!u) return false;
    return this.radioNetOn() ? !!manEnd(this, u, net, true) : u.radio === true;
  };

  /* ---- the drones ---------------------------------------------------------------------------------------------- */
  let rows      = null;
  function droneRows()      {
    if (rows) return rows;
    const X = R(), ctl = X.set('midgeCtl'), vid = X.set('midgeVid'), sh = X.set('shrike');
    const bands = (W        )             => sh.jam.map((b          ) => [b[0], b[1], W]);
    /* (a drone and a mast are not men: no body round them) */
    rows = {
      ctl: { ...ctl, body: 0 }, vid: { ...vid, body: 0 },
      /* the trench jammer and the vehicle's: the Shrike's bands into whips (omnidirectional, vertical) */
      trench: { ...sh, key: 'trenchJam', name: 'trench jammer', jam: bands(NETR.trench.W), ant: { kind: 'whip', L: 0.086, Rloss: 2, h: NETR.trench.h } },
      vehicle: { ...sh, key: 'vehicleJam', name: 'vehicle jammer', jam: bands(NETR.vehicle.W), ant: { kind: 'whip', L: 0.086, Rloss: 2, h: NETR.vehicle.h } },
      gun: sh,
    };
    return rows;
  }
  /* a pointed antenna's gain off its axis (dBi): cos^n of the angle, floored at its side lobes (EST) */
  function beamGain(g0        , b     , cosA        )         {
    if (cosA <= 0) return g0 + b.floor;
    return g0 + Math.max(10 * DM().log10(Math.max(1e-9, DM().pow(cosA, b.n))), b.floor);
  }
  /* The cosine of the angle at o between the ways to a and to b, in three dimensions: each point {x, y, z} with z its
     height over the map's datum (the ground under it plus its antenna's height, or a drone's altitude). A patch held at
     a drone 60 m up and 50 m off looks 50 degrees above a jammer on the horizon, and gives it that much less. */
  function zOf(sim     , p     )         { const g = sim.heightAt ? sim.heightAt(onMap(sim, p.x, true), onMap(sim, p.y, false)) : 0; return g + (p.alt != null ? p.alt : (p.antH ?? 1.5)); }
  function cosBetween(sim     , o     , a     , b     )         {
    const oz = zOf(sim, o), ux = a.x - o.x, uy = a.y - o.y, uz = zOf(sim, a) - oz, vx = b.x - o.x, vy = b.y - o.y, vz = zOf(sim, b) - oz;
    const l = Math.hypot(ux, uy, uz) * Math.hypot(vx, vy, vz);
    return l > 1e-9 ? (ux * vx + uy * vy + uz * vz) / l : 1;
  }
  const pAdd = (a        , b        )         => a === -Infinity ? b : b === -Infinity ? a : a > b ? a + 10 * DM().log10(1 + DM().exp((b - a) * 0.23025850929940458)) : b + 10 * DM().log10(1 + DM().exp((a - b) * 0.23025850929940458));
  /* The other side's jammers, as ends: a trench jammer on a man, a vehicle's, and a drone gun while a man holds it on a
     drone (aim: that drone) */
  function jammersAgainst(sim     , team        )        {
    /* (the list is the step's: every link of the step reads the same one) */
    const k = keepOf(sim), t = sim.time;
    if (!k.jl || k.jlAt !== t) { k.jl = [null, null]; k.jlAt = t; }
    if (k.jl[team]) return k.jl[team];
    return (k.jl[team] = listJammers(sim, team));
  }
  /* (the list itself, kept by nobody: the spectrum reads it too, and must not fill the step's list for the net) */
  function listJammers(sim     , team        )        {
    const out        = [], t = sim.time;
    for (const u of sim.units) {
      if (u.team === team || !u.alive || u.pw || u.editorRemoved) continue;
      const k = u.posture === 'prone' ? NETR.posture.prone : u.posture === 'crouch' ? NETR.posture.crouch : 1;
      if (u.jammer) out.push({ kind: 'trench', id: 'j' + u.id, x: u.x, y: u.y, antH: hRound(NETR.trench.h * k) });
      const g = u.droneGunOn;
      if (g && t < g.until && sim.drones) {
        const d = sim.drones.list.find((q     ) => q.id === g.id);
        if (d) { const gz = sim.heightAt ? sim.heightAt(onMap(sim, d.x, true), onMap(sim, d.y, false)) : 0; out.push({ kind: 'gun', id: 'g' + u.id, x: u.x, y: u.y, antH: 1.5, aim: { x: d.x, y: d.y, alt: Math.max(0.3, (d.z || 0) - gz) } }); }
      }
    }
    for (const v of sim.vehicles || []) {
      if (!v.droneEW || v.team === team || v.editorRemoved || v.knockedOut || !(v.hp > 0)) continue;
      out.push({ kind: 'vehicle', id: 'e' + v.id, x: v.x, y: v.y, antH: NETR.vehicle.h });
    }
    return out;
  }
  /* The other side's jammers against a link of the net (team's): each whose band holds the link's frequency (the trench
     jammer's and the vehicle's 2.4 GHz barrage covers a section's PRR; none of them the VHF net) puts its power into the
     receiver's channel by the same model (radio.ts jamToSignal, the wanted link given), and the link is read on what is
     left over the noise and the jamming. A side's own jammers are not weighed (EST: as for its drones; a PRR fixed at
     2.4 GHz beside its own side's 2.4 GHz barrage is a matter of how a side issues and works them, left open). */
  function netJam(sim     , team        , tx     , rx     , want     , quiet          )      {
    const f = want.f;
    if (!(f >= 860)) return want;                 /* (nothing jams below the Shrike's lowest band) */
    const jams = jammersAgainst(sim, team);
    if (!jams.length) return want;
    const X = R(), Rw = droneRows(), V = typeof rx.set === 'string' ? X.set(rx.set) : rx.set;
    /* (each jammer's most: free space, the ground's doubling and both antennas' full gain, in the receiver's channel; one
       under the noise by the prune is left out, as for a drone's links. If all the rest at their most, the way over the
       roofs adding its 3 dB, could not take the link down a grade, none is worked: the answer is the same, cheaper) */
    const cand        = [];
    let Jb = -Infinity;
    for (const j of jams) {
      const row = Rw[j.kind], band = row.jam.find((b          ) => f >= b[0] && f <= b[1]);
      if (!band) continue;
      const jAnt = j.kind === 'gun' ? { ...row.ant, g0: beamGain(row.ant.g0, NETR.beam.yagi, cosBetween(sim, j, j.aim, rx)), h: j.antH } : { ...row.ant, h: j.antH };
      const dj = Math.max(1, Math.hypot(j.x - rx.x, j.y - rx.y)) / 1000;
      const bound = 10 * DM().log10(band[2] * 1000) + Math.max(jAnt.g0 || 2.15, 2.15) + 2.15 - X.fspl(f, dj) + 6 + 10 * DM().log10(Math.min(1, V.bw / ((band[1] - band[0]) * 1e6)));
      if (bound < want.noise - NETR.prune) continue;
      cand.push({ j, row, jAnt }); Jb = pAdd(Jb, bound + 3.1);
    }
    if (!cand.length || X.readOf(want.signal - pAdd(want.noise, Jb) - V.req, V.mode).readable >= want.readable) return want;
    let J = -Infinity, by                = null, top = -Infinity;
    /* (a jammer's power in a receiver's channel is the jammer's and the receiver's alone: kept for the step, at the very
       places it was worked at, every link into that receiver then reads it, the same answer worked again) */
    const k = keepOf(sim), now = sim.time || 0;
    if (!k.jams || k.jamsAt !== now) { k.jams = new Map(); k.jamsAt = now; }
    for (const { j, row, jAnt } of cand) {
      const jk = j.id + ':' + j.x + ',' + j.y + ':' + j.antH + ':' + jAnt.g0 + '>' + rx.id + ':' + rx.x + ',' + rx.y + ':' + rx.antH + ':' + (V.key || '') + ':' + f;
      let jt = k.jams.get(jk);
      if (!jt) {
        const r = X.jamToSignal({ ...j, set: row, ant: jAnt }, { ...rx, set: V }, { ...tx }, { sim, f, cache: false, want });
        jt = { jamming: r.jamming, frac: r.frac };
        k.jams.set(jk, jt);
      }
      if (jt.frac >= 0.33) J = pAdd(J, jt.jamming);
      if (jt.jamming > top) { top = jt.jamming; by = j.kind; }
    }
    if (J === -Infinity) return want;
    const sinr = want.signal - pAdd(want.noise, J), margin = sinr - V.req, rd = X.readOf(margin, V.mode);
    if (rd.readable >= want.readable) return want;
    if (!quiet && rd.readable < NETR.readable && want.readable >= NETR.readable) keepOf(sim).stats.jammedNet++;   /* (quiet: a listener's, radioNetHears) */
    return { ...want, snr: sinr, margin, readable: rd.readable, quality: rd.quality, jammed: { by, js: r1(J - want.signal) } };
  }
  /* where the drone's pilot transmits from and its picture comes home to: its crew's mast, or (a drone from off the
     field, drones.js's) its home at the edge */
  function mastOf(sim     , d     )      {
    const c = d.crew && sim.droneCrews ? sim.droneCrews.find((x     ) => x.id === d.crew) : null;
    if (c && c.antenna) {
      /* (drone-flight.js's mast: on its pole, or over the roof of the house it is put up from) */
      const mast = (S.droneCrewModel && S.droneCrewModel.mast && S.droneCrewModel.mast.h) || NETR.mast;
      const under = sim.buildingAt ? sim.buildingAt(c.antenna.x, c.antenna.y) : null;
      return { id: 'mast:' + c.id, x: c.antenna.x, y: c.antenna.y, antH: Math.max(mast, under ? (under.top || 3.6) + 1.5 : 0) };
    }
    const h = d.home || { x: 0, y: 0 };
    return { id: 'home:' + d.id, x: onMap(sim, h.x, true), y: onMap(sim, h.y, false), antH: NETR.mast };
  }
  /* The jammers against a drone of team: [{kind, end}], the enemy's (a side flies its own drones clear of its own
     jammers' bands: EST). */
  function jammersOf(sim     , d     )        {
    const out        = [], t = sim.time;
    for (const u of sim.units) {
      if (u.team === d.team || !u.alive || u.pw || u.editorRemoved) continue;
      const k = u.posture === 'prone' ? NETR.posture.prone : u.posture === 'crouch' ? NETR.posture.crouch : 1;
      if (u.jammer) out.push({ kind: 'trench', id: 'j' + u.id, x: u.x, y: u.y, antH: hRound(NETR.trench.h * k) });
      const g = u.droneGunOn;
      if (g && g.id === d.id && t < g.until) out.push({ kind: 'gun', id: 'g' + u.id, x: u.x, y: u.y, antH: 1.5 });
    }
    for (const v of sim.vehicles || []) {
      if (!v.droneEW || v.team === d.team || v.editorRemoved || v.knockedOut || !(v.hp > 0)) continue;
      out.push({ kind: 'vehicle', id: 'e' + v.id, x: v.x, y: v.y, antH: NETR.vehicle.h });
    }
    return out;
  }
  /* One of the drone's links (ctl: mast to drone; vid: drone to mast) against every jammer that can matter there. */
  function droneLink(sim     , which        , tx     , rx     , jams       , drone     , mast     )      {
    const X = R(), Rw = droneRows(), V = which === 'ctl' ? Rw.ctl : Rw.vid, f = V.f0;
    const want = X.link(tx, rx, { sim, cache: false });
    const st = keepOf(sim).stats.drone;
    st.worked++;
    let J = -Infinity, frac = 0, by                = null, byId                = null, top = -Infinity;
    for (const j of jams) {
      const row = Rw[j.kind], band = row.jam.find((b          ) => f >= b[0] && f <= b[1]);
      if (!band) continue;
      /* the jammer's antenna toward the victim's receiver (the gun's yagi is pointed at the drone), and the receiver's
         toward the jammer (the goggles' patch is pointed at the drone) */
      let jAnt = row.ant, rAnt      = rx.ant || null;
      if (j.kind === 'gun') {
        const c = which === 'ctl' ? 1 : cosBetween(sim, j, drone, mast);
        jAnt = { ...row.ant, g0: beamGain(row.ant.g0, NETR.beam.yagi, c), h: j.antH };
      } else jAnt = { ...row.ant, h: j.antH };
      if (which === 'vid') {
        const pa = rx.ant && typeof rx.ant === 'object' ? rx.ant : X.set('midgeVid').ants.patch, c = cosBetween(sim, mast, drone, j);
        rAnt = { ...pa, g0: beamGain(pa.g0, NETR.beam.patch, c), h: mast.antH };
      }
      /* (left out where even free space, the ground's doubling and both antennas' full gain would leave it far under the
         noise: the model's own losses only take from that) */
      const dj = Math.max(1, Math.hypot(j.x - rx.x, j.y - rx.y)) / 1000;
      const bound = 10 * DM().log10(band[2] * 1000) + Math.max(jAnt.g0 || 2.15, 2.15) + Math.max((rAnt && rAnt.g0) || 2.15, 2.15) - X.fspl(f, dj) + 6 + 10 * DM().log10(Math.min(1, V.bw / ((band[1] - band[0]) * 1e6)));
      if (bound < want.noise - NETR.prune) continue;
      const jt = X.jamToSignal({ ...j, set: row, ant: jAnt }, { ...rx, set: V, ant: rAnt || undefined }, { ...tx, set: V }, { sim, f, cache: false, want });
      st.jamWorked++;
      if (jt.frac >= 0.33) { J = J === -Infinity ? jt.jamming : J + 10 * DM().log10(1 + DM().exp((jt.jamming - J) * 0.23025850929940458)); frac = Math.max(frac, jt.frac); }
      if (jt.jamming > top) { top = jt.jamming; by = j.kind; byId = j.id; }
    }
    const N = want.noise, NJ = J === -Infinity ? N : (N > J ? N + 10 * DM().log10(1 + DM().exp((J - N) * 0.23025850929940458)) : J + 10 * DM().log10(1 + DM().exp((N - J) * 0.23025850929940458)));
    const sinr = want.signal - NJ, margin = sinr - V.req, rd = X.readOf(margin, V.mode);
    return { snr: r1(want.snr), sinr: r1(sinr), margin: r1(margin), readable: rd.readable, quality: rd.quality, jam: J === -Infinity ? null : r1(J - want.signal), by: J > N ? by : null, byId: J > N ? byId : null };
  }
  /* The drone's two links now: {ctl, vid, down (the link it cannot fly on), cause ('jammed' | 'signal')} */
  function droneRadio(sim     , d     )      {
    const Rw = droneRows(), mast = mastOf(sim, d);
    const g = sim.heightAt ? sim.heightAt(onMap(sim, d.x, true), onMap(sim, d.y, false)) : 0;
    const drone = { id: d.id, x: onMap(sim, d.x, true), y: onMap(sim, d.y, false), alt: Math.max(0.3, (d.z || 0) - g) };
    const jams = jammersOf(sim, d);
    /* (the fixed-wing's ground station tracks it with a pointed antenna and sends more power than a quad's crew) */
    const wing = d.kind === 'wing', gcs = (pol        )      => ({ kind: 'patch', g0: NETR.wing.g0, eff: 0.9, h: mast.antH, pol });
    const ctlTx = wing ? { ...mast, set: { ...Rw.ctl, W: NETR.wing.W, key: 'wingCtl' }, ant: gcs('V') } : { ...mast, set: Rw.ctl };
    const vidRx = wing ? { ...mast, set: Rw.vid, ant: gcs('C') } : { ...mast, set: Rw.vid, ant: 'patch' };
    const ctl = droneLink(sim, 'ctl', ctlTx, { ...drone, set: Rw.ctl }, jams, drone, mast);
    const vid = droneLink(sim, 'vid', { ...drone, set: Rw.vid }, vidRx, jams, drone, mast);
    const ctlDown = ctl.margin < 0, vidDown = d.kind === 'fpv' && vid.readable <= 1;
    const down = ctlDown ? 'ctl' : vidDown ? 'vid' : null, which = ctlDown ? ctl : vid;
    return { ctl, vid, down, cause: down ? (which.by ? 'jammed' : 'signal') : null, by: down ? which.by : null, byId: down ? which.byId : null };
  }
  P.droneRadio = function (           d     )      { return live() ? droneRadio(this, d) : null; };

  /* The drone's links as they stand: worked again when the last working is drone-flight.js's link period old (a quarter
     of a second), whoever asks first (drones.js's jam test, or the link step). */
  const LINK = S.droneFlightModel && S.droneFlightModel.LINK;
  const every = ()         => (LINK && LINK.every) || 0.25;
  function radioNow(sim     , d     )      {
    const r = d.radio, t = sim.time;
    if (r && t >= r.at && t - r.at < every()) return r;
    const n = droneRadio(sim, d), st = keepOf(sim).stats.drone;
    n.at = t;
    if (n.down) { st.down++; if (n.cause === 'jammed') st.jammed++; else st.signal++; }
    d.radio = n;
    return n;
  }
  /* drone-flight.js's link step: the picture's quality from the video link (and its jamming), in place of its roof and
     jammer shares */
  const baseLinkStep = S.droneLinkStep;
  if (baseLinkStep) S.droneLinkStep = function (sim     , d     ) {
    if (!live()) return baseLinkStep(sim, d);
    if (sim.time < (d.linkAt || 0)) return;
    d.linkAt = sim.time + every();
    let q = 1;
    if (!d.fiber) q = radioNow(sim, d).vid.quality;
    else d.radio = null;
    const sm = (LINK && LINK.smooth) || 0.35;
    d.link = d.link == null ? q : d.link + (q - d.link) * sm;
  };
  /* drones.js asks whether the drone is jammed: with the model, whether a link it flies on is down (by a jammer or for
     want of signal); air-guard.js's vehicle radius is the vehicle's jammer here */
  const baseJammed = P.droneJammed;
  if (baseJammed) P.droneJammed = function (           d     )          {
    if (!live()) return baseJammed.call(this, d);
    if (d.fiber) return false;
    return !!radioNow(this, d).down;
  };
  /* How long the drone stays on a link that is down before its failsafe (drones.js), or null with the model off (its
     chance a second). The loss is counted by its cause. */
  S.droneLinkFailsafe = function (sim     , d     )                {
    if (!live()) return null;
    const r = d.radio;
    return r && r.down === 'vid' ? NETR.failsafe.vid : NETR.failsafe.ctl;
  };
  S.droneLinkLost = function (sim     , d     )       {
    if (!live()) return;
    const st = keepOf(sim).stats.drone, c = d.radio && d.radio.cause === 'jammed' ? 'jammed' : 'signal';
    st.lost[c]++;
    d.linkLostBy = c;
    /* (a drone gun's work is a drone gun's: counted and said as air-guard.js does when its chance took one) */
    if (c === 'jammed' && d.radio.by === 'gun' && d.radio.byId && sim.drones) {
      const u = sim.unitById ? sim.unitById(+String(d.radio.byId).slice(1)) : null, p = u && sim.ensurePerson ? sim.ensurePerson(u) : null;
      const K = S.droneModel && S.droneModel.kinds ? S.droneModel.kinds[d.kind] : null;
      if (sim.droneSay) sim.droneSay(d, ((p && p.name) || 'A soldier') + '\'s drone gun took ' + (d.team ? 'their' : 'our') + ' ' + (K ? K.label : 'drone') + ' off its operator.');
      sim.drones.gunned = (sim.drones.gunned || 0) + 1;
    }
  };

  /* (The G90 7.191) The net's own parts, for the spectrum (spectrum.ts), so what it puts on the air and what it hears
     with are the battle's sets, ends and jammers, never a second copy: a man's sets and his end on a net (without issuing
     his kit), the set a pair last spoke on, the jammers of both sides as they stand, the drones' rows and masts, a pointed
     antenna's beam, the HF set the setting issues. Read only: nothing here is kept or changed by asking. */
  S.radioNetParts = {
    live,
    setsOf: (u     , sim      )           => setsOf(u, sim, true),
    endOf: (sim     , u     , net        )      => manEnd(sim, u, net, true),
    netOf: (key        )                => NET_OF[key] || null,
    spoke: (sim     , fromId     , toId     )      => { const k = KEEP.get(sim); return (k && k.spoke.get(fromId + '>' + toId)) || null; },
    jammers: (sim     )        => [...listJammers(sim, 0).map((j) => ({ ...j, team: 1 })), ...listJammers(sim, 1).map((j) => ({ ...j, team: 0 }))],
    rows: ()      => droneRows(),
    mastOf: (sim     , d     )      => mastOf(sim, d),
    beamGain, cosBetween,
    hfKit: hfKitOf,
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
