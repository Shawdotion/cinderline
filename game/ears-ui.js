/* GENERATED from src/ears-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Ear kit 7.284: his ear protection in the player's hands. Browser only; everything it does goes through the battle's own
   call (ear-kit.ts sim.playerEars), so a pair the player takes off is taken off by the man's hands, step by step, as the
   battle's men do it themselves.

   IN HIS EYES (pov-control.ts, first person):
     5          (or the key the player has put it on: key-slots.ts) on or off: what he has comes off (cups to his neck, plugs to his pouch) or goes on (from his neck or
                pouch, else out of his pack); looking at a pair lying within his reach with nothing on, he takes it up
                and puts it on
     SHIFT 5    down where he looks (a bench, a table, the ground within his reach), else into his pack, or out of it
     E          on a pair lying within his reach: takes it up (round his neck, or plugs into his pouch)
   The line over the view says what E and that key would do while he looks at a pair. E is asked before the range's
   (range-ui.ts), and answers only for a pair he looks at. (To hand 7.414) The number was 3 and asked for here, before
   the player's own keys: it was his secondary's number too, and the pistol was never drawn. Now the table of keys calls act.

   IN THE OUTFIT PANEL (outfit-ui.ts): a row of what he has for his ears and where each is, and buttons for the same
   moves (put down goes on the bench before him, else at his feet). On a man not his own, the button is an order: the
   man keeps to it until "His own call" gives it back to him. */
