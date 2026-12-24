/* GENERATED from src/fought-play.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* fought-play.ts (Already fought 7.407): a battle fought beforehand played on the page, taken up from any moment of it, or
   fought ahead on another core while the first of it is watched.

   To the page's frame (game.ts) a fought battle is what one fought on a thread of its own is (ghost-thread.ts): a battle it
   never steps, and something that says whether the next step has come and lays it. So the clock, the pause, the speed, the
   drawing between two steps, the sound and every panel are the page's own, and know no difference.

   PLAYING. Three parts (24 s) are fetched and unpacked ahead of the one being read; the next is made ready a couple of
   milliseconds a frame, so its first step costs what any other does. Those behind are let go: a battle of any length
   takes the memory of a minute of it.

   JUMPING. To go to a moment, the last key before it (one every 16 s) is laid and the parts from there read on, a slice
   of each frame, while the last picture stays. Nearer ahead than the next key, it is only read on.

   ORDERS. What is on the page has already happened: an order, a hand on a man or a wheel, is not taken. It is answered with
   the offer to TAKE OVER: the battle is woken at this very step (FO.wake) and goes on being fought from it, here, or on a
   core of its own when it is large. From there it is a battle like any other and goes its own way.

   FIGHTING AHEAD. The same recorder in a worker (battle-worker.ts, FO.Keeper) fights any battle for the store at whatever pace
   this machine has, and its parts can be watched as they come: from the start, or, so as never to catch up with the fight, from
   when FO.wait says. */
