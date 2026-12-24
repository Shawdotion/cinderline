/* GENERATED from src/fought-bar.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* fought-bar.ts (Already fought 7.407): the line of time a fought battle is played on.

   One slim row at the foot of the screen, in the place of the orders that a battle already fought cannot be given. Along it the
   battle's pulse: its fire as a wave, the men it cost as bars, one side's up and the other's down. Pointed at, it shows the ground and
   every man on it at that second; clicked, the battle goes there.

   What a battle being fought cannot offer, one already fought can, because its end is known:

     THE NEXT THING      ⏮ and ⏭ go from one thing worth seeing to the next, starting three seconds before it happens.
     SKIP THE QUIET      the pace taken from what is coming: eight times real time through an empty minute, down to real time as
                         the fire opens, and never late for it.
     A MAN'S OWN LINE    choose a man, or a section, and every round that will meet them is on the line, and where each falls.
     FOLLOW              a camera that is already there (fought-eye.ts).

   TAKE OVER. From the second on the screen the battle stops being a recording: one side is the player's, or neither is, and it goes
   on from there by itself. What happened is kept beside it, second by second: how many had fallen by now, and how many have. And
   there is always the way back, to the second it was taken over at, to try again. */
(function (root     ) {
  'use strict';
  const TP = root.CinderTape, UI = root.CinderFoughtUI, FO = root.CinderFought, ST = FO && FO.store, SIM = root.CinderSim;
  if (!TP || !UI || !ST || typeof document === 'undefined') return;
  const { el, btn, clock, some, ink, fit, wave, above, keepIt } = UI, S = SIM.Simulation, q = (s        )      => document.querySelector(s);
  const icon = (d        )         => '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="' + d + '"/></svg>';
  const I      = { play: icon('M3 1.5v11l9-5.5z'), hold: icon('M3 2h3v10H3zM8 2h3v10H8z'), prev: icon('M2 2h1.8v10H2zM12 2v10L4.6 7z'), next: icon('M10.2 2H12v10h-1.8zM2 2v10l7.4-5z'), more: icon('M2 5.7h2.6v2.6H2zM5.7 5.7h2.6v2.6H5.7zM9.4 5.7H12v2.6H9.4z'), again: icon('M7 2.2V.2L10.4 3 7 5.8V3.8a3.4 3.4 0 1 0 3.4 3.4H12A5 5 0 1 1 7 2.2z') };

  /* ---- the row ---------------------------------------------------------------------------------------------------------------- */
  const bar = el('div'); bar.id = 'foBar'; for (const e of ['pointerdown', 'pointerup', 'click', 'dblclick', 'wheel', 'contextmenu']) bar.addEventListener(e, (x     ) => x.stopPropagation());
  const pic = (b     , svg        )      => { b.innerHTML = svg; return b; };
  const prev = pic(btn('', null, 'The thing before this  (<)', () => step(-1)), I.prev), play = pic(btn('', 'fo-play', 'Play, or hold  (space)', () => run()), I.play), next = pic(btn('', null, 'The next thing worth seeing  (>)', () => step(1)), I.next);
  const time = el('div', 'fo-time'), track = el('div', 'fo-track'), cv = el('canvas'), head = el('div', 'fo-headline'); track.append(cv, head); head.style.cssText = 'position:absolute;top:2px;bottom:2px;left:0;width:0;border-left:1.5px solid var(--ui-ink);pointer-events:none;will-change:transform';
  const pace = btn('1×', 'fo-txt', 'How fast', (e     ) => speeds(e.currentTarget)), follow = btn('FOLLOW', 'fo-txt fo-wide', 'A camera that knows what comes next, and is there before it', () => eye()), over = btn('TAKE OVER', 'fo-txt fo-over', 'From this second on it is fought again, by you or by itself', (e     ) => taking(e.currentTarget)), more = pic(btn('', null, 'The library, a link to this second, and leaving it', (e     ) => menu(e.currentTarget)), I.more), fold = btn('▾', 'fo-fold', 'Fold it to a line', () => slim());
  bar.append(prev, play, next, time, track, pace, follow, over, more, fold); document.body.append(bar);
  const slim = (on          )       => { const v = on === undefined ? !document.body.classList.contains('fo-slim') : on; document.body.classList.toggle('fo-slim', v); fold.textContent = v ? '▴' : '▾'; fold.title = v ? 'Open it' : 'Fold it to a line'; keepIt('slim', v); K.sig = ''; };

  /* what is known of the battle on the line */
  const K      = { c: null, H: null, over: null, things: [], paces: null, rec: null, sig: '', skip: !!keepIt('skip'), men: '' };
  const cur = ()      => TP.play;
  const names = ()           => { const g = TP.sim; try { return [g.sideName(0, 'short'), g.sideName(1, 'short')]; } catch (e) { return ['Blue', 'Red']; } };
  const nameOf = (id     )         => { const u = TP.sim && TP.sim.unitById ? TP.sim.unitById(id) : null; return u ? (u.name || (u.person && u.person.name) || 'A man') : typeof id === 'string' ? 'a ' + id.split(':')[0].replace(/^(blue|red)-/, '') : ''; };
  const PART      = { brain: 'head', abdomen: 'stomach', arms: 'arm', legs: 'leg' }, GRAVE      = { hit: 0, down: 1, died: 2, dead: 3 };
  UI.nameOf = nameOf; UI.part = (r     )         => PART[r] || String(r || 'body');

  /* ---- the things worth seeing ---------------------------------------------------------------------------------------------------- */
  /* Each second weighed by what happens in it; the heaviest four seconds first, none within nine of another, one for each fourteen
     seconds of the battle or so. What each is said to be is counted from the marks in it. */
  const WEIGH      = { down: 1, dead: 1.2, died: .3, wreck: 6, taken: 4, blast: .5, hit: .15, end: 5 };
  function things(H     )        {
    const n = Math.ceil(H.seconds) + 1, E = new Float32Array(n + 5), M        = H.marks || []; for (const m of M) { const i = Math.floor(m[0]); if (i >= 0 && i < n) E[i] += WEIGH[m[1]] || 0; }
    const W = Array.from({ length: n }, (_, i) => [E[i] + E[i + 1] + E[i + 2] + E[i + 3], i]).filter((w) => w[0] >= 1).sort((a, b) => b[0] - a[0]), out        = [], most = Math.max(6, Math.round(H.seconds / 14)), N = names(), g = TP.sim;
    for (const [w, i] of W) {
      if (out.length >= most) break; if (out.some((o) => Math.abs(o.i - i) < 9)) continue; const L = M.filter((m) => m[0] >= i && m[0] < i + 4 && WEIGH[m[1]] >= .5); if (!L.length) continue;
      const lost = [0, 0], say           = []; let x = 0, y = 0, k = 0; for (const m of L) { const a = WEIGH[m[1]]; x += m[2] * a; y += m[3] * a; k += a; if (m[1] === 'down' || m[1] === 'dead') { const u = g && g.unitById(m[4]); if (u && lost[u.team] !== undefined) lost[u.team]++; } }
      for (const m of L) if (m[1] === 'wreck') { const c = S.vehicleClasses && S.vehicleClasses[m[4]]; say.push('a ' + ((c && c.name) || String(m[4]).replace(/^(blue|red)-/, '')) + ' lost'); } else if (m[1] === 'taken' && Array.isArray(m[4]) && m[4][1] >= 0) say.push(N[m[4][1]] + ' take ' + m[4][0]); else if (m[1] === 'end') say.push('the end');
      for (const s of [0, 1]) if (lost[s]) say.push(lost[s] + ' ' + N[s] + ' down'); if (!say.length) say.push(L.length > 1 ? L.length + ' bursts' : 'a burst'); const u = say.slice(0, 3).join(', '); out.push({ i, t: L[0][0], w, x: x / k, y: y / k, say: u.charAt(0).toUpperCase() + u.slice(1) });
    }
    return out.sort((a, b) => a.t - b.t);
  }
  /* The pace for each second, from what is in it and in the five after: the quiet at eight times real time, and never more than twice
     the pace of the second that follows, so it has slowed by the time there is something to see. */
  function paces(H     )               {
    const n = Math.ceil(H.seconds) + 1, P = H.pulse || { shots: [], hurt: [[], []] }, A = new Float32Array(n), out = new Float32Array(n); for (let i = 0; i < n; i++) A[i] = (P.shots[i] || 0) + 12 * ((P.hurt[0][i] || 0) + (P.hurt[1][i] || 0));
    for (const m of H.marks || []) if (m[1] === 'wreck' || m[1] === 'taken' || m[1] === 'blast') A[Math.min(n - 1, Math.floor(m[0]))] += 15; const srt = Array.from(A).sort((a, b) => a - b), peak = Math.max(4, srt[Math.floor(n * .95)] || 0);
    for (let i = 0; i < n; i++) { let v = 0; for (let j = Math.max(0, i - 2); j < Math.min(n, i + 6); j++) if (A[j] > v) v = A[j]; v /= peak; out[i] = v < .04 ? 8 : v < .12 ? 4 : v < .25 ? 2 : 1; }
    for (let i = n - 2; i >= 0; i--) out[i] = Math.min(out[i], out[i + 1] * 2); for (let i = 1; i < n; i++) out[i] = Math.min(out[i], out[i - 1] * 2); return out;
  }
  const watched = ()         => { let t = 0; if (K.paces) for (const v of K.paces) t += 1 / v; return t; };

  /* ---- going about in it ------------------------------------------------------------------------------------------------------------- */
  const total = ()         => (K.H ? K.H.seconds : 0);
  function run()       { const c = cur(); if (!c) return; if (c.ended || (!c.jump && c.V.k >= c.total && !(c.src.kind === 'fight' && !c.src.ended))) { TP.seek(0); paused = false; if (typeof sync === 'function') sync(); return; } if (typeof pause === 'function') pause(); }
  function to(t        )       { hideEnd(); TP.seek(Math.max(0, Math.min(total(), t))); }
  function step(d        )       { const c = cur(); if (!c) return; const t = c.jump ? at(c.jump.k) : c.time, L = K.things; if (d > 0) { const n = L.find((o     ) => o.t - 3 > t + .6); if (n) to(n.t - 3); } else { const n = [...L].reverse().find((o     ) => o.t - 3 < t - 2.5); to(n ? n.t - 3 : 0); } }
  /* the second at a step */
  const at = (k        )         => { const c = cur(), P = c.head.parts, i = c.partOf(k), p = P[i]; return p ? p[2] + (p[3] - p[2]) * (p[1] > p[0] ? (k - p[0]) / (p[1] - p[0]) : 0) - c.z : 0; };
  addEventListener('keydown', (e     ) => { if (!cur() || UI.library.on || e.ctrlKey || e.metaKey || e.altKey || (e.target && e.target.matches && e.target.matches('input,select,textarea'))) return; if (e.code !== 'Comma' && e.code !== 'Period') return; e.preventDefault(); const d = e.code === 'Comma' ? -1 : 1; if (e.shiftKey) step(d); else to((cur().jump ? at(cur().jump.k) : cur().time) + d * 5); });

  /* ---- the track ----------------------------------------------------------------------------------------------------------------------- */
  let hover                = null, held = false; const peek = el('div', 'fo-pop hidden'); peek.id = 'foPeek'; const ptop = el('div', 'fo-ptop'), pt = el('b'), ps = el('span'), pc = el('canvas'); ptop.append(pt, ps); peek.append(ptop, pc); document.body.append(peek);
  const when = (e     )         => { const r = track.getBoundingClientRect(); return Math.max(0, Math.min(total(), (e.clientX - r.left) / Math.max(1, r.width) * total())); };
  track.onpointermove = (e     ) => { hover = when(e); look(e); }; track.onpointerleave = () => { if (!held) { hover = null; peek.classList.add('hidden'); } }; track.onpointerdown = (e     ) => { if (e.button) return; held = true; track.setPointerCapture(e.pointerId); hover = when(e); look(e); }; track.onpointerup = (e     ) => { if (!held) return; held = false; to(when(e)); }; track.onpointercancel = () => { held = false; };
  /* the ground and the men at the second pointed at, and what happens there */
  function look(_e     )       {
    const H = K.H; if (!H || hover === null) return; const r = track.getBoundingClientRect(), x = r.left + hover / Math.max(.1, total()) * r.width, M = H.map; peek.classList.remove('hidden'); const w = 210, h = Math.round(Math.min(190, w * (M ? M.h / M.w : .7))); pc.style.height = h + 'px'; peek.style.left = Math.max(8, Math.min(innerWidth - 232, x - 112)) + 'px'; peek.style.bottom = innerHeight - r.top + 9 + 'px';
    above(fit(pc, w, h), w, h, { map: M, plan: H.plan, over: K.over, pulse: H.pulse, marks: H.marks }, hover, { dot: H.men > 400 ? 1.15 : 1.7 }); pt.textContent = clock(hover); const wide = Math.max(1.2, total() / Math.max(1, r.width) * 5), mine = mans(), near = mine.filter((m     ) => Math.abs(m[0] - hover ) < wide).sort((a     , b     ) => GRAVE[b[1]] - GRAVE[a[1]] || Math.abs(a[0] - hover ) - Math.abs(b[0] - hover ))[0], t = K.things.find((o     ) => hover  >= o.t - wide && hover  <= o.t + 4);
    let say = near ? nameOf(near[4]) + (near[1] === 'hit' ? ' is hit in the ' + UI.part(near[6]) : near[1] === 'down' ? ' goes down' : near[1] === 'died' ? ' dies of it' : ' is killed') + (near[5] !== undefined && near[5] !== -1 && near[1] !== 'died' ? (typeof near[5] === 'string' ? ' by fire from ' : ' by ') + nameOf(near[5]) : '') : t ? t.say : ''; if (!say) { const i = Math.floor(hover), P = H.pulse, n = P.shots[i] || 0, d = (P.hurt[0][i] || 0) + (P.hurt[1][i] || 0); say = d ? some(d, 'man', 'men') + ' down' : n ? some(n, 'shot') : 'quiet'; } ps.textContent = say;
  }
  /* what meets the men chosen, over the whole battle */
  function mans()        { const c = typeof selected !== 'undefined' && Array.isArray(selected) ? selected : []; if (!c.length || c.length > 16 || !K.H) return []; return (K.H.marks || []).filter((m       ) => (m[1] === 'hit' || m[1] === 'down' || m[1] === 'dead' || m[1] === 'died') && c.includes(m[4])); }
  /* drawn again only when something it shows has changed */
  function paint()       {
    const c = cur(), H = K.H, w = track.clientWidth, h = track.clientHeight; if (!c || !H || !w || !h) return; const men = typeof selected !== 'undefined' && Array.isArray(selected) && selected.length <= 16 ? selected.join() : '', got = c.src.kind === 'address' ? c.got.join('') : c.src.kind === 'fight' ? H.parts.length + '.' + H.pulse.shots.length : K.rec ? Object.keys(K.rec.names).length : 0;
    const sig = [w, h, men, got, H.seconds, document.documentElement.className].join('|'); if (sig === K.sig) return; K.sig = sig; const g = fit(cv, w, h), n = total(), C = ink(), X = (t        )         => t / Math.max(.1, n) * w, thin = h < 30, base = thin ? h - 4 : h - 7; wave(g, 0, thin ? 1 : 5, w, base - (thin ? 1 : 6), H.pulse, n, { pale: .34 });
    const on = (i        )         => (c.src.kind === 'address' ? (c.got[i] === 2 ? 2 : 0) : c.src.here ? (c.src.here('p' + i) ? 2 : c.got[i] === 2 ? 1 : 0) : c.src.can('p' + i) ? 2 : 0); H.parts.forEach((p       , i        ) => { const a = X(p[2] - c.z), b = X(p[3] - c.z); g.fillStyle = C.line; g.fillRect(a, base + 1, b - a, 2); const v = on(i); if (v) { g.globalAlpha = v === 2 ? .85 : .4; g.fillStyle = C.accent; g.fillRect(a, base + 1, b - a, 2); g.globalAlpha = 1; } });
    if (thin) return; for (const o of K.things) { g.fillStyle = C.warn; g.globalAlpha = Math.min(1, .45 + o.w / 12); g.beginPath(); g.arc(X(o.t), 3, 1.9, 0, 6.2832); g.fill(); g.globalAlpha = 1; }
    for (const m of mans()) { const x = X(m[0]), end = m[1] !== 'hit'; g.fillStyle = C.ink; if (end) { g.beginPath(); g.moveTo(x - 4, base); g.lineTo(x + 4, base); g.lineTo(x, base - 7); g.fill(); } g.fillRect(x - .6, 6, 1.2, base - 6); }
  }

  /* ---- each frame ----------------------------------------------------------------------------------------------------------------------- */
  let shown = 0, was = '';
  function turn(now        )       {
    requestAnimationFrame(turn); const c = cur(); if (!c) return; const t = c.jump ? at(c.jump.k) : c.time, w = track.clientWidth; if (w) head.style.transform = 'translateX(' + (t / Math.max(.1, total()) * w).toFixed(1) + 'px)';
    if (K.skip && K.paces && !paused && !c.jump) { const v = K.paces[Math.max(0, Math.min(K.paces.length - 1, Math.floor(t)))] || 1; if (speed !== v) TP.setSpeed(v); }
    if (now - shown < 120) return; shown = now; if (c.src.kind === 'fight') { K.H = c.src.head; K.over = c.src.over; } paint(); const s = clock(t) + ' / ' + clock(total()) + (c.waiting && c.since && now - c.since > 500 ? 'w' : '') + paused + speed + c.ended; if (s === was) return; was = s;
    const held = !!(c.waiting && c.since && now - c.since > 500), why = !held ? '' : c.trouble ? 'It has stopped coming: ' + c.trouble : c.src.kind === 'fight' ? 'The picture has caught the fight up, and waits for more of it' : 'The rest of it is still coming down';
    time.textContent = ''; time.append(document.createTextNode(clock(t)), el('i', held ? 'wait' : null, held ? (c.trouble ? ' stopped' : c.src.kind === 'fight' ? ' caught up' : ' coming') : ' / ' + clock(total()))); time.title = why;
    play.innerHTML = c.ended ? I.again : paused ? I.play : I.hold; pace.textContent = (K.skip ? 'SKIP · ' : '') + (speed === .5 ? '½' : speed === .25 ? '¼' : speed) + '×'; pace.classList.toggle('on', K.skip);
  }
  requestAnimationFrame(turn);

  /* ---- what opens from it --------------------------------------------------------------------------------------------------------------- */
  let pop      = null, from      = null;
  function shut()       { if (pop) pop.remove(); pop = from = null; }
  function raise(by     , id         )      { const same = from === by; shut(); if (same) return null; pop = el('div', 'fo-pop'); if (id) pop.id = id; from = by; document.body.append(pop); const r = by.getBoundingClientRect(); pop.style.bottom = innerHeight - r.top + 8 + 'px'; requestAnimationFrame(() => { if (pop) pop.style.left = Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.left + r.width / 2 - pop.offsetWidth / 2)) + 'px'; }); return pop; }
  addEventListener('pointerdown', (e     ) => { if (pop && !pop.contains(e.target) && !(from && from.contains(e.target))) shut(); }, true); addEventListener('keydown', (e     ) => { if (e.key === 'Escape' && pop) { e.stopImmediatePropagation(); shut(); } }, true);

  function speeds(by     )       {
    const p = raise(by); if (!p) return; const r = el('div', 'fo-speeds'); for (const v of [.25, .5, 1, 2, 4, 8, 16]) { const b = btn((v === .5 ? '½' : v === .25 ? '¼' : String(v)) + '×', !K.skip && speed === v ? 'on' : null, '', () => { K.skip = false; keepIt('skip', false); TP.setSpeed(v); shut(); }); r.append(b); }
    const m = el('label', 'fo-check'), i      = document.createElement('input'); i.type = 'checkbox'; i.checked = K.skip; i.onchange = () => { K.skip = i.checked; keepIt('skip', K.skip); if (!K.skip) TP.setSpeed(1); was = ''; }; m.style.marginTop = '9px'; m.append(i, el('span', null, 'Skip the quiet: ' + clock(watched()) + ' to watch, of ' + clock(total()))); p.append(r, m);
  }
  function menu(by     )       {
    const p = raise(by), c = cur(); if (!p || !c) return; const l = el('div', 'fo-col'), copy = btn('COPY A LINK TO THIS SECOND', null, 'With the free camera up, from where it looks', () => { const a = TP.link(); (navigator.clipboard ? navigator.clipboard.writeText(a) : Promise.reject()).then(() => { copy.textContent = 'COPIED'; }, () => { UI.say(a, [], 20000); }); });
    l.append(btn('THE LIBRARY', null, 'Every fought battle, and what can be had of this one', () => { shut(); UI.open(c.src.id); }), copy, btn('LEAVE IT HERE', null, 'It stops being a recording and stands as it is, held; and can be fought on', () => { shut(); TP.stop(); UI.say('It stands as it was at ' + clock(TP.leftAt || 0) + ', and is a battle like any other from here.', []); }));
    const m = el('label', 'fo-check'), i      = document.createElement('input'), F = TP.fit, now = F.sizes[F.i]; i.type = 'checkbox'; i.checked = F.on; i.onchange = () => { F.on = i.checked; keepIt('whole', !i.checked); }; m.style.marginTop = '9px';
    m.append(i, el('span', null, 'Fewer points while it moves, where the card is slow' + (F.on && now < 1 ? ' (now ' + Math.round(now * now * 100) + ' in 100)' : ''))); p.append(l, m);
  }
  /* from here on it is fought */
  function taking(by     )       {
    const p = raise(by), c = cur(); if (!p || !c) return; const N = names(), g = c.sim, core = g.units.length >= TP.coreMen, t = clock(c.time), l = el('div', 'fo-col'), go = (side               )       => { shut(); take(side); };
    p.append(el('p', null, 'From ' + t + ' it is no longer a recording. Every man goes on from where he stands, with what he has and what he knows, and what comes of it is new.' + (core ? ' With ' + g.units.length.toLocaleString('en-GB') + ' men it goes on a core of its own' + (K.H.fought && K.H.fought.step > K.H.h * 1200 ? ', and may well not keep its pace. Then hold it, give your orders, and have the rest of it fought ahead.' : '.') : '')));
    l.append(btn('COMMAND ' + N[0].toUpperCase(), 'go', 'Their sections are yours; the other side fights on under its own commander', () => go('blue')), btn('COMMAND ' + N[1].toUpperCase(), null, 'The other side of the hill', () => go('red')), btn('LET IT FIGHT ITSELF', null, 'Both under their own commanders: the same moment, and another battle', () => go(null))); p.append(l);
  }
  async function take(side               )                {
    const c = cur(); if (!c) return; if (c.jump) { UI.say('It is still finding that second.'); return; } const g = c.sim, H = K.H, t = c.time, src = c.src, lost = count(g); over.disabled = true; TP.setSpeed(1);
    try { const ok = await TP.takeOver({ side: side || undefined, run: true }); if (!ok) { UI.say('It cannot be taken over from here: the parts that lead to it are not to be had.'); return; } if (!side && g.setControl) { try { g.setControl('watch'); } catch (e) { /* as it is */ } } after({ g, H, t, src, lost, name: names2(g) }); } catch (e     ) { UI.say('It could not be taken over: ' + ((e && e.message) || e)); } finally { over.disabled = false; }
  }
  const names2 = (g     )           => { try { return [g.sideName(0, 'short'), g.sideName(1, 'short')]; } catch (e) { return ['Blue', 'Red']; } };
  const count = (g     )           => { const n = [0, 0]; for (const u of g.units) if (u && (u.team === 0 || u.team === 1) && !u.unmanned && CinderFought.out(u)) n[u.team]++; return n; };

  /* ---- after it is taken over: beside what happened -------------------------------------------------------------------------------- */
  let A      = null, strip      = null;
  function after(a     )       {
    done(); A = a; strip = el('div'); strip.id = 'foAfter'; const w = el('span'), b = btn('BACK TO ' + clock(a.t), null, 'The recording again, at the second it was taken over', () => { const s = a.src, card = UI.cardOf(s.id) || s.card; done(); if (s.kind === 'file' || s.kind === 'fight') UI.playSource(s, { at: a.t }, card); else UI.play(card, { at: a.t }); }), x = btn('×', null, 'Put this away', () => done()), f = btn('FIGHT THE REST AHEAD', null, 'Its core stops keeping time and fights the rest as fast as it can, with the orders you have given; then it plays in full from here. Hand your side back to its commander first, if it is to go on without you', () => { if (rest()) done(); }); f.style.display = 'none'; strip.append(w, f, b, x); document.body.append(strip);
    a.w = w; a.f = f; a.timer = setInterval(() => beside(), 500); beside();
  }
  /* what is left of it fought ahead: as long as the recording had to go, and a minute at least */
  function rest()          {
    const a = A; if (!a || root.sim !== a.g) return false; const t = a.g.time - a.H.zero.t;
    return !!UI.rest(Math.max(60, Math.ceil(a.H.seconds - t)), String(a.H.title).replace(/, fought on from .*$/, '') + ', fought on from ' + clock(t), 'Taken over at ' + clock(a.t) + ', and fought on from ' + clock(t) + ' with the orders it had by then.');
  }
  K.rest = rest;
  function done()       { if (A) clearInterval(A.timer); if (strip) strip.remove(); A = strip = null; }
  /* how many had fallen by this second since it was taken over, as it was, and how many have */
  function beside()       {
    if (!A) return; if (root.sim !== A.g || cur()) { done(); return; } const T = root.CinderThread, held = !!(T && T.holds && T.holds(A.g)), at = performance.now(); A.f.style.display = held ? '' : 'none';
    /* its pace, over four seconds and more */
    if (!A.at || paused || !held) { A.at = at; A.from = A.g.time; } else if (at - A.at > 4000) { A.pace = (A.g.time - A.from) / ((at - A.at) / 1000) / speed; A.at = at; A.from = A.g.time; }
    const t = A.g.time - A.H.zero.t, n = count(A.g), then = [0, 1].map((s) => { let v = 0; const h = A.H.pulse.hurt[s]; for (let i = Math.floor(A.t); i < Math.min(h.length, Math.floor(t)); i++) v += h[i]; return v; }), past = t > A.H.seconds; A.w.textContent = '';
    A.w.append(el('b', null, 'Since ' + clock(A.t)), document.createTextNode('   down  ')); for (const s of [0, 1]) A.w.append(el('b', 'b' + s, A.name[s] + ' ' + (n[s] - A.lost[s])), document.createTextNode(' (' + then[s] + (past ? ' at its end' : ' as it was') + ')   '));
    if (A.pace < .9) A.w.append(document.createTextNode('at ' + A.pace.toFixed(2) + ' of its pace   ')); }

  /* ---- the end of it --------------------------------------------------------------------------------------------------------------- */
  const end = el('div', 'fo-pop hidden'); end.id = 'foEnd'; document.body.append(end); function hideEnd()       { end.classList.add('hidden'); }
  function showEnd()       {
    const c = cur(), H = K.H; if (!c || !H) return; end.textContent = ''; UI.hush();
    if (c.short) { const r = el('div', 'fo-go'); end.append(el('h3', null, 'That is as much as was taken down'), el('p', null, 'The battle goes on to ' + clock(H.seconds) + '. The rest of it can be had where this came from, when that is to be reached again.')); r.append(btn('WATCH AGAIN', 'go', '', () => { hideEnd(); run(); }), btn('FIGHT IT ON', null, 'From here it is fought, not read', () => { hideEnd(); taking(over); }), btn('THE LIBRARY', null, '', () => { hideEnd(); UI.open(c.src.id); }), btn('CLOSE', null, '', () => hideEnd())); end.append(r); end.classList.remove('hidden'); return; }
    const N = names(), l = H.left || [0, 0], sd = H.sides || [0, 0]; end.append(el('h3', null, H.result ? 'That was the end of it' : 'The recording stops here'), el('p', null, (H.result && H.result.reason ? H.result.reason + '. ' : 'The fight had not finished. ') + N[0] + ' had ' + l[0] + ' of ' + sd[0] + ' still standing, ' + N[1] + ' ' + l[1] + ' of ' + sd[1] + '.'));
    const r = el('div', 'fo-go'); r.append(btn('WATCH AGAIN', 'go', '', () => { hideEnd(); run(); }), btn(H.result ? 'TAKE OVER FROM HERE' : 'FIGHT IT ON', null, 'What came after was never fought: it is now', () => { hideEnd(); taking(over); }), btn('THE LIBRARY', null, '', () => { hideEnd(); UI.open(c.src.id); }), btn('CLOSE', null, '', () => hideEnd())); end.append(r); end.classList.remove('hidden');
  }

  /* ---- the camera that follows (fought-eye.ts) ---------------------------------------------------------------------------------------- */
  function eye(on          )       { const E = TP.eye; if (!E) return; E.set(on === undefined ? !E.on : on); follow.classList.toggle('on', E.on); }
  UI.bar = K; K.things = []; K.follow = follow; K.step = step; K.take = take; K.shut = shut;

  /* ---- told by the player ------------------------------------------------------------------------------------------------------------ */
  let asked = 0;
  TP.watchers.push((what        , x     ) => {
    if (what === 'opened') {
      done(); hideEnd(); shut(); Object.assign(K, { c: x, H: x.head, over: x.src.over && x.src.over.length ? x.src.over : null, rec: null, sig: '' }); K.things = things(x.head); K.paces = paces(x.head); K.men = ''; was = ''; follow.style.display = TP.eye ? '' : 'none'; if (keepIt('slim')) slim(true); if (!K.skip) TP.setSpeed(1);
      if (x.src.kind !== 'fight' && x.src.can('o')) x.src.section('o').then((b            ) => { if (K.c === x) K.over = FO.readOutline(b); }, () => { /* the ground alone */ }); ST.get(x.src.id).then((r     ) => { if (K.c === x) { K.rec = r; K.sig = ''; } });
    } else if (what === 'ended') { if (K.skip) TP.setSpeed(1); showEnd(); } else if (what === 'jump') hideEnd(); else if (what === 'closed' || what === 'taken' || what === 'failed') { hideEnd(); shut(); peek.classList.add('hidden'); if (what === 'failed') UI.say('The recording could not be read on from there: ' + x.why, [['THE LIBRARY', () => UI.open()]]); }
    else if (what === 'fight' && K.c && K.c.src === x) { K.H = x.head; K.things = things(x.head); K.paces = paces(x.head); }
    else if (what === 'order') { const t = performance.now(); over.classList.remove('ask'); void over.offsetWidth; over.classList.add('ask'); if (t - asked > 5000) { asked = t; UI.say('This has already happened. Take it over to command it from here.', [['TAKE OVER', () => taking(over)]], 5000); } }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
