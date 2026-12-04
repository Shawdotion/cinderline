/* Eighth floor 7.145: the next 59 plain scripts in the page's load order are TypeScript (src/jtac.ts to
   src/box-geom.ts). Shape and direction, a few seconds:
   - each .js is the build of its .ts with the source's lines, no source turns the checker off, and each .js compiles
   - the names these scripts read through the global object are declared for the checker
   - the battle's scripts load in node, the batch's rules and kits answer by their names, and a short battle runs
   That the built JavaScript is the last edition's with only spaces and listed brackets added is proved in the build repo
   (harness/tsverify.cjs); see the edition's UPDATE file.
   node tests/test-eighthfloor-7145.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs'), vm = require('node:vm');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const lf = (t) => t.replace(/\r\n/g, '\n');

const FLOOR = ["jtac","pristan","pristan-dress","pristan-ground","sof-plan","mode-pristan","pristan-barge","pristan-book","pristan-cold","hold-depth","horde","machines-setup","seat-seal","kit","harness-acts","arming","mates-section","mates-fire","mates-close","mates-firm","mates-word","coast-plan","coast-folk","coast-fights","coast-after","coast","machines","machines-mind","machines-arms","machines-era","machines-men","interior-light","step-frame","portraits","town-ui","groups-ui","precinct-ui","voice-bank","radio-voice","support-audio","draw-tween","draw-layers","game","winter","district","soundscape","ambience","rounds","sound-worker","sound-tap","impact-audio","impact-voice","voice-source","voices-out","gun-report","vehicle-voice","crack-field","kit-draw","box-geom"];
const built = [], lines = [], open = [], broken = [];
for (const n of FLOOR) {
  const tsFile = path.join(TREE, '../src', n + '.ts'), jsFile = path.join(TREE, n + '.js');
  if (!fs.existsSync(tsFile)) { built.push(n + ' (no .ts)'); continue; }
  const ts = lf(fs.readFileSync(tsFile, 'utf8')), js = lf(fs.readFileSync(jsFile, 'utf8'));
  if (!js.startsWith(`/* GENERATED from src/${n}.ts by scripts/build-ts.cjs`)) built.push(n);
  if (ts.split('\n').length !== js.split('\n').length) lines.push(n);
  if (/@ts-(nocheck|ignore|expect-error)/.test(ts)) open.push(n);
  try { new vm.Script(js, { filename: n + '.js' }); } catch (e) { broken.push(n + ': ' + e.message); }
}
ok(!built.length, `each of the ${FLOOR.length} .js files is built from its src/*.ts` + (built.length ? ': not ' + built.slice(0, 6).join(', ') + (built.length > 6 ? '...' : '') : ''));
ok(!lines.length, 'each build has its source\'s lines' + (lines.length ? ': not ' + lines.join(', ') : ''));
ok(!open.length, 'no source turns checking off' + (open.length ? ': ' + open.join(', ') : ''));
ok(!broken.length, 'each built .js compiles as a classic script' + (broken.length ? ': ' + broken.slice(0, 3).join('; ') : ''));
const dts = fs.readFileSync(path.join(TREE, '../types', 'cinderline.d.ts'), 'utf8');
const handed = ["$$","CinderAmbience","CinderCardInspect","CinderColours","CinderCrack","CinderImpactAudio","CinderPortraits","CinderRadio","CinderRadioVoice","CinderReport","CinderRounds","CinderSoundAir","CinderSoundWorker","CinderSoundscape","CinderStrike","CinderSupportAudio","CinderTap","CinderVehicleVoice","CinderVoiceBank","CinderVoiceSource","CinderVoicesOut","CinderWater","audio","audioOn","box","cachedWinterObject","cinderline","decals","drawFireFX","drawScorch","drawSoldierBody","drawTree","drawnAngle","drawnAt","drawnTime","drawnTurret","enableAudio","mc","mini","playSound","polygon","shade","shakeScreen","shotKey","sideLabel","simKept","speed","sync","updateBlastFX","updateFireFX","updateVehicleAudio","winterShadow","winterSprites","$"];
const undeclared = handed.filter((k) => !new RegExp('declare (var|function) ' + k.replace(/\$/g, '\\$') + '(?![\\w$])').test(dts));
ok(!undeclared.length, 'the ' + handed.length + ' names these scripts read through the global object are declared' + (undeclared.length ? ': not ' + undeclared.join(', ') : ''));

/* the battle's scripts, as the tests and the workers load them */
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, P = S.prototype;
const battle = {"jtac":["jtacStart"],"pristan":["buildPristan"],"pristan-dress":["buildPristan"],"sof-plan":["sofPlan"],"mode-pristan":["pristanClock"],"pristan-cold":["rotorCrewMade"],"hold-depth":["holdDepthLeader"],"horde":["hordeSetup"],"machines-setup":["setup"],"seat-seal":["sealSeats"],"kit":["kitOn"],"harness-acts":["handsPlan"],"arming":["armingReckon"],"mates-section":["mateTrenchSteps"],"mates-fire":["mateFirmEnd"],"mates-close":["mateWayClear"]};
const missing = [];
for (const [n, names] of Object.entries(battle)) for (const k of names) if (typeof P[k] !== 'function') missing.push(n + '.' + k);
ok(!missing.length, 'the batch hangs its ' + Object.values(battle).flat().length + ' named rules on the battle' + (missing.length ? ': missing ' + missing.join(', ') : ''));


/* a short battle */
const sim = new S(7145);
let threw = null;
try { for (let i = 0; i < 600 && !sim.result; i++) sim.step(1 / 30); } catch (e) { threw = e; }
ok(!threw, 'twenty seconds of a battle run' + (threw ? ': ' + threw.message : ''));
ok(sim.units.some((u) => u.alive) && sim.time > 5, `the battle moved on (${sim.time.toFixed(1)} s, ${sim.units.filter((u) => u.alive).length} men standing)`);

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);
