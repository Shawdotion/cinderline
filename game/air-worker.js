/* GENERATED from src/air-worker.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* air-worker.js (Tankers aloft): THE WORLD's air planner's readings of the transport's model, worked off the page's frame.

   A reading (airlift.ts reading: a cruise, a climb, a holding level, a take-off, a tanker's refuelling speed or its level
   flight on station) trims the Wings airframe and works its engines' cycle, some 8 to 50 ms each, more than a frame has.
   The page (world-ui.ts) sends each one here and the flight that wants it waits for it. This worker loads the model's own
   scripts and nothing else: a reading is a function of its question alone (wings-lift.ts holds every question to its
   steps), so the answer is the same bits here as on the page, and the world the same world whoever works it. */
'use strict';
importScripts('dmath.js', 'air.js', 'wings.js', 'wings-lift.js', 'airlift.js');
onmessage = e => {
  const d = e.data, t0 = performance.now();
  let v = null;
  try { v = CinderAirlift.reading(d.q); } catch (err) { v = null; }
  postMessage({ k: d.k, kind: d.kind, v, ms: performance.now() - t0 });
};
