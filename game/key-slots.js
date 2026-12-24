/* GENERATED from src/key-slots.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* key-slots.ts (To hand 7.414): which number key brings what into his hands, the player's own choice of it, and which hand a
   key or a mouse button raises. Two small rules with no page in them (a test reads them in node), and the panel they are set in.

   THE KEYS. Nine keys, 1 to 9, and a thing on each or nothing: his own hands, his primary, his secondary, a grenade (whichever
   suits what he looks at) or one kind of grenade, his ear protection, his light (By their own light 7.422: tapped, on or out; held, on
   while it is held; with SHIFT, the next lamp he has, or its red). The keys hold what KIND of thing it is, not one man's
   gun, so a choice made with one man is the same with the next. One table is asked by every piece that answers a number key.
   Before it each piece knew its own number, and two of them knew the same one: 3 was his secondary (pov-control.ts, Each
   hand) and his ear protection (ears-ui.ts, Ear kit), the ear kit was asked first, and the pistol could not be drawn.
   A thing is on one key at most. Put on a key that has something, the two change places.

   THE HANDS. With his hands his own, four things can hold a hand up: the left and the right mouse button, the left and the
   right CTRL. Each has a hand of its own (its side). Pressed while that hand is already up, it raises the other. So on a
   touchpad, where two buttons cannot be held at once, one button and either CTRL are both hands. What raised a hand keeps it
   until it is let go: a hand never changes owner in the middle, or what it holds would fall.
   A CTRL held is a hand held up; a CTRL tapped (under TAP seconds) keeps its hand up until it is tapped again, so that he can
   walk with it: CTRL held with W closes the browser's tab, and no page can refuse that.

   THE PANEL. 0, or the INVENTORY button while a man is in the player's hands. The mouse is given back while it is open. Take
   a thing and then a key (a click each, or drag one to the other, or press the number). Kept in this browser. */
