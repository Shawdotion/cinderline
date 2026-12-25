/* GENERATED from src/mayfly-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The mayfly 7.348 — the hover vehicle's panel, and the Laboratory's test console. It shows and it orders; it never
   writes the battle (every button is one of the battle's own orders: sim.mayflyOrder, sim.labOrder, which a battle
   fought in the worker takes as it takes any order, ghost-relay.ts).

   One small panel, folded until it is asked for:
     in any battle with a Mayfly in it   a MAYFLY chip at the right edge opens it
     at the base                         a LAB button on the place's bar opens it and takes the map to the test bay
   What it shows is the vehicle's own record (mayfly.ts mirror): what it is doing, its height and push, what is in
   its tanks and how long that hovers (the rocket equation on what it weighs now), the three pressures down its feed
   (bottle, tanks, manifold), its tilt, how loud it is; and a strip of its thrusters, each one's bar the share of the
   last step its valve was open, so the pulsing that holds it up can be seen.
   What it orders: light and hover (and higher, lower), go to a point clicked on the map, land, shut the valves; a
   shove (an impulse, as if struck), a thruster's valve stuck shut and mended, refuel.
   At the Laboratory: the test's profile, START and ABORT, the count, and the last run's record.
   Walking the base as yourself (YOU), E at a console in the control room starts the test, or aborts one that is on. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const SIMc = root.CinderSim && root.CinderSim.Simulation;
  if (!SIMc || !SIMc.mayflyModel || !SIMc.thrusterModel) return;
  const TR = SIMc.thrusterModel, LAB = SIMc.laboratoryModel || null;
  const G0 = 9.80665;
  const UI      = root.CinderMayflyUI = { on: true, open: false, id: null, goTo: false, profile: 'hover', failed: {}       , runSeen: null };
  const el = (tag        , cls                , text         ) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  const css = el('style');
  css.textContent = `
#mayflyChip{position:fixed;right:10px;bottom:118px;z-index:1490;display:none;font:600 10px/1 var(--ui-font,system-ui);letter-spacing:.06em;padding:6px 8px;border-radius:4px;border:1px solid #5b6b70;background:#33424a;color:#e3e9ea;cursor:pointer}
#mayflyChip.on{display:block}
#mayflyPanel{position:fixed;right:10px;bottom:118px;z-index:1495;width:292px;display:none;background:rgba(24,32,36,.93);color:#dfe7ea;border:1px solid #4b5b60;border-radius:6px;padding:8px 10px;font:11px/1.35 var(--ui-font,system-ui);box-shadow:0 6px 22px rgba(0,0,0,.35)}
#mayflyPanel.on{display:block}
#mayflyPanel .mf-head{display:flex;align-items:center;gap:6px;margin-bottom:5px}
#mayflyPanel .mf-title{font-weight:700;letter-spacing:.08em;flex:1}
#mayflyPanel button{font:600 9.5px/1 var(--ui-font,system-ui);letter-spacing:.05em;padding:5px 6px;border-radius:4px;border:1px solid #5b6b70;background:#33424a;color:#e3e9ea;cursor:pointer}
#mayflyPanel button:disabled{opacity:.4;cursor:default}
#mayflyPanel button.go{background:#5c7d52;border-color:#7b9a6f}
#mayflyPanel button.stop{background:#8c3b30;border-color:#b05a4c}
#mayflyPanel button.on{background:#3c7fa0;border-color:#5b9cbd}
#mayflyPanel .mf-row{display:flex;justify-content:space-between;gap:8px}
#mayflyPanel .mf-row b{font-weight:600;font-variant-numeric:tabular-nums}
#mayflyPanel .mf-dim{color:#93a4aa}
#mayflyPanel .mf-bar{height:7px;border-radius:3px;background:#2c383d;overflow:hidden;margin:3px 0 4px}
#mayflyPanel .mf-bar i{display:block;height:100%;background:#c9a227}
#mayflyPanel .mf-note{min-height:14px;color:#f2c46b;margin:3px 0}
#mayflyPanel .mf-btns{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}
#mayflyPanel .mf-lab{border-top:1px solid #3d4b50;margin-top:7px;padding-top:6px}
#mayflyPanel .mf-count{font:700 15px/1 var(--ui-mono,monospace);color:#fff}
#mayflyPanel canvas{display:block;width:100%;height:36px;margin:4px 0 2px;background:#1b2327;border-radius:3px}
`;
  document.head.append(css);

  /* ---- the pieces ------------------------------------------------------------------------------------------------------- */
  const chip = el('button', null, 'MAYFLY'); chip.id = 'mayflyChip'; chip.title = 'The hover vehicle: its tanks, its pressures, its orders';
  const panel = el('aside'); panel.id = 'mayflyPanel';
  const head = el('div', 'mf-head'), title = el('span', 'mf-title', 'MAYFLY');
  const prev = el('button', null, '◀'), next = el('button', null, '▶'), fold = el('button', null, '—');
  prev.title = 'The one before'; next.title = 'The next one'; fold.title = 'Fold away';
  head.append(title, prev, next, fold);
  const row = (label        ) => { const r = el('div', 'mf-row'), a = el('span', 'mf-dim', label), b = el('b', null, ''); r.append(a, b); return [r, b]         ; };
  const [rState, vState] = row('Doing'), [rH, vH] = row('Height · push'), [rProp, vProp] = row('Propellant'), [rLeft, vLeft] = row('Hovers for'),
    [rP, vP] = row('Bottle · tanks · manifold'), [rT, vT] = row('Tilt · speed'), [rL, vL] = row('Loudness at 1 m');
  const bar = el('div', 'mf-bar'), barI = el('i'); bar.append(barI);
  const strip = document.createElement('canvas'); strip.width = 544; strip.height = 72; strip.title = 'Each thruster: how much of the last step its valve was open (main · divert · attitude)';
  const note = el('div', 'mf-note', '');
  const btns = el('div', 'mf-btns');
  const mk = (text        , tip        , cls         ) => { const b = el('button', cls || null, text); b.title = tip; btns.append(b); return b       ; };
  const bLift = mk('LIGHT · HOVER', 'Light it and hover at three metres', 'go'), bUp = mk('▲', 'Half a metre higher'), bDn = mk('▼', 'Half a metre lower'),
    bGo = mk('GO TO…', 'Then click the map: it flies there at the height it has'), bLand = mk('LAND', 'Down where it is; valves shut when its feet are on something'),
    bCut = mk('CUT', 'Valves shut now, wherever it is', 'stop'), bShove = mk('SHOVE', 'An impulse, as if struck: 0.8 m/s of its own mass, sideways'),
    bFail = mk('FAIL A THRUSTER', 'A divert thruster\'s valve stuck shut (again: mended)'), bFill = mk('REFUEL', 'Tanks and bottle filled (valves shut, on the ground)'),
    bSense = mk('SENSORS', 'Draw what its instruments have: the ring\'s ranges, the altimeter, the opening its eye has fixed');
  /* a window run's line (mayfly-run.ts sim.mayflyRun) */
  const runLine = el('div', 'mf-dim', '');
  /* the Laboratory's console */
  const lab = el('div', 'mf-lab'), labTitle = el('div', 'mf-row');
  const labName = el('span', 'mf-title', 'HOVER TEST'), labCount = el('span', 'mf-count', '');
  labTitle.append(labName, labCount);
  const profs = el('div', 'mf-btns'), labBtns = el('div', 'mf-btns'), labLast = el('div', 'mf-dim', '');
  const profBtns        = [];
  if (LAB) for (const key of Object.keys(LAB.profiles)) { const b = el('button', null, LAB.profiles[key].label.toUpperCase()); b.title = LAB.profiles[key].say; (b       ).onclick = () => { UI.profile = key; draw(true); }; profs.append(b); profBtns.push([key, b]); }
  const bStart      = el('button', 'go', 'START TEST'), bAbort      = el('button', 'stop', 'ABORT'), bNew      = el('button', null, 'NEW VEHICLE'), bBay      = el('button', null, 'TO THE BAY');
  bStart.title = 'Call the test: the bay cleared, six seconds\' count, then the profile'; bAbort.title = 'Stop the count, or bring it down now';
  bNew.title = 'A fresh vehicle on the pad'; bBay.title = 'The map to the test bay';
  labBtns.append(bStart, bAbort, bNew, bBay);
  lab.append(labTitle, profs, labBtns, labLast);
  panel.append(head, rState, rH, rProp, bar, rLeft, rP, rT, rL, strip, note, btns, runLine, lab);
  document.body.append(chip, panel);

  /* ---- which vehicle ------------------------------------------------------------------------------------------------------ */
  const S = () => (typeof sim !== 'undefined' ? sim : null);
  const labOf = (s     ) => (s && s.place && s.place.lab) || null;
  function listOf(s     )        { const D = s && s.drones; return D && D.mayflies ? D.list.filter((d     ) => d.kind === 'mayfly' && d.state !== 'GONE') : []; }
  function chosen(s     )      {
    const L = listOf(s), LB = labOf(s);
    if (!L.length) return null;
    let d = L.find((q     ) => q.id === UI.id);
    if (!d) { d = (LB && L.find((q     ) => q.id === LB.id)) || L.find((q     ) => !q.dead) || L[0]; UI.id = d.id; }
    return d;
  }
  function stepTo(k        )       { const s = S(), L = listOf(s); if (!L.length) return; const i = L.findIndex((q     ) => q.id === UI.id); UI.id = L[(i + k + L.length) % L.length].id; draw(true); }
  (prev       ).onclick = () => stepTo(-1); (next       ).onclick = () => stepTo(1);
  function show(on         )       { UI.open = on; panel.classList.toggle('on', on); draw(true); }
  (fold       ).onclick = () => show(false);
  (chip       ).onclick = () => show(true);

  /* ---- its orders ---------------------------------------------------------------------------------------------------------- */
  const order = (op        , arg      ) => { const s = S(), d = chosen(s); if (!s || !d || !s.mayflyOrder) return false; const r = s.mayflyOrder(d.id, op, arg); setTimeout(() => draw(true), 60); return r; };
  bLift.onclick = () => { const d = chosen(S()); if (d) order('lift', { h: 3 * Math.max(0.6, d.scale || 1) }); };
  bUp.onclick = () => { const d = chosen(S()); if (d && d.armed) order('lift', { h: Math.max(0.5, d.agl + 0.5) }); };
  bDn.onclick = () => { const d = chosen(S()); if (d && d.armed) order('lift', { h: Math.max(0.5, d.agl - 0.5) }); };
  bLand.onclick = () => order('land');
  bCut.onclick = () => order('cut');
  bFill.onclick = () => { const s = S(); if (labOf(s) && chosen(s) && chosen(s).id === labOf(s).id) s.labOrder('fill'); else order('fill'); };
  bShove.onclick = () => { const d = chosen(S()); if (!d) return; const a = Math.random() * 6.2832, J = 0.8 * (d.mass || 70); order('shove', { x: Math.cos(a) * J, y: Math.sin(a) * J, z: 0 }); };
  bFail.onclick = () => {
    const d = chosen(S()); if (!d) return;
    const D = TR.sized(d.design || 'ring', d.scale || 1); if (!D) return;
    let k = -1; for (let i = 0; i < D.n; i++) if (D.g[i] === 1) { k = i; break; }
    if (k < 0) k = D.n - 1;
    const was = UI.failed[d.id] === k;
    order('fail', { k, how: was ? null : 'shut' });
    UI.failed[d.id] = was ? -1 : k;
  };
  bGo.onclick = () => { UI.goTo = !UI.goTo; draw(true); };
  const FXM = () => (root.CinderMayflyFX && root.CinderMayflyFX.model) || null;
  bSense.onclick = () => { const M = FXM(); if (M) { M.sense = !M.sense; if (typeof render === 'function') render(); draw(true); } };
  /* the map's next click, while GO TO is armed */
  const cv      = typeof canvas !== 'undefined' ? canvas : document.querySelector('#battlefield');
  if (cv) cv.addEventListener('pointerdown', (e     ) => {
    if (!UI.goTo || e.button !== 0 || typeof unproject !== 'function') return;
    e.preventDefault(); e.stopImmediatePropagation();
    const p = clickPlace(e.clientX, e.clientY); if (!p) return;
    UI.goTo = false;
    order('go', { x: p.x, y: p.y });
  }, true);
  /* the Laboratory's */
  bStart.onclick = () => { const s = S(); if (s && s.labOrder) { s.labOrder('start', { profile: UI.profile }); setTimeout(() => draw(true), 60); } };
  bAbort.onclick = () => { const s = S(); if (s && s.labOrder) { s.labOrder('abort'); setTimeout(() => draw(true), 60); } };
  bNew.onclick = () => { const s = S(); if (s && s.labOrder) { s.labOrder('reset'); UI.id = null; setTimeout(() => draw(true), 120); } };
  function toBay()       {
    const s = S(), LB = labOf(s);
    if (!LB || typeof project !== 'function' || typeof pan === 'undefined') return;
    /* close enough to see the cage: some twenty pixels to the metre (the map's own zoom, whatever the map's size) */
    try { const k = typeof scale === 'function' ? scale() : 0; if (k > 0 && k < 20) zoom = zoom * 20 / k; } catch (e) { }
    pan = { x: 0, y: 0 };
    const q = project(LB.pad.x + 4, LB.pad.y);
    pan = { x: W / 2 - q.x, y: H * 0.49 - q.y };
    if (typeof render === 'function') render();
  }
  bBay.onclick = toBay;

  /* ---- drawn ------------------------------------------------------------------------------------------------------------- */
  const MPa = (p        ) => (p / 1e6).toFixed(p >= 1e7 ? 1 : 2);
  let lastDraw = 0;
  function draw(force          )       {
    const s = S(), L = listOf(s), LB = labOf(s);
    chip.classList.toggle('on', UI.on && L.length > 0 && !UI.open && !LB);
    if (labBtn) labBtn.classList.toggle('on', UI.open);
    if (!UI.open) return;
    if (!L.length && !LB) { show(false); return; }
    const now = performance.now();
    if (!force && now - lastDraw < 180) return;
    lastDraw = now;
    const d = chosen(s);
    (lab       ).style.display = LB ? '' : 'none';
    (prev       ).style.display = (next       ).style.display = L.length > 1 ? '' : 'none';
    if (!d) { title.textContent = 'MAYFLY'; vState.textContent = 'none'; return; }
    const D = TR.sized(d.design || 'ring', d.scale || 1);
    title.textContent = 'MAYFLY · ' + d.id + (L.length > 1 ? ' of ' + L.length : '') + (D && D.scale !== 1 ? ' · ×' + D.scale : '');
    const doing = d.dead ? 'WRECK' : !d.armed ? 'Standing, valves shut' : d.state === 'LAND' ? 'Coming down' : d.task === 'route' ? 'Flying its route' : 'Hovering';
    vState.textContent = doing;
    vH.textContent = (d.agl || 0).toFixed(2) + ' m · ' + Math.round(d.thrust || 0) + ' N';
    const kg = D ? D.prop * d.prop : 0, m = D ? D.dry + kg : 0;
    vProp.textContent = Math.round(d.prop * 100) + ' % · ' + kg.toFixed(1) + ' kg';
    (barI       ).style.width = Math.round(Math.max(0, Math.min(1, d.prop)) * 100) + '%';
    /* how long what is aboard hovers: the rocket equation, t = Isp ln(m / m_dry) */
    const isp = D && D.main >= 0 ? D.isp[D.main] : 225, left = D && kg > 0 ? isp * G0 / 9.81 * Math.log(m / D.dry) : 0;
    vLeft.textContent = left > 0 ? Math.round(left) + ' s' : '—';
    vP.textContent = MPa(d.pB || 0) + ' · ' + MPa(d.pT || 0) + ' · ' + MPa(d.pM || 0) + ' MPa';
    /* (its tilt: the angle of its own up from the world's, from its attitude) */
    const q = d.q || [1, 0, 0, 0], tilt = Math.acos(Math.max(-1, Math.min(1, 1 - 2 * (q[1] * q[1] + q[2] * q[2])))) * 57.3;
    vT.textContent = tilt.toFixed(1) + '° · ' + Math.hypot(d.vx || 0, d.vy || 0, d.vz || 0).toFixed(1) + ' m/s';
    /* (its level is the last it made: said only while a valve is open) */
    vL.textContent = d.thrust > 1 && d.L1 > 0 ? Math.round(d.L1) + ' dB' : 'silent';
    note.textContent = UI.goTo ? 'Click the map where it is to go.' : d.note || '';
    /* the thrusters' strip */
    const g = strip.getContext('2d');
    if (g && D) {
      const Wc = strip.width, Hc = strip.height, n = D.n, bw = Math.min(34, (Wc - 16) / n - 4);
      g.clearRect(0, 0, Wc, Hc);
      let x = 8, lastG = D.g[0];
      for (let k = 0; k < n; k++) {
        if (D.g[k] !== lastG) { x += 10; lastG = D.g[k]; }
        const lv = Math.max(0, Math.min(1, (d.lev && d.lev[k]) || 0)), failed = UI.failed[d.id] === k;
        g.fillStyle = '#2c383d'; g.fillRect(x, 6, bw, Hc - 12);
        g.fillStyle = failed ? '#8c3b30' : D.g[k] === 0 ? '#f2a03c' : D.g[k] === 1 ? '#e6c75a' : '#9fc4d6';
        const h = failed ? Hc - 12 : (Hc - 12) * lv;
        g.fillRect(x, Hc - 6 - h, bw, h);
        x += bw + 4;
      }
    }
    const flying = !!d.armed, test = LB && LB.id === d.id && (LB.state === 'call' || LB.state === 'count' || LB.state === 'run');
    bLift.disabled = d.dead || flying || !!test; bUp.disabled = bDn.disabled = !flying || d.state === 'LAND';
    bGo.disabled = !flying; bGo.classList.toggle('on', UI.goTo);
    bLand.disabled = !flying; bCut.disabled = !flying; bShove.disabled = !flying;
    bFill.disabled = flying || d.dead; bFail.disabled = d.dead;
    bFail.textContent = UI.failed[d.id] >= 0 ? 'MEND THE THRUSTER' : 'FAIL A THRUSTER';
    const M = FXM();
    bSense.classList.toggle('on', !!(M && M.sense));
    /* a window run: how it stands, and the last thing said of it. A new run turns the instruments' drawing on once. */
    const RN = s.mayflyRun;
    (runLine       ).style.display = RN ? '' : 'none';
    if (RN) {
      if (UI.runSeen !== RN.id) { UI.runSeen = RN.id; if (M) M.sense = true; }
      const flying = RN.lit - RN.out - RN.down - RN.lost, last = RN.log && RN.log.length ? RN.log[RN.log.length - 1] : '';
      runLine.textContent = 'Window run' + (RN.blind ? ' (blind)' : '') + ': ' + RN.out + ' of ' + RN.n + ' out · ' + Math.max(0, flying) + ' flying · ' + (RN.n - RN.lit) + ' waiting' +
        (RN.down ? ' · ' + RN.down + ' down' : '') + (RN.lost ? ' · ' + RN.lost + ' lost' : '') + (RN.knocks ? ' · ' + RN.knocks + ' touches' : '') +
        (RN.state === 'done' ? ' · over in ' + (RN.t1 - RN.t0).toFixed(0) + ' s' : ' · T+' + (s.time - RN.t0).toFixed(0)) + (last ? ' — ' + last : '');
    }
    if (LB) {
      for (const [key, b] of profBtns) { b.classList.toggle('on', key === (LB.state === 'ready' ? UI.profile : LB.profile)); b.disabled = LB.state !== 'ready'; }
      const T = LB.T || 0;
      labCount.textContent = LB.state === 'call' ? 'HOLD' : LB.state === 'count' ? 'T−' + Math.max(0, -T).toFixed(1) : LB.state === 'run' ? 'T+' + T.toFixed(1) : LB.state === 'safe' ? 'SAFING' : LB.state === 'wreck' ? 'LOST' : 'READY';
      bStart.disabled = LB.state !== 'ready' || d.dead || flying; bAbort.disabled = !(LB.state === 'call' || LB.state === 'count' || LB.state === 'run');
      (bNew       ).style.display = LB.state === 'wreck' || d.dead ? '' : 'none';
      const R = LB.now || LB.last;
      labLast.textContent = R ? (LB.now ? 'This run: ' : 'Last run (' + (R.ok ? 'good' : R.why || 'not good') + '): ') + R.secs.toFixed(1) + ' s · top ' + R.top.toFixed(2) + ' m · widest ' + R.off.toFixed(2) + ' m from the pad\'s centre · tilt ' + R.tilt.toFixed(1) + '° · ' + R.burnt.toFixed(1) + ' kg burnt · manifold down to ' + MPa(R.pMin) + ' MPa'
        : (LB.note || 'No run yet.');
      if (!R && LB.note) note.textContent = note.textContent || LB.note;
      else if (LB.note && (!d.note || LB.state === 'call' || LB.state === 'count')) note.textContent = LB.note;
    }
  }
  setInterval(() => { try { draw(false); } catch (e) { } }, 200);

  /* ---- at the base: a button on the place's bar ---------------------------------------------------------------------- */
  let labBtn      = null;
  function hang()       {
    const barEl = document.querySelector('#placeBar');
    if (!barEl || labBtn) return;
    const grp = el('span', 'pl-group');
    labBtn = el('button', null, 'LAB'); labBtn.title = 'The Laboratory: the hover test bay and its console';
    labBtn.onclick = () => { const s = S(); if (!labOf(s)) return; if (UI.open) show(false); else { UI.id = labOf(s).id; show(true); toBay(); } };
    grp.append(labBtn); barEl.append(grp);
    setInterval(() => { const s = S(); grp.style.display = labOf(s) ? '' : 'none'; }, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hang); else hang();
  setTimeout(hang, 1500);

  /* ---- walking the base as yourself: E at a console ----------------------------------------------------------------------- */
  function atConsole(u     )      {
    const s = S(), LB = labOf(s);
    if (!LB || !u || !s.place.stations) return null;
    for (const st of s.place.stations) if (st.kind === 'labconsole' && Math.hypot(st.x - u.x, st.y - u.y) < 1.7) return LB;
    return null;
  }
  if (root.CinderPOVControl && root.CinderPOVControl.onUse) root.CinderPOVControl.onUse({
    hint(u     ) { const LB = atConsole(u); return !LB ? null : LB.state === 'ready' ? 'E: call the hover test (' + (LAB ? LAB.profiles[UI.profile].label : 'hover') + ')' : LB.state === 'call' || LB.state === 'count' || LB.state === 'run' ? 'E: abort the test' : null; },
    use(u     ) {
      const LB = atConsole(u), s = S();
      if (!LB || !s.labOrder) return null;
      if (LB.state === 'ready') return s.labOrder('start', { profile: UI.profile }) ? 'Test called.' : (s.place.lab.note || 'Not ready.');
      if (LB.state === 'call' || LB.state === 'count' || LB.state === 'run') return s.labOrder('abort') ? 'Abort.' : null;
      return null;
    },
  });
  UI.show = show; UI.draw = draw; UI.toBay = toBay;
})(typeof globalThis !== 'undefined' ? globalThis : this);
