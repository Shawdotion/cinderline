# rust/zcrowd — the infected's body core (Stage 2's Z2; HYBRID H1)

**zcrowd** is the game's first core of its own: the infected's body step over `zrow/1` (HYBRID Appendix A.2) — cell
lists, desire (Weidmann's speed for the density round each body, the horde's drift, easing off at its point), legs,
walls, contacts with one another and with the men (the men pushed back by their share of the mass, listed in
`zc_contacts`), the heading, the 16 m squares, the movers and the groans (STAGE2-PLAN §4.4, D-S2-2, D-S2-16).

- `src/lib.rs`: the column list (z-schema.js's SCHEMA, letter for letter, through `zrow::store!`), the exports
  (`zc_schema_hash`, `zc_version` = `REV` 1, `zc_alloc`, `zc_free`, `zc_bind`, `zc_digest`, the phases `zc_begin(dt)`,
  `zc_step`, `zc_index16`, `zc_movers`, `zc_groans`, and `zc_scratch`, `dm_batch`), and the binding, which sizes every
  scratch buffer from the capacities.
- `src/phases.rs`: z-core.js's `twin()` expression for expression, allocating nothing; with the contacts' Jacobi
  variant (`param.jacobi` > 0; `S.zJacobiModel.k`, 0 until its battery: UPDATE-LIVING-2-Z.md §Z2).
- The twin is the definition: change `z-core.js` or `z-schema.js` first, port here, then `node build-wasm.cjs zcrowd`
  (through the slot lock), which writes `wasm/zcrowd.wasm`, `.json` and `.embed.js`; commit the three with the sources.
  `test-hybrid-stale.cjs` says "twin changed since the core was built" otherwise.
- The proofs: `harness/twin-proof.cjs <tree> zcrowd` (200 states of 30 steps, every column bit-equal after every phase),
  `harness/core-proof.cjs <tree>` (the battles on the twin, on the core, handed over at 20 s and grown from 64 rows: one
  digest), `test-living-2-core.cjs`, `test-hybrid-lint.cjs`.

The column list sits here rather than in `rust/zrow` until H2 links zmind beside it (HYBRID Appendix A.1): moving it then
changes no byte of the store.
