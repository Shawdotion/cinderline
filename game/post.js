/* GENERATED from src/post.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* post.ts (The command room 7.9.6): orders from the operations room, over the battalion's net.

   The ops room (ops-room.ts) watched a battle and could do nothing about it. Now the plot table sends orders, and they go
   the way an order from a headquarters goes. The room is a station on the battalion net, ZERO, off the map: it has no
   line to measure, so its link is given (comms.js does the same for a battery several kilometres back). It speaks to the
   company commander, SUNRAY, and only to him:

     1 THE CALL     ZERO puts the order on the air to SUNRAY. The net may be busy, and then ZERO waits for a gap and tries
                    again; a call is as long as its words take to say (comms.js transmit).
     2 THE ANSWER   SUNRAY answers if he can: on his feet, with a set that has charge. If he is down, or his set is dead,
                    nobody answers, ZERO calls twice more, and the order dies at the post. Nothing is passed on by magic.
     3 HIS ORDER    He takes a few seconds to mark it and pick his moment, then gives it to the section as his own order,
                    down his own net (ai-orders.js giveSectionTask, ai-net.js transmitOrder): by radio, by voice if he is
                    near, by runner if no set reaches. It can be late, and it can be overtaken by a newer one.
                    (Hands full 7.410) The few seconds run from the end of his answer, whenever his hands let him give it.
     4 WILCO        The section leader acknowledges when it reaches him, and the post sees the acknowledgement go up.
                    A leader who is down cannot take it; a message that never arrives is LOST after half a minute past
                    when it should have.

   P.postOrder(team, key, kind, at) is called between steps (the battle worker's whitelist), as the map's own orders are;
   the rest runs as an engine system that wakes only while the post has an order open, so a battle the post never
   speaks into is fought to the bit as before. Every order and its state is plain data in sim.post, which the ops board
   reads for the plot table. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM) return;
  const S = SIM.Simulation, P = S.prototype;

  const POST = {
    callsign: 'ZERO',
    net: 'BATTALION',
    quality: 0.8,          // the battalion net's link from the rear: a rebroadcast station between (EST)
    retry: 2,              // seconds before trying a busy net again
    answerWait: 6,         // seconds ZERO waits for an answer after its call before calling again
    calls: 3,              // calls before the post gives up on SUNRAY
    think: 5,              // seconds SUNRAY takes to mark the order and pick his moment (EST)
    lostAfter: 30,         // seconds past an order's due time with no acknowledgement: lost
    kept: 24,              // orders the board shows at most
  };
  S.postModel = POST;

  /* What each order sounds like on the net, as the map's orders mean them (ai-orders.js ORDERS). */
  const SAYS                         = {
    move: 'MOVE TO', rush: 'RUSH TO', assault: 'ASSAULT', flank: 'FLANK AND ASSAULT', suppress: 'SUPPRESS',
    cover: 'TAKE COVER FACING', hold: 'HOLD WHERE YOU ARE', withdraw: 'BREAK CONTACT AND FALL BACK',
  };
  const NEEDS_PLACE = new Set(['move', 'rush', 'assault', 'flank', 'suppress', 'cover']);
  const OPEN = new Set(['calling', 'answered', 'sent']);

  function post(sim     , team        )      {
    sim.post ??= { orders: [], serial: 0, open: 0 };
    const p = sim.post;
    p.stations ??= {};
    p.stations[team] ??= { station: true, id: 'post:' + team, callsign: POST.callsign, team, alive: true, x: 0, y: 0 };
    return p;
  }

  /* A set that can carry the battalion net: his own, with charge (ai-net.js radioLink's own test of a set). */
  const onAir = (sim     , u     )          => !!(u && sim.onNet(u) && !u.incapacitated && u.radio && (u.radioBattery ?? 1) >= 0.1);

  /* An order from the post. Returns the record the board will follow, or null for an order that cannot be given at all
     (no such section, no such order, nowhere to go). */
  P.postOrder = function (           team        , key        , kind        , at     )      {
    if (!SAYS[kind] || !this.commandNet || !this.transmit) return null;
    const node = this.commandNet.squads && this.commandNet.squads[key];
    if (!node || node.team !== team) return null;
    if (NEEDS_PLACE.has(kind) && !(at && Number.isFinite(at.x) && Number.isFinite(at.y))) return null;
    const p = post(this, team);
    const o = {
      id: ++p.serial, team, key, kind, at: at ? { x: Math.max(1, Math.min(this.map.w - 1, at.x)), y: Math.max(1, Math.min(this.map.h - 1, at.y)) } : null,
      issued: this.time, state: 'calling', calls: 0, next: this.time, callEnds: -1, answered: -1, passAt: -1, sent: -1, answer: null       ,
      by: '', due: -1, wilco: -1, ended: -1, why: '', task: null       , sunray: -1,
    };
    p.orders.push(o);
    if (p.orders.length > 60) p.orders.splice(0, p.orders.length - 60);
    p.open++;
    return o;
  };

  function words(sim     , o     )         {
    const sec = sim.squadCallsign ? sim.squadCallsign(o.key) : o.key;
    const where = o.at && NEEDS_PLACE.has(o.kind) ? ' GRID ' + sim.digits(sim.gridOf(o.at)) : '';
    return sec + ', ' + SAYS[o.kind] + where;
  }
  function end(sim     , o     , state        , why        )       {
    o.state = state; o.why = why; o.ended = sim.time;
    sim.post.open = Math.max(0, sim.post.open - 1);
  }

  /* (Hands full 7.410) SUNRAY's answer, once it has its time: until then he is still being called. */
  function answered(o     )       {
    const at = S.saidAt(o.answer);
    if (at == null || at === Infinity) return;
    o.state = 'answered'; o.answered = o.answer.time; o.passAt = at + POST.think;
  }

  /* One order's next move, whenever the system wakes. */
  function advance(sim     , o     )       {
    const p = sim.post, ZERO = p.stations[o.team];
    const cdr = sim.companyCommander ? sim.companyCommander(o.team) : null;
    const family = sim.callFamilyOf ? sim.callFamilyOf(o.team) : 'HAWK';
    if (o.state === 'calling') {
      /* His answer waits for his hands: a magazine half in, a man he is bandaging. It is not lost, and nobody calls again. */
      if (o.answer) {
        const at = S.saidAt(o.answer);
        if (at === Infinity) return;
        if (at != null) { answered(o); return; }
        /* Never said. The man himself tries again when the net is clear; if he is gone, ZERO has heard nothing and calls. */
        o.answer = null;
        if (cdr && cdr.id === o.sunray) { o.callEnds = sim.time; return; }
        if (o.calls >= POST.calls) { end(sim, o, 'no answer', family + ' SUNRAY does not answer'); return; }
        o.callEnds = -1; o.next = sim.time + POST.answerWait;
        return;
      }
      /* Waiting for the end of our own call: then either he answers, or we call again. */
      if (o.callEnds >= 0) {
        if (sim.time < o.callEnds + 0.6) return;
        if (onAir(sim, cdr)) {
          const r = sim.transmit({ from: cdr, to: null, net: POST.net, type: 'ACK', priority: 'priority',
            text: POST.callsign + ', THIS IS ' + family + ' SUNRAY, ROGER. OUT.' });
          if (!r) { o.callEnds = sim.time; return; }   // the net taken from under him: he answers when it is clear
          r.toCall = POST.callsign;
          o.answer = r; o.sunray = cdr.id;
          answered(o);
          return;
        }
        if (sim.time < o.callEnds + POST.answerWait) return;
        if (o.calls >= POST.calls) { end(sim, o, 'no answer', family + ' SUNRAY does not answer'); return; }
        o.callEnds = -1; o.next = sim.time;
      }
      if (sim.time < o.next) return;
      const r = sim.transmit({ from: ZERO, to: null, net: POST.net, type: 'ORDER', priority: 'priority', quality: POST.quality,
        text: family + ' SUNRAY, THIS IS ' + POST.callsign + (o.calls ? ', RADIO CHECK. ' : ', ') + words(sim, o) + '. OVER.' });
      if (!r) { o.next = sim.time + POST.retry; return; }
      r.toCall = family + ' SUNRAY';
      o.calls++; o.callEnds = r.time + r.seconds;
      return;
    }
    if (o.state === 'answered') {
      /* He may have put the handset down in the middle of it: then the time is not known again until he takes it up. */
      const at = S.saidAt(o.answer);
      if (at == null && cdr && cdr.id === o.sunray) { o.state = 'calling'; o.answer = null; o.answered = o.passAt = -1; o.callEnds = sim.time; return; }
      if (at != null) o.passAt = at + POST.think;
      if (sim.time < o.passAt) return;
      /* the man who answered, still in command: one who has taken over since never heard it */
      if (!cdr || cdr.id !== o.sunray) { end(sim, o, 'no answer', 'SUNRAY went down with it'); return; }
      const node = sim.commandNet.squads[o.key];
      const leader = node ? sim.unitById(node.leader) : null;
      if (!leader || !sim.onNet(leader)) { end(sim, o, 'no answer', 'nobody leads ' + (sim.squadCallsign ? sim.squadCallsign(o.key) : o.key)); return; }
      const t = sim.playerTask(o.key, o.kind, o.at);
      if (!t) { end(sim, o, 'not given', 'nothing he could make of it'); return; }
      /* Still the player's order (playerTask makes it by 'player'): the company's planner holds off it for its time, and
         the section presses on with it, as they do for an order from the map. Where it came from is said beside it. */
      t.from = 'post';
      sim.giveSectionTask(o.key, t);
      o.task = t; o.sent = sim.time; o.by = t.sentBy || 'direct'; o.due = t.arrivesAt ?? sim.time;
      o.state = 'sent';
      return;
    }
    if (o.state === 'sent') {
      const node = sim.commandNet.squads[o.key], got = node && node.order;
      if (got && got.task === o.task && got.received != null) { o.wilco = got.received; end(sim, o, 'wilco', ''); return; }
      if (got && (got.issued ?? -1) > o.task.issued) { end(sim, o, 'overtaken', 'a newer order reached the section first'); return; }
      if (sim.time > o.due + POST.lostAfter) end(sim, o, 'lost', 'it never reached the section');
    }
  }

  /* While an order is open the post's traffic is worked through four times a second of battle time. */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'post.orders',
    reads: ['net', 'units'], writes: ['net.messages', 'radio', 'sections.tasks'],
    every: 0.25,
    when: (sim     ) => !!(sim.post && sim.post.open > 0),
    run(sim     ) {
      for (const o of sim.post.orders) if (OPEN.has(o.state)) advance(sim, o);
    },
  });

  /* What the plot table shows of them: the newest, as plain data. */
  P.postOrders = function (           team        )        {
    const p = this.post;
    if (!p) return [];
    const r1 = (v        ) => (v < 0 ? -1 : Math.round(v * 10) / 10);
    return p.orders.filter((o     ) => o.team === team).slice(-POST.kept).map((o     ) => ({
      id: o.id, key: o.key, kind: o.kind, at: o.at, state: o.state, why: o.why, calls: o.calls, by: o.by,
      issued: r1(o.issued), answered: r1(o.answered), sent: r1(o.sent), due: r1(o.due), wilco: r1(o.wilco), ended: r1(o.ended),
    }));
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
