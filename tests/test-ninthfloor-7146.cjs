/* Ninth floor 7.146: the next 77 plain scripts in the page's load order are TypeScript (src/gl-vehicles.ts to
   src/personnel-ui.ts). Shape and direction, a few seconds:
   - each .js is the build of its .ts with the source's lines, no source turns the checker off, and each .js compiles
   - the names these scripts read through the global object are declared for the checker
   That the built JavaScript is the last edition's with only spaces and listed brackets added is proved in the build repo
   (harness/tsverify.cjs); see the edition's UPDATE file.
   node tests/test-ninthfloor-7146.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs'), vm = require('node:vm');
const TREE = path.resolve(process.env.TREE || GAME);
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const lf = (t) => t.replace(/\r\n/g, '\n');

const FLOOR = ["gl-vehicles","gl-lorries","gl-things","head-mesh","head-style-toynose","z-draw","melee-figure","melee-pose","gore-fx","machines-fx","water","birds-fx","places-fx","airbase-fx","muster-fx","camp-fx","cloud-look","operation-controls","trauma-ui","battlefield-ui","modes-ui","sandbox-ui","unit-info","armor-ui","repair-ui","casualty-fx","blast-fx","fire-fx","grenade-fx","surface-lighting","surface-lighting-ui","environment-ui","vehicle-loadout-ui","bodies-fx","coverage-fx","tactical-ui","director-stream","director","truck-ui","portrait-ui","talent-ui","experience-ui","panels","panel-drag","support-ui","scenario-ui","comms-ui","aftermath-fx","ordnance-fx","prisoners-fx","exercise-fx","drill-fx","paratroopers-fx","extraction-fx","hunters-fx","landing-fx","river-fx","river-cabin","ground-kind","dress-fx","dogs-fx","craft-fx","jtac-fx","pristan-fx","ground-life","outbreak-ui","prisoners-ui","headquarters","soldier-card","depot-async","campaign-saves","campaign-map","campaign-ui","academy-ui","fielded-ui","cage-ui","personnel-ui"];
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
const handed = ["CINDERLINE_EDITION","CinderAcademyUI","CinderAirView","CinderAirbaseFX","CinderBattleAir","CinderBirdsFX","CinderBringInUI","CinderCabin","CinderCageUI","CinderCoverFx","CinderCraftFX","CinderDepotReel","CinderDirector","CinderDirectorUI","CinderDogsFX","CinderDress","CinderDrillPaper","CinderDrive","CinderFieldInspector","CinderFieldedUI","CinderFreeCam","CinderHQ","CinderJtacFX","CinderLighting","CinderMachinesFX","CinderMeleePose","CinderMusterFX","CinderObjectiveText","CinderPanelDrag","CinderPanels","CinderPersonnelDBUI","CinderPersonnelUI","CinderPlaces","CinderPlayHub","CinderPortraitUI","CinderRadar","CinderRibbons","CinderRiverFX","CinderSaves","CinderScenarioOnDistrict","CinderSoldierCard","CinderSpecOpsUI","CinderTalentUI","CinderTheatreMap","CinderWarUI","CinderWaves","Simulation","blastParticleCount","canvas","clamp","describePerson","dist","drawObject","drawnView","drawnZ","freshSeed","launchOperation","loopBtn","loopRounds","rebuildRoster","select","setOrder","spawnBlastFX"];
const undeclared = handed.filter((k) => !new RegExp('declare (var|function) ' + k.replace(/\$/g, '\\$') + '(?![\\w$])').test(dts));
ok(!undeclared.length, 'the ' + handed.length + ' names these scripts read through the global object are declared' + (undeclared.length ? ': not ' + undeclared.join(', ') : ''));

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);
