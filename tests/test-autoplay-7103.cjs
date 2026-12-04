/* Autoplay 7.103: every battle starts in autoplay, by one rule in launchOperation (operation-controls.js), with LOOP on,
   and AUTOPLAY ALWAYS turns it off.

   Shape and direction. The launch code is the page's (it needs the page's form), so this reads it rather than runs it;
   the page itself was checked in the browser (UPDATE-AUTOPLAY-7103.md): the opening battle in autoplay and running, every
   way in obeying the switch, the switch off giving back 7.102's starts.

   ONE RULE: launchOperation makes auto true while the switch is on, before anything reads it, so no way in can miss it.
   EVERY WAY IN: no script starts a battle from the page with its own new Simulation and a manual start; the ways that ask
   for the player's command (the opening, QUICK START, GENERATE & COMMAND) ask through launchOperation.
   THE SWITCH: on unless this browser has turned it off; LOOP follows it; the manual button hidden while it is on; the loop
   leaves a campaign's battle to the campaign.
   THE BATTLE: the headless battle is untouched; a new Simulation starts as it always has, its autoplay its caller's. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/', read = (f) => fs.readFileSync(base + f, 'utf8');
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const oc = read('operation-controls.js');

test('one rule: launchOperation starts in autoplay while AUTOPLAY ALWAYS is on, before anything reads auto', () => {
  const at = oc.indexOf('function launchOperation(');
  assert.ok(at >= 0, 'launchOperation is where it was');
  const head = oc.slice(at, oc.indexOf('{', at) + 40);
  assert.match(head, /\{if\(autoAlways\)auto=true;/, 'the rule is the first thing the function does');
  assert.ok(oc.indexOf('let autoAlways=') < at, 'the switch is made before the function can be called');
});

test('every way in goes through launchOperation; only it starts a battle on the page under the player', () => {
  /* the ways that ask for a manual start ask launchOperation for it */
  assert.match(read('random-start.js'), /window\.launchOperation\(freshSeed\(\),false\)/, 'the opening asks through it');
  assert.match(read('play-hub.js'), /launchOperation\([^;]*,false\);/, 'QUICK START asks through it');
  /* (Ninth floor 7.146) operation-controls.js is built from TypeScript: the lookup is cast there, `(...querySelector('#launchManual')       ) .onclick` */
  assert.match(oc, /#launchManual'\)\s*\)?\s*\.onclick=\(\)=>launchFromForm\(false\)/, 'GENERATE & COMMAND asks through it');
  /* the wraps of it (random-start, sandbox-ui) call the one beneath, so the rule holds under them */
  assert.match(read('random-start.js'), /const out=baseLaunch\(seed,auto,/, 'the draw passes auto down');
});

test('the switch: on unless turned off in this browser; LOOP follows; the manual button hides; a campaign keeps its own', () => {
  assert.match(oc, /let autoAlways=true;try\{autoAlways=localStorage\.getItem\('cinder\.autoplayAlways'\)!=='off';\}catch\(e\)\{\}/,
    'on by default, and a browser without storage still starts on');
  assert.match(oc, /let loopRounds=autoAlways,/, 'LOOP starts as the switch is');
  assert.match(oc, /manual\.style\.display=autoAlways\?'none':''/, 'GENERATE & COMMAND hidden while the switch is on');
  assert.match(oc, /loopRounds&&!sim\.campaign\)/, 'the loop does not launch over a campaign battle');
  assert.match(read('ui-shell.js'), /foot\.prepend\(box\.closest\('label'\)\)/, 'the box sits in the form beside the launch buttons');
});

test('the battle is untouched: a new Simulation starts with autoplay off until its caller says', () => {
  for (const [, f] of read('index.html').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
  const S = CinderSim.Simulation;
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 400, squads: 2, fireSupport: 'none' };
  const s = new S(5);
  assert.ok(!s.autoplay, 'a headless battle is not put in autoplay by the page\'s switch');
  s.setAutoplay(true); assert.equal(s.autoplay, true, 'and its caller can still put it there');
});

console.log(n + ' passed');
