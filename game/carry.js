/* GENERATED from src/carry.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* carry.ts (The muster 7.25): what a man is, that goes with him from one battle to the next.

   A battle makes its men when it is raised. A man who leaves one battle for another (through a window of the world, or
   out of the base's gate towards a fight a distance away) is therefore made again where he arrives, and the man made
   there is a stranger under his name unless something says who he was. This is the kit that says it:

     S.carryModel            the lists: which of a man's fields are his and go with him, and which are left and why
     S.carrySnap(u, opts)    a record of him, taken in the battle he is leaving: plain data and nothing else, so it can
                             be kept in a campaign, saved, and read long after that battle is gone
     S.carryPut(sim, u, c)   that record put onto the man a new battle has made for him

   The kit was The world 7.22's, in world-walk.ts, and carried a man from one window of the war's ground to the next.
   It is the battle's now, because the muster needs the same thing and there is to be one of it: the walk uses this one
   and keeps only what is the walk's own (where a man is in the world, where his visit was sending him).

   THE RULE OF THE LISTS. A field goes with a man if it is his body, what is wrong with it, who he is, what he carries
   and how much of it is left, or how he stands. A field stays behind if it points into the battle he was in (a man's
   number there, a seat, an item on its ground, a station of its place), if the battle he goes into gives it afresh (his
   section, his rank in it, the radio its command net hands to a leader), or if it is worked out again from what is
   carried. `left` names the ones that look like a man's own and are left on purpose, with the reason; every other
   field is what he was doing in that battle (his aim, his path, his cover, his orders) and is the battle's.

   WHO HE IS is the heart of it. A battle keys a man's talent, his body and his heart by his person: the person's own
   key (portraitKey, where a campaign or a place keeps one) or else the name his dice were dealt under and the id that
   battle gave him (talent.js, physique.js, heart.js). The same name in another battle is another id and so another
   man. So the person goes whole, id and all, and with it his body as it was measured and his heart.

   THE CLOCK. Wounds, pain relief and a stoppage are stamped with the clock of the battle they happened in. The record
   keeps that clock's reading (c.t). Put into a battle whose clock reads otherwise, each stamp in the fields named in
   `clock` is moved by the difference, so that a wound forty seconds old is still forty seconds old. Time that passed
   for him off any map is the caller's to say: add it to c.t before the record is put. A caller that sets the new
   battle's clock on from the old one (the walk does) says so with opts.sameClock and nothing is moved.

   Determinism: nothing here draws a number. Not carried, and said so that nobody takes it for finished: a man's seat
   in a vehicle, anything he was carrying or dragging, and a long gun he had put down (the record says it is down, on
   ground he has left). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM) return;
  const S = SIM.Simulation;

  const MODEL = {
    /* Copied as values. The first two lines are The world 7.22's list, in its order (the order they are put in is the
       order they were always put in). */
    plain: ['hp', 'morale', 'fatigue', 'rounds', 'reserveRounds', 'medical', 'charges', 'smokeCharges', 'radioBattery', 'grenades', 'kills', 'bpm',
      'weapon', 'weaponId', 'ammoState', 'activeSlot', 'posture', 'stanceOrder', 'pace', 'paceOrder', 'intent', 'alive', 'dead', 'incapacitated', 'resting', 'visitJob',
      /* (The muster 7.25) his trade; the roster's record of him; whether he has a firearm at all and what he fights
         with if not; the helmet and the night sight he was issued; the state of the weapon in his hands; whether a
         medic has his bleeding in hand; what his armour has taken */
      'role', 'campaignId', 'noFirearm', 'meleeArm', 'headgear', 'nightSight', 'fouling', 'barrelHeat', 'primaryBroken', 'bayonetFixed', 'stabilised',
      'armourStops', 'armourDefeated'],
    /* Copied whole, each a thing of his own with nothing of the battle in it. The first line is The world 7.22's. */
    whole: ['wounds', 'injury', 'vitals', 'magazines', 'spareMagazines', 'sidearm', 'grenadeLoad', 'armour',
      /* (The muster 7.25) who he is; his body; his heart; the long gun on his back while his pistol is in his hand;
         his knife, spade, dressings and tourniquets; a stoppage he has not yet cleared */
      'person', 'physique', '_heart', 'primaryWeapon', 'kit', 'stoppage'],
    /* The fields of `whole` that hold live readings of the battle's clock (see THE CLOCK), each with the names of its
       stamps that the battle's usual naming (STAMP, below) does not catch. A person's journal and an armour's history
       are stamped too, but they are history of the battle they happened in and stay as written. */
    clock: { wounds: [], injury: ['from'], sidearm: [], primaryWeapon: [], stoppage: [], kit: ['dropSeen'] }                            ,
    /* Left on purpose. */
    left: [
      { why: 'his section and his place in it are the new battle\'s to give (its squads, its command net: ai-net.js); the record says what he was, in who', fields: ['squad', 'squadType', 'fireteam', 'tacticalRole', 'rank', 'commandRole', 'radio', 'faction', 'team'] },
      { why: 'his row among the people of the place he left, and that place\'s routine for him (who.pid says which row)', fields: ['placePid', 'routine'] },
      { why: 'points into the battle he was in: a seat, a man, a wound in hand, an item on its ground, its record of the field', fields: ['mounted', 'seat', 'embarkedUnit', 'aboardHost', 'carried', 'dragging', 'draggedBy', 'treating', 'selfCare', 'melee', 'impactHistory', 'lastHit', 'lastImpulse', 'lastDamageSource', 'armourLog', 'downAt', 'downReason', 'downAtPlace'] },
      { why: 'his arms in the store of the place he left (life.js): they are in its rack, not on him', fields: ['lifeArms'] },
      { why: 'issued to a section by the battle it is in (its army\'s issue, its air guard, its drones, its landing)', fields: ['kitIssued', 'kitRoll', 'flareKit', 'thermalPoncho', 'droneGun', 'droneDetector', 'droneShotgun', 'jammer', 'bangalores'] },
      { why: 'the campaign\'s, written from the roster when it fields him (campaign-battle.js)', fields: ['campaignSection', 'cohesion', 'officerStyle', 'commanderId', 'isCommander', 'veteranScars'] },
      { why: 'worked out again, each step or when first asked, from what is carried', fields: ['bleedUncontrolled', 'bpmWork', 'bpmPeak', 'bpmWhy', '_lcap', '_fatWas'] },
      { why: 'the battle\'s dice for the man with his number in it', fields: ['_dice'] },
      { why: 'of the moment in the battle he left: the fire on him, the selector, the torch', fields: ['suppression', 'fireMode', 'fireBurst', 'torch'] },
      { why: 'NOT LOOKED INTO (they may be a man\'s own): cold and infection in the town\'s modes, what he has been taught, his ears and eyes after a blast', fields: ['exposure', 'lessons', 'lessonLog', 'ear', 'blind', 'deafUntil'] }
    ],
    /* what would not copy, by field: anything here is a fault in the lists (a field that points at the battle) */
    lost: {}                          
  };
  S.carryModel = MODEL;

  const copy = (v     ) => JSON.parse(JSON.stringify(v));
  /* A key that names a reading of the clock, by the names the battle gives them: time, at, since, until, or ending
     At, Until, Since. Nought and below are how the battle writes "never", and are left as they are. */
  const STAMP = /^(time|at|since|until)$|(At|Until|Since)$/;
  function reclock(o     , by        , also          )       {
    for (const k in o) {
      const v = o[k];
      if (v && typeof v === 'object') reclock(v, by, also);
      else if (typeof v === 'number' && v > 0 && Number.isFinite(v) && (STAMP.test(k) || also.includes(k))) o[k] = v + by;
    }
  }

  /* A record of a man. opts.sim is the battle he is in (its clock is kept with the record), or opts.time its clock. */
  S.carrySnap = function (u     , opts      )      {
    if (!u || u.vehicle) return null;
    const sim = opts && opts.sim, p = u.person || null;
    /* (the long gun is his weapon even while his pistol is in his hand: combat-options.js parks it in primaryWeapon) */
    const long = u.activeSlot === 'secondary' && u.primaryWeapon ? u.primaryWeapon : u;
    const c      = { v: 1, t: sim && Number.isFinite(sim.time) ? sim.time : opts && Number.isFinite(opts.time) ? opts.time : null,
      who: { name: p ? p.name : null, nameKey: p && p.nameKey != null ? p.nameKey : null, portraitKey: p && p.portraitKey != null ? p.portraitKey : null,
        campaignId: u.campaignId != null ? u.campaignId : p && p.campaignId != null ? p.campaignId : null, pid: u.placePid != null ? u.placePid : null,
        team: u.team, faction: u.faction != null ? u.faction : null, role: u.role != null ? u.role : long.weapon, weapon: long.weapon, weaponId: long.weaponId != null ? long.weaponId : null,
        squad: u.squad != null ? u.squad : null, rank: u.rank != null ? u.rank : null },
      f: {} };
    const f = c.f;
    for (const k of MODEL.plain) if (u[k] !== undefined) f[k] = u[k];
    for (const k of MODEL.whole) if (u[k] != null) {
      /* (his body is kept against the person it is of, physique.js bodyOf: that person is carried once, as himself) */
      const v = k === 'physique' && u[k]._p !== undefined ? { ...u[k], _p: undefined } : u[k];
      try { f[k] = copy(v); } catch (e) { MODEL.lost[k] = (MODEL.lost[k] || 0) + 1; }
    }
    /* The three places where a thing of his own held a number of the battle he was in. His mate there is not his mate
       here (people.js pairs him again); the men he watched fall he still watched fall, but they are nobody here
       (breaking.js counts them; people.js must not take a man of the new battle for one of them); and a gun he put
       down is down on ground he has left. */
    if (f.person) { f.person.buddyId = null; if (Array.isArray(f.person.observedLosses)) f.person.observedLosses = f.person.observedLosses.map((id     ) => (typeof id === 'number' ? 'elsewhere:' + id : id)); }
    if (f.kit) { if (f.kit.longDown != null) f.kit.longDown = -1; if (f.kit.pistolDown != null) f.kit.pistolDown = -1; }
    return c;
  };

  /* Put a record onto the man a battle has made for him. Only what the record holds is written: a record of the walk
     from before this kit (fields only, no clock) goes on exactly as it always did. */
  S.carryPut = function (sim     , u     , c     , opts      )          {
    if (!u || !c || !c.f) return false;
    const f = c.f, by = (opts && opts.sameClock) || c.t == null || !sim || !Number.isFinite(sim.time) ? 0 : sim.time - c.t;
    for (const k in f) {
      if (!MODEL.whole.includes(k)) { u[k] = f[k]; continue; }
      const v = copy(f[k]);
      if (by && MODEL.clock[k]) reclock(v, by, MODEL.clock[k]);
      u[k] = v;
    }
    /* Who he is came with him, so the body and the heart the battle worked out for the man it made are not his: his
       own are put (the body against his person, as bodyOf keeps it), or cleared to be worked out from his person. */
    if (f.person) {
      if (f.physique) u.physique._p = u.person; else u.physique = undefined;
      if (!f._heart) u._heart = undefined;
    }
    return true;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
