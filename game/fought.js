/* GENERATED from src/fought.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* fought.ts (Already fought 7.402): a battle fought beforehand, kept in a file, and played again at full speed.

   Fighting is what a large battle costs. 868 men on a kilometre: 82 ms to fight a step and 33 to tell the page of it, where
   a step is 33 ms of battle; to draw the 257 of them in view, 10 ms. So a battle a machine cannot fight as fast as it
   happens, it can still show as fast as it happens, if the fighting was done before.

   ONE WORLD. This is not a film and not a second battle. The page builds the very battle that was fought, from its seed
   and its settings, as it does for one fought in a worker (ghost.ts), and never steps it: what changed in each step is
   read from the file and laid on it. So every man is the battle's own man, with his kit, his wounds and his name, and
   everything on the page that draws, hears, follows or asks about a man works as it does on a battle being fought.

   THE FILE. A change stream as the worker sends it (ghostDiff) is 137 MB a minute at 868 men, packed. Two things bring it
   to a hundredth of that:

     What moves, moves nearly in straight lines. A man's place, his heading, his stride, his breath are numbers that
     change every step, and between one change of mind and the next they change evenly. Each is kept as the ends of
     straight lines (a track of knots), each line drawn as long as it can be while no step of it strays from what the
     battle did by more than a set amount: 4 mm for a man's place (CURVES below). A corridor that wide is laid around the
     line and narrowed by every step it passes; when no line fits any longer, a knot is set and a new one begins. One pass,
     no looking back, and the error is a promise, not an average.

     Everything else changes at moments. A posture, an aim, a wound, a word: each is kept at the step it changed in.

   Rounds, cases, flashes and stains come and go in lists whose places shift as others end, so each is kept by a number of
   its own from its making to its end (SWARMS), and moves on tracks like a man.

   A file is parts of eight seconds, each readable on what came before it, in the order they were fought: it can be played
   while it is still arriving, or while it is still being fought. What the page draws and hears is one layer (picture);
   what only a man's card and the panels ask of him (what he thinks, knows and remembers) is another (minds), after it in
   the file, so it may be left out or fetched later.

   No key frames are kept. The page keeps its own as it reads (Reader.mark), so a jump back is a few parts read again.

   The recorder reads the battle and never writes to it: a battle recorded is the battle to the bit (test-fought-7402). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, GH = S.ghostModel;
  if (!GH || !GH.copy || !S.prototype.ghostDiff) return;

  const FO      = root.CinderFought = S.foughtModel = { version: 1, magic: 'CFB1' };
  /* seconds of battle in one part */
  FO.partS = 8;

  /* ---- what is kept, and how closely ------------------------------------------------------------------------------- */
  /* A man's numbers that move, each with the most a step of the track may differ from the battle (m, rad, m/s, or the
     field's own unit). His place at 4 mm is under a pixel at any distance the drawing uses a man's full figure for; his
     heading at 6 thousandths of a radian is 4 mm at the muzzle of his rifle. */
  FO.CURVES = {
    x: .004, y: .004, z: .004, facing: .006, head: .008, _travel: .01,
    _speed: .03, _ph: .008, _stride: .01,
    fatigue: .006, suppression: .012, packLean: .004, lean: .006, leanX: .01, leanY: .01, raise: .02, _pq: .02, coverZ: .01, perchZ: .006,
    barrelHeat: .01, flinchLean: .006, strainNow: .02, morale: .01, bpm: .8, groundSpeed: .8, cooldown: .04, radioBattery: .01, _effortW: 60,
  };
  /* Those that change slowly, or that nothing on the page follows from step to step: how often each is looked at (s). Between
     two looks it is taken to have gone evenly. */
  FO.EVERY = { _effortW: 1, fatigue: .5, bpm: 1, barrelHeat: .5, morale: 1, radioBattery: 5, groundSpeed: .2, suppression: .1 };
  /* A man's fields that are the battle's own working, read by nothing the page draws, hears or shows: his next thought, his
     grid square, his carrier's cache, what his stride could be, how sure he is of each man of the other side; and what follows
     from the rest (his velocity from his places, his stride's rate from its phase: Reader). (What the page
     never reads at all is GH.unread, and is left out with them. A battle taken up from here works each out again.) */
  FO.LEAVE = `_vx _vy _strideHz _foot think _lcap _carrierC _gbT _gbId _gbWay _ax _ay cqbt _ears wasPosture coverAt slotPace _lookKind spotted _helmetC _strapC _hatC
    bpmWork _solid contactAt contactWith _handsHeld _brim _hgFall _vs _mf _gr _vCap brain _angle`.trim().split(/\s+/);
  /* How often each of a man's records is looked at (s). A record drawn on him every frame keeps the pace it has on a
     battle's ghost, or near it; the rest go as often as a card is read. */
  FO.SLOW = {
    person: 5, lessons: 6, lessonLog: 6, civ: 2, wounds: .25, injury: .5, kit: 1, armour: 1, grenadeLoad: 1, magazines: .5, routine: .5, blind: .5,
    _tv: .1, sidearm: .5, seen: 1, hands: .1, vitals: .5, melee: .1, memory: 2, _heart: .5, slot: 2, fit: 2, expect: 20, mind: 3,
    tacticalGoal: 2, goal: 1, firm: 2, physique: 5,
  };
  /* Fields nothing on the page reads that a battle taken up again wants as they were (FO.wake): what he is in the middle of, and
     what he has been told. They change seldom, so they cost the file little; they go with the minds. */
  FO.WAKE = `treatTier treatUntil lifeState downReason fellAt roeOrder paceOrder everInContact commitUntil wentFirm withdrawAt frozenAt errand
    teamJob workParty pairJob riverJob airborneReserve postCareUntil squadType fireteam aggression holdAt`.trim().split(/\s+/);
  /* A man's records of which the page reads only these, looked at every tenth. */
  FO.PART = { _foot: ['mode', 'one'] };
  /* Names inside a record that are its own working, or its last step's (which the reader has: Reader, follow): a grapple's
     joints a step ago, a seat's springs. */
  FO.PRUNE = { cqc: ['J0', 'W0'], _bp: ['J0', 'W0'], ride: 'p pw thv phv alv bev sv mf mr mu ff fr fu wfv wrv wuv t'.split(' ') };
  /* What of a man is for his card and the panels, not his picture: the second layer. (Every field not drawn, GH.man, goes
     there too.) */
  FO.MIND = ['person', 'memory', 'lessons', 'lessonLog', 'slot', 'fit', 'seen', 'magazines', '_heart'];
  /* A man's records that hold what his body is doing this step, number by number (a fall, a grapple, a throw, a vault):
     their numbers go on tracks. */
  FO.BODY = ['_bp', 'cqc', 'thrown', '_tvb', 'mbal', 'vitals', 'hands', 'swimmer', 'jump'];
  /* The battle's own members left out: counters that say which step it is, its indexes, queues and scratch, and what each
     side of the page works out for itself. (Found by weighing every member a battle changed against every page script: these
     are named by none.) */
  FO.LEAVE_SIM = `time tick _ccStamp _noise _bodyBegun _bodyStep _zlistT _folStamp _indoorsIx _menIndex _fireIndex _grid _picView _bay _kitUse
    _lk _bare _tails _cqbQ _chatQ _cryReports _cqbReports _namesTaken _namesTakenWas _flesh _soundAcc coverage segmentRing fieldRecord _speakers
    _reliefIdx _reliefMax _roadBedKey _roadBed _reliefPack _sward _towerGrid _towerSky _groundBake _tvS _chanIndex netBusy sideKnows
    _flagLook _sfBytes mineLookAt commsAt onBattery parkedSprung _edits _falls _bodyRings _fixtures _spatialBuiltWith _stanceCache _safeCache
    _roadIx airWatched commsSeen _groundTiles _fosStamp _birdThink _chatCheck _caseSeed _wayAt _handsBusy _mwRelayed killingGround _chatClose
    _cqbCallN _covertCache _towerRunways _sightTo _sightFrom _bloodSeed _treeWorld _bodyActive _kitShotAt _soundB _towerFrame _startled _earsNext
    _radioWait _towerBins hullCrewStats _bodyDelta _mbActive _civRulesAt loudAt _regLook corpseCheckAt _rideAt _wordHand _oathN _soundAir
    forceRatio airGuards _injurySeed _bodySeed _chatN _towerLog postureAt stanceSince _stanceAt _coldLand _brandLand _vpIn _bodyDt _lastDt
    crewFireAt _hlDt _wsDt _civRules _gridDue _sightLines _sightPart _txLast _woundCtx _ilTorchAt _stepCheckAt reorgAt _losHintRow
    deadCoverCount _zlist _handsAway _mishapMinute _hlRounds _wsRounds _afRounds _giN _itemBodies _seal
    smokeField`.trim().split(/\s+/);
  /* The members only the panels ask for. */
  FO.MIND_SIM = ['commandNet', 'sectionAI', 'plans', 'casualtyStats', 'meleeLog', 'support', 'captures', 'battleLedger'];
  /* How often a member is looked at, where the ghost's own pace is finer than a picture needs (s). */
  FO.PACE_SIM = { commandNet: 8, sectionAI: 6, insects: 4, objects: .1, ruts: .5 };
  /* Records of the vehicles' fields worked out again wherever they are wanted, or read by nothing on the page. */
  FO.LEAVE_IN = { vehicles: 'spotted seen path _seenBy _lay _los think expect'.split(' ') };
  /* Lists whose members come and go, each member kept by a number of its own. `on`: the numbers that move, and how
     closely; `made`: kept as it was made and not after (a round's speed is its flight's); `left`: never kept; `prev`: its last
     place is where it was a step before (true of every round in the air: ballistics.ts), so is worked out, not kept;
     `still`: once this field is true it is not looked at again. */
  FO.SWARMS = {
    projectiles: { on: { x: .12, y: .12, z: .05 }, made: 'px py pz vx vy vz energy life'.split(' '), left: '_w _fos _ax _ay ignored bodyIgnored fos'.split(' '), prev: true },
    casings: { on: { x: .012, y: .012, z: .012, angle: .15 }, made: 'vx vy vz spin'.split(' '), left: [], still: 'rest' },
    effects: { on: { x: .02, y: .02, z: .02, life: .01, vx: .2, vy: .2, vz: .2, r: .004 }, made: [], left: [] },
    grenades: { on: { x: .02, y: .02, z: .02, vx: .3, vy: .3, vz: .3, spin: .2 }, made: [], left: ['_land'] },
    decals: { on: { r: .004, amount: .004, x: .02, y: .02 }, made: [], left: [] },
  };
  /* The closeness of a number inside a record or a member, by its name; any other by its size when first met. */
  const LEAF      = { x: .004, y: .004, z: .004, px: .004, py: .004, pz: .004, bottom: .004, h: .004, qx: .002, qy: .002, qz: .002, qw: .002,
    angle: .004, turretAngle: .004, gunEl: .004, heading: .004, pitch: .004, roll: .004, th: .006, thv: .05, vx: .03, vy: .03, vz: .03, R: .002,
    speed: .03, speedNow: .03, rotorPhase: .02, tailPhase: .03, life: .01, J: .003, J0: .003, W: .02, W0: .02, t: .002, s2: .05, chd: .02,
    chq: .003, chw: .004, chk: .01, cht: .01, chp: .01, slip: .02, sa: .02, N: 250, p: .01, v: .02, R3: .005, ph: .006, al: .006, be: .006, s: .003, r2: .02 };
  const leafTol = (name        , v        )         => {
    const t = LEAF[name]; if (t !== undefined) return t;
    const a = Math.abs(v); return a > 1000 ? .5 : a > 100 ? .1 : a > 10 ? .02 : a > .1 ? .004 : .0005;
  };

  /* ---- bytes ------------------------------------------------------------------------------------------------------- */
  /* Whole numbers written seven bits to a byte, the small ones in one; a signed one folded so that small either way is
     small (0, -1, 1, -2 as 0, 1, 2, 3). */
  class Bytes {
                                             
    constructor(cap         ) { this.b = new Uint8Array(cap || 4096); this.n = 0; }
    room(k        )       { if (this.n + k > this.b.length) { const c = new Uint8Array(Math.max(this.b.length * 2, this.n + k)); c.set(this.b); this.b = c; } }
    u(v        )       { this.room(9); while (v > 127) { this.b[this.n++] = (v % 128) | 128; v = Math.floor(v / 128); } this.b[this.n++] = v; }
    s(v        )       { this.u(v < 0 ? -2 * v - 1 : 2 * v); }
    put(a            )       { this.room(a.length); this.b.set(a, this.n); this.n += a.length; }
    done()             { return this.b.subarray(0, this.n); }
  }
  class Reads {
                                             
    constructor(b            , at         ) { this.b = b; this.i = at || 0; }
    u()         { let v = 0, m = 1, c = 0; do { c = this.b[this.i++]; v += (c & 127) * m; m *= 128; } while (c & 128); return v; }
    s()         { const v = this.u(); return v % 2 ? -(v + 1) / 2 : v / 2; }
    take(n        )             { const a = this.b.subarray(this.i, this.i + n); this.i += n; return a; }
  }
  FO.Bytes = Bytes; FO.Reads = Reads;
  const enc = new TextEncoder(), dec = new TextDecoder();
  /* Packed with the deflate every browser and Node carries (a page opened from a file has no other). */
  const squeeze = async (b            , how     )                      => new Uint8Array(await new Response(new Blob([b       ]).stream().pipeThrough(how)).arrayBuffer());
  FO.pack = async (b            )                      => {
    const z = FO.zlib; if (z) return new Uint8Array(z.deflateRawSync(b, { level: 9, memLevel: 9 }));
    return squeeze(b, new (root       ).CompressionStream('deflate-raw'));
  };
  FO.unpack = async (b            )                      => {
    const z = FO.zlib; if (z) return new Uint8Array(z.inflateRawSync(b));
    return squeeze(b, new (root       ).DecompressionStream('deflate-raw'));
  };
  /* A check on a part's bytes as they were written (FNV-1a over 32-bit words, then the odd bytes): a part that arrived
     broken is asked for again, not played. */
  FO.sum = (b            )         => {
    let h = 0x811c9dc5; const n = b.length >> 2, dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    for (let i = 0; i < n; i++) h = Math.imul(h ^ dv.getUint32(i << 2, true), 16777619);
    for (let i = n << 2; i < b.length; i++) h = Math.imul(h ^ b[i], 16777619);
    return (h >>> 0).toString(36);
  };

  /* ---- a track: straight lines that never stray ---------------------------------------------------------------------- */
  /* From the last knot (k0, v0), a line of slope s passes within w of a value v at step k when (v - w - v0) / (k - k0) <= s
     <= (v + w - v0) / (k - k0). Every step narrows the range of slopes that pass them all; when none is left, the line ends
     a step before, at the place the slope nearest the battle's own puts it, and the next begins there.

     A knot's value is a whole number of quanta (q, half the closeness asked), so rounding it moves it by q / 2 at most; the
     corridor is that much narrower than the closeness (w = tol - q / 2), and the two together are never past it.

     st: 0 at rest at v0 (nothing is written while the value stays within w of it), 1 on a line, 2 not known to the reader
     (the field held no number, or its record was sent whole): its next value goes by itself and the track begins again. */
  class Track {
                                                                                                                                                                 
                                                                                                             
    constructor(tol        , st        , v        ) {
      this.q = tol / 2; this.w = tol * .75; this.k0 = 0; this.v0 = Math.round(v / this.q); this.lo = 0; this.hi = 0; this.lv = v; this.lk = 0;
      this.st = st; this.n = 0; this.ks = []; this.vs = []; this.live = false;
    }
  }
  const knot = (T       , k        , q        )       => { T.ks.push(k); T.vs.push(q); T.n++; };
  function feed(T       , k        , v        )       {
    const q = T.q, w = T.w;
    if (T.st === 1) {
      const base = T.v0 * q, d = k - T.k0, lo = (v - w - base) / d, hi = (v + w - base) / d, L = lo > T.lo ? lo : T.lo, H = hi < T.hi ? hi : T.hi;
      if (L <= H) { T.lo = L; T.hi = H; T.lv = v; T.lk = k; return; }
      /* no line passes them all: end this one at the last it passed, and begin there */
      close(T);
    }
    const d = v - T.v0 * q;
    if (d > w || d < -w) {
      const a = T.lk, n = k - a;
      if (T.n === 0 || T.ks[T.n - 1] !== a) knot(T, a, T.v0);
      T.st = 1; T.k0 = a; T.lo = (d - w) / n; T.hi = (d + w) / n;
    } else T.st = 0;
    T.lv = v; T.lk = k;
  }
  /* end the line at the last step it passed; level, if a level line passes them all (nothing is then laid while it lasts) */
  function close(T       )       {
    const k = T.lk, d = k - T.k0; if (d <= 0) return;
    if (T.lo <= 0 && T.hi >= 0) { knot(T, k, T.v0); T.k0 = k; return; }
    let s = (T.lv - T.v0 * T.q) / d; if (s < T.lo) s = T.lo; else if (s > T.hi) s = T.hi;
    T.v0 = Math.round(T.v0 + s * d / T.q); T.k0 = k; knot(T, k, T.v0);
  }
  /* a value looked at every P steps: between two looks it is taken to have gone evenly, and before the last look it had
     been still since the change before */
  function feedAt(T       , k        , v        , P        )       { if (k - T.lk > P) feed(T, k - P, T.lv); feed(T, k, v); }
  /* A number the reader is given by itself at step k (a hold, or in its record): the track set to stand there. Where it had
     knots in this part already, two more say so, or the reader would draw a line across the gap. */
  function begin(T       , k        , v        )       {
    const q = Math.round(v / T.q);
    if (T.n > 0) { if (T.ks[T.n - 1] < k - 1) knot(T, k - 1, T.v0); knot(T, k, q); }
    T.v0 = q; T.k0 = k; T.st = 0; T.lv = v; T.lk = k;
  }
  /* the reader no longer has this number to move (its record went, or was sent whole): the line ends where it last was */
  function stop(T       )       { if (T.st === 1) close(T); T.st = 2; }
  /* the end of a part: a line still going is closed at the last step it passed, so the next part begins at a known value */
  function endPart(T       )       {
    if (T.st !== 1) return;
    if (!(T.lo <= 0 && T.hi >= 0)) close(T);
    T.st = 0;
  }
  FO.Track = Track; FO.feed = feed; FO.endPart = endPart;

  /* ---- the smoke ----------------------------------------------------------------------------------------------------------- */
  /* Smoke and dust hang in cells a metre across, three layers of them, in tiles of 16 x 16 (smoke-field.ts): in a fight they are
     most of what a battle changes. A cell holds how much a metre of it dims light, sigma (1/m). It is kept as one of 256
     levels, level = c ln(1 + sigma / s0): even steps of what a thin haze stops over a hundred metres, and of a sixteenth in a
     thick cloud, where a little more or less is not seen.

     A tile has one line for all its 768 cells, by the rule of a man's place: it runs straight, level to level, until one of
     the cells would be further from it than `within`, and a knot is set at the look before. So a cloud that a shell throws up
     begins at its burst, and one that hangs costs nothing. A knot is each cell's change since the last, less the change its
     neighbours to the left and above would have it be, which leaves mostly noughts. */
  const SMK = FO.SMOKE = { s0: .006, c: 16, within: 2, every: .1 };
  const CELL3 = 768, FINE = 8;
  let SIG                      = null;
  const sigmaOf = ()               => { if (!SIG) { SIG = new Float32Array(255 * FINE + 1); for (let i = 0; i < SIG.length; i++) SIG[i] = SMK.s0 * Math.expm1(i / FINE / SMK.c); } return SIG; };
  /* what the neighbours that are known say a cell's change is: the left's and the one's above, less the one's between them,
     held between the two (the guess lossless pictures are packed by) */
  function guess(d            , o        , x        , y        )         {
    const l = x ? d[o - 1] : 0, u = y ? d[o - 16] : 0, z = x && y ? d[o - 17] : 0; return z >= (l > u ? l : u) ? (l < u ? l : u) : z <= (l < u ? l : u) ? (l > u ? l : u) : l + u - z;
  }
  const DI = new Int16Array(CELL3);
  /* a tile's cells as they stand, against how they stood: which layers changed, and those layers' bytes */
  function putCells(q            , was                   , B       )         {
    let mask = 0;
    for (let L = 0; L < 3; L++) {
      const b = L * 256; let any = false; for (let c = b; c < b + 256; c++) { const e = q[c] - (was ? was[c] : 0); DI[c] = e; if (e) any = true; } if (!any) continue; mask |= 1 << L; B.room(256);
      for (let c = 0; c < 256; c++) { const e = ((DI[b + c] - guess(DI, b + c, c & 15, c >> 4)) << 24) >> 24; B.b[B.n++] = ((e << 1) ^ (e >> 31)) & 255; }
    }
    return mask;
  }
  function getCells(mask        , was                   , R       )             {
    const q = new Uint8Array(CELL3); if (was) q.set(was);
    for (let L = 0; L < 3; L++) if (mask & (1 << L)) {
      const b = L * 256; for (let c = 0; c < 256; c++) { const z = R.b[R.i++], e = (z >>> 1) ^ -(z & 1), p = was ? was[b + c] : 0, v = (p + guess(DI, b + c, c & 15, c >> 4) + e) & 255; q[b + c] = v; DI[b + c] = v - p; }
    }
    return q;
  }
  /* Where the battle is fought: a line for each tile with anything in it. */
  class SmokeLine {                                                                                                                                                                                                                     }
  class SmokeTracks {
                                                                                                                                    
    constructor(F     ) { this.g = [new Map(), new Map()]; this.at = -1; this.k = 0; this.none = new Float32Array(CELL3); this.q = new Float32Array(CELL3); FO.levels(F).forEach((m     , i        ) => { for (const [t, v] of m) this.g[i].set(t, this.line(v, 0)); }); this.at = F ? F.time : -1; }
    line(v                   , k        )            { const T = new SmokeLine(); T.v = v || new Uint8Array(CELL3); T.k0 = T.k = k; T.lo = new Float32Array(CELL3).fill(-1e9); T.hi = new Float32Array(CELL3).fill(1e9); T.q = Float32Array.from(T.v); T.ks = []; T.here = -1; T.out = v; return T; }
    look(F     , k        , last          )       {
      if (!F || (F.time === this.at && !last)) return; this.at = F.time; const q = this.q, c = SMK.c, s0 = SMK.s0;
      [F.smoke, F.dust].forEach((G     , i        ) => {
        const M = this.g[i];
        for (let s = 0; s < G.count; s++) {
          const t = G.tileOf[s]; if (t < 0 || !G.live[s]) continue; let T = M.get(t); if (!T) { M.set(t, T = this.line(null, this.k)); T.ks.push([this.k, T.v]); }
          const b = s * CELL3, C = G.cur; for (let j = 0; j < CELL3; j++) { const v = C[b + j]; q[j] = v > 0 ? Math.min(255, c * Math.log(1 + v / s0)) : 0; }
          this.feed(T, k, q); T.here = k;
        }
        for (const [t, T] of M) if (T.here !== k) { this.feed(T, k, this.none); if (T.ks.length === 0 && T.k0 === k && !T.v.some((x) => x > 0)) M.delete(t); }
      });
      this.k = k;
    }
    feed(T           , k        , q              )       {
      const { lo, hi } = T, w = SMK.within; let d = k - T.k0; if (d <= 0) return;
      for (let j = 0; j < CELL3; j++) { const s = (q[j] - T.v[j]) / d; if (s < lo[j] - 1e-6 || s > hi[j] + 1e-6) { this.knot(T); d = k - T.k0; break; } }
      const v = T.v; for (let j = 0; j < CELL3; j++) { const e = q[j] - v[j], a = (e - w) / d, b = (e + w) / d; if (a > lo[j]) lo[j] = a; if (b < hi[j]) hi[j] = b; }
      T.q.set(q); T.k = k;
    }
    /* the line ended at its last look: level, if a level one passes every cell (but a tile with nothing left in it is empty) */
    knot(T           , quiet          )       {
      const { lo, hi, q } = T; let level = true, empty = true, was = false; for (let j = 0; j < CELL3; j++) { if (lo[j] > 0 || hi[j] < 0) level = false; if (q[j] > 0) empty = false; if (T.v[j] > 0) was = true; }
      if (empty && was) level = false;
      if (!level) { const v = new Uint8Array(CELL3); for (let j = 0; j < CELL3; j++) v[j] = Math.round(q[j]); T.v = v; }
      if (!level || !quiet) T.ks.push([T.k, T.v]); T.k0 = T.k; lo.fill(-1e9); hi.fill(1e9);
    }
    /* a part's knots, by tile */
    part(F     , k0        , k        )             {
      this.look(F, k, true); const A = new Bytes(1 << 10), R = new Bytes(1 << 14);
      for (const M of this.g) {
        const L = [...M].sort((a, b) => a[0] - b[0]).filter(([, T]) => { this.knot(T, true); return T.ks.length > 0; }); A.u(L.length); let was = 0;
        for (const [t, T] of L) { A.u(t - was); was = t; A.u(T.ks.length); let pk = k0, pv = T.out; for (const [kk, v] of T.ks) { A.u(Math.max(0, kk - pk)); pk = Math.max(pk, kk); A.u(putCells(v, pv, R)); pv = v; } T.out = pv; T.ks = []; if (T.here !== k && !T.v.some((x) => x > 0)) M.delete(t); }
      }
      const O = new Bytes(A.n + R.n + 8); O.u(A.n); O.put(A.done()); O.put(R.done()); return O.done().slice();
    }
    whole()             { return FO.smokeWhole(this.g.map((M) => new Map([...M].map(([t, T]) => [t, T.v]                        )))); }
  }
  /* a field's tiles as levels, smoke and dust */
  FO.levels = (F     )                            => (F ? [F.smoke, F.dust] : [null, null]).map((G     ) => {
    const m = new Map                    (); if (!G) return m;
    for (let s = 0; s < G.count; s++) { const t = G.tileOf[s]; if (t < 0 || !G.live[s]) continue; const v = new Uint8Array(CELL3); let any = false; for (let j = 0; j < CELL3; j++) { const x = G.cur[s * CELL3 + j]; v[j] = x > 0 ? Math.min(255, Math.round(SMK.c * Math.log(1 + x / SMK.s0))) : 0; if (v[j]) any = true; } if (any) m.set(t, v); }
    return m;
  });
  /* tiles as they stand, for a key: a part with one knot for each */
  FO.smokeWhole = (g                           )             => {
    const A = new Bytes(1 << 10), R = new Bytes(1 << 14); for (const M of g) { const L = [...M].filter(([, v]) => v.some((x) => x > 0)).sort((a, b) => a[0] - b[0]); A.u(L.length); let was = 0; for (const [t, v] of L) { A.u(t - was); was = t; A.u(1); A.u(0); A.u(putCells(v, null, R)); } }
    const O = new Bytes(A.n + R.n + 8); O.u(A.n); O.put(A.done()); O.put(R.done()); return O.done().slice();
  };
  /* The page's side: the tiles as they stood when the part being read began, that part's lines, and the field they are laid in. */
  class SmokeTape {
                                                                                                                                                                                                                          
    constructor(sim     ) { this.sim = sim; this.first = FO.levels(sim.smokeField); this.g = this.first.map((m) => new Map(m)); this.lines = []; this.k0 = 0; this.stale = [new Set(), new Set()]; this.at = 0; this.v = new Float32Array(CELL3); }
    /* a part's lines read: every tile's knots, whole */
    static read(b            , was                           , k0        )        {
      const R0 = new Reads(b), A = new Reads(R0.take(R0.u())), R = new Reads(b, R0.i), out        = [];
      for (let i = 0; i < 2; i++) { let t = 0; for (let n = A.u(); n > 0; n--) { t += A.u(); const ks           = [k0], vs        = [was[i].get(t) || null]; let k = k0, v = vs[0]; for (let m = A.u(); m > 0; m--) { k += A.u(); const q = A.u(); v = getCells(q, v, R); ks.push(k); vs.push(v); } out.push({ i, t, ks, vs, n: 1, done: false }); } }
      return out;
    }
    /* the last part's ends are where this one's begin */
    open(b                   , k0        )       { this.shut(); this.k0 = k0; this.lines = b && b.length ? SmokeTape.read(b, this.g, k0) : []; }
    shut()       { for (const l of this.lines) { const v = l.vs[l.vs.length - 1]; if (v) this.g[l.i].set(l.t, v); if (!l.done) this.stale[l.i].add(l.t); } this.lines = []; }
    field()      { const C = root.CinderSmoke; return this.sim.smokeField || (C && C.fieldFor ? C.fieldFor(this.sim) : null); }
    put(F     , i        , t        , a                   , b                   , f        )       {
      const SG = sigmaOf(), v = this.v; let any = false; for (let j = 0; j < CELL3; j++) { const p = a ? a[j] : 0, q = b ? b[j] : 0, l = f >= 1 ? q * FINE : Math.round((p + (q - p) * f) * FINE); v[j] = SG[l]; if (l > 0) any = true; }
      root.CinderSmokeField.layValues(F, t, any ? v : null, i === 1);
    }
    /* the smoke as it stands at step k, h seconds a step; `all` after a jump */
    lay(k        , h        , all          )       {
      const pace = Math.max(1, Math.round(SMK.every / h)); if (!all && (k - this.k0) % pace !== 0) return; if (!this.lines.length && !this.stale[0].size && !this.stale[1].size && !this.sim.smokeField) return;
      const F = this.field(), SF = root.CinderSmokeField; if (!F || !SF || !SF.layValues) return; const g = this.sim;
      for (const i of [0, 1]) { for (const t of this.stale[i]) { const v = this.g[i].get(t) || null; this.put(F, i, t, null, v, 1); } this.stale[i].clear(); }
      for (const l of this.lines) {
        if (l.done && !all) continue; let n = l.n; if (all) n = 1; while (n < l.ks.length - 1 && l.ks[n] < k) n++; l.n = n; const a = l.ks[n - 1], b = l.ks[n], end = k >= b; l.done = end && n === l.ks.length - 1;
        this.put(F, l.i, l.t, l.vs[n - 1], l.vs[n], end ? 1 : b > a ? Math.max(0, k - a) / (b - a) : 1);
      }
      const dt = g.time - this.at; this.at = g.time; const C = root.CinderSmoke; if (C && C.airOf) F.air = C.airOf(g);
      const B = root.CinderSmokeBillows; if (B && dt > 0) { const w1 = SF.layerWind(F.air, 1), w2 = SF.layerWind(F.air, 2); B.advance(F.billow, (w1.x + w2.x) / 2, (w1.y + w2.y) / 2, dt); }
      SF.settle(F, g.time);
    }
    /* every tile as it was at the beginning, or as a key has it */
    reset(key                   )       {
      const now2 = key ? [new Map(), new Map()]                              : this.first.map((m) => new Map(m)); if (key && key.length) for (const l of SmokeTape.read(key, now2, 0)) now2[l.i].set(l.t, l.vs[1]);
      for (const i of [0, 1]) { for (const t of this.g[i].keys()) this.stale[i].add(t); for (const l of this.lines) this.stale[l.i].add(l.t); for (const t of now2[i].keys()) this.stale[i].add(t); } this.g = now2; this.lines = []; this.at = this.sim.time;
    }
  }
  FO.SmokeTracks = SmokeTracks; FO.SmokeTape = SmokeTape;

  /* ---- plain data ---------------------------------------------------------------------------------------------------- */
  /* A number as it is kept in a record: to the millimetre, or to three figures when it is smaller than a hundredth. */
  const num = (v        )      => {
    if (Number.isInteger(v)) return v;
    if (v !== v || v === Infinity || v === -Infinity) return { $n: String(v) };
    const a = v < 0 ? -v : v;
    return a >= .01 ? Math.round(v * 1000) / 1000 : +v.toPrecision(3);
  };
  const KINDS      = { Float32Array, Float64Array, Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Uint8ClampedArray };
  /* A value of ghost.ts's (a copy or a patch) as JSON can hold it: what JSON has no word for marked, and read back by
     revive. */
  function tidy(v     )      {
    if (typeof v === 'number') return num(v);
    if (v === undefined) return { $u: 1 };
    if (v === null || typeof v !== 'object') return v;
    if (ArrayBuffer.isView(v)) { const a = v       , out = new Array(a.length); for (let i = 0; i < a.length; i++) out[i] = num(a[i]); return { $ta: a.constructor.name, v: out }; }
    if (Array.isArray(v)) { const a = new Array(v.length); for (let i = 0; i < v.length; i++) a[i] = tidy(v[i]); return a; }
    const o      = {}; for (const k in v) { const x = v[k]; if (typeof x !== 'function') o[k] = tidy(x); } return o;
  }
  function revive(v     )      {
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) { const x = v[i]; if (x !== null && typeof x === 'object') v[i] = revive(x); } return v; }
    if (v.$u === 1) return undefined;
    if (v.$n !== undefined) return Number(v.$n);
    if (v.$ta !== undefined) { const K = KINDS[v.$ta]; return K.from(v.v.map((x     ) => (x !== null && typeof x === 'object' ? revive(x) : x))); }
    for (const k in v) { const x = v[k]; if (x !== null && typeof x === 'object') v[k] = revive(x); }
    return v;
  }
  FO.tidy = tidy; FO.revive = revive;
  const NONE      = { none: 1 };

  /* ---- the recorder ---------------------------------------------------------------------------------------------------- */
  /* Which of a battle's points are noted as the page is told of them: all the outlet declares but the setup (outlet.ts). */
  const points = ()           => S.outlet ? S.outlet.points.filter((p        ) => p !== 'setup') : [];
  /* The diff made to look at what is kept, as often as it is kept. This is a realm's own setting, made where a battle is
     fought to be kept (a worker or the baker), never on the page, whose own ghosts want every field. */
  function setPaces()       {
    if (GH.fought) return;
    GH.fought = { man: new Set(GH.man) }; GH.unread = GH.unread.filter((f        ) => !FO.WAKE.includes(f));
    const off = new Set([...Object.keys(FO.CURVES), ...FO.LEAVE, ...GH.unread, 'path']);
    GH.man = GH.man.filter((f        ) => !off.has(f));
    for (const f of off) GH.big[f] = 1;
    GH.slow = { ...FO.SLOW };
    GH.restPlainEvery = .5; GH.restEvery = 2;
    GH.sim = GH.sim.filter((k        ) => !['time', 'tick', 'paused', 'autoplay', 'timeScale'].includes(k));
    for (const k of FO.LEAVE_SIM) { if (!GH.local.includes(k)) GH.local.push(k); if (GH.members[k]) GH.members[k] = { how: 'none' }; }
    for (const k in FO.SWARMS) GH.members[k] = { how: 'none' };
    for (const k in FO.PACE_SIM) (GH.members[k] || (GH.members[k] = { how: 'whole' })).every = FO.PACE_SIM[k];
    for (const k in FO.LEAVE_IN) {
      const pol = GH.members[k]; if (!pol) continue; const L = FO.LEAVE_IN[k];
      pol.leaveSet = new Set([...(pol.leaveSet || []), ...L]); if (pol.restSkip) for (const f of L) pol.restSkip.add(f);
      if (pol.read) pol.read = pol.read.filter((f        ) => !L.includes(f));
    }
  }
  FO.setPaces = setPaces;
  /* which layer a man's field, or a member of the battle, is kept in: p the picture, m the minds */
  FO.layerOf = (f        )            => { const M = GH.fought ? GH.fought.man : FO.drawn || (FO.drawn = new Set(GH.man)); return (M.has(f) || FO.CURVES[f] !== undefined && f !== 'bpm' && f !== 'radioBattery' && f !== 'morale') && !FO.MIND.includes(f) ? 'p' : 'm'; };
  FO.memLayer = (m        )            => (FO.MIND_SIM.includes(m) ? 'm' : 'p');
  /* The moment a file counts from: one step of the battle after it is set up, made on both sides. A battle makes much of
     what it has at its first step (its wires, its fittings, a dozen men who walk on), and the same seed makes it the same,
     so none of it need be written. */
  FO.begin = (sim     )       => { sim.step(sim.stepSeconds || 1 / 60); };

  /* The tree of a record's or a member's numbers: a node for each name on the way, a track at each number that moves. */
  class Node {                                                                                  constructor() { this.t = null; this.k = null; this.n = -1; } }
  const kid = (N      , k        )       => { const m = N.k || (N.k = new Map()); let c = m.get(k); if (!c) { c = new Node(); m.set(k, c); } return c; };
  const forget = (N      )       => { if (N.t && N.t.st !== 2) stop(N.t); N.n = -1; if (N.k) for (const c of N.k.values()) forget(c); };

  /* What of the battle a file has touched, so what a key must hold (and a reader put back): of a member, the whole of it
     (all), some of its names (keys, f), or some of its records in some of their fields (ch), and whether its list was
     put in another order (ids). */
  function touchMem(T     , d     )       {
    if (d.fleet) {
      const F = d.fleet; T.key = F.key || T.key || 'id'; if (F.ids) T.ids = 1;
      if (F.ch) { const C = T.ch || (T.ch = new Map()); for (const [id, w, f] of F.ch) { const s = C.get(id); if (w) C.set(id, 1); else if (s !== 1) { const q = s || new Set(); if (!s) C.set(id, q); for (const n in f) q.add(n); } } }
      return;
    }
    if (d.f) { const f = T.f || (T.f = {}); for (const n in d.f) touchMem(f[n] || (f[n] = {}), d.f[n]); return; }
    if ('w' in d) { const w = d.w; if (w !== null && typeof w === 'object' && w.$p && !T.all) { const K = T.keys || (T.keys = new Set()); for (const k in w.$p) K.add(k); } else T.all = 1; return; }
    if (d.ruts) { T.c = T.c || new Map(); T.q = T.q || new Map(); for (const [k, z] of d.c) T.c.set(k, z); for (const [k, z] of d.q) T.q.set(k, z); return; }
    if (d.e) { T.all = 1; return; }
    T.last = d;
  }
  /* (of a man's record: the whole of it, or only the names in it that changed) */
  function touchMan(T                               , f        , id        , v      )       {
    let m = T.get(f); if (!m) T.set(f, m = new Map()); const s = m.get(id); if (s === 1) return;
    if (v !== null && typeof v === 'object' && v.$p) { const q = s || new Set(); if (!s) m.set(id, q); for (const n in v.$p) q.add(n); } else m.set(id, 1);
  }
  const partOf = (f        , v     )      => { if (v === null || typeof v !== 'object') return v; const o      = {}; for (const n of FO.PART[f]) if (v[n] !== undefined) o[n] = v[n]; return o; };
  const manWhole = (f        , v     , s     )      => {
    if (v === null || typeof v !== 'object') return tidy(v); if (FO.PART[f]) return tidy(partOf(f, v)); if (s === 1) return tidy(copyMan(f, v));
    const p      = {}; for (const n of s) p[n] = n in v && typeof v[n] !== 'function' ? tidy(GH.copy(v[n], 1)) : { $del: 1 }; return { $p: p };
  };
  const copyMan = (f        , v     )      => (v === null || typeof v !== 'object' ? v : GH.skip[f] ? GH.copyK(v, GH.skip[f]) : GH.copy(v, 0));
  function wholeMem(v     , T     , name        )      {
    if (T.all) return { w: tidy(GH.copy(v, 0)) };
    if (T.keys) { const p      = {}; for (const k of T.keys) p[k] = v && typeof v === 'object' && k in v && typeof v[k] !== 'function' ? tidy(GH.copy(v[k], 1)) : { $del: 1 }; return { w: { $p: p } }; }
    if (T.f) { const f      = {}; for (const n in T.f) f[n] = wholeMem(v ? v[n] : undefined, T.f[n], n); return { f }; }
    if (T.ch || T.ids) {
      if (!Array.isArray(v)) return null; const K = T.key, ch        = [], pol = GH.members[name];
      for (const x of v) {
        if (!x || typeof x !== 'object') continue; const s = T.ch && T.ch.get(x[K]); if (!s) continue; const o      = {};
        if (s === 1) { for (const n in x) if (typeof x[n] !== 'function' && !(pol && pol.leaveSet && pol.leaveSet.has(n))) o[n] = tidy(GH.copy(x[n], 1)); }
        else for (const n of s) o[n] = n in x && typeof x[n] !== 'function' ? tidy(GH.copy(x[n], 1)) : { $del: 1 };
        ch.push([x[K], s === 1 ? 1 : 0, o]);
      }
      return { fleet: { key: K, ids: T.ids ? v.filter((x     ) => x && typeof x === 'object').map((x     ) => x[K]) : undefined, ch } };
    }
    if (T.c) return { ruts: 1, c: [...T.c], q: [...T.q] };
    return T.last || null;
  }
  /* A way's points, each by how far it is from the one before, in hundredths of a metre (or whole metres where they all are);
     points that carry more than their place, as they are. */
  function wayOf(list       , from     )        {
    if (!list.length) return [];
    let whole = !from || (Number.isInteger(from.x) && Number.isInteger(from.y)), plain = true;
    for (const p of list) { let n = 0; for (const _ in p) n++; if (n !== 2 || typeof p.x !== 'number' || typeof p.y !== 'number') { plain = false; break; } if (!Number.isInteger(p.x) || !Number.isInteger(p.y)) whole = false; }
    if (!plain) return [0, ...list.map((p) => tidy(GH.copy(p, 0)))];
    const u = whole ? 1 : 100, a = [u]; let x = from ? Math.round(from.x * u) : 0, y = from ? Math.round(from.y * u) : 0;
    for (const p of list) { const X = Math.round(p.x * u), Y = Math.round(p.y * u); a.push(X - x, Y - y); x = X; y = Y; }
    return a;
  }
  /* a member of a swarm as it is made, or as it is for a key */
  function whole(o     , C     )      {
    const r      = {}; for (const n in o) { const v = o[n]; if (typeof v === 'function' || C.left.includes(n)) continue; r[n] = tidy(GH.copy(v, 0)); }
    if (o.fos && C.left.includes('fos')) r.fos = { tracer: !!o.fos.tracer };
    return r;
  }
  /* Everything the file has touched so far, as it stands: with it, a reader can begin here, or go back to here. */
  function keyOf(s     , T     , k        , swarm     , L           )      {
    GH.bindStep(s); const mine = (l        )          => l === L;
    const K      = { k, t: s.time, n: s.units.length, made: T.made, men: {}, a: [], s: {}, b: {}, g: {} };
    for (const [f, ids] of T.men) { if (!mine(FO.layerOf(f))) continue; const a        = []; for (const [id, q] of ids) { const u = s.units[id]; if (u) a.push(id, manWhole(f, u[f], q)); } if (a.length) K.men[f] = a; }
    for (const m in T.mem) { if (!mine(FO.memLayer(m))) continue; const d = wholeMem(s[m], T.mem[m], m); if (d) K.b[m] = d; }
    if (L === 'm') { delete K.made; return K; }
    for (const id of T.paths) { const u = s.units[id]; if (u) K.a.push([id, ...(Array.isArray(u.path) ? wayOf(u.path, null) : [])]); }
    for (const n of T.sim) K.s[n] = tidy(GH.copy(s[n], 0));
    for (const n in FO.SWARMS) { const W = swarm[n], list = s[n]; if (!Array.isArray(list)) continue; const a        = []; for (const o of list) { const id = o && W.ids.get(o); if (id !== undefined) a.push([id, whole(o, FO.SWARMS[n])]); } K.g[n] = a; }
    return K;
  }
  /* What a call to the page carries that no watcher of it reads: a mounted gun's sound carried its gunner's life (his
     talents, his lessons, how sure he was of each of a hundred men), a third of all the calls. */
  const CALL_LEFT = new Set(`person spotted fit magazines spareMagazines memory seen path fos ignored bodyIgnored motor _w _fos _ax _ay payload _lay _mfShot
    lastSway lastShotPos skills expect _dice _mz aimPoint reports heardBy delivered ears _ears`.trim().split(/\s+/));
  function slim(v     )      {
    if (v === null || typeof v !== 'object' || v.$ref !== undefined || ArrayBuffer.isView(v)) return tidy(v);
    if (Array.isArray(v)) return v.map(slim);
    const o      = {}; for (const k in v) { const x = v[k]; if (typeof x === 'function' || CALL_LEFT.has(k)) continue; o[k] = slim(x); } return o;
  }

  class Recorder {
                                                                                                                                                                           
                                                                                                                                                                                             
                                                                                                                                                                                                                       
                                                                                                                                                                                                                           
    /* `sim`: a battle just set up. `onPart(part)`: each part as it is done, its layers' bytes not yet packed, and the key
       after it when one is due. The battle one step after its setup is what the reader's own is, and is not written. */
    constructor(sim     , onPart     , opts      ) {
      const O = this.opts = opts || {};
      setPaces(); FO.begin(sim);
      this.s = sim; this.onPart = onPart; this.k = 0; this.k0 = 0; this.t0 = sim.time; this.weigh = O.weigh || null; this.partN = 0; this.abs = true;
      this.zero = { t: sim.time, tick: sim.tick || 0, men: sim.units.length }; this.parts2 = new Map();
      this.digest = FO.digest(sim);
      for (const f in FO.PART) for (const u of sim.units) if (u && u[f] !== null && typeof u[f] === 'object') this.parts2.set(f + u.id, JSON.stringify(partOf(f, u[f])));
      const h = sim.stepSeconds || 1 / 60; this.partSteps = Math.round(FO.partS / h);
      this.CF = Object.keys(FO.CURVES); this.tol = this.CF.map((f) => FO.CURVES[f]);
      this.men = this.CF.map(() => []); this.known = new Set(); this.paths = new Map();
      this.touched = { men: new Map(), paths: new Set(), sim: new Set(), mem: {}, made: [] }; this.dict = { p: new Map(), m: new Map() }; this.fresh2 = { p: [], m: [] }; this.h = 0;
      for (const u of sim.units) if (u) { this.known.add(u.id); this.CF.forEach((f, j) => { this.men[j][u.id] = this.track(j, u[f]); }); this.paths.set(u.id, Array.isArray(u.path) ? u.path.slice() : []); }
      this.trees = { p: new Node(), m: new Node() };
      this.swarm = {}; for (const k in FO.SWARMS) { this.swarm[k] = { next: 0, ids: new WeakMap(), live: new Map(), gone: null }; this.swarmLook(k, 0, true); }
      this.smoke = new SmokeTracks(sim.smokeField);
      this.fresh();
      if (sim.ghostRecord) sim.ghostRecord(points());
      sim.onSound = function (         ) { sim.ghostNote('onSound', Array.prototype.slice.call(arguments)); };
      const D0 = sim.ghostDiff();
      this.origin = O.origin ? this.originOf(D0) : null;
      this.per = { take: 0, n: 0 };
      this.pulse = { shots: [], hurt: [[], []], at: [], was: (sim.stats && sim.stats.shots) || 0, down: new Set(), wreck: new Set(), held: new Map(), over: false }; this.over = []; this.marks = []; this.result = null;
      this.overLook(0);
    }
    track(j        , v     )        { const ok = typeof v === 'number' && v === v, T = new Track(this.tol[j], ok ? 0 : 2, ok ? v : 0); (T       ).w0 = 0; if (!ok) (T       ).odd = v; return T; }
    fresh()       { this.runs = []; this.holds = { p: new Map(), m: new Map() }; this.text = { p: [], m: [] }; this.leaves = []; this.k0 = this.k; this.t0 = this.s.time; }
    touchMan(f        , id        , v      )       { touchMan(this.touched.men, f, id, v); }
    /* The men's numbers looked at, each field by its own name and not by a name in a variable (ghost.ts compile, and why), and
       each as often as it is kept (FO.EVERY), a few men at a time. */
    compile(h        )       {
      this.h = h; const every = (f        )         => Math.max(1, Math.round((FO.EVERY[f] || 0) / h));
      this.read = new Function('U', 'M', 'k', 'feed', 'feedAt', 'odd', 'let u,v,T,i,n=U.length;for(i=0;i<n;i++){u=U[i];if(!u)continue;\n' + this.CF.map((f, j) => {
        const E = every(f), one = 'v=u[' + JSON.stringify(f) + '];T=M[' + j + '][i];if(typeof v==="number"&&v===v&&T!==undefined&&T.st!==2)' + (E > 1 ? 'feedAt(T,k,v,' + E + ')' : 'feed(T,k,v)') + ';else odd(' + j + ',i,v,T);';
        return E > 1 ? 'if((k+i)%' + E + '===0){' + one + '}' : one;
      }).join('\n') + '}');
    }
    hold(f        , id        , k        , v     )       { const H = this.holds[FO.layerOf(f)]; let a = H.get(f); if (!a) H.set(f, a = []); a.push(id, k, v); this.touchMan(f, id); }
    /* The whole of the battle at its first moment, for a reader whose own setup is not this one's (another edition's): the
       same shape as a key, of everything and not only what is touched. */
    originOf(D0     )      {
      const K      = { k: 0, t: this.s.time, n: this.s.units.length, made: [], men: {}, a: [], s: tidy(D0.sim), b: {}, g: {} };
      for (const row of D0.men) { K.made.push([row.id, row.team, num(row.x), num(row.y), row.weapon, row.squad]); for (const f in row.f) (K.men[f] || (K.men[f] = [])).push(row.id, tidy(row.f[f])); }
      for (const f of this.CF) { const a        = K.men[f] = []; for (const u of this.s.units) if (u) a.push(u.id, tidy(u[f])); }
      for (const u of this.s.units) if (u && Array.isArray(u.path) && u.path.length) K.a.push([u.id, ...wayOf(u.path, null)]);
      for (const m in D0.mem) K.b[m] = tidy(D0.mem[m]);
      for (const n in FO.SWARMS) { const list = this.s[n]; if (Array.isArray(list)) K.g[n] = list.filter((o     ) => o && this.swarm[n].ids.has(o)).map((o     ) => [this.swarm[n].ids.get(o), whole(o, FO.SWARMS[n])]); }
      return K;
    }
    /* A number of a record or member at node N: its track fed, NONE when the reader needs nothing more; else the number
       itself, which the record carries (first met, or its record sent whole since). */
    leaf(N      , name        , v        , k        , P        , path          )      {
      let T = N.t;
      if (T === null) { if (Number.isInteger(v)) return v; T = N.t = new Track(leafTol(name, v), 2, 0); (T       ).path = path.slice(); }
      if (v !== v || v === Infinity || v === -Infinity) { stop(T); return num(v); }
      if (!T.live) { T.live = true; this.leaves.push(T); }
      if (T.st === 2) { begin(T, k, v); return num(v); }
      feedAt(T, k, v, P); return NONE;
    }
    /* A patch or a value of ghost.ts's as it is kept: its numbers on their tracks, the rest as it is; NONE when nothing is
       left to say. `whole`: a value that takes the place of what was there. */
    walk(v     , N      , name        , k        , P        , path          , whole         )      {
      if (typeof v === 'number' && !whole) return this.leaf(N, name, v, k, P, path);
      if (v === null || typeof v !== 'object' || whole) { if (N.k || N.t) forget(N); return tidy(v); }
      if (v.$p) {
        const o      = {}, off = FO.PRUNE[name]; let any = false;
        for (const f in v.$p) { if (off !== undefined && off.includes(f)) continue; path.push(f); const r = this.walk(v.$p[f], kid(N, f), f, k, P, path, false); path.pop(); if (r !== NONE) { o[f] = r; any = true; } }
        return any ? { $p: o } : NONE;
      }
      if (v.$a) {
        const a        = [];
        for (const [i, x] of v.$a) { path.push(String(i)); const r = this.walk(x, kid(N, String(i)), name, k, P, path, false); path.pop(); if (r !== NONE) a.push([i, r]); }
        const same = N.n === v.n; N.n = v.n;
        return a.length || !same ? { $a: a, n: v.n } : NONE;
      }
      if (v.$roll) {
        const R = v.$roll, ch        = [];
        for (const [id, w, f] of R.ch) { path.push('#' + id); const r = this.rows(f, kid(N, '#' + id), k, P, path, !!w); path.pop(); if (r !== null) ch.push([id, w, r]); }
        return ch.length || R.ids ? { $roll: { key: R.key, ids: R.ids, ch } } : NONE;
      }
      if (v instanceof Float64Array || v instanceof Float32Array) {
        const a = v       , few = a.length <= 64;
        if (!few || N.n !== a.length) { forget(N); N.n = a.length; }
        else { for (let i = 0; i < a.length; i++) { path.push(String(i)); this.leafIn(kid(N, String(i)), name, a[i], k, P, path); path.pop(); } return NONE; }
        if (few) for (let i = 0; i < a.length; i++) { path.push(String(i)); this.leafIn(kid(N, String(i)), name, a[i], k, P, path); path.pop(); }
        return tidy(v);
      }
      /* a value sent whole takes the place of what was there */
      forget(N); if (FO.PRUNE[name] && !Array.isArray(v)) { const o      = {}; for (const f in v) if (!FO.PRUNE[name].includes(f)) o[f] = v[f]; return tidy(o); } return tidy(v);
    }
    /* an element of a list of numbers whose length is known: always on its track, whole numbers too */
    leafIn(N      , name        , v        , k        , P        , path          )       {
      let T = N.t; if (T === null) { T = N.t = new Track(leafTol(name, v), 2, 0); (T       ).path = path.slice(); }
      if (!T.live) { T.live = true; this.leaves.push(T); }
      if (T.st === 2) begin(T, k, v); else feedAt(T, k, v, P);
    }
    /* a record's fields, each walked; null when none is left */
    rows(f     , N      , k        , P        , path          , whole         )      {
      if (whole) { forget(N); return tidy(f); }
      const o      = {}; let any = false;
      for (const n in f) { path.push(n); const r = this.walk(f[n], kid(N, n), n, k, P, path, false); path.pop(); if (r !== NONE) { o[n] = r; any = true; } }
      return any ? o : null;
    }
    member(d     , N      , k        , P        , path          )      {
      if (d.fleet) {
        const F = d.fleet, ch        = [];
        if (F.ch) for (const [id, w, f] of F.ch) { path.push('#' + id); const r = this.rows(f, kid(N, '#' + id), k, P, path, !!w); path.pop(); if (r !== null) ch.push([id, w, r]); }
        if (!ch.length && !F.ids) return NONE;
        const out      = {}; if (F.ids) out.ids = F.ids; if (ch.length) out.ch = ch; if (F.key) out.key = F.key; return { fleet: out };
      }
      if (d.f) { const o      = {}; let any = false; for (const n in d.f) { path.push(n); const r = this.member(d.f[n], kid(N, n), k, P, path); path.pop(); if (r !== NONE) { o[n] = r; any = true; } } return any ? { f: o } : NONE; }
      if ('w' in d) { const w = d.w, patch = w !== null && typeof w === 'object' && (w.$p || w.$a); const r = this.walk(w, N, path[path.length - 1], k, P, path, !patch); return r === NONE ? NONE : { w: r }; }
      if (d.e) { const r = this.walk({ $a: d.e, n: d.n }, N, path[path.length - 1], k, P, path, false); return r === NONE ? NONE : { w: r }; }
      return tidy(d);
    }
    /* the noted calls: a step in which nothing but the step and the rounds' moving was noted is not written (the reader
       tells the page of those itself) */
    call(c     )      { if (c.m === 'blast' && c.a[0] && typeof c.a[0].x === 'number') this.marks.push([Math.round((this.s.time - this.zero.t) * 100) / 100, 'blast', Math.round(c.a[0].x), Math.round(c.a[0].y), +(c.a[0].blastScale || 1).toFixed(2)]); const a        = [c.m, slim(c.a)]; if (c.k || c.r !== undefined) a.push(c.k ? c.k.map((x     ) => this.call(x)) : 0); if (c.r !== undefined) a.push(slim(c.r)); if (this.weigh) this.weigh('call', c.m, JSON.stringify(a[1]).length + (c.r !== undefined ? JSON.stringify(a[3]).length : 0)); return a; }
    calls(list       )      {
      if (list.length === 1 && list[0].m === 'step') { const k = list[0].k; if (!k || (k.length === 1 && k[0].m === 'updateProjectiles' && !k[0].k)) return null; }
      return list.map((c) => this.call(c));
    }
    swarmLook(name        , k        , quiet          )      {
      const W = this.swarm[name], C = FO.SWARMS[name], list = this.s[name]; if (!Array.isArray(list)) return null;
      let b               = null, d               = null, f               = null, n0 = 0;
      for (let i = 0; i < list.length; i++) {
        const o = list[i]; if (!o || typeof o !== 'object') continue; n0++;
        let id = W.ids.get(o), R = id === undefined ? undefined : W.live.get(id);
        if (R === undefined) {
          if (id === undefined) { id = W.next++; W.ids.set(o, id); }
          const tr      = {}, was      = {};
          for (const n in C.on) { const v = o[n]; if (typeof v === 'number' && v === v) { const T = tr[n] = new Track(C.on[n], 0, v); T.k0 = T.lk = k; } }
          for (const n in o) { const v = o[n]; if ((v === null || typeof v !== 'object') && typeof v !== 'function' && !(n in C.on) && !C.left.includes(n) && !C.made.includes(n)) was[n] = v; }
          R = { o, tr, was, at: k, still: false }; W.live.set(id, R);
          if (!quiet) { GH.bindStep(this.s); (b || (b = [])).push([id, whole(o, C)]); }
          continue;
        }
        R.at = k; if (R.still) continue;
        for (const n in R.tr) { const v = o[n]; if (typeof v === 'number' && v === v) feed(R.tr[n], k, v); }
        for (const n in R.was) { const v = o[n]; if (R.was[n] !== v && (v === null || typeof v !== 'object')) { R.was[n] = v; (f || (f = [])).push([id, n, tidy(v)]); } }
        if (C.still && o[C.still] === true) { R.still = true; for (const n in R.tr) endPart(R.tr[n]); }
      }
      if (n0 !== W.live.size) for (const [id, R] of W.live) if (R.at !== k) { (d || (d = [])).push(id); (W.gone || (W.gone = [])).push([id, R]); W.live.delete(id); }
      return b || d || f ? { b: b || undefined, d: d || undefined, f: f || undefined } : null;
    }
    /* once a second: where every man is, for the picture on the battle's card and under the pointer on its line of time;
       the shots fired since, the men who fell and where the firing was, for the line itself; and what there was to see */
    overLook(k        )       {
      const s = this.s, w = s.map.w, h = s.map.h, U = s.units, a = new Uint8Array(U.length * 3), P = this.pulse, t = Math.round((s.time - this.zero.t) * 100) / 100, at = P.at;
      let fx = 0, fy = 0, fn = 0; const n = [0, 0], mark = (kind        , x        , y        , x2      )       => { this.marks.push([t, kind, Math.round(x), Math.round(y), ...(x2 === undefined ? [] : [x2])]); };
      for (let i = 0; i < U.length; i++) {
        const u = U[i]; if (!u) { a[i * 3 + 2] = 16; continue; }
        a[i * 3] = Math.max(0, Math.min(255, Math.round(u.x / w * 255))); a[i * 3 + 1] = Math.max(0, Math.min(255, Math.round(u.y / h * 255)));
        a[i * 3 + 2] = (u.team === 1 ? 2 : u.team === 0 ? 0 : 4) | (u.alive ? 0 : 1) | (u.incapacitated ? 8 : 0) | (u.editorRemoved || u.unmanned ? 16 : 0);
        if (s.time - u.shotAt < 1) { fx += u.x; fy += u.y; fn++; }
        if (!P.down.has(u.id) && (!u.alive || u.incapacitated)) { P.down.add(u.id); if (k) { if (u.team === 0 || u.team === 1) n[u.team]++; mark(u.alive ? 'down' : 'dead', u.x, u.y, u.id); } }
      }
      this.over.push(a);
      for (const v of s.vehicles || []) if (v && (v.destroyed || v.knockedOut) && !P.wreck.has(v)) { P.wreck.add(v); if (k) mark('wreck', v.x, v.y, String(v.vehicle || v.vehicleClass || v.id)); }
      for (const q of s.objectives && Array.isArray(s.sectors) ? s.sectors : []) if (q && q.owner !== P.held.get(q.id)) { if (P.held.has(q.id)) mark('taken', q.x, q.y, [q.label || q.name || q.id, q.owner]); P.held.set(q.id, q.owner); }
      if (!k) return;
      const sh = (s.stats && s.stats.shots) || 0; P.shots.push(Math.max(0, sh - P.was)); P.was = sh; P.hurt[0].push(n[0]); P.hurt[1].push(n[1]); at.push(fn ? Math.round(fx / fn) : -1, fn ? Math.round(fy / fn) : -1);
      if (s.result && !P.over) { P.over = true; this.result = { t, result: s.result, reason: s.endReason || null }; mark('end', s.map.w / 2, s.map.h / 2, String(s.result)); }
    }
    /* after each step of the battle: what it changed */
    take(h        )       {
      const s = this.s, k = ++this.k, t0 = now(), R = this.runs[this.runs.length - 1]; if (R && R[1] === h) R[0]++; else this.runs.push([1, h]); if (this.h !== h) this.compile(h);
      this.read(s.units, this.men, k, feed, feedAt, (j        , id        , v     , T                   ) => {
        const f = this.CF[j];
        if (T === undefined) { T = this.men[j][id] = this.track(j, undefined); (T       ).odd = NONE; }
        if (typeof v === 'number' && v === v) { this.hold(f, id, k, v); begin(T, k, v); return; }
        if (T.st === 2 && (T       ).odd === v) return;
        stop(T); (T       ).odd = v; this.hold(f, id, k, v);
      });
      const D = s.ghostDiff(), P      = {}, M      = {};
      for (const row of D.men) {
        if (!this.known.has(row.id)) { const w = [row.id, row.team, num(row.x), num(row.y), row.weapon, row.squad]; this.known.add(row.id); (P.w || (P.w = [])).push(w); this.touched.made.push(w); this.paths.set(row.id, []); }
        for (const f in row.f) {
          const v = row.f[f];
          if (v === null || typeof v !== 'object') { this.hold(f, row.id, k, v); continue; }
          this.touchMan(f, row.id, v);
          const L = FO.layerOf(f), body = FO.BODY.includes(f), pace = GH.slow[f] ? Math.max(1, Math.round(GH.slow[f] / h)) : 1;
          const r = body ? this.walk(v, kid(kid(kid(this.trees[L], 'men'), String(row.id)), f), f, k, pace, ['men', String(row.id), f], false) : tidy(v);
          if (r === NONE) continue;
          const T = L === 'p' ? P : M, g = T.m || (T.m = {}); (g[f] || (g[f] = [])).push(row.id, r);
        }
      }
      /* the records of which only a part is read */
      const tenth = Math.max(1, Math.round(.1 / h));
      for (const f in FO.PART) for (let i = k % tenth; i < s.units.length; i += tenth) {
        const u = s.units[i]; if (!u) continue; const v = u[f], q = v === null || typeof v !== 'object' ? null : partOf(f, v), t = JSON.stringify(q), at = f + i; if ((this.parts2.get(at) || 'null') === t) continue;
        this.parts2.set(at, t); this.touchMan(f, i);
        if (q === null) this.hold(f, i, k, v); else { const g = P.m || (P.m = {}); (g[f] || (g[f] = [])).push(i, { $p: tidy(q) }); }
      }
      /* their ways, a few men each step, each four times a second: the points passed taken off the front, the rest as it was,
         and the points added */
      const every = Math.max(1, Math.round(.25 / h));
      for (let i = k % every; i < s.units.length; i += every) {
        const u = s.units[i]; if (!u) continue; const was = this.paths.get(i) || [], is = Array.isArray(u.path) ? u.path : [];
        if (was.length === is.length && (was.length === 0 || (was[0] === is[0] && was[was.length - 1] === is[is.length - 1]))) continue;
        let off = is.length ? was.indexOf(is[0]) : was.length; if (off < 0) off = was.length;
        let keep = 0; while (off + keep < was.length && keep < is.length && was[off + keep] === is[keep]) keep++;
        (P.a || (P.a = [])).push([i, off, keep, ...wayOf(is.slice(keep), keep > 0 ? is[keep - 1] : null)]); this.touched.paths.add(i); this.paths.set(i, is.slice());
      }
      for (const n in D.sim) { this.touched.sim.add(n); (P.s || (P.s = {}))[n] = tidy(D.sim[n]); }
      for (const m in D.mem) {
        const L = FO.memLayer(m), pol = GH.members[m], pace = Math.max(1, Math.round((pol ? pol.every || h : GH.read.includes(m) ? h : GH.restEvery) / h));
        touchMem(this.touched.mem[m] || (this.touched.mem[m] = {}), D.mem[m]);
        const r = this.member(D.mem[m], kid(kid(this.trees[L], 'sim'), m), k, pace, ['sim', m]);
        if (r !== NONE) { const T = L === 'p' ? P : M; (T.b || (T.b = {}))[m] = r; }
      }
      for (const n in FO.SWARMS) { const r = this.swarmLook(n, k); if (r) (P.g || (P.g = {}))[n] = r; }
      this.smoke.look(s.smokeField, k);
      if (D.calls) { const c = this.calls(D.calls); if (c) P.c = c; }
      for (const _ in P) { this.text.p.push([k - this.k0, P]); break; }
      for (const _ in M) { this.text.m.push([k - this.k0, M]); break; }
      if (Math.floor(s.time - this.zero.t + 1e-6) >= this.over.length) this.overLook(k);
      this.per.take += now() - t0; this.per.n++;
      if (k - this.k0 >= this.partSteps) this.part();
    }
    /* A part closed and handed on: every track ended here, its knots written, the moments after them; and a key after every
       FO.keyParts of them. */
    part()       {
      const k = this.k, k0 = this.k0; if (k === k0) return;
      const CF = this.CF, abs = this.abs, W = this.weigh, mk = ()      => ({ id: new Bytes(1 << 12), n: new Bytes(1 << 12), dk: new Bytes(1 << 14), v: new Bytes(1 << 15) });
      const B = mk(), M = mk(), groups        = [], mg        = [];
      /* (after a key, every track starts from nothing, those at rest too: a reader who begins there has seen none of them) */
      const one = (T     , L     )          => { if (abs) T.w0 = 0; endPart(T); if (T.n < 2) { T.n = T.ks.length = T.vs.length = 0; return false; } L.n.u(T.n); knots(T, k0, L); T.n = T.ks.length = T.vs.length = 0; return true; };
      for (let j = 0; j < CF.length; j++) {
        const L = FO.layerOf(CF[j]) === 'p' ? B : M, a = this.men[j], at = L.dk.n + L.v.n; let c = 0, was = 0;
        for (let i = 0; i < a.length; i++) { const T = a[i]; if (T !== undefined && one(T, L)) { L.id.u(i - was); was = i; c++; this.touchMan(CF[j], i); } }
        if (c) (L === B ? groups : mg).push(['', CF[j], this.tol[j] / 2, c]);
        if (W) W('curve', CF[j], L.dk.n + L.v.n - at);
      }
      for (const name in FO.SWARMS) {
        const Sw = this.swarm[name], C = FO.SWARMS[name], all        = [...(Sw.gone || []), ...Sw.live].sort((x     , y     ) => x[0] - y[0]); Sw.gone = null;
        for (const n in C.on) {
          let c = 0, was = 0; const at = B.dk.n + B.v.n + B.id.n;
          for (const [id, R] of all) { const T        = R.tr[n]; if (T && one(T, B)) { B.id.u(id - was); was = id; c++; } }
          if (c) groups.push([name, n, C.on[n] / 2, c]);
          if (W) W('swarm', name + '.' + n, B.dk.n + B.v.n + B.id.n - at);
        }
      }
      /* The numbers inside records: each a track by the number of its path. A path is written once, where it is first met, and
         again after a key. */
      if (abs) { this.dict.p.clear(); this.dict.m.clear(); }
      const lead      = { p: [], m: [] }, news      = { p: [], m: [] };
      for (const T of this.leaves) {
        T.live = false; endPart(T); if (T.n < 2) { T.n = T.ks.length = T.vs.length = 0; continue; }
        const q           = T.path, L = q[0] === 'men' ? FO.layerOf(q[2]) : FO.memLayer(q[1]), D = this.dict[L], key = q.join('\u0001'); let i = D.get(key);
        if (i === undefined) { i = D.size; D.set(key, i); news[L].push([T.q, ...q]); } lead[L].push([i, T]);
      }
      for (const L of ['p', 'm']         ) {
        const a = lead[L].sort((x     , y     ) => x[0] - y[0]), S0 = L === 'p' ? B : M; let was = 0; if (!a.length) continue;
        for (const [i, T] of a) { const at = S0.dk.n + S0.v.n; S0.id.u(i - was); was = i; S0.n.u(T.n); knots(T, k0, S0); T.n = T.ks.length = T.vs.length = 0; if (W) W('leaf', T.path.map((x        ) => (/^#|^\d+$/.test(x) ? '*' : x)).join('/'), S0.dk.n + S0.v.n - at); }
        (L === 'p' ? groups : mg).push(['#', 0, 0, a.length]);
      }
      const head = { k0, k1: k, t0: this.t0, runs: this.runs, abs: abs ? 1 : 0 }, out      = { i: this.partN++, k0, k1: k, t0: this.t0, t1: this.s.time, abs };
      out.p = join({ ...head, groups, paths: news.p }, B, this.holds.p, this.text.p, k0, W, this.smoke.part(this.s.smokeField, k0, k)); out.m = join({ ...head, groups: mg, paths: news.m }, M, this.holds.m, this.text.m, k0, W);
      this.abs = this.partN % FO.keyParts === 0;
      if (this.abs) { out.key = FO.bound(keyOf(this.s, this.touched, k, this.swarm, 'p'), this.smoke.whole()); out.keyM = FO.bound(keyOf(this.s, this.touched, k, this.swarm, 'm'), null); }
      this.fresh();
      this.onPart(out);
    }
    finish()       { this.part(); }
  }
  FO.keyParts = 4;
  /* A track's knots: how many steps since the last, and how far from where the last line would have gone by then (a man
     walking on at the same pace is a nought). The first from where the part before left it, or whole. */
  function knots(T     , k0        , B     )       {
    let pk = k0, pv = T.path || T.w0 === undefined ? 0 : T.w0, sl = 0;
    for (let i = 0; i < T.n; i++) {
      const k = T.ks[i] < k0 ? k0 : T.ks[i], v = T.vs[i], d = k - pk;
      B.dk.u(d); B.v.s(v - pv - Math.round(sl * d)); sl = i === 0 || d <= 0 ? 0 : (v - pv) / d; pk = k; pv = v;
    }
    T.w0 = pv;
  }
  /* A layer of a part as bytes: its head and moments as lines of text, its holds, and the four streams of its tracks. */
  function join(head     , B     , holds                    , text       , k0        , W     , smoke             )             {
    const H = new Bytes(1 << 13), names        = [], tab = new Map                (), words        = [];
    const word = (v     )         => { const s = JSON.stringify(v); let i = tab.get(s); if (i === undefined) { i = words.length; tab.set(s, i); words.push(v); } return i; };
    for (const [f, a] of holds) {
      const n = a.length / 3, ix = Array.from({ length: n }, (_, i) => i).sort((p, q) => a[p * 3] - a[q * 3] || a[p * 3 + 1] - a[q * 3 + 1]), at = H.n; let id = 0, k = k0;
      names.push([f, n]);
      for (const i of ix) {
        const u = a[i * 3], s = a[i * 3 + 1], v = a[i * 3 + 2];
        if (u !== id) { H.u((u - id) * 2 + 1); id = u; k = k0; H.u(s - k); } else H.u((s - k) * 2);
        k = s;
        if (v === null) H.u(2); else if (v === undefined) H.u(6); else if (v === true) H.u(10); else if (v === false) H.u(14);
        else if (typeof v === 'number' && Number.isInteger(v) && Math.abs(v) < 1e9) H.u((v < 0 ? -2 * v - 1 : 2 * v) * 4);
        else if (typeof v === 'number' && Math.abs(v) < 1e6 && Math.abs(v) >= .05) { const q = Math.round(v * 1000); H.u((q < 0 ? -2 * q - 1 : 2 * q) * 4 + 3); }
        else H.u(word(typeof v === 'number' ? num(v) : v) * 4 + 1);
      }
      if (W) W('hold', f, H.n - at);
    }
    const lines = [JSON.stringify({ ...head, holds: names, words })]; let last = 0;
    for (const [k, o] of text) {
      lines.push((k - last) + JSON.stringify(o)); last = k;
      if (W) for (const key in o) { if (key === 'm' || key === 'b' || key === 'g') for (const f in o[key]) W('text', key + ':' + f, JSON.stringify(o[key][f]).length); else W('text', key, JSON.stringify(o[key]).length); }
    }
    const T = enc.encode(lines.join('\n')), out = new Bytes(T.length + H.n + B.id.n + B.n.n + B.dk.n + B.v.n + 64);
    for (const a of [T, H.done(), B.id.done(), B.n.done(), B.dk.done(), B.v.done(), smoke || new Uint8Array(0)]) { out.u(a.length); out.put(a); }
    if (W && smoke) W('smoke', '', smoke.length);
    return out.done().slice();
  }
  /* a key: its record, then its smoke */
  FO.bound = (K     , smoke                   )             => { const j = enc.encode(JSON.stringify(K)), B = new Bytes(j.length + (smoke ? smoke.length : 0) + 16); B.u(j.length); B.put(j); if (smoke) B.put(smoke); return B.done().slice(); };
  FO.unbound = (b            )      => { const R = new Reads(b), K = JSON.parse(dec.decode(R.take(R.u()))); K.smoke = b.subarray(R.i); return K; };
  const now = ()         => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  FO.Recorder = Recorder; FO.points = points; FO.keyOf = keyOf;

  /* What a battle was set up as, in four numbers: its ground, its men, what they carry, and the names a man's record has.
     The file keeps the fought battle's; where the page's own are the same, the file fits it to the bit. */
  FO.digest = (s     )      => {
    const fnv = (h        , t        )         => { for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h; };
    const n3 = (v     )      => (typeof v === 'number' ? Math.round(v * 1000) : v);
    let ground = 0x811c9dc5, men = ground, kit = ground, shape = ground;
    for (const L of ['objects', 'buildings', 'trees', 'foliage']) for (const o of s[L] || []) if (o) ground = fnv(ground, n3(o.x) + ',' + n3(o.y) + ',' + n3(o.w ?? o.r) + ',' + n3(o.h) + ',' + (o.kind || o.fixture || ''));
    if (typeof s.heightAt === 'function') for (let i = 0; i < 64; i++) ground = fnv(ground, String(n3(s.heightAt(s.map.w * ((i * 37) % 64) / 64, s.map.h * (i % 8 + .5) / 8))));
    GH.bindStep(s);
    for (const u of s.units) if (u) {
      men = fnv(men, u.id + ',' + u.team + ',' + n3(u.x) + ',' + n3(u.y) + ',' + u.squad + ',' + u.weaponId + ',' + (u.person ? u.person.name : '') + ',' + (u.physique ? n3(u.physique.stature) : ''));
      kit = fnv(kit, JSON.stringify([u.kit, u.armour, u.headgear, u.magazines ? u.magazines.length : 0].map((v     ) => GH.copy(v, 0))) || '');
    }
    const u0 = s.units.find((u     ) => u); if (u0) shape = fnv(shape, Object.keys(u0).join(' '));
    const t = (h        )         => (h >>> 0).toString(36);
    return { ground: t(ground), men: t(men), kit: t(kit), shape: t(shape), n: s.units.length };
  };

  /* ---- the reader -------------------------------------------------------------------------------------------------------- */
  /* A layer's bytes as they are laid: its moments' text by step (each read when its step is laid), its holds by step, and
     its lines in the order they start. Done a few hundred tracks at a time (each `yield` a place to stop), so the next part
     can be made ready while this one plays: whole, it is 50 ms at 880 men, three pictures. `T0`: the paths met since the last
     key, by number. */
  function* openLayer(b            , w0     , T0                 )      {
    const R = new Reads(b), cut = ()             => R.take(R.u()), T = dec.decode(cut()).split('\n'), H = new Reads(cut()), I = new Reads(cut()), N = new Reads(cut()), K = new Reads(cut()), V = new Reads(cut()), smoke = cut();
    yield; const head = JSON.parse(T[0]); if (head.abs) T0.list = []; const table = T0.list; for (const p of head.paths) table.push(p);
    const k0 = head.k0, n = head.k1 - k0, text           = new Array(n + 1), words = revive(head.words);
    let at = 0; for (let i = 1; i < T.length; i++) { const c = T[i].indexOf('{'); at += +T[i].slice(0, c); text[at] = T[i].slice(c); }
    /* holds: sorted into their steps */
    let nh = 0; for (const h of head.holds) nh += h[1];
    const hs = new Int32Array(nh), hf = new Uint16Array(nh), hu = new Int32Array(nh), hv        = new Array(nh), ha = new Int32Array(n + 2); let c = 0;
    yield; head.holds.forEach((h     , f        ) => {
      let id = 0, k = 0;
      for (let i = 0; i < h[1]; i++) {
        const t = H.u(); if (t % 2) { id += (t - 1) / 2; k = H.u(); } else k += t / 2;
        const x = H.u(), z = x % 4, q = (x - z) / 4;
        hs[c] = k; hf[c] = f; hu[c] = id; ha[k + 1 > n + 1 ? n + 1 : k + 1]++;
        hv[c++] = z === 0 ? (q % 2 ? -(q + 1) / 2 : q / 2) : z === 3 ? (q % 2 ? -(q + 1) / 2 : q / 2) / 1000 : z === 1 ? words[q] : q === 0 ? null : q === 1 ? undefined : q === 2;
      }
    });
    for (let i = 1; i < n + 2; i++) ha[i] += ha[i - 1];
    const hx = new Int32Array(nh), fill = ha.slice(); for (let i = 0; i < nh; i++) hx[fill[hs[i]]++] = i;
    /* lines: every pair of knots whose values differ */
    const G        = []; c = 0;
    const push = (g     , who        , a        , b2        , v        , v2        )       => { g.ka.push(a); g.kb.push(b2); g.va.push(v); g.sl.push((v2 - v) / (b2 - a)); g.ve.push(v2); g.who.push(who); };
    const make = (kind        , f        , sw        )      => { const g = { kind, f, sw, ka: []       , kb: []       , va: []       , sl: []       , ve: []       , who: []        }; G.push(g); return g; };
    for (const [sw, f, q0, count] of head.groups) {
      const leaf = sw === '#', g = make(leaf ? 'leaf' : sw ? 'swarm' : 'man', f, sw), base = leaf ? null : w0(sw, f); let id = 0; if (leaf) g.paths = table;
      for (let i = 0; i < count; i++) {
        id += I.u(); const q = leaf ? table[id][0] : q0;
        const nk = N.u(); let k = 0, v = leaf ? 0 : base.get(id) || 0, pk = 0, pv = v, sl = 0;
        for (let j = 0; j < nk; j++) {
          const d = K.u(); k = pk + d; v = pv + Math.round(sl * d) + V.s(); sl = j === 0 || d <= 0 ? 0 : (v - pv) / d;
          if (j > 0 && v !== pv && d > 0) push(g, id, k0 + pk, k0 + k, pv * q, v * q);
          pk = k; pv = v;
        }
        if (base) base.set(id, v); if (++c % 300 === 0) yield;
      }
    }
    for (const g of G) {
      yield;
      const m = g.ka.length, a = new Int32Array(n + 2), ix = new Int32Array(m); for (let i = 0; i < m; i++) a[g.ka[i] - k0 + 1]++;
      for (let i = 1; i < n + 2; i++) a[i] += a[i - 1]; const f = a.slice(); for (let i = 0; i < m; i++) ix[f[g.ka[i] - k0]++] = i;
      g.at = a; g.ix = ix; g.k0 = k0; g.n = 0; g.A = new Int32Array(m);
      g.ka = Int32Array.from(g.ka); g.kb = Int32Array.from(g.kb); g.who = Int32Array.from(g.who); g.va = Float64Array.from(g.va); g.sl = Float64Array.from(g.sl); g.ve = Float64Array.from(g.ve);
    }
    return { head, text, ha, hx, hf, hu, hv, hn: head.holds.map((h     ) => h[0]), G, smoke };
  }
  /* Laying a field's lines at step k, compiled with the field's own name: the lines that start here join those going on,
     each is laid, and those that end here leave. What follows from a field is laid with it: his velocity from his place
     (metres in the step, over its length h; still again the step after he stops), his stride's rate from its phase (which
     runs up and wraps, so only its rise is read). `M`: the men it was given to last step. */
  const LAYERS = new Map             (), FOLLOWS      = { x: '_vx', y: '_vy', _stride: '_strideHz' };
  function layerFor(kind        , f        )      {
    const key = kind + f; let F = LAYERS.get(key); if (F) return F;
    const own = 'u[' + JSON.stringify(f) + ']', who = kind === 'man' ? 'U[who[s]]' : 'U.get(who[s])', fol = kind === 'man' ? FOLLOWS[f] : undefined;
    const put = fol === undefined ? 'if(u)' + own + '=v;' : fol === '_strideHz' ? 'if(u){const d=v-' + own + ';if(d>0)u._strideHz=d/h;' + own + '=v;M.push(who[s]);}' : 'if(u){u.' + fol + '=(v-' + own + ')/h;' + own + '=v;M.push(who[s]);}';
    F = new Function('U', 'G', 'k', 'h', 'M', `const A=G.A,at=G.at,ix=G.ix,ka=G.ka,kb=G.kb,va=G.va,sl=G.sl,ve=G.ve,who=G.who,i0=k-G.k0-1;let n=G.n,v=0;
${fol === undefined ? '' : 'for(let i=0;i<M.length;i++){const u=U[M[i]];if(u)u.' + fol + '=0;}M.length=0;'}
for(let p=at[i0],e=at[i0+1];p<e;p++)A[n++]=ix[p];
for(let i=0;i<n;i++){const s=A[i],u=${who};if(kb[s]<=k){v=ve[s];A[i--]=A[--n];}else v=va[s]+sl[s]*(k-ka[s]);${put}}
G.n=n;`);
    LAYERS.set(key, F); return F;
  }
  function catchUp(G     , U     , k        , held     )       {
    const { ix, ka, kb, va, sl, ve, who, at } = G, own = G.f, man = G.kind === 'man', e = at[Math.min(at.length - 1, k - G.k0)]; let n = 0;
    for (let p = 0; p < e; p++) {
      const s = ix[p]; if (kb[s] > k) G.A[n++] = s;
      const u = man ? U[who[s]] : U.get(who[s]); if (!u) continue;
      if (held) { const h = held.get(who[s]); if (h !== undefined && kb[s] <= h) continue; }
      u[own] = kb[s] <= k ? ve[s] : va[s] + sl[s] * (k - ka[s]);
    }
    G.n = n;
  }
  /* a list's record by its id, kept until the list is another or has grown */
  const LISTS = new WeakMap          ();
  const inList = (a     , id        )      => {
    let I = LISTS.get(a); if (I && I.n === a.length) { const o = I.m.get(id); if (o) return o; }
    I = { n: a.length, m: new Map() }; for (const x of a) if (x && typeof x === 'object') { const q = x.id ?? x.pid; if (q !== undefined) I.m.set(String(q), x); } LISTS.set(a, I); return I.m.get(id);
  };
  const DEL = { $del: 1 };
  /* One record held in two places (a plan's goal that is its leader's too; a message in the log and on the net) is one in
     the battle until one of them is given another, and the file says only what each place then holds. Laid into the record
     they share, one's change would be the other's as well. So before anything is laid, each place has its own. */
  function own(g     )       {
    const seen = new Set     (), plain = (v     )          => { const p = Object.getPrototypeOf(v); return p === Object.prototype || p === Array.prototype || p === null; };
    const look = (o     , k     , d        )       => {
      const v = o[k]; if (v === null || typeof v !== 'object' || !plain(v)) return;
      const c = GH.copy(v, 99); if (c === null || typeof c !== 'object' || c.$ref !== undefined || c.$sim) return;
      if (seen.has(v)) { o[k] = GH.live(g, GH.copy(v, 0)); return; }
      seen.add(v); if (d < 5) for (const q in v) if (v[q] !== null && typeof v[q] === 'object') look(v, q, d + 1);
    };
    GH.bindStep(g);
    for (const u of g.units) if (u) for (const f in u) if (u[f] !== null && typeof u[f] === 'object' && f !== 'person' && f !== 'physique') look(u, f, 3);
    for (const m of ['radioLog', 'events', 'medical', 'stats', ...FO.MIND_SIM]) if (g[m]) look(g, m, 0);
  }

  /* Reads a fought battle onto the page's own: a battle set up from the same seed and settings, and never stepped after its
     first. `lay()` lays the next step; `seek(k)` goes to any step whose parts have come. */
  /* what was there before: nothing at all, or a record in part or whole */
  const GONE = { gone: 1 }; class Kept {                                      }
  class Reader {
                                                                                                                                                                                                                                                                                                                                                              
                                                                                                                                                                        
    constructor(sim     , opts      ) {
      const o = opts || {};
      this.g = sim; this.k = 0; this.parts = []; this.keys = []; this.cur = null; this.w0 = {}; this.menPool = new Map(); this.minds = false; this.late = null; this.moved = {}; this.tables = { p: { list: [] }, m: { list: [] } }; this.ahead = null; this.loud = true; this.held = new Map(); this.target = -1; this.ms = { lay: 0, n: 0, open: 0 };
      this.CF = Object.keys(FO.CURVES); this.onJump = o.onJump || null;
      if (!o.begun) FO.begin(sim);
      this.tick0 = sim.tick || 0; this.n0 = sim.units.length; this.zero = { t: sim.time };
      this.O = { men: new Map(), sim: new Map(), mem: {}, sw: {}, leaf: new Map() };
      own(sim);
      this.sw = {}; for (const n in FO.SWARMS) this.swarmFrom(n, null);
      for (const n in FO.SWARMS) this.O.sw[n] = [...this.sw[n].live];
      this.smoke = new SmokeTape(sim);
    }
    /* the numbers of a swarm's members: as the battle numbered those it was set up with, in their order */
    swarmFrom(name        , list              )       {
      const a = this.g[name], live = new Map             ();
      if (list) { const arr = Array.isArray(a) ? a : (this.g[name] = []); arr.length = 0; for (const [id, o] of list) { live.set(id, o); arr.push(o); } }
      else if (Array.isArray(a)) { let i = 0; for (const o of a) if (o && typeof o === 'object') live.set(i++, o); }
      this.sw[name] = { live };
    }
    /* a part's bytes as they came (unpacked); `m` may come later, or never */
    setPart(i        , p     )       { const q = this.parts[i] || (this.parts[i] = { i }); Object.assign(q, p); }
    /* a part's bytes let go (it can be given again) */
    dropPart(i        )       { const q = this.parts[i]; if (q && !(this.cur && this.cur.q === q) && !(this.ahead && this.ahead.q === q)) { q.p = null; q.m = null; } }
    setKey(i        , k        , picture                   , minds                   )       { const q = this.keys[i] || (this.keys[i] = { k, p: null, m: null }); if (picture) q.p = picture; if (minds) q.m = minds; }
    partAt(k        )      { let a = 0, b = this.parts.length - 1; while (a <= b) { const m = (a + b) >> 1, q = this.parts[m]; if (!q) { b = m - 1; continue; } if (k < q.k0) b = m - 1; else if (k >= q.k1) a = m + 1; else return q; } return null; }
    /* whether step k + 1 can be laid */
    ready(k        )          { const C = this.cur; if (C && k >= C.q.k0 && k < C.q.k1) return true; const q = this.partAt(k); return !!(q && q.p); }
    get steps()         { const q = this.parts[this.parts.length - 1]; return q ? q.k1 : 0; }
    /* where the parts read so far left each track, which is where the next part's first knot is counted from */
    base(sw        , f        )                      { const n = sw + '|' + f; return this.w0[n] || (this.w0[n] = new Map()); }
    /* A part being made ready to lay: its layers opened, and what its lines will move noted as it was, for a jump back. */
    *making(A     )      {
      const q = A.q, base = (sw        , f        )      => this.base(sw, f); if (q.abs) this.w0 = {};
      A.layers.push(yield* openLayer(q.p, base, this.tables.p)); if (A.minds) A.layers.push(yield* openLayer(q.m, base, this.tables.m));
      const H = A.H = new Float64Array(q.k1 - q.k0 + 1); let i = 1; for (const [n, h] of A.layers[0].head.runs) for (let j = 0; j < n; j++) H[i++] = h; H[0] = H[1];
      const T = A.T = new Float64Array(H.length); T[0] = A.layers[0].head.t0; for (let j = 1; j < T.length; j++) T[j] = T[j - 1] + H[j];
      for (const L of A.layers) for (const g of L.G) if (g.kind === 'man') { yield; let o = this.O.men.get(g.f); if (!o) this.O.men.set(g.f, o = new Map()); for (const id of g.who) if (id < this.n0 && !o.has(id)) { const u = this.g.units[id]; if (u) o.set(id, u[g.f] === undefined ? GONE : u[g.f]); } }
        else if (g.kind === 'leaf') { yield; const o = this.O.leaf; let was = -1; for (const w of g.who) { if (w === was) continue; was = w; const p = g.paths[w], n = p.join('/'); if (o.has(n)) continue; const r = this.holder(p), v = r ? r[p[p.length - 1]] : undefined; o.set(n, typeof v === 'number' ? [p, v] : null); } }
    }
    /* the record a number that moves is in, by its path: a man's (men, his id, the field, ...) or the battle's (sim, the member, ...) */
    holder(p       )      {
      let o = p[1] === 'men' ? this.g.units[p[2]] : this.g; const last = p.length - 1;
      for (let j = p[1] === 'men' ? 3 : 2; j < last && o !== null && o !== undefined; j++) { const f = p[j]; o = f.charCodeAt(0) === 35 ? (Array.isArray(o) ? inList(o, f.slice(1)) : undefined) : o[f]; }
      return o !== null && typeof o === 'object' ? o : null;
    }
    /* The next part, a few milliseconds of it at a time, while this one plays; true when there is nothing left to do. */
    prepare(ms        )          {
      const C = this.cur, q = C && this.parts[C.q.i + 1]; if (!q || !q.p || !!q.m !== this.minds) return true; let A = this.ahead;
      if (!A || A.q !== q) { A = this.ahead = { q, minds: this.minds, layers: [], H: null, T: null, go: null, done: false }; A.go = this.making(A); }
      const t0 = now(); while (!A.done && now() - t0 < ms) A.done = A.go.next().done; return A.done;
    }
    /* The minds go with a part if they went with the one before it, or it is the first; or after a key, which says what they
       were by then (they may have come later than the picture, or in part). */
    open(q     )       {
      const t0 = now(); let A = this.ahead; this.ahead = null;
      if (!A || A.q !== q) {
        if (!q.m) this.minds = false;
        else if (!this.minds) { if (q.k0 === 0) this.minds = true; else if (q.abs) { const K = this.keyBy(q.k0); if (K) { this.layKey(K); this.minds = true; } } }
        A = { q, minds: this.minds, layers: [], H: null, T: null, go: null, done: false }; A.go = this.making(A);
      }
      while (!A.done) A.done = A.go.next().done;
      this.cur = A; this.held = new Map(); this.smoke.open(A.layers[0].smoke, q.k0); this.ms.open += now() - t0;
    }
    keyBy(k        )      { const i = this.keys.findIndex((q) => q && q.k === k && q.m); return i < 0 ? null : this.keyAt(i, 'm'); }
    /* what a field, a member or a record was before the file touched it, so that a jump back can put it back */
    keepMan(f        , id        , v      )       {
      if (id >= this.n0) return; let o = this.O.men.get(f); if (!o) this.O.men.set(f, o = new Map()); const u = this.g.units[id]; if (!u) return; const T = o.get(id), is = u[f];
      if (T === undefined && (is === null || typeof is !== 'object')) { o.set(id, is === undefined ? GONE : is); return; }
      if (T !== undefined && !(T instanceof Kept)) return; const K = T || new Kept(); if (!T) o.set(id, K); this.keepMem(K, is, { w: v });
    }
    keepMem(T     , v     , d     )       {
      if (d.fleet) {
        const F = d.fleet, K = T.key = F.key || T.key || 'id'; if (!T.pool) { T.pool = new Map(); T.ids = Array.isArray(v) ? v.filter((x     ) => x && typeof x === 'object').map((x     ) => x[K]) : []; }
        if (Array.isArray(v)) { for (const x of v) if (x && typeof x === 'object') T.pool.set(x[K], x); if (F.ids) { const have = new Set(v.map((x     ) => x && x[K])); for (const id of F.ids) if (!have.has(id) && T.pool.has(id)) v.push(T.pool.get(id)); } }
        const C = T.ch || (T.ch = new Map());
        if (F.ch) for (const [id, , f] of F.ch) { const o = T.pool.get(id); if (!o || (T.born && T.born.has(id))) { (T.born || (T.born = new Set())).add(id); continue; } let s = C.get(id); if (!s) C.set(id, s = new Map()); for (const n in f) if (!s.has(n)) s.set(n, n in o && typeof o[n] !== 'function' ? GH.copy(o[n], 1) : DEL); }
        return;
      }
      if (d.f) { const f = T.f || (T.f = {}); for (const n in d.f) this.keepMem(f[n] || (f[n] = {}), v && typeof v === 'object' ? v[n] : undefined, d.f[n]); return; }
      if ('w' in d || d.e) {
        if ('all' in T) return; const w = d.e ? null : d.w, patch = w !== null && typeof w === 'object' && w.$p && v !== null && typeof v === 'object';
        if (patch) { const K = T.keys || (T.keys = new Map()); for (const k in w.$p) if (!K.has(k)) K.set(k, k in v && typeof v[k] !== 'function' ? GH.copy(v[k], 1) : DEL); return; }
        const c = v === undefined ? GONE : GH.copy(v, 0); if (T.keys && c !== null && typeof c === 'object') { for (const [k, x] of T.keys) if (x === DEL) delete c[k]; else c[k] = x; T.keys = null; } T.all = c; return;
      }
      if (d.ruts) { T.ruts = 1; return; }
      if (d.rebake) { if (!('last' in T)) T.last = { rebake: 1, serial: d.serial === undefined ? null : null }; }
    }
    undoMem(T     )      {
      if ('all' in T) return { w: T.all === GONE ? undefined : T.all };
      if (T.keys) return { w: { $p: Object.fromEntries(T.keys) } };
      if (T.f) { const f      = {}; for (const n in T.f) { const d = this.undoMem(T.f[n]); if (d) f[n] = d; } return { f }; }
      if (T.pool) return { fleet: { key: T.key, ids: T.ids, ch: [...(T.ch || [])].map(([id, s]     ) => [id, 0, Object.fromEntries(s)]) } };
      return null;
    }
    layMem(b     )       { for (const m in b) { const T = this.O.mem[m] || (this.O.mem[m] = this.g[m] === undefined ? { none: 1 } : {}); if (!T.none) this.keepMem(T, this.g[m], b[m]); } }
    /* one step's moments */
    moments(P     , k        )       {
      const g = this.g;
      if (P.w) for (const [id, team, x, y, weapon, squad] of P.w) this.man(id, team, x, y, weapon, squad);
      const rows = new Map             ();
      if (P.m) for (const f in P.m) { const a = P.m[f]; for (let i = 0; i < a.length; i += 2) { const id = a[i]; if (!g.units[id]) continue; this.keepMan(f, id, a[i + 1]); let r = rows.get(id); if (!r) rows.set(id, r = { id, f: {} }); r.f[f] = a[i + 1]; } }
      if (P.a) for (const e of P.a) this.way(e);
      if (P.s) for (const n in P.s) if (!this.O.sim.has(n)) this.O.sim.set(n, g[n] === undefined ? undefined : GH.copy(g[n], 0));
      if (P.b) this.layMem(P.b);
      if (rows.size || P.s || P.b) g.ghostApply({ men: [...rows.values()], sim: P.s || {}, mem: P.b || {} });
      if (P.g) for (const n in P.g) this.swarm(n, P.g[n]);
    }
    man(id        , team     , x        , y        , weapon     , squad     )       {
      const g = this.g; if (g.units[id]) return; while (g.units.length < id) g.units.push(null);
      const was = this.menPool.get(id); g.units[id] = was || g.soldier(id, team, x, y, weapon, squad); this.menPool.set(id, g.units[id]);
    }
    way(e       )       {
      const u = this.g.units[e[0]]; if (!u) return; let p = u.path; if (!Array.isArray(p)) p = u.path = [];
      const o = this.O.ways || (this.O.ways = new Map()); if (!o.has(u.id) && u.id < this.n0) o.set(u.id, p.slice());
      p.splice(0, e[1]); p.length = Math.min(p.length, e[2]); const q = e[3]; if (q === 0) { for (let i = 4; i < e.length; i++) p.push(GH.live(this.g, e[i])); return; }
      const l = p.length ? p[p.length - 1] : null; let x = l ? Math.round(l.x * q) : 0, y = l ? Math.round(l.y * q) : 0; for (let i = 4; i < e.length; i += 2) { x += e[i]; y += e[i + 1]; p.push({ x: x / q, y: y / q }); }
    }
    swarm(n        , D     )       {
      const g = this.g, S0 = this.sw[n]; let a = g[n]; if (!Array.isArray(a)) a = g[n] = [];
      if (D.d) { const gone = new Set(); for (const id of D.d) { const o = S0.live.get(id); if (o) { gone.add(o); S0.live.delete(id); } } let j = 0; for (let i = 0; i < a.length; i++) if (!gone.has(a[i])) a[j++] = a[i]; a.length = j; }
      if (D.b) for (const [id, r] of D.b) { const o = GH.live(g, r); S0.live.set(id, o); a.push(o); }
      if (D.f) for (const [id, f, v] of D.f) { const o = S0.live.get(id); if (!o) continue; o[f] = v; if (v === true && f === FO.SWARMS[n].still) for (const m of FO.SWARMS[n].made) o[m] = 0; }
    }
    /* What a record keeps of the step before (a grapple's joints, a seat's lean), for the drawing between the two: as it
       stands now, before this step is laid (FO.PRUNE left it out of the file for that). */
    follow()       {
      const g = this.g;
      for (const u of g.units) if (u) for (const f of ['cqc', '_bp']) { const b = u[f]; if (!b || typeof b !== 'object') continue; for (const n of ['J', 'W']) { const v = b[n]; if (!v || typeof v !== 'object' || !v.length) continue; const w = b[n + '0']; if (w && w.length === v.length && w !== v && w.set && v.set) w.set(v); else b[n + '0'] = v.slice(); } }
      for (const v of g.vehicles || []) if (v && v.crew) for (const c of v.crew) { const r = c && c.ride; if (!r || r.th === undefined) continue; const p = r.p && r.p.length === 5 ? r.p : (r.p = [0, 0, 0, 0, 0]); p[0] = r.th; p[1] = r.ph || 0; p[2] = r.al || 0; p[3] = r.be || 0; p[4] = r.s || 0; if (r.wf !== undefined) { const w = r.pw || (r.pw = [0, 0, 0]); w[0] = r.wf; w[1] = r.wr; w[2] = r.wu; } }
    }
    leaves(G     , k        )       {
      const { A, at, ix, ka, kb, va, sl, ve, who, paths } = G, i0 = k - G.k0 - 1; let n = G.n;
      for (let p = at[i0], e = at[i0 + 1]; p < e; p++) A[n++] = ix[p];
      for (let i = 0; i < n; i++) {
        const s = A[i], p = paths[who[s]], end = kb[s] <= k, v = end ? ve[s] : va[s] + sl[s] * (k - ka[s]); if (end) A[i--] = A[--n];
        const o = this.holder(p); if (o) { const f = p[p.length - 1]; if (o[f] !== undefined || !Array.isArray(o)) o[f] = v; }
      }
      G.n = n;
    }
    /* The next step laid: what the ghost of a battle fought in a worker gets from its diff (ghostApply), from the file. */
    lay(quiet          )          {
      const g = this.g, k = this.k + 1, t0 = now();
      if (!this.cur || k > this.cur.q.k1 || k <= this.cur.q.k0) { const q = this.partAt(k - 1); if (!q || !q.p) return false; this.open(q); }
      const C = this.cur, i = k - C.q.k0; let calls      = null;
      if (!quiet && FO.SWARMS.projectiles.prev && Array.isArray(g.projectiles)) for (const p of g.projectiles) { p.px = p.x; p.py = p.y; p.pz = p.z; }
      if (!quiet) this.follow();
      for (const L of C.layers) {
        for (let p = L.ha[i], e = L.ha[i + 1]; p < e; p++) {
          const j = L.hx[p], f = L.hn[L.hf[j]], id = L.hu[j], u = g.units[id];
          if (u) { this.keepMan(f, id); u[f] = L.hv[j]; } else (this.late || (this.late = [])).push([f, id, L.hv[j]]);
          if (FO.CURVES[f] !== undefined) { let m = this.held.get(f); if (!m) this.held.set(f, m = new Map()); m.set(id, k); }
        }
        const t = L.text[i]; if (t === undefined) continue;
        let P = JSON.parse(t); if (t.includes('"$u"') || t.includes('"$n"') || t.includes('"$ta"')) P = revive(P);
        this.moments(P, k); if (P.c) calls = P.c;
      }
      if (this.late) { for (const [f, id, v] of this.late) { const u = g.units[id]; if (u) u[f] = v; } this.late = null; }
      for (const L of C.layers) for (const G of L.G) { if (G.kind === 'leaf') this.leaves(G, k); else if (!quiet) layerFor(G.kind, G.f)(G.kind === 'man' ? g.units : this.sw[G.sw].live, G, k, C.H[i], this.moved[G.f] || (this.moved[G.f] = [])); }
      this.k = k; this.stamp();
      if (!quiet) { this.smoke.lay(k, C.H[i]); this.rounds(); this.tell(calls, C.H[i]); }
      this.ms.lay += now() - t0; this.ms.n++;
      return true;
    }
    /* the battle's clock, and how long its next step is */
    stamp()       { const C = this.cur, g = this.g; if (!C) { g.time = this.zero.t; g.tick = this.tick0; return; } const i = this.k - C.q.k0; g.time = C.T[i]; g.tick = this.tick0 + this.k; g.stepSeconds = C.H[i + 1] || C.H[i]; }
    /* the ways of the rounds this step, for the page's ears (ballistics.ts, segmentRing: a crack goes past where the round
       went) */
    rounds()       {
      const g = this.g, R = S.segmentRingModel, a = g.projectiles; if (!R || !R.on || !Array.isArray(a) || !a.length) return; const c = R.cap, h = g.stepSeconds; let r = g.segmentRing;
      if (!r || r.cap !== c) { const F = ()      => new Float64Array(c); r = g.segmentRing = { cap: c, seq: 0, ax: F(), ay: F(), az: F(), bx: F(), by: F(), bz: F(), t0: F(), t1: F(), speed: new Float32Array(c), owner: new Int32Array(c), kind: new Uint8Array(c), who: new Array(c).fill(null), round: new Array(c).fill(null) }; }
      for (const p of a) {
        const dx = p.x - p.px, dy = p.y - p.py, dz = p.z - p.pz, d = Math.hypot(dx, dy, dz); if (!(d > 0)) continue; const i = r.seq % c; r.seq++;
        r.ax[i] = p.px; r.ay[i] = p.py; r.az[i] = p.pz; r.bx[i] = p.x; r.by[i] = p.y; r.bz[i] = p.z; r.t0[i] = g.time - h; r.t1[i] = g.time; r.speed[i] = d / h;
        r.owner[i] = typeof p.owner === 'number' ? p.owner : -1; r.kind[i] = p.kind === 'bullet' ? 0 : p.kind === 'fragment' ? 1 : p.kind === 'rocket' ? 2 : 3; r.who[i] = p.owner ?? null; r.round[i] = p.round || null;
      }
    }
    /* what the page does when the battle does something (ghost-relay.ts), on the state it led to */
    tell(c     , h        )       {
      const g = this.g; if (!g.ghostReplay) return;
      const node = (a       )      => ({ m: a[0], a: a[1], k: a[2] ? a[2].map(node) : null, r: a[3] });
      if (c && !this.loud) c = c.map(function hush(a       )      { return [a[0], a[1], a[2] ? a[2].filter((x     ) => x[0] !== 'onSound').map(hush) : 0, a[3]]; });
      g.ghostReplay(c ? c.map(node) : [{ m: 'step', a: [h], r: undefined, k: [{ m: 'updateProjectiles', a: [h], r: undefined, k: null }] }]);
    }
    /* Everything the file has touched put back as it was, and a key laid on it. */
    restore(key     )       {
      const g = this.g, O = this.O, rows = new Map             (), row = (id        )      => { let r = rows.get(id); if (!r) rows.set(id, r = { id, f: {} }); return r; };
      const n = key ? key.n : this.n0; for (let i = n; i < g.units.length; i++) if (g.units[i]) this.menPool.set(i, g.units[i]); if (g.units.length > n) g.units.length = n;
      for (const [f, m] of O.men) for (const [id, v] of m) { const u = g.units[id]; if (!u) continue; if (v === GONE) u[f] = undefined; else if (v instanceof Kept) row(id).f[f] = this.undoMem(v).w; else u[f] = v; }
      for (const e of O.leaf.values()) if (e) { const o = this.holder(e[0]); if (o) o[e[0][e[0].length - 1]] = e[1]; }
      if (O.ways) for (const [id, p] of O.ways) { const u = g.units[id]; if (u) u.path = p.slice(); }
      const mem      = {}; for (const m in O.mem) { if (O.mem[m].none) { g[m] = undefined; continue; } const d = this.undoMem(O.mem[m]); if (d) mem[m] = d; if (O.mem[m].pool && Array.isArray(g[m])) { const have = new Set(g[m]); for (const x of O.mem[m].pool.values()) if (!have.has(x)) g[m].push(x); } }
      const M = g.rutCells && g.rutCells(); if (M) { M.cells.clear(); M.sq.clear(); }
      g.ghostApply({ men: [...rows.values()], sim: Object.fromEntries(O.sim), mem });
      for (const s in FO.SWARMS) this.swarmFrom(s, O.sw[s]);
      this.w0 = {}; this.k = 0; this.cur = null; this.ahead = null; this.minds = false;
      if (key) this.layKey(key); else this.stamp(); this.smoke.reset(key ? key.smoke : null);
    }
    layKey(K     )       {
      const g = this.g, sm = K.smoke; delete K.smoke; revive(K); K.smoke = sm; this.w0 = {};
      for (const [id, team, x, y, weapon, squad] of K.made || []) if (id < K.n) this.man(id, team, x, y, weapon, squad);
      const P      = { m: {}, a: null, s: K.s, b: K.b };
      for (const f in K.men) { const a = K.men[f], rec        = []; for (let i = 0; i < a.length; i += 2) { const u = g.units[a[i]], v = a[i + 1]; if (!u) continue; if (v === null || typeof v !== 'object') { this.keepMan(f, a[i]); u[f] = v; } else rec.push(a[i], v); } if (rec.length) P.m[f] = rec; }
      this.moments(P, K.k);
      for (const [id, ...p] of K.a) { const u = g.units[id]; if (u) this.way([id, Array.isArray(u.path) ? u.path.length : 0, 0, ...p]); }
      for (const n in K.g) this.swarmFrom(n, K.g[n].map(([id, r]     ) => [id, GH.live(g, r)]));
      this.k = K.k; g.time = K.t; g.tick = this.tick0 + K.k;
    }
    /* A page of another edition sets the battle up otherwise than the one that was fought: the men fall in at other places, or
       carry other things. The file has the whole of its battle's first moment (z), which is laid here before anything else,
       so what follows is laid on what it was fought from. The ground is made by the page, and has to be the same. */
    origin(bytes            )       {
      const K = FO.unbound(bytes), g = this.g; this.n0 = 0;
      if (g.units.length > K.n) g.units.length = K.n; this.layKey(K);
      this.k = 0; this.cur = null; this.ahead = null; this.minds = false; this.n0 = g.units.length; this.zero = { t: K.t }; this.w0 = {};
      this.O = { men: new Map(), sim: new Map(), mem: {}, sw: {}, leaf: new Map() }; own(g); for (const n in FO.SWARMS) this.O.sw[n] = [...this.sw[n].live]; this.menPool = new Map(); for (const u of g.units) if (u) this.menPool.set(u.id, u); this.stamp();
      this.smoke.reset(K.smoke); this.smoke.first = this.smoke.g.map((m     ) => new Map(m)); this.smoke.lay(0, g.stepSeconds || 1 / 60, true);
    }
    keyAt(i        , L           )      { const q = this.keys[i], b = q && q[L]; return b ? FO.unbound(b) : null; }
    /* Where a jump to step k starts from: here, if k is ahead and no key is nearer; else the last key before it that has
       come, or the beginning. */
    from(k        )      { let best      = null; this.keys.forEach((q, i) => { if (q && q.p && q.k <= k && (!best || q.k > best.k)) best = { i, k: q.k }; }); if (this.k <= k && (!best || best.k <= this.k)) return { here: 1, k: this.k }; return best || { i: -1, k: 0 }; }
    /* Go to step k, at most `ms` of work at a time; true when there. False again and again while it works, and while a part
       it needs has not come. */
    seek(k        , ms         )          {
      const t0 = now(); if (this.target !== k) { this.target = k; const f = this.from(k); if (!f.here) { this.restore(f.i < 0 ? null : this.keyAt(f.i, 'p')); if (this.onJump) this.onJump(); } }
      while (this.k < k) { if (!this.lay(true)) { this.rest(); this.target = -1; return false; } if (this.k === this.cur.q.k1 && this.k < k) this.rest(); if (ms && now() - t0 > ms) { this.rest(); return this.k >= k; } }
      this.rest(); this.target = -1; return true;
    }
    /* after steps laid without their lines: each line's number as it stands at this step */
    rest()       {
      const C = this.cur; if (!C) return; for (const L of C.layers) for (const G of L.G) if (G.kind !== 'leaf') catchUp(G, G.kind === 'man' ? this.g.units : this.sw[G.sw].live, this.k, G.kind === 'man' ? this.held.get(G.f) : null);
      for (const p of this.g.projectiles || []) { p.px = p.x; p.py = p.y; p.pz = p.z; }
      this.smoke.lay(this.k, this.g.stepSeconds || 1 / 60, true);
    }
  }
  FO.Reader = Reader;

  /* ---- taking a battle up again --------------------------------------------------------------------------------------------- */
  /* A battle read from a file stands as the page needs it. To be fought on from here it wants what the page never asked for:
     the rounds in the air their speed now and the lists of what they have passed through, a man at a dressing how long he has left, and every man his next thought,
     spread over the next third of a second as they are when a battle begins. The rest each man works out again at that
     thought. It goes on as a battle from this moment, not as the one that was fought: the dice fall anew. */
  FO.wake = (g     )       => {
    const h = g.stepSeconds || 1 / 60;
    for (const p of g.projectiles || []) {
      if (!p) continue; if (!p.ignored || !p.ignored.has) p.ignored = new Set(); if (!p.bodyIgnored || !p.bodyIgnored.has) p.bodyIgnored = new Set();
      const v0 = Math.hypot(p.vx || 0, p.vy || 0, p.vz || 0), dx = p.x - p.px, dy = p.y - p.py, dz = p.z - p.pz, d = Math.hypot(dx, dy, dz);
      if (d > .01) { p.vx = dx / h; p.vy = dy / h; p.vz = dz / h; if (v0 > 0 && typeof p.energy === 'number') p.energy *= Math.min(1, (d / h / v0) ** 2); }
    }
    for (const u of g.units) {
      if (!u) continue; u.think = (u.id % 10) * .035;
      if (u.treating !== null && u.treating !== undefined && !u.treatTier) u.treatTier = u.treating === u.id ? 'self' : 'buddy';
      if (u.treatUntil === undefined || !(u.treatUntil < g.time + 600)) u.treatUntil = g.time + 5;
      if (!Array.isArray(u.path)) u.path = [];
    }
  };

  /* ---- the file ------------------------------------------------------------------------------------------------------------ */
  /* CFB1, the length of the head in four bytes, the head (JSON, packed), and the sections one after another, each packed by
     itself. The head names every section, where it is, how long it is and its check, so one may be asked for alone. They lie in the
     order they are wanted: the seconds in outline (o), the picture's parts in time (p0 p1 ..., each key after the part it
     follows: k3), then the minds' (m0 ..., n3), then the beginning whole (z), which only a page of another edition needs.
     So a file that is played while it comes can begin with its first part. */
  class Binder {
                                                                   
    constructor() { this.list = []; this.parts = []; this.keys = []; }
    async add(name        , raw            )               { const z = await FO.pack(raw), s = { name, z, sum: FO.sum(z), raw: raw.length }; this.list.push(s); return s; }
    async part(p     )                {
      this.parts.push([p.k0, p.k1, +p.t0.toFixed(3), +p.t1.toFixed(3), p.abs ? 1 : 0]); await this.add('p' + p.i, p.p); await this.add('m' + p.i, p.m);
      if (p.key) { this.keys.push([p.i, p.k1]); await this.add('k' + p.i, p.key); await this.add('n' + p.i, p.keyM); }
    }
    order()        { const w = (s     )         => { const c = s.name[0], n = +s.name.slice(1); return c === 'o' ? -1 : c === 'p' ? n * 2 : c === 'k' ? n * 2 + 1 : c === 'm' ? 1e6 + n * 2 : c === 'n' ? 1e6 + n * 2 + 1 : 3e6; }; return this.list.sort((a, b) => w(a) - w(b)); }
    head(meta     )      { let at = 0; const sections = this.order().map((s) => { const r = [s.name, at, s.z.length, s.sum]; at += s.z.length; return r; }); return { ...meta, v: FO.version, parts: this.parts, keys: this.keys, sections, bytes: at }; }
    async bytes(meta     )                      {
      const h = await FO.pack(enc.encode(JSON.stringify(this.head(meta)))), n = this.list.reduce((a, s) => a + s.z.length, 8 + h.length), out = new Uint8Array(n);
      out.set(enc.encode(FO.magic), 0); new DataView(out.buffer).setUint32(4, h.length, true); out.set(h, 8); let at = 8 + h.length; for (const s of this.order()) { out.set(s.z, at); at += s.z.length; }
      return out;
    }
  }
  /* The head of a file from its first bytes: null while there are too few of them. `at`: where the sections begin. */
  FO.readHead = async (b            )               => {
    if (b.length < 8) return null; if (dec.decode(b.subarray(0, 4)) !== FO.magic) throw new Error('This is not a fought battle.');
    const n = new DataView(b.buffer, b.byteOffset, b.byteLength).getUint32(4, true); if (b.length < 8 + n) return null;
    const head = JSON.parse(dec.decode(await FO.unpack(b.slice(8, 8 + n)))); if (head.v > FO.version) throw new Error('This battle was fought by a later edition, whose files this one cannot read.');
    return { head, at: 8 + n };
  };
  /* The seconds in outline: where every man was each second, as three bytes a man (where across the ground, where down it,
     and what he was), each second's counted from the one before. */
  FO.outline = (over              )             => {
    const B = new Bytes(1 << 16); B.u(over.length); let was = new Uint8Array(0);
    for (const a of over) { B.u(a.length); for (let c = 0; c < 3; c++) for (let i = c; i < a.length; i += 3) { B.room(1); B.b[B.n++] = (a[i] - (i < was.length ? was[i] : 0)) & 255; } was = a       ; }
    return B.done().slice();
  };
  FO.readOutline = (b            )               => {
    const R = new Reads(b), n = R.u(), out               = []; let was = new Uint8Array(0);
    for (let j = 0; j < n; j++) { const m = R.u(), a = new Uint8Array(m); for (let c = 0; c < 3; c++) for (let i = c; i < m; i += 3) a[i] = (b[R.i++] + (i < was.length ? was[i] : 0)) & 255; out.push(a); was = a; }
    return out;
  };
  /* What a file says of itself, from its recorder: what to build (settings, seed), how it went, and what there is to see. */
  FO.describe = (R     , spec     )      => {
    const s = R.s, n = [0, 0], left = [0, 0]; for (const u of s.units) if (u && (u.team === 0 || u.team === 1) && !u.unmanned) { n[u.team]++; if (u.alive && !u.incapacitated) left[u.team]++; }
    return { ...spec, edition: FO.edition || root.CINDERLINE_EDITION || null, seconds: +(s.time - R.zero.t).toFixed(2), steps: R.k, h: s.stepSeconds, men: s.units.length, sides: n, left, vehicles: (s.vehicles || []).length, map: { w: s.map.w, h: s.map.h },
      digest: R.digest, zero: R.zero, pulse: { shots: R.pulse.shots, hurt: R.pulse.hurt, at: R.pulse.at }, marks: R.marks, result: R.result, shots: (s.stats && s.stats.shots) || 0 };
  };
  FO.Binder = Binder;

  /* ---- where a battle is fought to be kept (battle-worker.ts, scripts/fight-ahead.cjs) ------------------------------------------- */
  /* A battle stepped as fast as this thread can, its parts packed and handed on as they are done, for `seconds` or till
     `after` seconds past its result. `tell` has {t: 'part', sections, parts, keys} for each part, {t: 'going', ...} a few times a
     second, and at the end {t: 'kept', meta}. */
  class Keeper {
                                                                                                                                                                                                                                                     
    constructor(sim     , spec     , tell     ) {
      this.s = sim; this.spec = spec; this.tell = tell; this.jobs = []; this.busy = false; this.said = 0; this.over = false; this.sumMs = 0; this.n = 0; this.at = 0;
      this.R = new Recorder(sim, (p     ) => { this.jobs.push(p); this.send(); }, { origin: true });
      this.end = this.R.zero.t + (spec.seconds || 300); this.jobs.push({ z: FO.bound(this.R.origin, this.R.smoke.whole()) }); this.R.origin = null; this.send();
      this.report(true);
    }
    /* the parts one after another, packed off this thread where the browser does it so */
    async send()                {
      if (this.busy) return; this.busy = true;
      while (this.jobs.length) {
        const p = this.jobs.shift(), out        = [], add = async (name        , raw            )                => { const z = await FO.pack(raw); out.push({ name, z, sum: FO.sum(z), raw: raw.length }); };
        if (p.z) { await add('z', p.z); this.tell({ t: 'part', sections: out }); continue; }
        if (p.o) { await add('o', p.o); this.tell({ t: 'part', sections: out }); this.tell({ t: 'kept', meta: p.meta }); continue; }
        await add('p' + p.i, p.p); await add('m' + p.i, p.m); if (p.key) { await add('k' + p.i, p.key); await add('n' + p.i, p.keyM); }
        this.tell({ t: 'part', i: p.i, part: [p.k0, p.k1, +p.t0.toFixed(3), +p.t1.toFixed(3), p.abs ? 1 : 0], key: p.key ? [p.i, p.k1] : null, sections: out });
      }
      this.busy = false;
    }
    step()       {
      if (this.over) return; const s = this.s, h = s.stepSeconds || 1 / 60, t0 = now(); s.step(h); this.R.take(h); this.sumMs += now() - t0; this.n++;
      if (this.R.result && !this.at) { this.at = s.time; this.end = Math.min(this.end, s.time + (this.spec.after ?? 12)); }
      if (s.time >= this.end) this.finish(); else this.report(false);
    }
    report(all         )       {
      const t = now(); if (!all && t - this.said < 400) return; this.said = t; const R = this.R, P = R.pulse, n = P.shots.length;
      this.tell({ t: 'going', time: +(this.s.time - R.zero.t).toFixed(2), of: +(this.end - R.zero.t).toFixed(1), steps: R.k, h: this.s.stepSeconds, men: this.s.units.length, ms: this.n ? +(this.sumMs / this.n).toFixed(1) : 0, over: all ? R.over : R.over.slice(-1), sec: R.over.length - 1,
        pulse: { shots: P.shots.slice(), hurt: [P.hurt[0].slice(), P.hurt[1].slice()], at: P.at.slice(0, n * 2) }, marks: R.marks, map: { w: this.s.map.w, h: this.s.map.h }, zero: R.zero, digest: R.digest, result: R.result });
    }
    finish()       {
      if (this.over) return; this.over = true; this.R.finish(); const meta = FO.describe(this.R, this.spec.says || {}); meta.fought = { step: +(this.sumMs / Math.max(1, this.n)).toFixed(1), take: +(this.R.per.take / Math.max(1, this.R.per.n)).toFixed(1) };
      this.report(true); this.jobs.push({ o: FO.outline(this.R.over), meta }); this.send();
    }
  }
  FO.Keeper = Keeper;
  /* A battle just set up brought to step k of a file (the key before it and the parts from there, unpacked), and woken. */
  FO.takeUp = (sim     , from     )       => {
    const V = new Reader(sim); if (from.z) V.origin(from.z); for (const q of from.parts) V.setPart(q.i, q); if (from.key) V.setKey(from.key.i, from.key.k, from.key.p, from.key.m);
    if (from.k > 0 && !V.seek(from.k)) throw new Error('the file does not reach step ' + from.k); FO.wake(sim);
    if (sim.ghostForget) sim.ghostForget({ men: true, mem: true, sim: true });
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
