/* GENERATED from src/atsea.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* atsea.ts (Open water, piece 1): AT SEA, a window on the open sea. The sandbox's empty field made into a square of
   open ocean, its sea raised by the wind you choose for as long as you choose (waves.ts: the same sea every battle has
   where there is sea), with a swell from a storm far off if you want one. Nothing is fought here: it is where the sea
   is seen, and (piece 2 on) where ships are put on it.

   THE WATER        The whole map is sea; its bottom is drawn 60 m down (AS.FLOOR, EST: out of sight under deep water)
                    and goes on to the horizon. The waves are the ocean's: their speeds are deep water's, whatever the
                    drawn bottom (the sea's own depth, body.openDepth, is Infinity).
   THE WIND         settings.atSea.force: Beaufort's number, its 10 m wind the middle of WMO's band for it, or .ms;
                    .from, the compass bearing it blows from (degrees); .hours, how long it has blown; .fetchKm, over
                    how much open water (EST 500 km, an open ocean's).
   A SWELL          settings.atSea.swell: 'none', 'long' (EST 2 m at 12 s from WSW, a storm's a thousand miles off) or
                    'heavy' (EST 4 m at 14 s), or a list [{Hs, Tp, from}].
   NO BATTLE        As a train's window (railwatch.ts) and the circuit (racing.ts): no breaking off, no culmination, no
                    aftermath while the sea is watched; the sandbox's own rules hold the rest (no armies, no victory).

     S.atSea.on            the switch
     S.atSea.BEAUFORT      the 10 m wind at the middle of each Beaufort force (m/s)
     sim.atSea             {force, ms, from, hours, fetchKm, swell, sea (the waves)} for the page */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const RAD = Math.PI / 180;
  const AS      = S.atSea || (S.atSea = { on: true });
  /* WMO's Beaufort bands (m/s at 10 m), the middle of each */
  AS.BEAUFORT = [0.1, 0.9, 2.4, 4.4, 6.7, 9.3, 12.3, 15.5, 18.9, 22.6, 26.4, 30.5, 34];
  AS.FLOOR = 60;
  AS.SWELLS = { none: [], long: [{ Hs: 2, Tp: 12, from: 247.5 }], heavy: [{ Hs: 4, Tp: 14, from: 247.5 }] };
  /* a compass bearing a wave or wind comes FROM (degrees) as the battle's angle of the way it goes (x east, y south) */
  const goes = (fromDeg        ) => (fromDeg + 180) * RAD - Math.PI / 2;

  const setup = P.setup;
  P.setup = function (         ) {
    const r = setup.apply(this, arguments       );
    const st = S.settings || {}, A = st.atSea;
    this.atSea = null;
    if (!AS.on || !A || this.mode !== 'sandbox') return r;
    const size = clamp(A.size || 1000, 200, 4000), D = AS.FLOOR;
    this.map = { w: size, h: size };
    this.objects = []; this.buildings = []; this.zones = []; this.roads = []; this.relief = []; this.grounds = [];
    if (this.trees) this.trees = [];
    if (this.foliage) this.foliage = [];
    this._roadIx = null; this._reliefIdx = null; this._reliefMax = null; this._sward = null;
    this.channels = null; this._chanIndex = null; this.shore = null;
    /* the ground is the sea's bottom, everywhere and past the edge */
    this.heightAt = function () { return -D; };
    this.terrainHeightAt = this.heightAt;
    this.seaDepth = function () { return D; };
    this.groundBeyond = function () { return -D; };
    const force = A.force != null ? clamp(Math.round(A.force), 0, 12) : 4;
    const ms = A.ms != null ? Math.max(0, +A.ms) : AS.BEAUFORT[force], from = A.from != null ? +A.from : 247.5;
    const a = goes(from), wx = ms * DM.cos(a), wy = ms * DM.sin(a);
    this.wind = { x: wx, y: wy, dir: DM.atan2(wy, wx), speed: ms, gust: (this.wind && this.wind.gust) || 1.3 };
    const list = Array.isArray(A.swell) ? A.swell : AS.SWELLS[A.swell || 'none'] || [];
    const swell = list.map((s     ) => ({ Hs: s.Hs, Tp: s.Tp, dir: goes(s.from != null ? s.from : from), s: s.s }));
    const hours = A.hours != null ? Math.max(0.5, +A.hours) : 24, fetchKm = A.fetchKm != null ? +A.fetchKm : 500;
    /* open ocean's own blue (EST: deep clear water takes the red out first; a coast's is greener) */
    this.waterBodies = [{ id: 'ocean', kind: 'sea', level: 0, surf: 0, flow: null, name: 'the open sea', colours: { deep: [0.012, 0.062, 0.12], shallow: [0.08, 0.25, 0.3] },
      bbox: { x0: 0, y0: 0, x1: size, y1: size }, depthAt: () => D, beyond: () => true, deepAll: D,
      fetchKm, hours, openDepth: Infinity, swell }];
    this.mapStyle = 'AT SEA';
    if (A.weather) this.weather = A.weather;
    if (this.rebuildSpatial) this.rebuildSpatial();
    this.atSea = { force, ms, from, hours, fetchKm, swell: A.swell || 'none', size, ships: []          };
    /* (piece 2) ships on it: {cls, x, y (m, the map's; default its middle), heading (compass degrees), speed (kn), cargoT,
       name, team: her side (Big guns: 0 or 1; ships of two sides fight)} each launched as the battle's (hull.ts) */
    if (this.launchShip) for (const o of A.ships || []) {
      const v = this.launchShip(o.cls, { x: o.x != null ? o.x : size / 2, y: o.y != null ? o.y : size / 2, heading: ((o.heading || 0) - 90) * RAD,
        speed: o.speed, cargoT: o.cargoT, name: o.name, team: o.team || 0, jets: o.jets || 0 });
      if (v) this.atSea.ships.push(v.id);
    }
    return r;
  };

  /* A window on the sea is not a fight (as the train's and the circuit's are not) */
  for (const k of ['checkBreakOff', 'checkCulmination', 'aftermathApplies']) {
    const b0 = P[k];
    if (b0) P[k] = function (         ) { if (this.atSea && AS.on) return k === 'aftermathApplies' ? false : undefined; return b0.apply(this, arguments       ); };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
