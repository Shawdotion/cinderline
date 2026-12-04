/* GENERATED from src/notables.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The register (Hands 6.4.6): people the game knows by name before any battle or campaign makes them. Data and two
   readers; nothing here runs in a battle.

   The game's people are made by its battles, its depot and its campaign, each from its own dice. A few are not: they
   exist before the campaign starts, with a story that places them in the world (LORE.md's world: the County, the Old
   Coast, S and its tables), the same body, skills and face every time, and somewhere they are now. The campaign will
   come to place, send, station, train and deploy them like anyone else: each record says what he can be posted as
   (`postable`), where he is (`where`), and on whose books (`unit`). Until then:
   - the duel yard fights them by name (a fighter's `person`: duel-yard.js; the Melee Duel's FILM cards are these two);
   - the personnel database lists them (personnel-db.js source 'register': ids n:<key>, place 'register'), so the
     Personnel screen's query bar finds them with everyone else: `source:register`, `name:kesler`, `edged>80`.

   THE RECORD
   S.notables[key] = {key, name, rank, sex, born (year), nationality, from, role (his trade), unit (on whose books),
     where (where he is now), state, postable [what the campaign can make of him], body {stature (m), mass (kg),
     strength, fitness (indices: 1 the standard man), build}, cqc {strikes, grappling, edged, stick, bayonet, reading
     (0..1: melee-mind.js's components)}, skills {the seven, 0..1}, talent {the ten, 0-100}, composure (0..1: his nerve),
     quirks [], serviceMonths, kit {weapon (an S.meleeObjects key), dress}, portraitKey (his face, the same every time),
     history [newest first], lore (his story: plain paragraphs)}
   S.notable(key) -> record | null;  S.notableList() -> [records]

   Where a record says FICTION it is the game's invention in a world that is otherwise ours (LORE.md's rule); the rest is
   the ordinary world: the US Army's Modern Army Combatives Program and its school at Fort Benning, the Army Research
   Institute's contracts, motion capture, a koryū's licences. No family drama (a rule of the setting): what is kept is what
   makes the man fight as he fights. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim;
const YEAR=2026;

const R=S.notables=Object.assign(S.notables||{},{
 kesler:{
  key:'kesler',name:'Daniel Kesler',rank:'SFC (ret.)',sex:'M',born:1981,nationality:'US',from:'Phenix City, Alabama',
  role:'CLOSE COMBAT INSTRUCTOR',unit:'S register: reference fighter, edged (authority withheld)',
  where:'Fort Benning, Georgia: contract instructor, US Army Combatives School',state:'AVAILABLE',
  postable:['depot instructor: close combat','depot instructor: edged weapons','detachment: close-quarters specialist','company: rifleman (retired: by waiver)'],
  body:{stature:1.78,mass:72,strength:1.05,fitness:1.25,build:'lean'},
  cqc:{strikes:.78,grappling:.86,edged:.9,stick:.8,bayonet:.72,reading:.86},
  skills:{marksmanship:.7,handling:.74,acquisition:.68,observation:.66,discipline:.78,fieldcraft:.7,composure:.84},
  talent:{strength:62,endurance:78,speed:70,hands:82,eyes:71,ears:58,wits:74,nerve:88,drive:85,presence:66},
  composure:.86,quirks:['cool','patient'],serviceMonths:252,
  kit:{weapon:'katana',dress:'hakama'},portraitKey:'register:kesler',
  history:[
   '2023-24: measured by S as a reference fighter, edged, expert cell: 412 bouts with Kaito Ishida, blunted steel, full speed, motion-captured',
   '2021: retired as a Sergeant First Class; contract instructor at the Combatives School since',
   '2009-2021: instructor, US Army Combatives School (Modern Army Combatives Program, Level 4)',
   '2010-11: Afghanistan, rifle platoon sergeant',
   '2007: began training under Kaito Ishida (Atlanta)',
   '2004-05: Iraq, rifle team leader',
   '2000: enlisted, infantry (11B)',
   '1999: began kenjutsu at a small dojo in Columbus, Georgia'],
  lore:[
   'Daniel Kesler has taught soldiers to fight with their hands for most of his adult life: twenty-one years in the infantry, twelve of them on the staff of the Army\'s Combatives School at Fort Benning, where the Modern Army Combatives Program trains the men who train everyone else. He holds its fourth and highest level. He retired a Sergeant First Class in 2021 and came straight back as a contract instructor, which is the same job without the rank.',
   'Off duty he has trained in a koryū since he was eighteen, a classical Japanese sword school of a few dozen students on two continents (FICTION: the school and its lineage). Since 2007 his teacher has been Kaito Ishida. What the old school gave him that the program did not is the patience of the long weapon: he waits just out of the other man\'s reach, gives him nothing to read, and goes in on the instant the other has committed. Soldiers he trains say he is boring to fight and impossible to hit.',
   'In 2023 an ordinary Army Research Institute contract asked for "reference fighters, edged, expert": two men who could fight each other at full speed with blunted steel, again and again, while motion capture recorded every joint at 240 frames a second and three fixed cameras stood side-on to the floor. Kesler and Ishida fought 412 bouts over eleven months. The report went out under its authors\' names. Its annex went out by name, as S\'s annexes do, and became the expert cell of S\'s tables for the edge (FICTION). Neither man was told who read it. The contract code on his pay slips reads, in the field for the authority, "withheld".',
   'The film (Melee Duel, THE FILM) is S\'s reconstruction from that record: the same two men, set in places that were never there, drawn with live edges because the tables model the edge. The still, wide, side-on camera is the measurement camera. It was there to measure, not to film.']
 },
 ishida:{
  key:'ishida',name:'Kaito Ishida',rank:'Instructor',sex:'M',born:1974,nationality:'JP',from:'Sakura, Chiba',
  role:'SWORD MASTER',unit:'S register: reference fighter, edged (authority withheld)',
  where:'Atlanta, Georgia: the school\'s branch dojo',state:'AVAILABLE',
  postable:['depot instructor: edged weapons','detachment: edged-weapons adviser'],
  body:{stature:1.72,mass:68,strength:.98,fitness:1.1,build:'lean'},
  cqc:{strikes:.62,grappling:.58,edged:.96,stick:.88,bayonet:.4,reading:.92},
  skills:{marksmanship:.42,handling:.4,acquisition:.45,observation:.72,discipline:.8,fieldcraft:.5,composure:.9},
  talent:{strength:54,endurance:66,speed:68,hands:90,eyes:80,ears:64,wits:82,nerve:92,drive:88,presence:78},
  composure:.92,quirks:['cool','economical'],serviceMonths:72,
  kit:{weapon:'katana',dress:'hakama'},portraitKey:'register:ishida',
  history:[
   '2023-24: measured by S as a reference fighter, edged, expert cell: 412 bouts with Daniel Kesler',
   '2007: Daniel Kesler joins the branch',
   '2006: opened the school\'s branch in Atlanta, its only one outside Japan',
   '2004: full teaching licence (menkyo kaiden) in the school',
   '1993-1999: Japan Ground Self-Defense Force, infantry',
   '1986: entered the school at twelve, in Chiba'],
  lore:[
   'Kaito Ishida entered the school at twelve, in a dojo behind a hardware shop in Chiba, and holds its full teaching licence, one of three living (FICTION: the school and its licences). Between school and licence he served six years in the Ground Self-Defense Force\'s infantry, which taught him, he says, what fear does to a beautiful technique. In 2006 he opened the school\'s only branch outside Japan, in Atlanta, in a rented hall that is a badminton court on Thursdays.',
   'He fights the opposite way to his student. Where Kesler waits, Ishida takes the initiative from out of measure: an entry with almost nothing to read before it, a cut that comes from wherever the other man\'s guard is not, and, if it is turned, the second cut from the other side before the first has finished. His bouts with Kesler in the 2023 measurements ran about even; the record\'s expert cell is the two of them, not either one.',
   'He knows the Army paid for the measurements and does not much care who else read them. He is on S\'s register as Kesler is, under a contractor\'s code, which is how S borrows a man who is not a soldier.']
 }
});
S.notable=(key     )=>R[key]||null;
S.notableList=()=>Object.values(R);
S.notableAge=(r     )=>r&&r.born?YEAR-r.born:null;
})(typeof globalThis!=='undefined'?globalThis:this);
