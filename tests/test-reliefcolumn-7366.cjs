/* The Relief Column 7.366: shapes and directions. A loan's payment is the annuity's; a debt from before a man enlisted
   is cut to the Ninth Schedule's rate; the soldier's sheet, left to itself, takes years and costs thousands, and the
   more a counsellor knows the less it costs. At the base the office stands with its rooms, its stations and its six
   staff, and a man booked in walks in and is booked at the counter.
     node tests/test-reliefcolumn-7366.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
const S = CinderSim.Simulation, C = globalThis.CinderCampaign, PU = globalThis.CinderPurse, COL = globalThis.CinderColumn;
let n = 0; const ok = (name, fn) => { const note = fn(); n++; console.log('ok  ', name + (note ? '\n       ' + note : '')); };

ok('a loan\'s payment is the annuity\'s, and a debt from before he enlisted is cut to six per cent', () => {
  /* 10,000 over twelve months at 12% a year: the payment every table gives */
  assert.ok(Math.abs(PU.amort(10000, 12, 12) - 888.4879) < 0.01, 'the annuity: ' + PU.amort(10000, 12, 12));
  assert.equal(PU.amort(1200, 0, 12), 100);
  const r = PU.counsel(PU.example('PTE'), { name: 'a sergeant', know: 0.69 });
  const card = r.purse.debts.find((d) => d.kind === 'card');
  assert.equal(card.apr, PU.model.schedule.cap, 'the card at the Schedule\'s cap');
  assert.ok(card.capped > card.apr, 'what it was before: ' + card.capped);
  return 'the card from ' + card.capped + '% to ' + card.apr + '%';
});

ok('the soldier\'s sheet left to itself is long and dear, and the more a counsellor knows the less it costs', () => {
  const p = PU.example('PTE'), own = PU.run(p, null);
  assert.ok(own.months > 100 && own.interest > 15000, 'on his own: ' + own.months + ' months, ' + Math.round(own.interest));
  const at = [0.1, 0.36, 0.69, 0.88].map((k) => PU.counsel(p, { name: 'k' + k, know: k }));
  for (const r of at) assert.ok(r.after.interest < own.interest && r.after.months < own.months, 'every counsellor helps');
  for (let i = 1; i < at.length; i++) assert.ok(at[i].after.interest <= at[i - 1].after.interest + 1, 'knowing more costs no more: ' + at.map((r) => Math.round(r.after.interest)));
  /* and a man who knows more finds more to do */
  assert.ok(at[2].steps.length > at[0].steps.length);
  return 'on his own ' + own.months + ' months, ' + Math.round(own.interest) + ' of interest; counselled at .10/.36/.69/.88: ' +
    at.map((r) => r.after.months + ' mo ' + Math.round(r.after.interest)).join(', ');
});

ok('the office stands at the base, staffed, and a man booked in walks to its counter', () => {
  const c = C.newCampaign({ seed: 5 });
  S.settings = C.placeSettings(c, 'base', { hour: 10.2 });
  const s = new S((S.settings.place.seed ^ 0x51a7e) >>> 0); s.setAutoplay(true);
  const PL = s.place, CO = PL.column;
  assert.ok(CO, 'the Relief Column');
  for (const k of ['colfront', 'col1', 'col2', 'colchief', 'colfund', 'collaw', 'colback', 'colhall']) assert.ok(PL.rooms[k], 'its room ' + k);
  const kinds = new Set(PL.stations.map((st) => st.kind));
  for (const k of ['colask', 'colclerk', 'colwait', 'colcounsel', 'colclient', 'colstand', 'colalmoner', 'collegal']) assert.ok(kinds.has(k), 'its station ' + k);
  assert.equal(PL.people.filter((p) => p.kind === 'colstaff').length, 6, 'six staff');
  /* the people kept by the base's own cap: none of the office's staff is cut */
  const id = s.columnOrder('book', { name: '', rank: 'PTE', seed: 7, purse: null });
  assert.ok(id > 0, 'booked');
  assert.equal(s.columnOrder('book', { name: '', rank: 'PTE', seed: 7 }), false, 'one appointment at a time');
  s.placeSetSpeed(120);
  let state = '';
  for (let i = 0; i < 700 && !(CO.you && /counter|wait|called|seen/.test(CO.you.state)); i++) { s.step(1 / 30); state = CO.you ? CO.you.state : ''; }
  assert.ok(/counter|wait|called|seen/.test(state), 'at the counter or past it: ' + state);
  const staff = CO.staff.map((st) => st.know);
  assert.ok(staff.every((k) => k > 0.04 && k < 0.98));
  /* the staff know what their years and wits give them, and the newest counsellor knows least */
  assert.ok(CO.staff[2].know < CO.staff[1].know, 'the corporal eight months in knows less than the sergeant');
  return 'staff know ' + staff.join(', ') + '; you: ' + state + ' at ' + PL.clock.toFixed(2);
});

console.log(n + ' checks passed');
