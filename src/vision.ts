/* vision.ts (Vision points 7.99): a vehicle sees from the places its seeing is actually done.

   A vehicle's crew do not look out of one point. The commander has his head out of his hatch, or is down on the
   periscopes round his cupola; the gunner has his eye to a sight whose head stands on the turret roof and looks along
   the gun, narrow and magnified; the driver has a periscope or a vision block at the front of the hull, or a car's driver
   his windscreen; a ring gunner stands at his gun with his head in the open. Until now the battle's line of sight put
   every vehicle's eye 2 m over the ground under its middle (operations.js eyeAt), never reading the hull's own height,
   and the leaves and the grass put it 0.3 m over its roof: over a saloon's own roof, and two eyes for one hull.

   Here each vehicle has its VISION POINTS: each a place in the hull's axes (on the turret, turned with it), a kind
   (KINDS: its field, its glass, whether a man's own eyes look out of it or an optic does), and the station whose man
   uses it. A point is live while its man is at it and able (armor.js stationCrew, crewAble; not climbing in or out),
   and which of a commander's points he is at is where the battle has him (boarding.js crewOutside: stood up in his
   hatch, or down inside). A man's own eyes (a hatch, a ring, an open seat, a cab's glass) are his: placed where crew-look
   places his eye aboard (CL.eyeIn), and seeing as any man's do by how far off the way he is looking a thing is
   (senses.js S.eyeOffAxis; his gaze crew-look's), within the glass of a cab or the block of a periscope he looks through.
   An optic (the gunner's sight, a driver's periscope, a camera) sees its own field along its own line.

   Each point's place is carried into the world through the hull's attitude (gunlay.ts GL.frame: the chassis's
   quaternion and datum), so the eye moves with the hull's pitch and roll. For each thing a vehicle looks at, the
   points that can see that way are tried best first (by the rate their eye builds certainty at) and the first with a
   line to it is the eye that sees it: its rate and range (senses.js vehicleEye), its line (operations.js sight; the
   sight batch keeps a row for each point, sight-lines.js), the leaves, grass and corn along that line (trees.js, sward.js,
   stands.js) and the smoke on it (smoke.ts) all from that one place. The camera through a vehicle's eyes stands at the
   same points (gl-world.js povVehicleEye), so what the player sees through a sight is what the crew see through it.

   Ships and trains keep their eye as it was (a bridge's lookouts and a cab are theirs to come). A class may list points
   of its own (cls.vision: a camera on a mast, a remote weapon station's sight, one day a submarine's periscope head); no
   class does yet. S.visionModel.on is the switch: off, a vehicle looks out of the one point it always did. */