(function (root     ) {
  'use strict';
  const STORE = 'cinderline.pov.slots', TAP = 0.25;
  const DEFAULT                         = { 1: 'hands', 2: 'primary', 3: 'secondary', 4: 'grenade', 5: 'ears', 6: 'light' };
  const GRENADES = ['FRAG', 'HE', 'FLASH', 'SMOKE', 'MOLOTOV', 'THERMITE', 'WP'];
  const ITEMS = ['hands', 'primary', 'secondary', 'grenade', ...GRENADES, 'ears', 'light'];
                                      

  /* ---- the keys ------------------------------------------------------------------------------------------------------- */
  /* what was kept, with anything it does not know left out and nothing twice; nothing kept, the usual keys */
  function clean(o     )        {
    if (!o || typeof o !== 'object') return { ...DEFAULT };
    const out        = {}, had = new Set        ();
    for (let k = 1; k <= 9; k++) { const it = o[k]; if (ITEMS.includes(it) && !had.has(it)) { out[k] = it; had.add(it); } }
    return out;
  }
  const keyIn = (s       , item        )                => Object.keys(s).find((k) => s[k] === item) || null;
  /* item onto key: what was there goes where the item came from, or off the keys if it came from none */
  function placed(s       , item        , key                 )        {
    const out = { ...s }, k = String(key), from = keyIn(s, item), was = s[k];
    if (!ITEMS.includes(item) || !/^[1-9]$/.test(k) || from === k) return out;
    out[k] = item;
    if (from) { if (was) out[from] = was; else delete out[from]; }
    return out;
  }
  /* the number of a key, from the row or the number pad; null for any other key */
  function digitOf(code        )                { const m = /^(?:Digit|Numpad)([0-9])$/.exec(code || ''); return m ? m[1] : null; }

  /* ---- the hands ------------------------------------------------------------------------------------------------------- */
  const OWN                            = { ml: 'L', mr: 'R', cl: 'L', cr: 'R' };
  class Raise {
    by                                         = { L: null, R: null };
    ctrl      = { cl: { down: false, stay: false, t: 0 }, cr: { down: false, stay: false, t: 0 } };
    press(k        , t        )       { const c = this.ctrl[k]; if (c.stay) { c.stay = false; return; } c.down = true; c.t = t; }
    release(k        , t        )       { const c = this.ctrl[k]; if (c.down && t - c.t < TAP) c.stay = true; c.down = false; }
    /* the window or the mouse taken away: no key is held any more; a hand tapped up stays up */
    lift()       { this.ctrl.cl.down = this.ctrl.cr.down = false; }
    clear()       { this.lift(); this.ctrl.cl.stay = this.ctrl.cr.stay = false; this.by.L = this.by.R = null; }
    held()          { return this.ctrl.cl.down || this.ctrl.cr.down; }
    /* which hands are up, the two mouse buttons being so */
    up(l         , r         )                             {
      const c = this.ctrl, by = this.by, on      = { ml: l, mr: r, cl: c.cl.down || c.cl.stay, cr: c.cr.down || c.cr.stay };
      for (const s of ['L', 'R']         ) if (by[s] && !on[by[s] ]) by[s] = null;
      for (const k of ['ml', 'mr', 'cl', 'cr']) {
        if (!on[k] || by.L === k || by.R === k) continue;
        const own = OWN[k], side = by[own] ? (own === 'L' ? 'R' : 'L') : own;
        if (!by[side]) by[side] = k;
      }
      return { L: !!by.L, R: !!by.R };
    }
  }

  let slots        = { ...DEFAULT };
  /* a table kept from before there was a light on it is given one, once: on the light's own key if that is free, else the first that is */
  function lit(s       , told         )        { if (told || keyIn(s, 'light')) return s; const k = ['6', '7', '8', '9', '5', '4', '3', '2', '1'].find((q) => !s[q]); return k ? { ...s, [k]: 'light' } : s; }
  try { const kept = localStorage.getItem(STORE); if (kept) { const o = JSON.parse(kept); slots = lit(clean(o), !!o.v); } } catch (e) { /* none kept */ }
  const keep = () => { try { localStorage.setItem(STORE, JSON.stringify({ ...slots, v: 2 })); } catch (e) { /* a private window */ } };
  const API      = root.CinderKeySlots = {
    DEFAULT, ITEMS, GRENADES, TAP, clean, lit, placed, digitOf, Raise,
    at: (key     )                => slots[String(key)] || null,
    keyOf: (item        )                => keyIn(slots, item),
    /* a key said on the screen: its number, or where to give it one */
    say: (item        )         => keyIn(slots, item) || '0',
    all: ()        => ({ ...slots }),
    put(item        , key     ) { slots = placed(slots, item, key); keep(); sig = ''; },
    off(key     ) { slots = { ...slots }; delete slots[String(key)]; keep(); sig = ''; },
    reset() { slots = { ...DEFAULT }; keep(); sig = ''; },
    open: () => shown, show, choose, picked: () => pick
  };

  /* ---- the panel ------------------------------------------------------------------------------------------------------- */
  let shown = false, pick                = null, panel      = null, sig = '';
  const esc = (s     ) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }       )[c]);
  const cap = (s        ) => s.charAt(0).toUpperCase() + s.slice(1);
  /* what a thing is called on this man, and whether he has it */
  function told(item        , u     )                                                           {
    const S = root.CinderSim && root.CinderSim.Simulation, s = root.sim, W = S && S.weaponProfiles || {};
    if (item === 'hands') return { name: 'His hands', what: 'empty, each its own', has: true };
    if (item === 'primary' || item === 'secondary') {
      const on = (u.activeSlot || 'primary') === item, g = on ? u : item === 'primary' ? u.primaryWeapon : u.sidearm;
      const w = g && W[g.weaponId], has = !!(g && g.weapon) && !(u.noFirearm && on);
      return { name: has ? w && w.name || g.weapon : item === 'primary' ? 'Primary' : 'Secondary', what: item, has };
    }
    if (item === 'ears') { const L = S && S.earKitWhere ? S.earKitWhere(s, u) : []; return { name: L[0] ? cap(L[0].label) : 'Ear protection', what: L[0] ? L[0].where : 'ears', has: L.length > 0 }; }
    if (item === 'light') { const L = S && S.lampWays ? S.lampWays(s, u) : [], q = u.lampSet || L[0], n = q && L.length ? S.lampSaid(q) : ''; return { name: n ? cap(n) : 'His light', what: L.length > 1 ? 'SHIFT: the next of ' + L.length : 'light', has: L.length > 0 }; }
    const load = u.grenadeLoad || {};
    if (item === 'grenade') { const n = GRENADES.reduce((a, k) => a + (load[k] | 0), 0); return { name: 'Grenade', what: 'whichever suits', has: n > 0, n }; }
    const K = S && S.grenadeKinds && S.grenadeKinds[item];
    return { name: cap(K ? K.label : item.toLowerCase()), what: 'grenade', has: (load[item] | 0) > 0, n: load[item] | 0 };
  }
  const man = () => { const P = root.CinderPOVControl; return P && P.man ? P.man() : null; };
  function choose(item               ) { pick = item; sig = ''; render(); }
  /* a key of the panel: the thing taken goes on it; nothing taken, what is on it is taken */
  function key(k        ) { if (pick) { API.put(pick, k); pick = null; } else pick = API.at(k); sig = ''; render(); }
  function render() {
    if (!shown || !panel) return;
    const u = man(); if (!u) { show(false); return; }
    const list = ITEMS.map((i) => ({ i, t: told(i, u), k: keyIn(slots, i) })).filter((q) => q.t.has || q.k);
    const now = JSON.stringify([u.id, list, slots, pick]); if (now === sig) return; sig = now;
    let h = '<div class="ks-t"><b>INVENTORY</b><span>' + (pick ? 'now a key for it: click one, or press its number' : 'take a thing, then the key for it') + '</span><button data-x="1" title="Close (0 or ESC)">×</button></div><div class="ks-l">';
    for (const { i, t, k } of list) h += '<button draggable="true" data-i="' + i + '" class="' + (i === pick ? 'on' : '') + (t.has ? '' : ' no') + '"><b>' + esc(t.name) + (t.n ? ' ×' + t.n : '') + '</b><span>' + esc(t.has ? t.what : 'he has none') + '</span><i>' + (k || '–') + '</i></button>';
    h += '</div><div class="ks-k">';
    for (let n = 1; n <= 9; n++) { const it = slots[n], t = it ? told(it, u) : null; h += '<button data-k="' + n + '"' + (it ? ' draggable="true" data-i="' + it + '"' : '') + ' class="' + (it && it === pick ? 'on' : '') + (t && !t.has ? ' no' : '') + '"><i>' + n + '</i><span>' + (t ? esc(t.name) : '') + '</span></button>'; }
    h += '</div><div class="ks-f"><span>Click the view to play on.</span><button data-off="1"' + (pick && keyIn(slots, pick) ? '' : ' disabled') + '>Take off its key</button><button data-r="1">Usual keys</button></div>';
    panel.innerHTML = h;
  }
  function show(on          ) {
    const want = on == null ? !shown : !!on && !!man();
    if (want === shown) return;
    shown = want; pick = null; sig = '';
    if (panel) panel.style.display = shown ? 'block' : 'none';
    if (shown) { if (document.pointerLockElement) try { document.exitPointerLock(); } catch (e) { /* not ours */ } render(); }
  }
  if (typeof document === 'undefined') return;
  function boot() {
    const css = document.createElement('style');
    css.textContent = '#keySlots,#keySlotsBtn{position:fixed;font-family:var(--ui-font);color:#e9e6da;background:rgba(16,22,26,.92);border:1px solid #3c474d}'
      + '#keySlots{display:none;z-index:340;left:50%;bottom:92px;transform:translateX(-50%);width:min(660px,calc(100vw - 24px));padding:10px 12px;border-radius:4px;font-size:11px;box-sizing:border-box}'
      + '#keySlots button{font:inherit;color:inherit;background:#232d33;border:1px solid #46525a;border-radius:3px;cursor:pointer;text-align:left}'
      + '#keySlots button:hover,#keySlots button:focus-visible{border-color:#b9c79f}#keySlots button.on{border-color:#f2c46b;background:#3a3524}#keySlots button.no{color:#8d979c}#keySlots button:disabled{opacity:.4;cursor:default}'
      + '#keySlots .ks-t{display:flex;gap:10px;align-items:center;margin-bottom:8px}.ks-t span{flex:1;color:#a9b0a8}.ks-t button{padding:1px 8px}'
      + '#keySlots .ks-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:5px}.ks-l button{display:grid;grid-template-columns:1fr auto;padding:5px 8px}.ks-l span{color:#a9b0a8;grid-row:2}'
      + '#keySlots i{font-style:normal;font-weight:700;color:#f2c46b}.ks-l i{grid-row:1/3;grid-column:2;align-self:center;font-size:14px}'
      + '#keySlots .ks-k{display:grid;grid-template-columns:repeat(9,1fr);gap:4px;margin:10px 0 8px}.ks-k button{height:52px;padding:4px 5px;overflow:hidden;display:flex;flex-direction:column;gap:2px;font-size:10px;line-height:1.15}.ks-k span{overflow-wrap:anywhere}'
      + '#keySlots .ks-f{display:flex;gap:6px;align-items:center}.ks-f span{flex:1;color:#a9b0a8}.ks-f button{padding:3px 8px}'
      + '#keySlotsBtn{display:none;z-index:39;right:16px;bottom:82px;padding:3px 9px;border-radius:3px;font-size:10px;font-weight:700;letter-spacing:.06em;cursor:pointer}body.pov-control #keySlotsBtn{display:block}#keySlotsBtn i{font-style:normal;color:#f2c46b;margin-right:6px}';
    document.head.append(css);
    panel = document.createElement('div'); panel.id = 'keySlots'; document.body.append(panel);
    const b = document.createElement('button'); b.id = 'keySlotsBtn'; b.type = 'button'; b.innerHTML = '<i>0</i>INVENTORY'; b.title = 'What he carries, and which number key brings it to hand (0)';
    b.addEventListener('click', () => { show(); b.blur(); }); document.body.append(b);
    panel.addEventListener('click', (e     ) => {
      const t = e.target.closest && e.target.closest('button'); if (!t) return;
      const d = t.dataset; t.blur();
      if (d.x) show(false); else if (d.r) { API.reset(); choose(null); } else if (d.off) { const k = pick && keyIn(slots, pick); if (k) API.off(k); choose(null); }
      else if (d.k) key(d.k); else if (d.i) choose(d.i === pick ? null : d.i);
    });
    panel.addEventListener('dragstart', (e     ) => { const t = e.target.closest && e.target.closest('[data-i]'); if (t) e.dataTransfer.setData('text/plain', t.dataset.i); });
    panel.addEventListener('dragover', (e     ) => { if (e.target.closest('[data-k]')) e.preventDefault(); });
    panel.addEventListener('drop', (e     ) => { const t = e.target.closest('[data-k]'); if (!t) return; e.preventDefault(); API.put(e.dataTransfer.getData('text/plain'), t.dataset.k); choose(null); });
    setInterval(() => { if (shown) render(); }, 300);
    /* the mouse back in the view: he plays on */
    document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) show(false); });
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot); else boot();
})(typeof window !== 'undefined' ? window : globalThis);
