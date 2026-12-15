/* Watch on wheels. A vehicle, its normal crew and the party in its passenger seats.
   Remember the passengers by soldier id. The list of occupants changes when people board
   and leave, and a soldier's kit and history must follow him even into another vehicle. */
(function(root: any) {
  'use strict';
  const S = root.CinderSim.Simulation;
  const parties = {
    rook: { name: 'Rook', hull: 'guntruck', roles: ['MG', 'RIFLE'] },
    bell: { name: 'Bell', hull: 'utility', roles: ['RIFLE', 'RIFLE', 'SCOUT', 'MEDIC'] }
  } as const;
  type Kind = keyof typeof parties;
  type Place = { x: number; y: number; angle?: number };
  type Party = { kind: Kind; name: string; members: number[]; crew: number[] };
  const known = (kind: string): kind is Kind => Object.hasOwn(parties, kind);
  const kinds = Object.keys(parties);
  S.sandboxKinds.push(...kinds);
  S.adminModel.kinds.push(...kinds);

  /* Make the whole party or none of it. The road space includes room to open the doors.
     Callers, including the course, can try another spot without consuming a name or a seat. */
  function room(sim: any, kind: Kind, p: Place): string | null {
    const a = parties[kind], cls = S.vehicleClasses[a.hull];
    if (!cls || cls.seats !== a.roles.length || !sim.seatSoldier || !sim.crewSoldier ||
        !sim.dismountOccupants || (kind === 'bell' && !sim.manpadsArm)) return 'This section is unavailable.';
    const r = Math.hypot(cls.w, cls.d) / 2 + 1;
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || p.x < r || p.y < r ||
        p.x > sim.map.w - r || p.y > sim.map.h - r || sim.blocked(p.x, p.y, r, true) ||
        sim.vehicles.some((v: any) => !v.editorRemoved && Math.hypot(v.x-p.x, v.y-p.y) < r + Math.hypot(v.w,v.d)/2) ||
        sim.units.some((u: any) => u.alive && !u.editorRemoved && Math.hypot(u.x-p.x, u.y-p.y) < r))
      return 'Choose clear ground for the vehicle and its passengers.';
    return null;
  }

  function place(sim: any, kind: Kind, team: number, p: Place, id: string, behaviour = 'hold'): any {
    const a = parties[kind], v = sim.makeVehicle(team, a.hull, p, id);
    const party: Party = v.airSection = { kind, name: a.name, members: [], crew: [] };
    v.placed = { x: p.x, y: p.y };
    v.squad = (team ? 'RED ' : 'BLUE ') + a.name.toUpperCase() + ' ' + id;
    sim.squads.push({ key: v.squad, team, type: 'SUPPORT', initial: a.roles.length, index: sim.squads.length,
      aggression: 0, flankSign: 1, noMerge: true, placed: v.placed, behavior: behaviour });
    /* Make the crew now, so a field edit and its undo include everyone who arrived. */
    for (const c of v.crew) if (!c.passenger) {
      if (c.unitId == null) sim.crewSoldier(v, c);
      party.crew.push(c.unitId);
    }
    for (const seat of v.occupants) {
      seat.role = a.roles[seat.seat];
      const u = sim.seatSoldier(v, seat);
      u.airParty = id;
      u.sandboxBehavior = behaviour;
      if (kind === 'bell' && seat.seat === 0) sim.manpadsArm(u, 'new', 2);
      party.members.push(u.id);
    }
    sim.dismountOccupants(v, a.name + ' getting out');
    return v;
  }

  /* An edit undone while a door is opening must not put its passengers back in the battle
     a few seconds later. Leave soldiers already outside an erased vehicle on the field. */
  function cancel(sim: any, v: any): void {
    const party: Party = v.airSection;
    if (v.egress) v.egress.queue.length = 0;
    for (const id of [...party.crew, ...party.members]) {
      const u = sim.units[id];
      if (!u || (u.mounted !== v.id && !u.unmanned)) continue;
      if (u.board && sim.wayAbort) sim.wayAbort(u, 'Edit undone');
      if (sim.heat && u.aa) sim.heat.gunners = sim.heat.gunners.filter((i: number) => i !== id);
      u.mounted = null;
      u.embarkedUnit = false;
      u.seat = null;
      u.unmanned = true;
    }
  }
  /* Observer only. Every passenger belongs in exactly one column, even a casualty
     in a seat. A vehicle loss says nothing about the people already outside. */
  function roll(sim: any, v: any) {
    const party: Party = v.airSection;
    let aboard = 0, moving = 0, onFoot = 0, unavailable = 0, left = 0, launches = 0;
    for (const id of party.members) {
      const u = sim.units[id];
      if (u?.aa) launches += u.aa.shots.length;
      if (!u || u.dead || u.incapacitated || u.pw || u.surrendered || u.unmanned ||
          (u.mounted != null ? !S.aboardAble(sim, u) : !u.alive || u.editorRemoved)) {
        unavailable++;
        continue;
      }
      if (u.aa) left += u.aa.tubes;
      if (u.board) moving++;
      else if (u.mounted != null) aboard++;
      else onFoot++;
    }
    return { id: v.id, name: party.name, kind: party.kind, team: v.team, hull: sim.vehicleClass(v).name,
      lost: !!v.destroyed || v.hp <= 0, aboard, moving, onFoot, unavailable, left, launches };
  }

  /* The history of completed flights is bounded. Count the issued ids and flights
     still open instead. A flare, an ended flight and a racer out are independent. */
  function record(sim: any) {
    const H = sim.heat, racers = sim.airRace?.racers || [];
    const launched = H ? H.nextMissile - 1 : 0, flares = H ? H.nextDecoy - 1 : 0;
    const flying = H ? H.missiles.filter((m: any) => !m.end).length : 0;
    const last = H?.done.at(-1);
    return { launched, flying, ended: launched - flying, flares,
      last: last ? { id: last.id, t: last.endAt, end: last.end } : null,
      out: racers.filter((r: any) => r.out).length, finished: racers.filter((r: any) => r.finished != null).length,
      sections: sim.vehicles.filter((v: any) => v.airSection && !v.editorRemoved).map((v: any) => roll(sim, v)) };
  }
  /* An ordinary skirmish with the battle's own drop. The initial positions and
     the aircraft belong to the seed. Restarting it must not need a page callback. */
  function dropSettings() {
    return { mode: 'skirmish', scenario: 'none', compactLayout: '', encounter: null, squads: 4, mapSize: 1200,
      timeOfDay: 'day', airborneHeld: 10, airborneHeldB: 0, watchDrop: true };
  }
  function drop(sim: any) {
    const red = sim.units.filter((u: any) => u.team === 1 && u.alive && !u.editorRemoved && !u.civilian);
    if (!red.length) { sim.log('AIR DEFENCE', 'No red section in the field.'); return; }
    const at = { x: red.reduce((sum: number, u: any) => sum + u.x, 0) / red.length,
      y: red.reduce((sum: number, u: any) => sum + u.y, 0) / red.length };
    const reason = sim.requestDrop(0, at, 10);
    if (reason) sim.log('AIR DEFENCE', reason);
    for (const kind of ['bell', 'rook'] as const) {
      let point: Place | null = null;
      for (const offset of [9, -9, 18, -18]) {
        for (const u of red) {
          const p = { x: u.x + offset, y: u.y };
          if (!room(sim, kind, p)) { point = p; break; }
        }
        if (point) break;
      }
      if (point) place(sim, kind, 1, point, 'drop-' + kind);
      else sim.log('AIR DEFENCE', 'No clear ground for ' + parties[kind].name + '.');
    }
    sim.resetCommandNet?.();
    sim.log('AIR DEFENCE', 'The drop. Open Field Tools for the observer record.');
  }
  const setup = S.prototype.setup;
  S.prototype.setup = function(this: any) {
    const result = setup.apply(this, arguments);
    if (S.settings?.watchDrop && this.mode === 'skirmish') drop(this);
    return result;
  };
  S.airDefence = { known, parties, room, place, cancel, roll, record, dropSettings };
})(globalThis);