(function (root: any) {
  'use strict';
  const CS = root.CinderSim, DM = root.CinderDMath;
  if (!CS || !CS.Simulation || !DM) return;
  const S = CS.Simulation, P = S.prototype, PI = Math.PI;
  const VEYE = S.vehicleEyeModel, SENSE = S.senseModel;
  if (!VEYE || !SENSE) return;
  const wrap = (a: number) => DM.atan2(DM.sin(a), DM.cos(a));
  const off = (a: number, b: number) => Math.abs(wrap(a - b));

  /* The kinds of place a crew see from. field: half the angle it sees across (rad), round its own line for an optic,
     round the way the man is looking for a man's eyes (a cab's glass and an open hatch let him look round as far as his
     neck and body let him; a periscope only the block his brow is pressed to). mag: its glass's magnification, fovY the
     camera's height of view through it (1.05 rad for an eye, divided by the glass). eye: which of the crew's eyes it is
     (senses.js VEYE: rate and range), and man whether a man's own eyes look out of it. */
  const KINDS: any = {
    hatch: { man: true, field: PI, mag: 1, fovY: 1, eye: 'open', what: 'his head out of his hatch' },
    head: { man: true, field: PI, mag: 1, fovY: 1.05, eye: 'open', what: 'his head out of his hatch' },
    cupola: { man: true, field: 0.6, mag: 1.3, fovY: 0.8, eye: 'shut', what: 'the periscopes round his cupola' },
    sight: { man: false, field: VEYE.sight, mag: 6.5, fovY: 0.16, eye: 'sight', what: 'the sight on the turret roof' },
    block: { man: false, field: VEYE.driver.arc, mag: 1, fovY: 1.05, eye: 'driver', what: 'his periscope at the front of the hull' },
    window: { man: true, field: 1.75, mag: 1, fovY: 1.05, eye: 'open', what: 'through the glass of the cab' },
    open: { man: true, field: PI, mag: 1, fovY: 1.05, eye: 'open', what: 'in an open seat' },
    ring: { man: true, field: PI, mag: 1, fovY: 1.05, eye: 'ring', what: 'stood at his gun' },
    camera: { man: false, field: 0.35, mag: 4, fovY: 0.26, eye: 'camera', what: 'a camera' },
  };
  for (const k in KINDS) KINDS[k].kind = k;
  const VM: any = S.visionModel = {
    on: true, KINDS,
    /* where the optics stand (EST): the gunner's sight head on the turret roof ahead of his hatch, on his side (fractions of
       the turret's length and width, and its height over the roof); the cupola's periscopes over the commander's hatch's
       rim (the drawing's own eye down on them, gl-world.js); a driver's periscope just over the deck at his hatch */
    sightAt: { x: 0.3, y: -0.22, up: 0.12 }, cupolaUp: 0.23, blockUp: 0.05,
    /* the floor of each cab its men sit on (m over the datum; aboard.ts aboardSite, his hips 0.24 m over it and his eye 0.7 m
       over them): a saloon's seat puts a driver's eye some 1.2 m up, a van's 1.6, a lorry's cab over its wheels 2.4 (EST,
       typical eye heights). A class with a cabFloor of its own keeps it, and (To scale 7.153) one whose cab its class
       measures (vehicles.ts MULE_CAB: the Mule, the saloon, the patrol car, the van) sits its men on that cab's seats. */
    cabFloor: { tug: 0.5, lorry: 1.46, truck: 1.46, bowser: 1.46, tender: 1.46, tractor: 1.66, lowloader: 1.66 } as any,
    /* a camera's eye (no man's: what its screen shows, a man watching it) */
    camera: { rate: 1, range: 0.9 },
    stats: { looks: 0, lines: 0, rows: 0, chosen: {} as any },
  };
  const on = () => VM.on === true;
  const rates = (K: any, station: string): any => station === 'Driver' ? VEYE.driver :
    K.eye === 'open' ? VEYE.open : K.eye === 'shut' ? VEYE.shut : K.eye === 'ring' ? VEYE.ring :
    K.eye === 'driver' ? VEYE.driver : K.eye === 'camera' ? VM.camera : SIGHT;
  const SIGHT = { get rate() { return VEYE.sightRate; }, range: 1 };

  /* ---- the points: where each is, who is at it ------------------------------------------------------------------- */
  const OUTL: any[] = [], LE = [0, 0, 0], M = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  /* a point's record, one for each station and kind a vehicle has had, kept so the sight batch can find its row */
  function rec(v: any, station: string, kind: string): any {
    const R = v._vpRec || (v._vpRec = new Map());
    const key = station + ':' + kind;
    let p = R.get(key);
    if (!p) { p = { vpOf: v, station, kind, K: KINDS[kind], c: null, me: null, lx: 0, ly: 0, lz: 0, wx: 0, wy: 0, wz: 0, centre: 0, gaze: NaN, team: v.team }; R.set(key, p); }
    return p;
  }
  /* the man at a station, if he is at it and able to see */
  function manAt(sim: any, v: any, st: string): any {
    const c = sim.stationCrew(v, st);
    return c && sim.crewAble(c) && !c.climb && !c.bed ? c : null;
  }
  function meOf(c: any): any { for (let i = 0; i < OUTL.length; i++) if (OUTL[i].c === c) return OUTL[i]; return null; }
  /* the way the man is looking, in the battle (crew-look.ts c.look: his gaze off the hull's nose), or NaN */
  function gazeOf(sim: any, v: any, c: any): number {
    const St = c && c.look, CL = S.crewLookModel;
    if (!St || !St.gaze || !(CL && CL.on === true)) return NaN;
    return (v.angle || 0) + St.gaze[0];
  }
  function build(sim: any, v: any, list: any[]): any[] | null {
    list.length = 0;
    const cls = sim.vehicleClass ? sim.vehicleClass(v) : null;
    if (!cls || cls.ship || cls.rail || !cls.stations || !sim.stationCrew || !sim.crewAble) return null;
    if (!v.crew || !v.crew.length) return list;
    const BD = S.boardingModel, HA = BD && BD.hatchAt, CL = S.crewLookModel;
    const h = v.h || cls.h || 2.05, w = v.w || cls.w || 4.6, d = v.d || cls.d || 2.6;
    const tz = cls.turretZ ?? (h - 0.45), tw = cls.turretW ?? 2.1, td = cls.turretD ?? 1.7, th = cls.turretH ?? 0.52;
    const turret = (cls.guns || []).length > 0, open = !!(cls.armor && cls.armor.top === 0), wheeled = !!cls.wheeled;
    if (sim.crewOutside) sim.crewOutside(v, OUTL); else OUTL.length = 0;
    const rel = (v.turretAngle ?? v.angle ?? 0) - (v.angle || 0), rc = DM.cos(rel), rs = DM.sin(rel);
    const stations = cls.stations;
    /* a point on the turret (fractions of its length and width, turned with it), on the hull, or a man's own eye */
    const put = (p: any, x: number, y: number, z: number) => { p.lx = x; p.ly = y; p.lz = z; p.onTurret = false; };
    /* (a turret's point is kept in the turret's axes too, tx and ty, so the camera can turn it with the turret as drawn) */
    const onTurret = (p: any, fx: number, fy: number, z: number) => { const lx = fx * tw, ly = fy * td; put(p, lx * rc - ly * rs, lx * rs + ly * rc, z); p.tx = lx; p.ty = ly; p.onTurret = true; };
    const hisEye = (p: any, c: any, me: any) => { if (CL && CL.eyeIn) { CL.eyeIn(sim, v, c, me, LE); put(p, LE[0], LE[1], LE[2]); } else put(p, 0, 0, h + 0.3); };
    const add = (st: string, kind: string, c: any, me: any): any => { const p = rec(v, st, kind); p.c = c; p.me = me; p.team = v.team; list.push(p); return p; };
    /* the commander (and a car's second man): out of his hatch, down on his cupola, in an open seat, or behind glass */
    for (const st of ['Commander', 'Passenger']) {
      if (!stations.includes(st)) continue;
      const c = manAt(sim, v, st);
      if (!c) continue;
      const me = meOf(c);
      if (me && me.how === 'stand') hisEye(add(st, 'hatch', c, me), c, me);
      else if (turret && !open) { const A = HA ? HA.Commander : { x: -0.18, y: 0.18 }; onTurret(add(st, 'cupola', c, me), A.x, A.y, tz + th + VM.cupolaUp); }
      else if (open || (me && me.kind === 'seat')) hisEye(add(st, 'open', c, me), c, me);
      else hisEye(add(st, 'window', c, me), c, me);
    }
    /* the gunner: his sight on the turret (the commander's override where the gunner cannot), or his own eyes at his ring */
    if (stations.includes('Gunner')) {
      const c = manAt(sim, v, 'Gunner') || (turret ? manAt(sim, v, 'Commander') : null);
      if (c) {
        const me = meOf(c);
        if (turret) onTurret(add('Gunner', 'sight', c, me), VM.sightAt.x, VM.sightAt.y, tz + th + VM.sightAt.up);
        else if (me && me.kind === 'ring') hisEye(add('Gunner', 'ring', c, me), c, me);
        else if (open) hisEye(add('Gunner', 'open', c, me), c, me);
      }
    }
    /* the driver: his head out of his hatch, his periscope, or his windscreen (or nothing round him at all) */
    if (stations.includes('Driver')) {
      const c = manAt(sim, v, 'Driver');
      if (c) {
        const me = meOf(c);
        if (me && me.how === 'head') hisEye(add('Driver', 'head', c, me), c, me);
        else if (open || cls.bike || (me && me.kind === 'seat')) hisEye(add('Driver', 'open', c, me), c, me);
        else if (!wheeled || turret) {
          const p = add('Driver', 'block', c, me);
          if (!wheeled) { const A = BD && BD.hatchOf ? BD.hatchOf(cls, 'Driver') : HA ? HA.Driver : { x: 0.36, y: -0.2 }; put(p, A.x * w, A.y * d, tz + VM.blockUp); }
          else { const sa = BD && BD.seatAt ? BD.seatAt(cls, 'Driver', w, d) : [w * 0.5 - 1.15, d * 0.22]; put(p, sa[0], sa[1], tz + VM.blockUp); }
        } else hisEye(add('Driver', 'window', c, me), c, me);
      }
    }
    /* a class's own (a camera on a mast, a remote sight): {station, kind, at: [x, y, z], turret, bearing off its line} */
    if (Array.isArray(cls.vision)) for (const q of cls.vision) {
      const c = manAt(sim, v, q.station);
      if (!c || !KINDS[q.kind]) continue;
      const p = add(q.station, q.kind, c, null);
      if (q.turret) { const lx = q.at[0], ly = q.at[1]; put(p, lx * rc - ly * rs, lx * rs + ly * rc, q.at[2]); p.tx = lx; p.ty = ly; p.onTurret = true; } else put(p, q.at[0], q.at[1], q.at[2]);
      p.bearing = q.bearing || 0;
    }
    /* into the world, through the hull's attitude; and each field's line */
    const GL = S.gunLayModel, z0 = GL && GL.frame ? GL.frame(sim, v, M) : (() => { const a = v.angle || 0, cs = DM.cos(a), sn = DM.sin(a); M[0] = cs; M[1] = -sn; M[2] = 0; M[3] = sn; M[4] = cs; M[5] = 0; M[6] = 0; M[7] = 0; M[8] = 1; return (sim.heightAt ? sim.heightAt(v.x, v.y) : 0) || 0; })();
    const hull = v.angle || 0, gun = v.turretAngle ?? hull;
    for (const p of list) {
      p.wx = v.x + M[0] * p.lx + M[1] * p.ly + M[2] * p.lz;
      p.wy = v.y + M[3] * p.lx + M[4] * p.ly + M[5] * p.lz;
      p.wz = z0 + M[6] * p.lx + M[7] * p.ly + M[8] * p.lz;
      p.centre = p.kind === 'sight' ? gun : p.kind === 'camera' ? (p.onTurret ? gun : hull) + (p.bearing || 0) : hull;
      p.gaze = p.K.man ? gazeOf(sim, v, p.c) : NaN;
      /* a man whose gaze the battle does not have looks along his work: the gun he stands at, the turret he commands, the way ahead */
      if (p.K.man && p.gaze !== p.gaze) {
        const m = p.me && p.me.mount;
        p.gaze = m && m.bearing != null ? m.bearing : p.station === 'Commander' && v.watch && sim.time < (v.watch.until || 0) ? v.watch.a : p.station === 'Commander' && turret ? gun : hull;
      }
    }
    return list;
  }
  /* The vehicle's points this tick (worked out the first time they are asked for in it), or null where it has none (a
     ship, a train, a class without stations: the one eye of before). */
  P.visionPoints = function (this: any, v: any): any[] | null {
    if (!on() || !v || !v.vehicle) return null;
    if (v._vpT === this.tick && v._vpAt === this.time) return v._vpList;
    v._vpT = this.tick; v._vpAt = this.time;
    return v._vpList = build(this, v, v._vpL || (v._vpL = []));
  };
  /* The rows the sight batch keeps for a vehicle: one for each of its points (sight-lines.js). */
  P.visionRows = function (this: any, v: any): any[] | null {
    const L = this.visionPoints(v);
    if (L) VM.stats.rows += L.length;
    return L;
  };

  /* ---- how well a point sees a thing ------------------------------------------------------------------------------ */
  const SH = { rate: 0, range: 0 };
  /* rate and range of point p for b at bearing B from the hull, into o; false where it cannot see that way */
  function weigh(sim: any, v: any, p: any, b: any, B: number, o: any): boolean {
    const K = p.K, R = rates(K, p.station);
    if (!K.man) { if (!(off(B, p.centre) < K.field)) return false; o.rate = R.rate; o.range = R.range; return o.rate > 0; }
    /* a cab's glass: what is behind it is behind the cab */
    if (p.kind === 'window' && !(off(B, v.angle || 0) <= K.field)) return false;
    const e = off(B, p.gaze);
    /* a periscope: the block he is looking through */
    if (p.kind === 'cupola' && !(e <= K.field)) return false;
    if (e <= SENSE.fovea) { o.rate = R.rate; o.range = R.range; return o.rate > 0; }
    if (!S.eyeOffAxis(sim, b, e, false, SH, soldierAt(sim, p.c))) return false;
    o.rate = R.rate * SH.rate; o.range = R.range * SH.range;
    return o.rate > 0;
  }
  /* the line from point p to b: the batch's answer where it was worked out for this look (sight-lines.js), else looked
     along here, as operations.js sight would (1 seen, 2 seen by his leaning head, 0 not) */
  const SRC = { x: 0, y: 0, z: 0 }, TGT = { x: 0, y: 0, z: 0 };
  function lineOf(sim: any, v: any, p: any, b: any): number {
    const L = sim._sightLines;
    if (L && sim._perceiver === v) {
      if (!L.answers && L.pending && sim.waitSightBatch) sim.waitSightBatch(L);
      if (L.answers) { const r = L.li.get(p); if (r !== undefined) { const x = S.sightRowAnswer(sim, L, r * L.nT, b); if (x >= 0) return x; } }
    }
    VM.stats.lines++;
    SRC.x = p.wx; SRC.y = p.wy; SRC.z = p.wz;
    sim.lookPoint(b, TGT);
    if (!sim.losBlocked(SRC, TGT, v, b)) return 1;
    if (b.vehicle || !b.lean && !(sim.headOver && sim.headOver(b))) return 0;   // (Quarters 7.424) his head over the top of something
    if (b.lean) sim.leanPoint(b, TGT); else sim.eyeAt(b, TGT);
    return sim.losBlocked(SRC, TGT, v, b) ? 0 : 2;
  }
  /* Which of v's points sees b: those that can see that way, best first, the first with a line to b. Kept on v (_vp, its
     line _vpCode, for b at this tick) for the look that asked: its eye, its rate and range. */
  const CAND: any[] = [], CR: number[] = [], CG: number[] = [], W = { rate: 0, range: 0 };
  P.visionChoose = function (this: any, v: any, b: any): any {
    const L = this.visionPoints(v);
    if (!L) return null;
    VM.stats.looks++;
    const B = DM.atan2(b.y - v.y, b.x - v.x);
    CAND.length = 0; CR.length = 0; CG.length = 0;
    for (const p of L) {
      if (!weigh(this, v, p, b, B, W)) continue;
      /* best first: the rate its eye builds certainty at (a tie in the order the points were laid out) */
      let i = CAND.length;
      CAND.push(p); CR.push(W.rate); CG.push(W.range);
      while (i > 0 && CR[i - 1] < CR[i]) { const t = CAND[i]; CAND[i] = CAND[i - 1]; CAND[i - 1] = t; const r = CR[i]; CR[i] = CR[i - 1]; CR[i - 1] = r; const g = CG[i]; CG[i] = CG[i - 1]; CG[i - 1] = g; i--; }
    }
    let k = -1, code = 0;
    for (let i = 0; i < CAND.length; i++) { const x = lineOf(this, v, CAND[i], b); if (x > 0) { k = i; code = x; break; } }
    if (k < 0 && CAND.length) k = 0;
    v._vp = k >= 0 ? CAND[k] : null; v._vpFor = b; v._vpCode = code; v._vpTick = this.tick; v._vpWhen = this.time;
    v._vpRate = k >= 0 ? CR[k] : 0; v._vpRange = k >= 0 ? CG[k] : 0;
    if (v._vp) { const C = VM.stats.chosen; C[v._vp.kind] = (C[v._vp.kind] || 0) + 1; }
    return v._vp;
  };
  const fresh = (sim: any, v: any, b: any) => v._vpFor === b && v._vpTick === sim.tick && v._vpWhen === sim.time;
  /* senses.js vehicleEye: the rate and range of the point that sees b (nothing where none can), or null where v has no points */
  P.visionEye = function (this: any, v: any, b: any, E: any): any {
    if (!on() || !this.visionPoints(v)) return null;
    this.visionChoose(v, b);
    E.rate = v._vpRate; E.range = v._vpRange;
    return E;
  };
  /* (Wheels and tracks 7.344) THE GLASS OF THE POINT THAT SEES. A gunner's sight on a turret roof, and a camera, are glass,
     and each was weighed as a man's bare eye: the sight's 6.5 magnifications drew the view shown through it (fovY) and
     reached no further than the eye of a man without one, 600 m to a man standing in the open and 330 m to one lying down,
     where a rifleman's four-power sight carried his eye four times as far (attach.ts glassOf). Over a skirmish of a
     kilometre, start line to start line, no hull of either side saw anything in five battles. The same glass now, by the
     same rule (weapons.js perceive reads it as it reads a man's): the point's power both to find and to hold (it has the
     one), its finding share half the eye's rate times the share of the eye's searching arc its true field covers (attach.ts
     glassFor), held from a quarter sure. A point a man's own eyes look out of (a hatch, a ring, a cab, a periscope's block)
     keeps the eye it has. */
  /* (As dark as it is 7.421) WHAT IT SEES BY IN THE DARK. A fighting vehicle's gunner's sight has a thermal channel (vehicles.ts
     night: 'heat'): the dark is nothing to it, and it is why a tank owns the night. A man at a hatch, a ring or a window sees
     as he would on foot, by his goggles if he has them down. Glass without either is a day sight: it magnifies, and wants
     light. 'heat', 'tube', or null for the bare eye. */
  P.nightEye = function (this: any, v: any, b: any): string | null {
    if (!on() || !v || !fresh(this, v, b)) return null;
    const p = v._vp, K = p && p.K;
    if (!K) return null;
    if (!K.man) return p.kind === 'sight' || p.kind === 'camera' ? (this.vehicleClass ? this.vehicleClass(v).night || null : null) : null;
    const u = soldierAt(this, p.c);
    return u && this.gogglesOn && this.gogglesOn(u) ? 'tube' : null;
  };
  const GLASS_OF = new Map<any, any>();
  P.pointGlass = function (this: any, v: any, b: any): any {
    if (!on() || !v || !fresh(this, v, b)) return null;
    const K = v._vp && v._vp.K;
    if (!K) return null;
    /* (Through the glass 7.345) a man's own eyes: his binoculars, where he can use them (seatGlass below) */
    if (K.man) return manGlass(this, v, v._vp.kind, v._vp.station, v._vp.c);
    if (!(K.mag > 1)) return null;
    const o = opticsOf(this, v);
    let byOptics = GLASS_OF.get(K);
    if (byOptics === undefined) GLASS_OF.set(K, byOptics = new Map());
    let g = byOptics.get(o);
    if (g === undefined) {
      /* its glass times the class's own optics, and a field narrower by as much (more magnification, less of the field) */
      const AG = S.attachModel && S.attachModel.glass, arc = 2 * ((S.senseModel && S.senseModel.fovea) || 0.35), M = K.mag * o;
      g = { Ms: M, Mh: M, search: (AG ? AG.share : 0.5) * Math.min(1, (K.fovY || 1.05 / K.mag) / o / arc), held: AG ? AG.held : 0.25 };
      byOptics.set(o, g);
    }
    return g;
  };
  /* (Wheels and tracks 7.344) A CLASS'S OWN OPTICS. The reconnaissance vehicle's class says optics are what it is for
     (vehicles.js recce: sight 1.5, "half again the range of anything else here") and nothing read it; its sight is now the
     turret sight's glass times that. A man's own eye at a point is not changed by it. */
  function opticsOf(sim: any, v: any): number { return (sim.vehicleClass ? sim.vehicleClass(v).sight : 0) || 1; }
  /* (Through the glass 7.345) A MAN'S OWN GLASS AT HIS POINT. A man whose own eyes look out of his point (his head out of a
     hatch, at his ring, in an open seat, behind a cab's glass) looks through his binoculars from it as he would on foot
     (attach.ts binosGlass): while the hull is halted (a pair held to the eyes on a moving hull shakes too much to find
     anything with: EST, as a man on foot puts his sight down on the move), while his hands are free (not on his gun, which
     has fired in the last two seconds; not driving; not tending a man) and never in night goggles. Not through a cupola's
     periscopes or a driver's block, which his brow is pressed to. The same rule for a gun on a mount, which its gunner
     looks along with his own eyes (mountGlass): one man, one pair, whichever look asks. */
  const OWN: any = { hatch: true, head: true, ring: true, open: true, window: true };
  /* seconds since his gun fired that his hands are still on it (crewmen.js onGun's two), and the speed (km/h, the
     chassis's) under which a hull is halted (crewmen.js moving's three) */
  const HANDS = VM.hands = { onGun: 2, halted: 3 };
  function halted(v: any): boolean { return v.chd ? Math.abs(v.chd.kmh) <= HANDS.halted : !(v.path && v.path.length); }
  function onHisGun(sim: any, v: any, st: string): boolean {
    for (const m of v.mounts || []) if (m.station === st && sim.time - (m.shotAt ?? -99) < HANDS.onGun) return true;
    return st === 'Gunner' && sim.time - (v.shotAt ?? -99) < HANDS.onGun;
  }
  const soldierAt = (sim: any, c: any): any => c && c.unitId != null && sim.unitById ? sim.unitById(c.unitId) : null;
  function manGlass(sim: any, v: any, kind: string | null, st: string, c: any): any {
    if (!kind || !OWN[kind] || st === 'Driver' || !sim.binosGlass || !c || c.aid) return null;
    if (!halted(v) || onHisGun(sim, v, st)) return null;
    const u = soldierAt(sim, c);
    if (!u) return null;
    if (sim.isDark && sim.isDark() && (sim.gogglesOn ? sim.gogglesOn(u) : u.nightSight)) return null;
    return sim.binosGlass(u);
  }
  P.seatGlass = function (this: any, v: any, p: any): any { return p ? manGlass(this, v, p.kind, p.station, p.c) : null; };
  /* ...and the glass a gun on a mount is looked along with on its own look (mounts.js): its gunner's, as at his ring; a coaxial
     gun is laid through the turret's sight, and has none of a man's */
  P.mountGlass = function (this: any, m: any): any {
    if (!on() || !m || !m.exposed || m.host == null || !this.stationCrew || !this.crewAble) return null;
    let v = null;
    for (const x of this.vehicles || []) if (x.id === m.host) { v = x; break; }
    if (!v) return null;
    return manGlass(this, v, 'ring', m.station, manAt(this, v, m.station));
  };
  /* the power of the pair the man at a point carries, used or not (1 for none): what the crew can see from a halt */
  function carried(sim: any, p: any): number {
    if (!OWN[p.kind] || p.station === 'Driver' || !sim.binosOf) return 1;
    const u = soldierAt(sim, p.c), o = u ? sim.binosOf(u) : null;
    return o ? o.mag[0] : 1;
  }
  /* (Wheels and tracks 7.344) THE FURTHEST A HULL'S EYES REACH, as a multiple of a bare eye's: of its points, the best of each
     one's range (its eye's: rates) times its glass (with the class's optics). What a crew plans by when it picks a place to
     fight from and reckons what can reach it (ai-vehicles.js vehicleReach, gunReach); what it sees is still chosen point by
     point, man by man. With its gunner gone from his sight the hull's reach is its men's eyes. (Through the glass 7.345) A
     man's own eyes reach as far as the pair he carries takes them from a halt. */
  P.hullEyeReach = function (this: any, v: any): number {
    const L = this.visionPoints(v);
    if (!L || !L.length) return 1;
    const o = opticsOf(this, v);
    let best = 0;
    for (const p of L) { const R = rates(p.K, p.station); best = Math.max(best, (R.range || 1) * (p.K.man ? Math.max(p.K.mag || 1, carried(this, p)) : (p.K.mag || 1) * o)); }
    return best || 1;
  };
  /* operations.js sight: the chosen point's line to b (chosen now if the look did not choose it), or undefined where v has no points */
  P.visionSight = function (this: any, v: any, b: any): number | undefined {
    if (!on() || !this.visionPoints(v)) return undefined;
    if (!fresh(this, v, b)) this.visionChoose(v, b);
    return v._vp ? v._vpCode : 0;
  };
  /* ...and after it: outside a look of its own, the vehicle is left looking out of its first point again */
  P.visionLeave = function (this: any, v: any): void { if (this._vpIn !== v) v._vp = null; };
  /* operations.js eyeAt (and the leaves, the grass and the corn): the eye of the point v is looking out of, or its first;
     false where it has none */
  P.visionEyeAt = function (this: any, v: any, o: any): boolean {
    if (!on()) return false;
    const L = this.visionPoints(v);
    if (!L) return false;
    const p = v._vp && L.indexOf(v._vp) >= 0 ? v._vp : L[0];
    if (!p) return false;
    o.x = p.wx; o.y = p.wy; o.z = p.wz;
    return true;
  };
  /* A vehicle's look (weapons.js perceive): the point chosen for each man it looks at stays its eye through the rest of
     that man's look (the leaves, the grass, the smoke), and is let go when the look is done. */
  const basePerceive = P.perceive;
  if (basePerceive) P.perceive = function (this: any, u: any): any {
    if (!u || !u.vehicle || !on()) return basePerceive.call(this, u);
    const was = this._vpIn; this._vpIn = u;
    try { return basePerceive.call(this, u); } finally { this._vpIn = was; u._vp = null; }
  };
  /* The camera through a vehicle's eyes (gl-world.js povVehicleEye): the point of a view, in the hull's axes, or null.
     mode 'commander', 'gunner' or 'driver'. */
  P.visionPov = function (this: any, v: any, mode: string): any {
    const L = this.visionPoints(v);
    if (!L) return null;
    const want = mode === 'gunner' ? ['Gunner'] : mode === 'driver' ? ['Driver'] : ['Commander', 'Passenger', 'Gunner'];
    for (const st of want) for (const p of L) if (p.station === st && (mode !== 'gunner' || p.kind === 'sight' || p.kind === 'camera')) return p;
    return null;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