(function () {
  'use strict';
  const Wn      = window       ;
  const SIM = () => Wn.CinderSim && Wn.CinderSim.Simulation;
  const PC = () => Wn.CinderPOVControl;
  const sim = () => Wn.sim;
  const cap = (s        ) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const say = (r     ) => (r && r.words ? cap(r.words) + '.' : r && r.ok ? true : 'Not now.');
  const kitOn = () => { const S = SIM(); return !!(S && S.earKitModel && S.earKitModel.on && sim() && sim().playerEars); };

  /* what his look falls on: a lying pair, and where a pair would go down */
  function lookAt(u     )      {
    const s = sim(), pc = PC(), r = pc && pc.lookRay ? pc.lookRay() : null;
    if (!s || !r) return null;
    const it = s.earItemLookedAt ? s.earItemLookedAt(u, r.eye, r.dir) : null;
    const L = s.lookHit ? s.lookHit(r.eye, r.dir, 2.6) : null;
    return { it, at: L && s.earSpot ? s.earSpot(u, L) : null };
  }
  /* a pair he could put down: on him, else round his neck or in his pouch (not in his pack, not his helmet's) */
  function downable(u     )          {
    const S = SIM(), L = S && S.earKitWhere ? S.earKitWhere(sim(), u) : [];
    return L.some((p     ) => !p.helmet && (p.at === 'ears' || p.at === 'kept'));
  }
  const labelOf = (it     ) => { const S = SIM(), K = S && S.earKinds ? S.earKinds[it.ears.kind] : null; return K ? K.label : 'ear protection'; };

  /* ---- the keys ------------------------------------------------------------------------------------------------------ */
  function onKey(u     , e     )      {
    if (!kitOn()) return null;
    const code = e.code;
    if (code !== 'KeyE') return null;
    const lk = lookAt(u);
    if (!lk || !lk.it) return null;                         // not a pair: the range's E, or his own
    if (e.repeat) return true;
    return say(sim().playerEars(u, 'take', { item: lk.it }));
  }
  /* his ear protection's own key, on or off; with SHIFT, down or into the pack -> the words for it */
  function act(u     , shift      )      {
    if (!kitOn()) return null;
    const s = sim(), S = SIM(), lk = lookAt(u);
    if (shift) {
      if (lk && lk.at && downable(u)) return say(s.playerEars(u, 'down', { at: lk.at }));
      return say(s.playerEars(u, 'pack'));
    }
    const E = S.earsOf(u, s);
    if (lk && lk.it && E && !E.worn) return say(s.playerEars(u, 'on', { item: lk.it }));
    return say(s.playerEars(u, 'toggle'));
  }

  /* ---- the line over the view ------------------------------------------------------------------------------------------ */
  function onHint(u     )      {
    if (!kitOn()) return null;
    if (u.hands && u.hands.act === 'ears') return (u.intent || 'His ear protection') + '…';
    const lk = lookAt(u);
    if (!lk || !lk.it) return null;
    const E = SIM().earsOf(u, sim());
    return 'The ' + labelOf(lk.it) + ' · E take them up' + (E && !E.worn ? ' · ' + (Wn.CinderKeySlots ? Wn.CinderKeySlots.say('ears') : '5') + ' put them on' : '');
  }

  /* ---- the outfit panel's row ------------------------------------------------------------------------------------------ */
  let row      = null, lastSig = '', said = '', saidUntil = 0;
  /* where a pair goes down from the panel: where his eyes fall, 55 degrees below the level ahead of him (a bench before
     him, or the ground a metre out), else at his feet */
  function spotBefore(s     , u     )      {
    const a = u.angle || 0, g = s.heightAt ? s.heightAt(u.x, u.y) : 0;
    const eyeH = u.posture === 'prone' ? 0.3 : u.posture === 'crouch' || u.posture === 'kneel' ? 1.0 : 1.55;
    const c = Math.cos(55 * Math.PI / 180), sn = Math.sin(55 * Math.PI / 180);
    const L = s.lookHit ? s.lookHit({ x: u.x, y: u.y, z: g + eyeH }, { x: Math.cos(a) * c, y: Math.sin(a) * c, z: -sn }, 2.6) : null;
    const at = L && s.earSpot ? s.earSpot(u, L) : null;
    if (at) return at;
    const x = u.x + Math.cos(a) * 0.45, y = u.y + Math.sin(a) * 0.45;
    return { x, y, z: s.heightAt ? s.heightAt(x, y) : g, yaw: a + Math.PI / 2, on: 'the ground' };
  }
  function buttons(s     , u     , L       , E     )             {
    const out             = [];
    const worn = L.find((p     ) => p.worn && !p.helmet), kept = L.find((p     ) => p.at === 'kept'), packed = L.find((p     ) => p.at === 'pack');
    if (worn) out.push(['off', 'Off']);
    else if (kept || packed) out.push(['on', 'Wear']);
    if (worn || kept) out.push(['down', 'Put down'], ['pack', 'Pack']);
    else if (packed) out.push(['pack', 'Out of pack']);
    const near = s.earItemsNear ? s.earItemsNear(u.x, u.y, SIM().earKitModel.near + 0.35) : [];
    if (near.length) out.push(['take', 'Take up nearby']);
    if (E && E.told && !u.possessed) out.push(['own', 'His own call']);
    return out;
  }
  function press(what        ) {
    const s = sim(), O = Wn.CinderOutfitUI, u = O && O.man ? O.man() : null;
    if (!s || !u || !kitOn()) return;
    let arg     ;
    if (what === 'down') arg = { at: spotBefore(s, u) };
    if (what === 'take') {
      const near = s.earItemsNear(u.x, u.y, SIM().earKitModel.near + 0.35);
      near.sort((a     , b     ) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y));
      arg = { item: near[0] };
    }
    const r = s.playerEars(u, what, arg);
    said = r && r.words ? cap(r.words) + '.' : ''; saidUntil = performance.now() + 3500; lastSig = '';
    const pc = PC(); if (said && pc && pc.note && pc.active && pc.active()) pc.note(said, 2600);
  }
  function renderRow() {
    const panel = document.getElementById('outfitPanel');
    if (!panel) return;
    const body = panel.querySelector('.of-b');
    if (!body) return;
    if (!row || row.parentNode !== body) {
      row = document.createElement('div'); row.className = 'of-ears';
      row.style.cssText = 'margin-top:5px;border-top:1px solid #3c474d;padding-top:4px';
      body.appendChild(row);
      row.addEventListener('click', (ev     ) => { const b = ev.target && ev.target.closest ? ev.target.closest('[data-ears]') : null; if (b) press(b.dataset.ears); });
    }
    const s = sim(), S = SIM(), O = Wn.CinderOutfitUI, u = O && O.man ? O.man() : null;
    if (!s || !S || !u || !kitOn() || !S.earKitWhere) { if (lastSig !== 'none') { row.innerHTML = ''; lastSig = 'none'; } return; }
    const E = S.earsOf(u, s), L = S.earKitWhere(s, u);
    const busy = u.hands && u.hands.act === 'ears';
    const near = s.earItemsNear ? s.earItemsNear(u.x, u.y, S.earKitModel.near + 0.35).length : 0;
    const now = performance.now(), note = now < saidUntil ? said : '';
    const sig = u.id + '|' + (E ? (E.v | 0) + ':' + E.worn + ':' + (E.told ? 1 : 0) : '-') + '|' + L.map((p     ) => p.kind + '@' + p.at).join(',') + '|' + (busy ? u.intent : '') + '|' + near + '|' + note;
    if (sig === lastSig) return;
    lastSig = sig;
    let h = '<div style="color:#b9c79f">ears' + (E && E.told && !u.possessed ? ' <span style="color:#d8b56a">· as told</span>' : '') + '</div>';
    if (!L.length) h += '<div style="color:#a9b0a8">nothing for his ears</div>';
    for (const p of L)
      h += '<div style="display:flex;justify-content:space-between;color:#dcd9cd"><span>' + p.label + (p.range ? ' (the range\'s)' : '') + '</span><span style="color:' + (p.worn ? '#9fd18a' : '#a9b0a8') + '">' + p.where + '</span></div>';
    if (busy) h += '<div style="color:#d8c08a">' + (u.intent || 'His ear protection') + '…</div>';
    else {
      const B = buttons(s, u, L, E);
      if (B.length) h += '<div style="display:flex;flex-wrap:wrap;gap:3px;margin-top:3px">' + B.map(([w, t]) => '<button data-ears="' + w + '" style="font:10px Arial;padding:1px 5px;background:#26323a;color:#e9e6da;border:1px solid #4d5c64;cursor:pointer">' + t + '</button>').join('') + '</div>';
    }
    if (note) h += '<div style="color:#a9b0a8;margin-top:2px">' + note + '</div>';
    row.innerHTML = h;
  }

  /* ---- hooked in --------------------------------------------------------------------------------------------------------- */
  function hook() {
    const pc = PC();
    if (!pc || !pc.onKey) { setTimeout(hook, 500); return; }
    /* asked first: they answer only for a pair he looks at */
    pc.onKey(onKey, true); pc.onHint(onHint, true);
    setInterval(renderRow, 300);
  }
  hook();
  Wn.CinderEarsUI = { onKey, act, onHint, lookAt, spotBefore, press };
})();
