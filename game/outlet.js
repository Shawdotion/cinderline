/* GENERATED from src/outlet.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The outlet (One way 7.247): where the page may watch the battle, and nowhere else.

   Until now the page (the sound, the drawing, the words said aloud) read the battle by wrapping its methods: keep the
   battle's function, put one of its own in its place that calls it and notes what happened. Seven page files did that to
   thirty-five methods. A wrap can do whatever the battle can: hand the battle something else, return something else,
   keep it from running at all; and three of the four times the page parted from the battle the tests fight (Engine 6.0,
   test-engine-60-parity.cjs) it came in that way. A file of the page now watches, here:

     CinderSim.Simulation.outlet.watch('applyProjectileHit', {
       before(sim, args) { ...; return token },             as the call begins, with what the battle was handed
       after(sim, args, result, token, threw) { ... },      as it ends, however it ends (threw: in an error)
     });

   The points are the battle's, listed below with what watches each; one the battle does not list cannot be watched. The
   first watcher of a point puts the outlet's one wrap on that method, outermost of the battle's own (this file loads after
   every other battle file, and the page watches after that), so a battle nobody watches, every headless run, carries no
   wrap at all. The battle is handed a copy of its own arguments, taken before any watcher runs, and its result is
   returned as it came: a watcher cannot change what the battle is handed or what it gives back, or keep it from running;
   one that throws is warned of once and the battle goes on. Befores run in the order watched and afters the other way
   round, as nested wraps did, so the first watcher sees the whole of the call.

   That a watcher writes nothing into the battle is still the page's word, not something JavaScript can enforce:
   test-engine-60-parity.cjs fights its battles with every watcher in place and holds them to the battles fought without,
   to the bit. What a watcher is handed is the battle's own objects, live, at the moment; handing the page plain records
   instead, which could cross to a battle in a worker or in another language, is the next step, and this is the one place
   it would be built. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  if (!S) return;
  const P = S.prototype;
  /* The points: where the page may watch, and who does. */
  const POINTS                         = {
    step: 'after each whole step: the readers of the tap (sound-tap.js)',
    setup: 'a battle set up: the drawing starts afresh (blast-fx.js)',
    sound: 'each sound, with what made it, for as long as the call lasts (sound-tap.js: the raw record)',
    updateProjectiles: 'the rounds about to fly, and those that ended in the step (sound-tap.js: the report\'s step; gore-fx.js)',
    recordSurfaceImpact: 'a round on a wall or a thing (impact-voice.js, gore-fx.js)',
    vehicleImpact: 'a round on a hull (impact-voice.js, gore-fx.js)',
    truckImpact: 'a round on a lorry, and where on it (impact-voice.js)',
    applyProjectileHit: 'a round on a man (impact-voice.js, gore-fx.js)',
    leafNoise: 'a door or a gate worked, for as long as it sounds (impact-voice.js)',
    blast: 'a burst, and who stood near it (gore-fx.js, blast-fx.js)',
    transmit: 'a transmission on the net or face to face (voices-out.js)',
    cqbCall: 'a drill call (voices-out.js)',
    shout: 'a section\'s shout (voices-out.js)',
    meleeShout: 'a call for help in a fight hand to hand (voices-out.js)',
    cryCall: 'a wounded man\'s call for help (cry.js raises it; voices-out.js says it)',
    cryTell: 'a mate\'s MAN DOWN (cry.js; voices-out.js says it)',
    mechPlateStruck: 'a frame\'s plate struck (machines.js; machines-fx.js)',
    mechPartLeft: 'a piece leaving a frame (machines.js; machines-fx.js)',
    mechLeak: 'a frame\'s line holed (machines.js; machines-fx.js)',
  };
                                                                                                                                                           
  const WATCHERS                            = {};
  const warned = new Set        ();
  function warn(name        , e     )       {
    if (warned.has(name)) return;
    warned.add(name);
    if (typeof console !== 'undefined') console.warn('Cinderline outlet: a watcher of ' + name + ' threw', e);
  }
  function install(name        )            {
    const base = P[name];
    if (typeof base !== 'function') throw new Error('the battle has no ' + name + ' to watch');
    const L            = WATCHERS[name] = [];
    const wrap      = function (         ) {
      const n = L.length;
      if (!n) return base.apply(this, arguments);
      const a = Array.prototype.slice.call(arguments), tok        = new Array(n);
      for (let i = 0; i < n; i++) { const w = L[i]; if (w.before) { try { tok[i] = w.before(this, arguments); } catch (e) { warn(name, e); } } }
      let r     , threw = true;
      try { r = base.apply(this, a); threw = false; }
      finally { for (let i = n - 1; i >= 0; i--) { const w = L[i]; if (w.after) { try { w.after(this, arguments, r, tok[i], threw); } catch (e) { warn(name, e); } } } }
      return r;
    };
    wrap.outlet = name; wrap.base = base;
    P[name] = wrap;
    return L;
  }
  S.outlet = {
    points: Object.keys(POINTS), why: POINTS,
    watch(name        , w         )          {
      if (!Object.prototype.hasOwnProperty.call(POINTS, name)) throw new Error('the battle is not watched at ' + name + '; its points: ' + Object.keys(POINTS).join(', '));
      (WATCHERS[name] || install(name)).push(w);
      return w;
    },
    unwatch(w         )       { for (const k in WATCHERS) { const i = WATCHERS[k].indexOf(w); if (i >= 0) WATCHERS[k].splice(i, 1); } },
    /* the points watched, and how many watch each */
    watched()                         { const o                         = {}; for (const k in WATCHERS) o[k] = WATCHERS[k].length; return o; },
    /* any watched point whose method has been wrapped again since the outlet took it, by anything: there a watcher would
       see the call from inside another's wrap (test-engine-60-parity.cjs asks that there are none) */
    covered()           { return Object.keys(WATCHERS).filter((k) => !(P[k] && P[k].outlet === k)); },
    /* A call made where the battle is fought, in a worker (ghost-relay.ts), told to this page's watchers on the page's copy
       of that battle (ghost.ts): the befores with what the battle was handed, then what was called inside the call
       (`inner`, the calls noted within it, in their order), then the afters with what it gave back, as the wrap runs them.
       The battle's own work is not done again: what it did is already on the copy. */
    replay(name        , sim     , args       , result     , inner                     )       {
      const L = WATCHERS[name], n = L ? L.length : 0, tok        = new Array(n);
      for (let i = 0; i < n; i++) { const w = L[i]; if (w.before) { try { tok[i] = w.before(sim, args       ); } catch (e) { warn(name, e); } } }
      try { if (inner) inner(); }
      finally { for (let i = n - 1; i >= 0; i--) { const w = L[i]; if (w.after) { try { w.after(sim, args       , result, tok[i], false); } catch (e) { warn(name, e); } } } }
    },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
