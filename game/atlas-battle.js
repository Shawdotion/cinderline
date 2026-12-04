/* GENERATED from src/atlas-battle.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* atlas-battle.ts (The atlas): the battle's own share of the atlas.

   Loaded with the battle (index.html's scripts before portraits.js, as the headless proofs, the battle worker and the page
   all load them), so a battle fights the same day in every engine. A battle placed at its launch carries its record in
   its settings (settings.atlas: the place, the day and the hour, the light, the season, the weather; atlas-place.ts makes
   it), and it is handed to the battle as sim.atlas before anything else sets up, so that the season and the grass
   (season.js and sward.js, Living ground 7.13) read the atlas's day. A battle without one has sim.atlas null and is the
   battle it always was: nothing here draws a number or reads one. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  if (!S) return;
  const P = S.prototype, AM = S.atlasModel || (S.atlasModel = { on: true });
  const base = P.setup;
  P.setup = function (         ) {
    const a = S.settings && S.settings.atlas;
    this.atlas = AM.on !== false && a && typeof a === 'object' && a.when ? a : null;
    return base.apply(this, arguments       );
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
