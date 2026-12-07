/* U and H on a battle page: each key does one documented thing.

   command-ui.js hears the keys first (window, capture phase) and keeps U as MOUNT and H as HOLD, as the order catalogue
   (ai-orders.js) has them. The panels menu and the vehicle hand, which had U and H too and so never fired, are on
   Shift-U and Shift-H; the controls sheet and the menu's own hint say so. While the free camera flies the order keys
   stand aside, so its H (help) and L (film) are its own. Shape and direction only, read from the built scripts. */
'use strict';
const fs = require('fs'), path = require('path');
const GAME = process.env.TREE ? path.join(process.env.TREE) : path.join(__dirname, '..', 'game');
const read = f => fs.readFileSync(path.join(GAME, f), 'utf8');
let fails = 0;
const ok = (c, what) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fails++; };

const orders = read('ai-orders.js'), cmd = read('command-ui.js'), panels = read('panels.js'), hand = read('chassis-ui.js');

ok(/mount:\{[^}]*key_:'U'/.test(orders) && /hold:\{[^}]*key_:'H'/.test(orders), 'the catalogue gives U = mount up, H = hold');
ok(/KeyH:'hold'/.test(cmd) && /KeyU:'mount'/.test(cmd), 'the order keys map U to mount and H to hold');
ok(/map\[e\.code\]&&!e\.shiftKey\)\{pick\(map\[e\.code\]\);e\.stopImmediatePropagation\(\);\}/.test(cmd),
  'the order keys take U and H only without shift, and keep them');
ok(/CinderFreeCam&&window\.CinderFreeCam\.active\(\)\)return;/.test(cmd), 'the order keys stand aside while the free camera flies');

const pKey = panels.match(/if\(\(e\.code==='KeyU'[^\n]*toggleMenu\(\);\}/);
ok(!!pKey && /e\.shiftKey/.test(pKey[0]) && !/!e\.shiftKey/.test(pKey[0]), 'the panels menu opens on Shift-U, not U');
ok(/Press Shift-U to open this menu/.test(panels) && /\(Shift-U\)'/.test(panels) &&
  /moveButton\(display,'panelsBtn','All panels','Shift-U'/.test(read('ui-shell.js')), 'the menu hint and button say Shift-U');

const hKey = hand.match(/if\(e\.code==='KeyH'[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\n\},true\);/);
ok(!!hKey && /e\.shiftKey&&/.test(hKey[0]) && /stopImmediatePropagation/.test(hKey[0]),
  'the hand toggles on Shift-H, in the capture phase, and keeps the key from the older order keys');
ok(/\(Shift-H\)'/.test(hand) && /SHIFT-H or ESC/.test(hand), 'the hand button and its prompt say Shift-H');

ok(/row\('Shift-U'/.test(cmd) && /row\('Shift-H'/.test(cmd), 'the controls sheet lists Shift-U and Shift-H');

console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);