(function (root     ) {
  'use strict';
  const FO = root.CinderFought, ST = FO && FO.store, SIM = root.CinderSim;
  if (!ST || !SIM || typeof document === 'undefined') return;
  const S = SIM.Simulation, GH = S.ghostModel;

  const TP      = root.CinderTape = { ahead: 3, slice: 24, ready: 2, keysHeld: 2, coreMen: 300, watchers: [] };
  const tell = (what        , x      )       => { for (const f of TP.watchers.slice()) try { f(what, x); } catch (e) { console.error(e); } };
  const frames = (n        )                => new Promise((ok) => { const go = ()       => { if (n-- <= 0) ok(); else requestAnimationFrame(go); }; go(); setTimeout(ok, 200 * n + 200); });

  /* ---- one battle playing -------------------------------------------------------------------------------------------------- */
  class Play {
                                                                                                                                                                                                                                                                
                                                                                                                                                                          
    constructor(src     , head     , sim     , V     ) {
      this.src = src; this.head = head; this.sim = sim; this.V = V; this.got = []; this.minds = src.can('m0') || head.parts.some((_     , i        ) => src.can('m' + i)); this.jump = null; this.closed = false; this.ended = this.short = false; this.since = 0; this.trouble = null;
      this.keys = []; this.stop = new AbortController(); this.worst = 0; this.laid = 0; this.ms = 0; this.retry = 0; head.parts.forEach((p     , i        ) => this.known(i));
    }
    /* the reader told where a part lies, before its bytes come */
    known(i        )       { const p = this.head.parts[i]; if (p && !this.V.parts[i]) this.V.setPart(i, { k0: p[0], k1: p[1], abs: p[4], p: null, m: null }); }
    get total()         { const P = this.head.parts; return P.length ? P[P.length - 1][1] : 0; }
    get z()         { return this.head.zero.t; }
    partOf(k        )         { const P = this.head.parts; let a = 0, b = P.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (P[m][0] <= k) a = m; else b = m - 1; } return a; }
    /* the step at a second of the battle, and the second at a step (a part's steps are all of a length, but where the battle eases) */
    stepAt(t        )         { const P = this.head.parts, T = t + this.z; if (!P.length) return 0; let i = P.length - 1; while (i > 0 && P[i][2] > T) i--; const [k0, k1, t0, t1] = P[i]; return Math.max(0, Math.min(this.total, Math.round(k0 + (k1 - k0) * (t1 > t0 ? (T - t0) / (t1 - t0) : 0)))); }
    get time()         { return this.sim.time - this.z; }
    get waiting()          { return !this.ended && !this.jump && !this.V.ready(this.V.k); }
    /* whether a part is here or can be. A battle taken down in part has some that cannot, where it came from being out of reach */
    has(i        )          { return !!this.got[i] || this.src.kind === 'fight' || this.src.can('p' + i); }
    /* the parts wanted now asked for, those no longer wanted let go */
    feed()       {
      if (this.closed) return; const n = this.head.parts.length; if (!n) return; for (let i = this.V.parts.length; i < n; i++) this.known(i);
      const j = this.jump, a = j ? this.partOf(j.base) : this.partOf(Math.min(this.V.k, this.total - 1)), b = Math.min(n - 1, (j ? Math.max(a, this.partOf(Math.max(0, j.k - 1))) : a) + TP.ahead);
      for (let i = 0; i < this.V.parts.length; i++) if ((i < a - 1 || i > b + 1) && this.got[i] === 2) { this.V.dropPart(i); if (!this.V.parts[i].p) this.got[i] = 0; }
      let going = 0; for (let i = a; i <= b; i++) { if (this.got[i] === 1) going++; } for (let i = a; i <= b && going < 3; i++) if (!this.got[i] && this.src.can('p' + i)) { this.fetch(i); going++; }
      if (j && j.key >= 0 && !this.V.keys[j.key] && !this.keys.includes(-1 - j.key)) this.fetchKey(j.key);
    }
    async fetch(i        )                {
      this.got[i] = 1; const src = this.src, stop = this.stop.signal;
      try { const [p, m] = await Promise.all([src.section('p' + i, stop), this.minds && src.can('m' + i) ? src.section('m' + i, stop).catch(() => null) : null]); if (this.closed) return; this.V.setPart(i, { p, m }); this.got[i] = 2; this.trouble = null; this.retry = 0; }
      catch (e     ) { if (this.closed) return; this.trouble = String((e && e.message) || e); this.retry++; setTimeout(() => { if (this.got[i] === 1) this.got[i] = 0; }, Math.min(8000, 400 * 2 ** this.retry)); tell('trouble', this.trouble); }
      if (!this.closed) this.feed();
    }
    async fetchKey(i        )                {
      this.keys.push(-1 - i); const src = this.src, stop = this.stop.signal, k = this.head.keys.find((q       ) => q[0] === i)[1];
      try { const [p, m] = await Promise.all([src.section('k' + i, stop), this.minds && src.can('n' + i) ? src.section('n' + i, stop).catch(() => null) : null]); if (this.closed) return; this.V.setKey(i, k, p, m); this.keys = this.keys.filter((x) => x !== -1 - i && x !== i); this.keys.push(i); while (this.keys.length > TP.keysHeld) { const o = this.keys.shift() ; if (o >= 0) delete this.V.keys[o]; } }
      catch (e     ) { if (this.closed) return; this.trouble = String((e && e.message) || e); setTimeout(() => { this.keys = this.keys.filter((x) => x !== -1 - i); }, 1500); tell('trouble', this.trouble); }
    }
    /* go to a step */
    go(k        )       {
      k = Math.max(0, Math.min(this.total, Math.round(k))); if (k === this.V.k && !this.jump) return; let base = k >= this.V.k ? this.V.k : 0, key = -1;
      for (const [i, q] of this.head.keys) if (q <= k && q > base && this.src.can('k' + i)) { base = q; key = i; }
      /* (a battle taken down from its middle has no beginning to go back to: its first key is as far as it goes; and no further on than
         the last part of it that can be had) */
      if (key < 0 && !base && !this.has(0)) { const q = this.head.keys.find((x       ) => this.src.can('k' + x[0])); if (q) { base = k = q[1]; key = q[0]; } }
      for (let i = this.partOf(base), b = this.partOf(Math.max(0, k - 1)); i <= b; i++) if (!this.has(i)) { k = Math.max(base, Math.min(k, this.head.parts[i][0])); break; }
      if (k === this.V.k && key < 0) { this.jump = null; return; }
      this.ended = this.short = false; this.jump = { k, base, key, at: performance.now() }; this.feed(); tell('jump', k);
    }
    /* a frame's worth of a jump; true when there */
    leap()          {
      const j = this.jump; if (j.key >= 0 && !this.V.keys[j.key]) return false; const b = this.partOf(Math.max(0, j.k - 1)); if (j.k > j.base) for (let i = this.partOf(j.base); i <= b; i++) if (this.got[i] !== 2) return false;
      if (!this.V.seek(j.k, TP.slice)) return false; this.jump = null; return true;
    }
    close()       { this.closed = true; this.stop.abort(); if (this.src.kind !== 'fight') this.src.close(); }
  }

  let cur              = null;
  const mine = (g     )          => !!cur && cur.sim === g;

  /* ---- the frame's side (game.ts) ------------------------------------------------------------------------------------------ */
  /* how many steps go by at once: at four times real time and more the numbers that move are worked out only where the eye is
     to see them, once every few steps */
  /* How many steps are laid at once: as many as pass between two pictures, where more than one does, for the pace is quick or the
     machine is slow. Only what they come to is seen. */
  let stride = 1;
  const strideOf = ()         => stride;
  const strides = (h        )       => { const need = speed * frameMs / 1000 / h, least = speed >= 16 ? 8 : speed >= 8 ? 4 : speed >= 4 ? 2 : 1; if (need > stride + .7 || need < stride - .7) stride = Math.max(1, Math.round(need)); stride = Math.max(least, Math.min(16, stride)); };
  TP.due = ()          => !!cur && !cur.jump && !cur.ended && cur.V.ready(cur.V.k) && cur.V.ripe(cur.V.k);
  TP.lay = ()       => {
    const c = cur; if (!c) return; const t0 = performance.now(), n = strideOf(); c.V.loud = speed <= 2.01;
    /* several at once are one step to the drawing, which goes from the first of them to the last (draw-tween.ts) */
    if (n > 1) { const TW = root.CinderTween, m = Math.min(n, c.V.left()); if (TW && m > 1) { c.sim.tick += m - 1; TW.before(c.sim); } c.V.run(n); } else c.V.lay();
    const d = performance.now() - t0; c.ms = c.ms ? c.ms * .97 + d * .03 : d; c.laid++; if (d > c.worst) c.worst = d;
    if (c.V.k >= c.total && !(c.src.kind === 'fight' && !c.src.ended)) { c.ended = true; paused = true; sync(); tell('ended'); }
  };
  let fed = 0;
  /* once a frame, before its steps: a jump worked at, the next part made ready, what is wanted next asked for */
  TP.frame = ()       => {
    const c = cur; if (!c) return; const t = performance.now(); strides(c.sim.stepSeconds || 1 / 60);
    if (c.jump) { let there = false; try { there = c.leap(); } catch (e     ) { fail(e); return; } if (there) { acc = 0; cleared(); sync(); tell('there'); } }
    else if (!c.ended) {
      try { if (c.V.ripe(c.V.k)) c.V.prepare(TP.ready); else c.V.ripen(TP.slice); } catch (e     ) { fail(e); return; }
      /* what comes next was never taken down: it stops here, and says so */
      if (c.V.k < c.total && !c.has(c.partOf(c.V.k))) { c.ended = c.short = true; paused = true; sync(); tell('ended'); }
    }
    if (t - fed > 200) { fed = t; c.feed(); }
    const w = c.waiting && !paused; if (w && !c.since) c.since = t; else if (!w) c.since = 0;
  };
  Object.defineProperties(TP, {
    sim: { get: () => (cur ? cur.sim : null) }, play: { get: () => cur }, h: { get: () => (cur ? (cur.sim.stepSeconds || 1 / 60) * strideOf() : 0) },
    /* while a jump is worked at the last picture stays */
    still: { get: () => !!cur && !!cur.jump },
  });
  /* What the page's effects had in the air belongs to the moment left: each that keeps such things and says so is told to let
     them go; the rest notice a battle whose clock has jumped by themselves. */
  function cleared()       { root.dispatchEvent(new CustomEvent('cinder:moment', { detail: { sim: cur && cur.sim } })); }
  function fail(e     )       { console.error('Cinderline: the fought battle could not be read on', e); const c = cur; TP.stop(); paused = true; sync(); tell('failed', { head: c && c.head, why: String((e && e.message) || e) }); }

  /* ---- as fine a picture as the card can draw --------------------------------------------------------------------------------- */
  /* With the fighting done beforehand, what is left to keep up with is the drawing, and most of that is the card's and goes by the number
     of points. A page is often given the chip in the processor though there is a card beside it, and the hamlet at night came four times a
     second there. So while a battle moves, and only where the card is what is late, the 3D picture is drawn with fewer points (GL.size, half
     of them each way at the least) and laid over the window by the browser. Stopped, it is whole; the words and marks over it always are.

     Whether the card is late: a fence is put behind each picture's drawing. A card that keeps up has come to it before two more pictures are
     begun; one that does not is still at the last but one; or it is so far behind that the page has to stand and wait to hand it the men's
     triangles (GL.handed), and then the fence is passed. Where the page's own work is what is slow neither is so, and a card of its own is left
     to draw the whole picture. The chip in the processor is not: it shares the processor's memory and its power, and what the one saves the
     other has (seventeen hundred men came 14 times a second there with all the points and 23 with a quarter, the card never late). */
  const FIT      = TP.fit = { on: true, sizes: [1, .85, .71, .6, .5], low: 20, high: 36, i: 0, rate: 0, late: 0, stuck: 0, wait: 0, small: null };
  let kin      = null, fitting = false, fences        = [], fitN = 0, fitL = 0, fitAt = 0, fitH = 0, stood = 0, easy = 0, upAt = -1e9;
  function fit()       {
    const t = performance.now(), G = root.CinderGL, gl = G && G.internal && G.internal.gl, here = cur ? cur.sim : kin && root.sim === kin ? kin : null;
    if (!here || !gl || !gl.fenceSync) { if (G) G.size = 1; while (gl && fences.length) gl.deleteSync(fences.pop()); fitting = false; return; }
    requestAnimationFrame(fit);
    if (!FIT.on || paused || document.hidden || (cur && (cur.jump || cur.ended))) { fitAt = 0; if (!stood) stood = t; if (!FIT.on || t - stood > 250) G.size = 1; return; }
    const size = FIT.sizes[FIT.i]; stood = 0; if (G.size !== size) { G.size = size; fitAt = 0; }
    let late = false; if (fences.length > 1) { const f = fences.shift(); late = gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED; gl.deleteSync(f); }
    fences.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)); gl.flush();
    /* a second and more of pictures weighed at once; the first after a stop or a new size counts for nothing */
    if (!fitAt) { fitAt = t; fitN = fitL = 0; fitH = G.handed; return; } fitN++; if (late) fitL++; const s = (t - fitAt) / 1000; if (s < 1.2 || fitN < 5) return;
    const rate = FIT.rate = fitN / s, share = FIT.late = fitL / fitN, stuck = FIT.stuck = (G.handed - fitH) / 1000 / s, last = FIT.sizes.length - 1; fitAt = t; fitN = fitL = 0; fitH = G.handed;
    if (FIT.small === null) FIT.small = TP.chip().small;
    if ((share > .5 || stuck > .12 || FIT.small) && rate < FIT.low) {
      easy = 0; if (FIT.i >= last) return; if (t - upAt < 8000) FIT.wait = t + 40e3;   // finer was too much for it: not tried again for a while
      FIT.i = Math.min(last, FIT.i + (rate < FIT.low / 2 ? 2 : 1)); tell('fit', { size: FIT.sizes[FIT.i], rate });
    } else if (FIT.i && t > FIT.wait && (!FIT.small && share < .2 && stuck < .05 || rate > FIT.high)) { if (++easy > 2) { easy = 0; upAt = t; FIT.i--; } } else easy = 0;
  }
  /* the chip that draws the page, by name, and whether it is the one in the processor */
  TP.chip = ()      => {
    const G = root.CinderGL, gl = G && G.internal && G.internal.gl; if (!gl) return { name: '', small: false }; const e = gl.getExtension('WEBGL_debug_renderer_info'), r = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    const m = /^ANGLE \([^,]+, (.+?)(?: \(0x| Direct3D| OpenGL| Vulkan|,|\)$)/.exec(r), name = (m ? m[1] : r).replace(/\((TM|R)\)/g, '').replace(/\s+/g, ' ').trim();
    return { name, small: /Radeon( \d{3}M)?( Graphics)?$|Vega( \d+)?( Graphics)?$|(UHD|HD) Graphics|Iris|Arc( \d{3}[TV])?( Graphics)?$/i.test(name) };
  };

  /* ---- the setup ------------------------------------------------------------------------------------------------------------ */
  /* The battle built as its file says, to the letter, and none of what the page adds to a launch of its own (the form's choices, the
     atlas's place, the opposing force's card). What else a launch does for the page is done as there (operation-controls.ts). */
  function build(head     )      {
    if (root.CinderThread && root.CinderThread.stop) root.CinderThread.stop(null);
    S.settings = JSON.parse(JSON.stringify(head.settings));
    const g = new S(head.seed); g.onSound = playSound; g.setAutoplay(head.autoplay !== false);
    sim = g; paused = true; acc = 0; pan = { x: 0, y: 0 }; zoom = 1; rotation = 0; nextRoundAt = 0; roundNumber++; rebuildRoster(); select([]);
    document.querySelector('#result')?.classList.add('hidden'); setupPanel.classList.add('hidden');
    FO.begin(g); return g;
  }
  const same = (a     , b     )          => !!a && !!b && ['ground', 'men', 'kit', 'shape', 'n'].every((k) => a[k] === b[k]);
  /* Opens a battle from a source and plays it. `o`: at (its second), run (whether it goes at once), curtain (told what is being
     done). Throws, having changed nothing, if the file cannot be read; and with `.ground` if this edition makes the ground of it
     otherwise, when what happened on it could not be shown truly. */
  TP.open = async (src     , o      = {})               => {
    const say = o.curtain || (()       => {}); say('Reading what was fought'); const head = await src.open(); if (o.opened) await o.opened(head);
    if (src.kind === 'fight') while (!head.zero || !src.head.parts.length) { await new Promise((ok) => setTimeout(ok, 150)); if (src.failed) throw new Error(src.failed); }
    const H = src.kind === 'fight' ? src.head : head; paused = true; sync(); TP.stop(true); say('Building the ground and the men: ' + H.men + ' of them'); await frames(2); wire();
    const g = build(H), d = FO.made(g); let z      = null;
    /* (one fought on from the middle of another begins at its own first moment, whoever opens it) */
    if ((H.zero && H.zero.mid) || !same(d, H.digest)) {
      if (d.ground !== H.digest.ground && !o.anyway) { const e      = new Error('It was fought in edition ' + (H.edition || 'unknown') + ', on ground this edition makes otherwise.'); e.ground = true; throw e; }
      if (src.can('z')) z = await src.section('z');
    }
    say('Putting every man where he stood'); await frames(1); const V = new FO.Reader(g, { begun: true }); if (z) V.origin(z);
    const c = cur = new Play(src, H, g, V); (c       ).other = !!z; if (src.kind === 'fight') src.grown = ()       => { if (cur === c) c.feed(); };
    document.body.classList.add('fought-on'); kin = g; if (!fitting) { fitting = true; requestAnimationFrame(fit); } c.feed(); const at = o.at ? c.stepAt(o.at) : 0, first = src.can('p0') ? 0 : -1;
    if (at > 0 || first < 0) c.go(first < 0 && !at ? 1 : at);
    /* the first part here before the curtain goes, so the battle starts with a picture that moves */
    for (let i = 0; i < 300 && cur === c && (c.jump || !V.ready(V.k)); i++) { if (c.jump) TP.frame(); await new Promise((ok) => setTimeout(ok, 40)); if (c.trouble && i > 60) break; }
    /* the first pictures of a new ground take a second to make: under the curtain too */
    if (cur === c) { say('Drawing the ground'); await frames(3); }
    say(null); acc = 0; paused = o.run === false; sync(); tell('opened', c); return c;
  };
  /* let go of: the battle stays on the page as it stands, paused, and is one that can be fought on (`quiet`: another takes its
     place at once, or it is woken elsewhere) */
  TP.stop = (quiet          )       => {
    const c = cur; if (!c) return; cur = null; TP.leftAt = c.time; c.close(); document.body.classList.remove('fought-on'); if (quiet) return;
    if (root.sim === c.sim) { paused = true; try { FO.wake(c.sim); } catch (e) { console.error(e); } sync(); } tell('closed');
  };
  /* a battle launched on the page any other way takes this one's place */
  setInterval(() => { if (cur && root.sim !== cur.sim) TP.stop(); }, 500);
  TP.seek = (t        )       => { if (cur) cur.go(cur.stepAt(t)); };
  TP.setSpeed = (v        )       => { speed = v; const b = document.querySelector('#speed'); if (b) b.textContent = (v === .5 ? '½' : v === .25 ? '¼' : String(v)) + '×'; tell('speed', v); };

  /* ---- what is done to it is asked first ---------------------------------------------------------------------------------- */
  const ANSWER = 'This has already happened. TAKE OVER to command it from here.';
  let wired = false;
  /* an order on a fought battle, and a hand on one of its men, are answered here (ghost-relay.ts asks GH.thread) */
  function wire()       {
    if (wired) return; wired = true; const L = GH.thread;
    GH.thread = {
      ghostOf: (g     )          => mine(g) || !!(L && L.ghostOf(g)),
      order(g     , op        , base2     , args       )      { if (!mine(g)) return L.order(g, op, base2, args); tell('order', { op }); const r      = new String(ANSWER); r.error = ANSWER; r.men = 0; return r; },
      refused(g     , m        )       { if (!mine(g)) { if (L) L.refused(g, m); return; } tell('order', { op: m, hand: true }); },
    };
  }

  /* ---- taking over ------------------------------------------------------------------------------------------------------------ */
  /* The battle goes on being fought from the step on the page. On the page itself; or (the default for coreMen men or more) on a
     core of its own, which builds the battle again, is brought to this step from the same file, and is then watched and
     ordered as any battle fought there. `side`: the player's hands on it at once, or both sides left to themselves. */
  TP.takeOver = async (o      = {})                   => {
    const c = cur; if (!c || c.jump) return false; const g = c.sim, V = c.V, k = V.k, T = root.CinderThread, core = o.core === undefined ? g.units.length >= TP.coreMen : o.core, was = paused; paused = true; sync();
    let up      = null;
    if (core && T && T.begin && root.CinderLink && !root.CinderLink.why()) {
      let base = 0, key = -1; for (const [i, q] of c.head.keys) if (q <= k && c.src.can('k' + i)) { base = q; key = i; } if (key < 0 && !c.src.can('p0')) return false;
      const parts        = []; for (let i = c.partOf(base); i <= c.partOf(Math.max(0, k - 1)); i++) { const p = c.head.parts[i]; parts.push({ i, k0: p[0], k1: p[1], abs: p[4], p: await c.src.section('p' + i), m: c.src.can('m' + i) ? await c.src.section('m' + i) : null }); }
      up = { seed: c.head.seed, settings: c.head.settings, from: { k, parts, key: key < 0 ? null : { i: key, k: base, p: await c.src.section('k' + key), m: c.src.can('n' + key) ? await c.src.section('n' + key) : null }, z: (c       ).other && c.src.can('z') ? await c.src.section('z') : null }, wake: () => FO.wake(g) };
    }
    /* what each man takes the enemy to be at, which only the keys have */
    if (!up) { let near = -1; for (const [i, q] of c.head.keys) if (q <= k && c.src.can('n' + i)) near = i; if (near >= 0) V.keyed(await c.src.section('n' + near)); }
    TP.stop(true); if (up) T.begin(g, up); else FO.wake(g);
    if (o.side) { if (g.setControl) g.setControl(o.side); else g.setAutoplay(false); }
    acc = 0; paused = o.run === undefined ? was : !o.run; rebuildRoster(); sync(); tell('taken', { k, core: !!up }); return true;
  };

  /* ---- fighting one ahead ------------------------------------------------------------------------------------------------------ */
  TP.waitMore = FO.wait;
  TP.fights = []         ;
  /* Fights a battle in a worker for the store. `spec`: settings, seed, seconds, title. The source it returns can be opened at once,
     and is written into the store as it grows. */
  TP.fight = (spec     )      => {
    const id = spec.id || 'own-' + Date.now().toString(36), src = new ST.FightSource(id, { settings: spec.settings, seed: spec.seed, autoplay: true, title: spec.title || 'A battle of your own', line: spec.line || '', edition: root.CINDERLINE_EDITION || null, own: true }), t0 = performance.now(); let w                = null, chain               = Promise.resolve(), hold = false, spent = 0, from = t0;
    src.want = spec.seconds; src.state = 'loading'; src.rate = 0; const card = ()      => ({ ...ST.cardOf(src.head, id), own: true });
    const say = ()       => tell('fight', src), end = (why               )       => { if (w) { w.terminate(); w = null; } if (why) { src.failed = why; src.state = 'failed'; } say(); };
    const keep = (got       )       => { if (src.dropped) return; const head = JSON.parse(JSON.stringify(src.head)), cd = card(); chain = chain.then(() => ST.put({ id, card: cd, head }, got)).catch((e     ) => { src.full = String((e && e.message) || e); say(); }); };
    try { w = (spec.worker || new Worker(((root.CinderLink && root.CinderLink.base) || '') + 'battle-worker.js'))          ; } catch (e     ) { end('This page cannot fight one ahead: ' + (e && e.message)); return src; }
    w.onerror = (e            )       => { e.preventDefault(); end(e.message || 'the worker failed'); };
    w.onmessage = (e              )       => {
      const m = e.data; if (!m) return;
      if (m.t === 'loaded') { src.state = 'building'; from = performance.now(); w .postMessage({ t: 'start', proto: m.proto, settings: spec.settings, seed: spec.seed, autoplay: true, snapshot: false, keep: { seconds: spec.seconds || 180, after: 12 } }); }
      else if (m.t === 'going') { if (src.state === 'building') { src.state = 'fighting'; from = performance.now(); spent = 0; } src.says(m); const s = (spent + (hold ? 0 : performance.now() - from)) / 1000; src.rate = s > 1 ? m.time / s : 0; }
      else if (m.t === 'part') { src.part(m); keep(m.sections.map((s     ) => [s.name, s.z])); }
      else if (m.t === 'kept') { src.finish({ ...m.meta, own: true, title: spec.title || src.head.title }); keep([]); src.state = 'done'; ST.keepSafe(); chain.then(() => { TP.fights = TP.fights.filter((f     ) => f !== src); tell('kept', src); }); end(null); return; }
      else if (m.t === 'error') { end(m.message); return; }
      say();
    };
    src.pause = (on         )       => { if (!w || hold === on) return; hold = on; if (on) spent += performance.now() - from; else from = performance.now(); w.postMessage({ t: 'clock', paused: on, speed: 1 }); src.state = on ? 'paused' : 'fighting'; say(); };
    /* ended early: what has been fought so far is a battle like any other */
    src.quit = ()       => { if (w) w.postMessage({ t: 'enough' }); };
    src.more = (n        )       => { if (w) { src.want += n; w.postMessage({ t: 'further', seconds: n }); say(); } };
    /* or given up, and nothing of it kept */
    src.drop = async ()                => { src.dropped = true; if (w) { w.terminate(); w = null; } src.state = 'dropped'; await chain; await ST.remove(id); TP.fights = TP.fights.filter((f     ) => f !== src); say(); };
    /* (one already fighting it for the page goes on from where it is) */
    if (spec.worker) { src.state = 'building'; from = performance.now(); w .postMessage({ t: 'keep', keep: { seconds: spec.seconds || 180, after: 12 } }); }
    TP.fights.push(src); say(); return src;
  };
  /* What is left of the battle on the page, where a core of its own fights it: fought on there to be kept, from where it stands, with every order
     it has been given, and as fast as that core can. The source it returns begins at this moment. The battle on the page stands still from here, and
     may be fought on here. Null if no other core has it. */
  TP.rest = (g     , o      = {})      => {
    const T = root.CinderThread, r = T && T.release ? T.release(g) : null; if (!r) return null;
    paused = true; try { FO.wake(g); } catch (e) { console.error(e); } sync(); return TP.fight({ ...o, ...r });
  };

  /* ---- a moment as a link ------------------------------------------------------------------------------------------------------- */
  /* #battle=thousand-metres&t=93.5&eye=x,y,z,yaw,pitch,fov: the battle, its second, and where it is looked at from. */
  TP.link = ()         => {
    const c = cur; if (!c) return ''; const F = root.CinderFreeCam && root.CinderFreeCam.active() ? root.CinderFreeCam.state : null, n = (v        , d        )         => String(+v.toFixed(d));
    return location.href.split('#')[0] + '#battle=' + encodeURIComponent(c.src.id) + '&t=' + n(c.time, 1) + (F ? '&eye=' + [n(F.x, 1), n(F.y, 1), n(F.z, 1), n(F.yaw, 3), n(F.pitch, 3), n(F.fovY, 3)].join(',') : '');
  };
  TP.readLink = (h        )      => { const m = /[#&]battle=([^&]+)/.exec(h || ''); if (!m) return null; const t = /[#&]t=([\d.]+)/.exec(h), e = /[#&]eye=([-\d.,]+)/.exec(h), eye = e ? e[1].split(',').map(Number) : null; return { id: decodeURIComponent(m[1]), at: t ? +t[1] : 0, eye: eye && eye.length === 6 && eye.every((x) => x === x) ? eye : null }; };
  TP.look = (e                 )       => { const C = root.CinderFreeCam; if (!e || !C) return; if (!C.active()) C.enter(); const F = C.state;[F.x, F.y, F.z, F.yaw, F.pitch, F.fovY] = e; F.vx = F.vy = F.vz = 0; };
})(typeof globalThis !== 'undefined' ? globalThis : this);
