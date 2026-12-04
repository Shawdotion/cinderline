/* GENERATED from src/you.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* you.ts (The command room 7.9.6): you, walking a place as yourself.

   The base, the depot and the Wing could be looked at from the map, flown round by the free camera (through walls,
   up through roofs), or seen through somebody else's eyes, and the only way to walk one was to take one of the staff
   by the hand and leave his work undone. Now the player has a man of his own: a name and a body kept from visit to
   visit (physique.js draws a body from a person's portrait key, and his is his own), out of fighting order as the staff
   are. He is put on the ground (places.js placeYou) and taken in first person (pov-control.js), so he walks as anybody
   walks: the walls, the desks and the doors are the battle's own, and the staff go round him.

     YOU (the place bar)    you, where the map is looking; again, back into your own eyes wherever you were left
     SHIFT + YOU            your name
     W A S D, SHIFT, C, Z   walk, run, crouch, lie down (the hands' own keys)
     V                      over your shoulder and back (at a place only: in a fight the eye stays in the head)
     E                      use what is in front of you: the plot table in the ops room (ops-room.ts)
     F                      let go: you stand where you are left
     ESC                    the map

   Presentation and input only, as possession is: what he does at a place is never written back to the campaign. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;

  const KEY = 'cinderline.you';
                                                             

  /* Kept in the browser: who you are is the player's, not a campaign's. */
  function load()       {
    let r      = null;
    try { r = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { r = null; }
    if (!r || typeof r !== 'object' || !Number.isFinite(r.seed)) r = { name: '', rank: 'Maj', seed: (Math.random() * 4294967296) >>> 0 };
    return { name: typeof r.name === 'string' ? r.name.slice(0, 40) : '', rank: typeof r.rank === 'string' ? r.rank.slice(0, 12) : 'Maj', seed: r.seed >>> 0 };
  }
  function save(r      )       { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) { /* a private window: you are new each time */ } }

  /* Where the map is looking, on ground a man can stand on, and the way the screen looks. */
  function underTheView(sim     )                            {
    if (typeof unproject !== 'function' || typeof W === 'undefined') return { at: null, face: -Math.PI / 2 };
    const c = unproject(W / 2, H * 0.49), up = unproject(W / 2, H * 0.49 - 100);
    const at = sim.standable ? sim.standable(c) : c;
    return { at, face: Math.atan2(up.y - c.y, up.x - c.x) };
  }

  /* You, at the place on the field: made if you are not there yet, and taken. `at` and `face` put you somewhere in
     particular (the ops room's door); without them you are where the map is looking, or where you were left. */
  function walk(at      , face         )      {
    const sim = root.sim;
    if (!sim || !sim.place || !sim.placeYou) return null;
    const rec = load();
    const there = sim.place.you != null ? sim.unitById(sim.place.you) : null;
    let u = there && there.alive ? there : null;
    if (!u) {
      const v = at ? { at, face: face ?? -Math.PI / 2 } : underTheView(sim);
      u = sim.placeYou(rec, v.at, v.face);
      if (!u) return null;
    } else if (at) {
      u.x = at.x; u.y = at.y; u.path = [];
      if (Number.isFinite(face)) { u.angle = u.facing = u.head = face ; u.routine.face = face; }
    }
    /* The first time, the name the battle's own names gave him is kept as yours. */
    const person = sim.ensurePerson ? sim.ensurePerson(u) : null;
    if (!rec.name && person && person.name) { rec.name = person.name; save(rec); }
    if (root.CinderFreeCam && root.CinderFreeCam.active()) root.CinderFreeCam.exit();
    if (root.CinderPOVControl && root.CinderPOVControl.active()) root.CinderPOVControl.letGo(true);
    if (!root.CinderPOV || !root.CinderPOVControl) return u;
    root.CinderPOV.enter(u);
    root.CinderPOVControl.take(u);
    root.CinderPOVControl.note('You: ' + (rec.rank ? rec.rank + ' ' : '') + (rec.name || person && person.name || '') + '. Click to take the mouse.', 4000);
    return u;
  }

  function rename()       {
    const rec = load();
    const n = typeof prompt === 'function' ? prompt('Your name', rec.name) : null;
    if (n == null) return;
    rec.name = String(n).trim().slice(0, 40);
    save(rec);
    const sim = root.sim, u = sim && sim.place && sim.place.you != null ? sim.unitById(sim.place.you) : null;
    if (u && sim.ensurePerson && rec.name) sim.ensurePerson(u).name = rec.name;
  }

  root.CinderYou = { walk, rename, record: load, save, here: () => { const s = root.sim; return s && s.place && s.place.you != null ? s.unitById(s.place.you) : null; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
