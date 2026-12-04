/* GENERATED from src/trades.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Three trades 7.6 — the men: pararescue, SEALs and Rangers, and the line infantry they are measured against.

   THE IDEA. Three American trades that are often lumped together as "special operations", and are three different
   answers to three different questions. A pararescueman is a paramedic who can get to you: two years of schooling,
   most of it medicine, the rest the ways in (diving, parachuting, survival, the helicopter's hoist), and his job is to
   bring a man home alive. A SEAL is a small-team operator: the longest selection of the three and eighteen months of
   unit training after it, everything aimed at a few men doing a hard thing quietly, a long way from help, and getting
   out. A Ranger is the best light infantry there is: selected and then drilled as a platoon and a company until the
   battle drills are reflex, every man a trained first responder, and his job is to take ground, fast, and hold it.
   Line infantry are the measure: the same rifle, the same plates, a shorter school, and drills done a few days a year.

   What makes them different here is only what makes them different in life, and never a number on damage:

     WHAT HE KNOWS    his skills (experience.js: marksmanship, handling, acquisition, observation, fire discipline,
                      fieldcraft, composure), drawn round his trade's centre with a spread, so that the best line
                      infantryman is better than the worst Ranger at something; his close-quarters knowledge (cqb-know.js),
                      the trade's own curriculum; and his medicine, a level of its own (below).
     WHAT HE CARRIES  the trade's issue: suppressed carbines for the SEALs, machine guns and an 84 mm gun in a Ranger
                      platoon, the pararescueman's aid bag and whole blood, goggles for everybody.
     WHAT HE IS FOR   the trade's doctrine on contact: a Ranger squad closes with what it finds; a reconnaissance team
                      or a rescue team breaks contact or stands over its patients, and attacks only what it cannot go
                      round. Mission code reads it; here it changes only the section's own decision after contact.

   MEDICINE. Every man here carries a tourniquet; what he can do with it, and with the rest of his kit, is his level:
     cls      a combat lifesaver (line infantry's riflemen): the buddy tiers of medical.js
     tccc     tactical combat casualty care, every man of a SEAL platoon and a Ranger (the Regiment calls it Ranger First
              Responder): a tourniquet high and tight, quicker and surer than a buddy's, and hemostatic gauze packed
              into a wound a tourniquet cannot reach
     medic    a line medic (68W): medical.js's medic tiers
     socm     a special operations combat medic (a Ranger medic, a SEAL corpsman): better packing and pressure, and whole
              blood, two units in his bag (the Regiment's own walking blood bank program carries it to the point of
              wounding)
     pj       a pararescueman, a paramedic: the best packing and a junctional device where a tourniquet will not go, the
              quickest sure tourniquet, a line into the bone in seconds and whole blood: two units a man
   The tiers are medical.js's own kind, added to its table; a unit of whole blood is half a litre, a tenth of a man's
   blood, run in over two minutes, and only into a man whose bleeding is under control. These figures are modelling
   choices in a plausible order against each other, not clinical data (EST).

   S.tradesModel.on is the switch; nothing outside a battle that dresses its men in a trade (sim.trades) is touched.

   PRISTAN 7.10 (S.sofTradesModel: the trades revamped by what each does). Two more trades: Delta, the Army's assault
   and reconnaissance unit, and the Navy's boat crews (SWCC) who carry the SEALs and fight the craft. The medicine to
   its sources (below: the times are the sources' and slower than 7.6's, and the difference is the work a medic does
   while men wait). The SEALs' and Delta's carbines as they are carried: full-power 5.56 through a suppressor fitted to
   the man (stealth.js decides the quiet, once), and the subsonic .300 Blackout a mission may choose for a quiet task
   (marksmanship.js). In a Pristan battle each man also gets his trade's kit (strobe, cuffs, breaching kit in
   breach.js's shape, immersion suit and life vest, the aircrew's survival radio), his trade's fitness (heart.js and
   physique.js read p.physical), the Russian he speaks, and an interpreter's role. The medicine and the suppressor reach
   Three trades too, on purpose (measured in the UPDATE); everything else waits for sim.scenario==='pristan'. With the
   switch off every battle is 7.9's to the bit. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const TR=S.tradesModel||(S.tradesModel={on:true});
function hash(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}
const on=(sim     )=>TR.on===true&&!!sim&&!!sim.trades;
/* Pristan 7.10's switch (made by stealth.js, which loads first): the medicine and the suppressor wherever the trades'
   men fight; the kit, fitness and language only in a Pristan battle. Read at run time. */
const SOF=S.sofTradesModel||(S.sofTradesModel={on:true});
{const L=S.pristanSwitches||(S.pristanSwitches=[]);if(!L.includes('sofTradesModel'))L.push('sofTradesModel');}
const sof=(sim     )=>SOF.on===true&&on(sim);
const pristan=(sim     )=>SOF.on===true&&!!sim&&sim.scenario==='pristan';
const nameOf=(sim     ,u     )=>sim.ensurePerson?.(u)?.name||(u&&u.squad)||'a man';

/* ---- the trades ------------------------------------------------------------------------------------------------- */

/* `pipeline`: the schools from enlistment to the team, in weeks (published course lengths, rounded; the order varies by
   year). `skills`: the centre of each skill for a man of the trade some years into it; `spread`: how far either side a
   man is drawn. `med`: the medicine level by role. `blood`: units of whole blood carried, by role. `guns`: by role.
   `cqb`: the close-quarters curriculum (cqb-know.js). `contact`: the doctrine on contact (close, break, shield). */
const TRADES     ={
 pj:{key:'pj',label:'Pararescue',unit:'USAF pararescue team',short:'PJ',months:[60,120],
  pipeline:[['Pararescue development',8],['Assessment and selection',9],['Combat diver',6],['Airborne',3],['Military free fall',5],
   ['Survival, evasion, resistance, escape',3],['Underwater egress',1],['Paramedic',36],['Pararescue recovery specialist',24]],
  line:'Two years of school, most of it medicine. Gets to the man, keeps him alive, and brings him home.',
  skills:{marksmanship:.7,handling:.74,acquisition:.7,observation:.76,discipline:.8,fieldcraft:.74,composure:.86},spread:.06,
  traits:{composure:.86,discipline:.8,caution:.55,empathy:.8},
  cqb:{force:'infModern',years:6,label:'pararescue: team tactics, rooms as a team of four'},
  med:{leader:'tccc',default:'pj'},blood:{MEDIC:2},
  guns:{RIFLE:['m4a1','g19'],MEDIC:['m4a1','g19'],MG:['m249','g19']},
  contact:'shield'},
 seal:{key:'seal',label:'SEAL',unit:'Naval Special Warfare (SEAL) element',short:'SEAL',months:[72,120],
  pipeline:[['Naval special warfare prep',8],['Basic underwater demolition/SEAL',24],['SEAL qualification',26],['Unit-level training',72]],
  line:'The longest selection of the three. A few men, quietly, a long way from help, and out again.',
  skills:{marksmanship:.84,handling:.86,acquisition:.84,observation:.82,discipline:.84,fieldcraft:.84,composure:.84},spread:.05,
  traits:{composure:.84,discipline:.82,caution:.5,empathy:.6},
  cqb:{force:'sof',years:8,label:'naval special warfare: the killing house'},
  med:{MEDIC:'socm',default:'tccc'},blood:{MEDIC:2},
  guns:{RIFLE:['carbineSuppressed','g19'],MEDIC:['carbineSuppressed','g19'],MG:['m249','g19'],MARKSMAN:['m110','g19'],AT:['launcher','g19']},
  contact:'break'},
 ranger:{key:'ranger',label:'Ranger',unit:'75th Ranger Regiment',short:'Ranger',months:[24,60],
  pipeline:[['Infantry one-station unit training',22],['Airborne',3],['Ranger assessment and selection',8],['Ranger school (leaders)',9]],
  line:'Light infantry drilled as a platoon until the drills are reflex. Takes ground fast and holds it.',
  skills:{marksmanship:.78,handling:.82,acquisition:.78,observation:.66,discipline:.82,fieldcraft:.66,composure:.78},spread:.06,
  traits:{composure:.78,discipline:.84,caution:.4,empathy:.6},
  cqb:{force:'sof',years:3,label:'Ranger: platoon close quarters battle'},
  med:{MEDIC:'socm',default:'tccc'},blood:{MEDIC:2},
  guns:{RIFLE:['m4a1','g19'],MEDIC:['m4a1','g19'],MG:['m249','g19'],GUN:['m240b','g19'],MARKSMAN:['m110','g19'],AT:['launcher','g19']},
  contact:'close'},
 infantry:{key:'infantry',label:'Line infantry',unit:'infantry rifle platoon',short:'Infantry',months:[10,40],
  pipeline:[['Infantry one-station unit training',22],['Airborne (an airborne battalion)',3]],
  line:'The measure: the same rifle and plates, a shorter school, the drills a few days a year.',
  skills:{marksmanship:.56,handling:.6,acquisition:.55,observation:.52,discipline:.56,fieldcraft:.5,composure:.52},spread:.1,
  traits:{composure:.52,discipline:.58,caution:.5,empathy:.55},
  cqb:{arch:'infRegular'},
  med:{MEDIC:'medic',default:'cls'},blood:{},
  guns:{RIFLE:['m4a1'],MEDIC:['m4a1'],MG:['m249'],GUN:['m240b'],MARKSMAN:['m110'],AT:['launcher']},
  contact:'drill'},
 /* Special Tactics (the Air Force's ground men who go in with the Rangers): combat controllers who open an airfield and
    call the aircraft, and pararescuemen; schooled as pararescue is, with air traffic control in place of medicine. */
 cct:{key:'cct',label:'Combat control',unit:'USAF special tactics team',short:'CCT',months:[60,120],
  pipeline:[['Special warfare preparatory',8],['Combat control selection',4],['Air traffic control',15],['Airborne',3],['Combat control school',13],
   ['Survival, evasion, resistance, escape',3],['Military free fall',5],['Special tactics advanced skills',52]],
  line:'Opens the airfield: marks it, clears it, and talks the aircraft in.',
  skills:{marksmanship:.72,handling:.76,acquisition:.72,observation:.8,discipline:.82,fieldcraft:.72,composure:.84},spread:.06,
  traits:{composure:.84,discipline:.82,caution:.5,empathy:.6},
  cqb:{force:'infModern',years:6,label:'special tactics'},
  med:{default:'tccc'},blood:{},
  guns:{RIFLE:['m4a1','g19']},
  contact:'close'},
 /* The crew of a special operations helicopter: aviators, not infantrymen, with carbines and a survival school. */
 aircrew:{key:'aircrew',label:'Aircrew',unit:'special operations aviation crew',short:'Crew',months:[36,96],
  pipeline:[['Basic training',10],['Flight school or crew chief school',40],['Survival, evasion, resistance, escape',3]],
  line:'Aviators: a carbine, a survival vest, a radio.',
  skills:{marksmanship:.5,handling:.52,acquisition:.5,observation:.6,discipline:.6,fieldcraft:.46,composure:.62},spread:.08,
  traits:{composure:.62,discipline:.66,caution:.55,empathy:.6},
  cqb:{arch:'infRecruit'},
  med:{default:'cls'},blood:{},
  guns:{RIFLE:['m4a1','g19'],PISTOL:['g19']},
  contact:'drill'},
 /* Pristan 7.10. The Army's special missions unit (1st SFOD-D): sabre squadrons of two assault troops and a
    reconnaissance and sniper troop, an assault troop four teams of five or six (r9 5). Most come from the Rangers or
    Special Forces after years of service; assessment and selection, then about six months of the operators' course
    (EST: the unit publishes nothing). Explosive breaching, close quarters every week, an 18D-level medic. Its act
    (sof-plan.js): a reconnaissance and sniper pair in an observation post before H, then the house. */
 delta:{key:'delta',label:'Delta',unit:'1st Special Forces Operational Detachment-Delta',short:'Delta',months:[96,180],
  pipeline:[['Prior service (most from the Rangers or Special Forces)',156],['Assessment and selection',4],['Operator training course',26]],
  line:'Small teams that take a man alive in the dark, and are gone before anyone has understood what happened.',
  skills:{marksmanship:.9,handling:.9,acquisition:.9,observation:.88,discipline:.9,fieldcraft:.86,composure:.9},spread:.04,
  traits:{composure:.9,discipline:.88,caution:.45,empathy:.6},
  cqb:{force:'sof',years:10,label:'Delta: the killing house every week'},
  med:{MEDIC:'socm',default:'tccc'},blood:{MEDIC:2},
  guns:{RIFLE:['m4sd','g19'],MEDIC:['m4sd','g19'],BREACHER:['m4sd','g19'],MG:['m249','g19'],MARKSMAN:['m110','g19'],
   SNIPER:['sniper338','g19'],AT:['launcher','g19'],INTERP:['m4a1','g19']},
  contact:'close'},
 /* The Navy's special warfare combatant-craft crewmen: they drive the SEALs' boats, man the craft's guns, hold off a
    landing and come when called; not an assault force (r9 3.2). Naval special warfare preparation, basic crewman
    selection and crewman qualification (EST from the Navy's published course lengths, rounded). */
 swcc:{key:'swcc',label:'Boat crew (SWCC)',unit:'Special Boat Team (SWCC)',short:'SWCC',months:[36,120],
  pipeline:[['Naval special warfare prep',8],['Basic crewman selection',7],['Crewman qualification training',13],['Unit-level training',26]],
  line:'Put the SEALs in, hold the river with the guns, and come back for them when they call.',
  skills:{marksmanship:.76,handling:.82,acquisition:.78,observation:.84,discipline:.82,fieldcraft:.6,composure:.84},spread:.06,
  traits:{composure:.84,discipline:.84,caution:.5,empathy:.6},
  cqb:{force:'infModern',years:4,label:'SWCC: the boat, not the room'},
  med:{default:'tccc'},blood:{},
  guns:{RIFLE:['m4a1','g19'],HELM:['m4a1','g19'],GUN:['m240b','g19'],MG:['m249','g19']},
  contact:'break'}
};
S.trades=TRADES;
/* The order the screens offer them in, from the most to the least specialised at the mission in hand. */
S.tradeOrder=['pj','seal','ranger','infantry'];
/* ...and for Pristan's missions (pristan-ui.js), every trade that fights there. */
S.sofTradeOrder=['delta','seal','ranger','pj','cct','swcc','infantry'];
/* The roles a trade adds that the battle does not know as a weapon: they carry as riflemen. */
const SOFROLE     ={INTERP:'RIFLE',HELM:'RIFLE'};

/* The medicine levels and the tiers each reaches for, on a limb and elsewhere: null is medical.js's own. */
const MEDLV     ={
 cls:{label:'combat lifesaver',limb:null,body:null},
 tccc:{label:'tactical combat casualty care',limb:'tcccTourniquet',body:'tcccPack'},
 medic:{label:'combat medic',limb:null,body:null},
 socm:{label:'special operations combat medic',limb:'socmTourniquet',body:'socmPack',access:30},
 pj:{label:'pararescueman (paramedic)',limb:'pjTourniquet',body:'pjPack',access:22}
};
TR.levels=MEDLV;
/* A unit of whole blood: its share of a man's blood, how long it takes to run in under a pressure bag (s), the most it
   brings him back to, and the control his bleeding must be under first (vitals.bleed: the rate below which medical.js
   no longer treats a wound, so that blood comes after the bleeding is stopped, never instead of it). EST. */
TR.blood={unit:.09,run:120,cap:.95,controlled:.0004,wants:.8};
/* A Ranger squad's aggression on contact (ai-section.js's hasty attack needs fewer men to the enemy's for it). */
TR.closeAggression=1.7;

/* The tiers, in medical.js's table: added once, read by name. */
const MM=S.medicalModel;
if(MM&&MM.care)Object.assign(MM.care,{
 tcccTourniquet:{control:1,success:.94,seconds:16,limb:true,label:'tourniquet, high and tight'},
 tcccPack:{control:.66,seconds:12,label:'hemostatic gauze, packed'},
 socmTourniquet:{control:1,success:.985,seconds:13,limb:true,label:'tourniquet'},
 socmPack:{control:.86,seconds:8,label:'packing and a pressure dressing'},
 pjTourniquet:{control:1,success:.99,seconds:11,limb:true,label:'tourniquet, and a second above it'},
 pjPack:{control:.9,seconds:7,label:'packing, and a junctional device where it will go'},
 transfuse:{control:0,seconds:22,label:'a line into the bone, and whole blood'}
});

/* ---- Pristan 7.10: the medicine to its sources (S.sofTradesModel) ------------------------------------------------

   7.6 compressed the trades' care for play: a tourniquet in eleven to sixteen seconds, a wound packed in seven to
   twelve, a unit of blood in two minutes under a pressure bag. The sources (r9 2.5) are slower, and the difference is
   the work a medic does while other men wait. Each level reaches for tiers of its own, in medical.js's table under their
   own names (medical.js's tiers are unchanged); each time is drawn for that application from its band, by the dice of
   that carer, that man and that wound, and scaled by the carer's hands (experience.js handlingFactor) against a man at
   his trade's centre. A man of no trade in a Pristan battle cares at the combat lifesaver's level.
     A TOURNIQUET until the pulse below it stops: a median 37.5 s to full occlusion (IQR 27-52; Beaven 2018); a
                  pararescueman 25-30 s, a special operations medic 30-35, a man of TCCC 35-40, a combat lifesaver
                  40-52 (EST along that band). On himself slower than a buddy's, by 8.4 s on an arm and 3.2 on a leg,
                  and less sure (AJTR). Never on a wound too high on the limb for one: the groin or the armpit,
                  junctional (19% of the potentially survivable deaths, Eastridge 2012; the share of each site, EST).
     PACKING      hemostatic gauze packed within 60-90 s, then three minutes of pressure with his hands on it (the TCCC
                  card); then a pressure dressing holds it at the level's own control and frees him, or it is still
                  bleeding through: packed again once, or, where it is junctional and he carries one, a junctional
                  tourniquet (a SAM-JT seats in under 60 s in trained hands: the maker's figure, unverified).
     A LINE       into the bone of the upper arm (EZ-IO: a median 15 s from skin to flow, Norway's helicopter service,
                  and as long again to get the kit open), the breastbone (FAST-1: 77-92 s with opening the pack) or the
                  shin; or, by a pararescueman or a medic, a large vein while the man still has the pressure to show one
                  (EST).
     WHOLE BLOOD  a unit (a tenth of his blood) by the line and the device: a pressure bag through a bone line 7-9
                  minutes (7.4-8.7 in a swine study); a rapid infuser, pumped by hand, 4-6 minutes through the arm or the
                  breastbone and longer through the shin, 2-3 through a large vein (EST; its maker claims two). The
                  infuser holds the medic's hands and the bag does not, so a medic with others waiting hangs a bag and
                  goes. Run cold, a unit takes about a fifth of a degree from a man (cold.js); a pararescueman's and a
                  special operations medic's warmer runs it at body heat.
     TXA, CALCIUM tranexamic acid with the line, within three hours of the wound; a gram of calcium after the first unit
                  (the citrate that keeps stored blood from clotting takes the calcium a man's own clotting needs). Blood
                  is never held back for either. What each does to the clot is EST.
     PACKAGED     the care in the field ends where the evacuation begins (the TCCC phases: tactical field care, then
                  evacuation care on the way). Once his leader has called the aircraft in for him (sofPackage), what holds
                  a medic's hands where the man lies gives way to what goes with him: the pressure dressing goes over the
                  packing as soon as it is in, its three minutes cut short, and a unit pumped by hand goes on under its
                  pressure bag, hung on him. Packing dressed without its full hold is dry less often, by the share of the
                  three minutes not held (EST). Left to the field's pace, a pararescueman held pressure on JOLLY's copilot
                  at the wreck for three minutes, packed it again when the fire pulled him off it, and nobody could carry
                  a man still being treated: the aircraft waited at the landing, went round and came back, for ever.
   A gameplay model ordered by the sources' figures, not clinical data. */
const SM     =SOF.med={
 hf0:.9,                                   // experience.js handlingFactor of a man at a trade's centre (handling .82-.86)
 tq:{cls:[40,52],tccc:[35,40],medic:[32,38],socm:[30,35],pj:[25,30]},
 tqOk:{cls:.88,tccc:.94,medic:.97,socm:.985,pj:.99},          // 7.6's and medical.js's
 self:{arms:8.4,legs:3.2,ok:.95},
 pack:{cls:[80,90],tccc:[70,90],medic:[60,80],socm:[55,70],pj:[45,60]},
 packCtl:{cls:.55,tccc:.66,medic:.78,socm:.86,pj:.9},         // what the dressing holds, as 7.6's
 packOk:{cls:.6,tccc:.7,medic:.8,socm:.86,pj:.9},             // the share that is dry when the pressure comes off (EST)
 hold:180,holdCtl:.85,                     // three minutes, and a hand on the packing meanwhile (EST)
 unheld:.25,                               // dressed with none of its hold done, packing is dry a quarter less often (EST)
 loose:.5,repacks:1,                       // packing still bleeding through holds half; one more go
 junction:{s:[45,60],ctl:.95,who:{socm:true,pj:true}},
 junctional:{thigh:.25,'upper arm':.2,hip:1},                 // share of wounds there too high for a tourniquet (EST)
 line:{
  'io-humeral':{s:[25,40],run:{bag:480,infuser:300,gravity:900}},
  'io-sternal':{s:[77,92],run:{bag:480,infuser:300,gravity:900}},
  'io-tibial':{s:[25,40],run:{bag:480,infuser:420,gravity:900}},
  iv:{s:[40,70],ok:{pj:.8,medic:.7,socm:.65},veins:.75,run:{bag:300,infuser:150,gravity:600}}
 },
 hang:20,                                  // s to spike and hang another unit on a line already in (EST)
 txa:{within:10800,seconds:20,clot:1.25},  // s of the wound; s to push it; the clot's pace with it (EST)
 calcium:{seconds:15,citrate:.85},         // s; the clot's pace after a unit without it (EST)
 coldUnit:.22,                             // °C: 0.5 L at 4 °C, 3.6 kJ/kg K, into 75 kg at 3.47 kJ/kg K
 needle:10,                                // s (injuries.js INJ.needleBy)
 cric:{pj:[35,55],socm:[40,65]}            // s, a device to open (r9 2.5)
};
if(MM&&MM.care){
 for(const lv of Object.keys(SM.tq)){
  const t=SM.tq[lv],p=SM.pack[lv];
  MM.care['sofTq:'+lv]={control:1,success:SM.tqOk[lv],seconds:(t[0]+t[1])/2,limb:true,label:'tourniquet'};
  MM.care['sofSelfTq:'+lv]={control:1,success:SM.tqOk[lv]*SM.self.ok,seconds:(t[0]+t[1])/2+6,limb:true,label:'tourniquet, on himself'};
  MM.care['sofPack:'+lv]={control:SM.packCtl[lv],seconds:(p[0]+p[1])/2,label:'wound packing, and pressure'};
 }
 Object.assign(MM.care,{
  sofJunction:{control:SM.junction.ctl,seconds:(SM.junction.s[0]+SM.junction.s[1])/2,label:'junctional tourniquet'},
  sofLine:{control:0,seconds:30,label:'line, and whole blood'},
  sofHang:{control:0,seconds:SM.hang,label:'unit of whole blood'},
  sofPump:{control:0,seconds:0,label:'unit of whole blood, pumped by hand'},
  sofCalcium:{control:0,seconds:SM.calcium.seconds,label:'gram of calcium'}
 });
}
/* A draw from a band of seconds, by the dice of what is being done. */
const band=(b     ,...k       )=>b[0]+(b[1]-b[0])*hash(...k);

/* ---- the army ---------------------------------------------------------------------------------------------------- */

/* The United States, for these battles only (not in the armies a skirmish offers: S.factionOrder is left alone). Its
   people are named as the western pool names them; its kit is set man by man below. */
if(S.factions&&!S.factions.usa){
 const base=S.factions.coalition;
 S.factions.usa={...base,key:'usa',name:'The Union',short:'Union',adj:'Union',men:'soldiers',color:'#6b6a4f',
  line:'Special operations and the infantry beside them: plates, goggles and radios on every man.',
  about:'American special operations forces and the infantry they are measured against, in the missions each is for.',
  expect:['Every man with goggles and plates.','Trained to its trade: what that is, the trade says.'],
  culture:'western',people:{months:0,traits:{discipline:0,composure:0,caution:0,empathy:0}},
  kit:{...base.kit,plate:{wear:1,limit:4200,front:.7,belly:.3,side:.4},nvg:1},
  dress:{jacket:'#7a7458',trousers:'#706a50',vest:'#6d6a52',pouch:'#655f48',pack:'#625d47',helmet:'#6f6a52',rim:'#8d8870',glove:'#3f3c33',pad:'#4a463a',boot:'#5a4e3c',dark:'#262826',gloves:.9,pads:.8},
  portrait:{skin:[2,3,3,2,2,2,2],beard:.35,uniform:['#7a7458','#5f5b45']}};
}
/* (Suite trust 7.133) The Union's own book (colours.js reads S.armies for its ranks, callsigns, flag and colours, and the
   armies' page shows it), where until now a man of the Union was given the Morland Compact's (P.army's fallback): a
   Compact rank, a Compact callsign. Not in S.armyOrder, as the faction is not in S.factionOrder: nobody picks the Union
   for a skirmish; it is the army of the trades' missions. Figures and titles are the US forces' own, as the trades are. */
if(S.armies&&!S.armies.usa){
 S.armies.usa={
  key:'usa',name:'The Union',
  native:{text:'US',gloss:'the two letters on the tape over the left breast pocket, beside his name'},
  official:'The armed forces of the Union: its special operations forces and the infantry beside them',
  motto:{text:'Leave no one behind',lang:'English',gloss:'Said by all three trades in their own words: the pararescuemen\'s "That others may live", the Rangers\' creed, the SEALs\' "I will never quit".'},
  self:'soldiers, sailors and airmen, by service; "the teams", "the Regiment" or "PJs", by trade.',
  called:[['The town','the army','whoever lands in the square at night.']],
  from:'A large country\'s volunteer forces. Its special operations men are taken from its services by selection, after years in the ranks; its infantry from its recruits, after the infantry\'s own school.',
  history:[
   'An army that has fought far from home for twenty years, a few men at a time: raids, rescues and the recovery of its own, with aircraft to take them in and bring them out. What it learned is in its drills, and in its medicine: most of the men who die of their wounds bleed to death before help comes, so every man carries a tourniquet and is taught to use it.',
   'Three trades of it are measured here against its line infantry: pararescue, the SEALs and the Rangers. The same rifle and the same plates; years of selection and training between them, and different jobs: to bring a man home alive, to do a hard thing quietly a long way from help, to take ground fast and hold it.'
  ],
  fights:[
   'By its trade: a Ranger squad closes with what it finds; a reconnaissance team or a rescue team breaks contact, or stands over its patients, and attacks only what it cannot go round.',
   'At night, with goggles on every man and lasers on its rifles, against an enemy who has fewer of either.',
   'Plates, helmets and radios for every man, and the medicine of its trades: a tourniquet high and tight, a wound packed, whole blood in a pararescueman\'s bag.',
   'With aircraft over it and behind it: the helicopters that bring it in are the ones it waits for to go home, and it does not leave without its wounded and its dead.'
  ],
  code:{name:'The law of armed conflict',text:'Every surrender is accepted. A man who gives himself up is searched, bound, given what first aid he needs and handed back along the chain of command with a tag that says who took him, where and when. Its rules of engagement say when it may fire, and its lawyers wrote them before it went.'},
  naming:'A man keeps his own name, the western pool\'s; his name and US are on tapes over his pockets. A team goes by its callsign on the net, a man by his rank and name off it.',
  units:{regiments:['75th Ranger Regiment','Naval Special Warfare','Pararescue','Infantry'],note:'Each trade its own unit, as trades.js names it; a mission brings one or two of them.',battalion:(r     )=>r,company:(i     )=>['Alpha','Bravo','Charlie','Delta'][i%4]+' Company',section:(i     )=>(i+1)+' Squad'},
  ranks:{PVT:{title:'Specialist',short:'Spc',gloss:'a soldier of three or four years',ins:{kind:'none'}},CPL:{title:'Sergeant',short:'Sgt',gloss:'a team leader',ins:{kind:'chevron',n:3}},
   SGT:{title:'Staff Sergeant',short:'SSgt',gloss:'a squad leader',ins:{kind:'chevron',n:4}},LT:{title:'Lieutenant',short:'Lt',gloss:'a platoon leader',ins:{kind:'bar',n:1}},
   CPT:{title:'Captain',short:'Capt',gloss:'a company commander or a team\'s officer',ins:{kind:'bar',n:2}}},
  callsigns:{family:['REAPER','HAMMER'],note:'A team or a squad by its callsign and number: REAPER 2-1. HAMMER is the second family when two of the Union\'s sides meet.'},
  flag:{kind:'union',field:'#2b3245',mark:'#e8e6dc'},
  emblem:'A white star on a dark blue field: the star painted on its aircraft and its vehicles.',
  camo:{name:'Operational pattern',kind:'blotch',colours:['#7a7458','#706a50','#5a4e3c','#8d8870'],scale:.09,note:'The coyote, olive and tan of its issue uniform, the trades\' dress (S.factions.usa.dress).'},
  tape:{colour:'#6d6a52',arm:'L'},tapeNote:'Its flag subdued on the right shoulder, the name and US tapes over the pockets; an infrared patch on the sleeve that shows under goggles.',
  helmet:{note:'A high-cut helmet with its goggles mount, a strobe and a counterweight at the back.'},
  vehicle:{hull:'#6b6a4f',turret:'#706a50',marking:'square',mark:'#e8e6dc',note:'Olive drab with a white star; it comes by air, and fights from what the mission gives it.'},
  theme:{ink:'#1f2430',accent:'#2b3245',soft:'#e6e4da',paper:'#f5f4ef',mark:'#e8e6dc'}
 };
}

/* ---- dressing a man in his trade ---------------------------------------------------------------------------------- */

const SK=['marksmanship','handling','acquisition','observation','discipline','fieldcraft','composure'];
/* A man of the trade: his skills round its centre, his temper, his schools and service, his close-quarters knowledge, his
   kit and his medicine. `k` keys his dice, so the same battle draws the same men. */
P.tradeDress=function(u     ,key     ,role     ,k     ,opt     ){
 const T=TRADES[key];if(!T||!u)return null;
 opt=opt||{};
 /* Pristan 7.10: a Pristan battle keeps the trades' own record too (their medicine, doctrine and guns read it) */
 if(pristan(this))this.sofTradesBegin();
 const seed=(this.operationSeed||this.seed||1)*131+(k|0);
 u.trade=key;u.tradeRole=role;u.kitIssued=true;u.faction='usa';
 const p=this.ensurePerson?this.ensurePerson(u):null;
 const cat=S.skillCatalog||{};
 if(p){
  p.skills=p.skills||{};
  let sum=0;
  SK.forEach((s,i)=>{
   const c=T.skills[s]+(opt.lead&&s!=='marksmanship'?.03:0);
   const v=clamp(c+(hash(seed,i,7)-.5)*2*T.spread,.12,(cat[s]&&cat[s].ceiling)||.95);
   p.skills[s]=v;sum+=v;
  });
  p.skillsAtStart={...p.skills};
  p.training=sum/SK.length;
  const tr=T.traits;
  p.traits={...(p.traits||{}),composure:clamp(tr.composure+(hash(seed,11)-.5)*.16,.1,.98),discipline:clamp(tr.discipline+(hash(seed,12)-.5)*.14,.1,.98),
   caution:clamp(tr.caution+(hash(seed,13)-.5)*.3,.05,.95),empathy:clamp(tr.empathy+(hash(seed,14)-.5)*.3,.05,.95)};
  p.serviceMonths=Math.round(T.months[0]+hash(seed,15)*(T.months[1]-T.months[0]));
  p.experience=key==='infantry'?(p.serviceMonths>30?'Regular':'Recruit'):'Veteran';
  p.quirks=[];
  p.trade=T.label;p.tradeUnit=T.unit;p.schools=T.pipeline.map(([n,w]     )=>n+' ('+w+' wk)');
 }
 /* close quarters: the trade's curriculum, at its years */
 if(this.cqbDress&&T.cqb)this.cqbDress(u,T.cqb.arch&&!T.cqb.force?T.cqb.arch:{...T.cqb},'trade-'+key+'-'+seed);
 /* the guns: the role's own, and a sidearm where the trade carries one */
 let guns=T.guns[role]||T.guns.RIFLE||['m4a1'];
 /* (Pristan 7.10: the suppressed carbine as it is carried, and the subsonic one a mission may choose) */
 if(sof(this))guns=this.sofGuns(guns);
 u.tradeGuns=guns.slice();
 u.weapon=role==='GUN'?'MG':(SOFROLE[role]||role);u.role=u.weapon;u.weaponId=null;
 if(!(this.equipWeapon&&this.equipWeapon(u,guns[0])))this.ensureWeapon?.(u);
 if(this.initAmmunition){u.magazines=null;this.initAmmunition(u);this.syncReserve?.(u);}
 /* plates front and back, soft armour round them, a helmet; goggles */
 u.armour={plate:{limit:4200,front:.7,belly:.3,side:.4},soft:{limit:520,cover:.75},helmet:{limit:900,cover:.55}};
 u.headgear='helmet';u.nightSight=true;
 /* special operations wear the four-tube white phosphor goggles; the line its single green tube (nvg.js draws which) */
 u.tradeTube=key==='infantry'||key==='aircrew'?'green':'white';
 /* medicine */
 const lv=(T.med[role]||(opt.lead&&T.med.leader)||T.med.default||'cls');
 u.tradeMed=lv;
 u.tradeBlood=(T.blood&&T.blood[role])||0;
 if(role==='MEDIC')u.medical=Math.max(u.medical||0,lv==='pj'?14:lv==='socm'?12:8);
 else u.medical=Math.max(u.medical||0,lv==='tccc'?3:1);
 /* Pristan 7.10: the suppressor on the man, the medic's infuser and warmer; in a Pristan battle the rest of his kit */
 if(sof(this))this.sofDress(u,key,role,lv,seed,opt);
 if(opt.lead){u.isCommander=true;u.radio=true;u.radioBattery=1;}
 return u;
};
/* A man's own guns, where his trade gave him some (the stronghold's rule, mode-stronghold.js). */
const baseOptions=P.weaponOptions;
P.weaponOptions=function(u     ){if(u&&u.tradeGuns&&u.tradeGuns.length&&on(this))return u.tradeGuns;return baseOptions?baseOptions.call(this,u):[];};

/* What the screens say of a trade: its schools and their length, its centre skills, its medicine. */
S.tradeCard=function(key     ){
 const T=TRADES[key];if(!T)return null;
 const weeks=T.pipeline.reduce((s     ,[,w]     )=>s+w,0);
 const med=MEDLV[T.med.MEDIC||T.med.default]||MEDLV.cls;
 return{key,label:T.label,unit:T.unit,line:T.line,weeks,schools:T.pipeline,skills:{...T.skills},medic:med.label,
  all:(MEDLV[T.med.default]||MEDLV.cls).label,contact:T.contact};
};

/* ---- medicine ------------------------------------------------------------------------------------------------------ */

/* Who is caring, for the tier he reaches for: set round medical.js's own choice of what to do. */
let carer     =null;
const baseCasualtyCare=P.casualtyCare;
P.casualtyCare=function(u     ){
 if(!on(this)||!u||!u.trade&&!pristan(this))return baseCasualtyCare.apply(this,arguments);
 if(u.tradeBlood>0&&this.tradeBloodBegin(u))return true;
 const was     =carer;carer=u;
 /* (Pristan 7.10) what he was doing, so that a treatment begun now gets its own time drawn */
 const S0=sof(this)?{t:u.treatTier,until:u.treatUntil,who:u.treating}:null;
 try{const r=baseCasualtyCare.apply(this,arguments);if(S0&&r)this.sofTreatStarted(u,S0);return r;}finally{carer=was;}
};
/* The tier: medical.js chooses buddy or medic, and the trade's level replaces it with its own where it reaches further. */
const baseCareTier=P.careTier;
P.careTier=function(kind     ,patient     ,wound     ){
 const t=baseCareTier.apply(this,arguments);
 /* Pristan 7.10: the level's own tiers, to the sources */
 if(carer&&wound&&kind!=='post'&&sof(this)){const lv=carer.tradeMed||(pristan(this)&&!carer.trade?'cls':null);if(lv&&SM.tq[lv])return this.sofCareTier(kind,patient,wound,lv,t);}
 if(!t||!carer||!carer.trade||kind==='self'||kind==='post'||!wound)return t;
 const L=MEDLV[carer.tradeMed];if(!L)return t;
 /* a man with no aid bag left packs nothing: the tourniquet he carries for himself is all he has (EST) */
 const limb=(wound.region==='arms'||wound.region==='legs')&&!wound.burn;
 const up=limb?L.limb:L.body;
 if(!up||!MM.care[up])return t;
 if(!limb&&carer.weapon==='MEDIC'&&!(carer.medical>0))return t;
 return MM.care[up].control>(wound.control||0)+.04||limb&&MM.care[up].success>(MM.care[t]&&MM.care[t].success||0)?up:t;
};

/* Whole blood. A man who carries it, with a casualty in reach whose bleeding is under control and who has lost a fifth of
   his blood or more, gets a line into him (into the bone of the breastbone or the shin: seconds, against a vein's minutes
   in the dark, EST) and hangs a unit. It runs in while the man is moved, carried or put aboard. */
/* A man with blood and no casualty in reach who needs it goes to the nearest one within a few tens of metres who does,
   if nobody else is already taking blood to him. */
TR.bloodFetch=30;
P.tradeBloodBegin=function(u     ){
 if(u.treating!=null||u.dragging!=null||u.carryingFor!=null||!u.alive||u.incapacitated){u.tradeBloodFor=null;return false;}
 if((u.suppression||0)>.6){u.tradeBloodFor=null;return false;}
 const B=TR.blood,reach=(MM.evac&&MM.evac.reach||1.6)+.6;
 const needs=(v     )=>!!v&&v!==u&&v.team===u.team&&!v.dead&&!v.aboardHost&&!!v.vitals&&!v.tradeTransfusion&&!v.zombie&&!v.tradeCivilian&&
  v.vitals.blood<B.wants&&v.vitals.bleed<=B.controlled&&!this.units.some((m     )=>m!==u&&m.treating===v.id&&(m.treatTier==='transfuse'||BLOODTIER.has(m.treatTier)));
 /* on his way to one: on until he is there, while the man still needs it */
 if(u.tradeBloodFor!=null){
  const v=this.unitById(u.tradeBloodFor);
  if(!needs(v)){u.tradeBloodFor=null;}
  else if(dist(u,v)>reach){
   if(!u.path||!u.path.length||this.time>=(u.tradeBloodRoute||0)){u.tradeBloodRoute=this.time+2;if(this.assignTactical)this.assignTactical(u,{x:v.x,y:v.y},'Taking whole blood to '+(this.ensurePerson?.(v)?.name||'him'));}
   return true;
  }
 }
 if(u.tradeBloodFor==null&&this.time<(u.tradeBloodLook||0))return false;
 /* the bleeding first (massive haemorrhage before circulation): with a man near him still bleeding whom nobody is
    treating, the blood waits and medical.js sends him to that man */
 if(this.units.some((v     )=>v.team===u.team&&!v.dead&&!v.aboardHost&&v.vitals&&v.vitals.bleed>B.controlled&&dist(u,v)<TR.bloodFetch&&
  !this.units.some((m     )=>m.treating===v.id))){u.tradeBloodFor=null;return false;}
 u.tradeBloodLook=this.time+1;
 let best=null,bs=1e9,far=null,fs=1e9;
 for(const v of this.units){
  if(!needs(v))continue;
  const d=dist(u,v);
  if(d<=reach){const s=v.vitals.blood+d*.01;if(s<bs){bs=s;best=v;}}
  else if(d<TR.bloodFetch&&!this.units.some((m     )=>m!==u&&m.tradeBloodFor===v.id)){const s=v.vitals.blood+d*.01;if(s<fs){fs=s;far=v;}}
 }
 if(!best&&far){u.tradeBloodFor=far.id;u.tradeBloodRoute=0;return this.tradeBloodBegin(u);}
 u.tradeBloodFor=null;
 if(!best)return false;
 if(sof(this))return this.sofBloodStart(u,best);
 const L=MEDLV[u.tradeMed]||MEDLV.socm;
 u.treating=best.id;u.treatTier='transfuse';u.treatWound=null;
 u.treatUntil=this.time+(L.access||30)*(this.handlingFactor?.(u)||1);
 u.path=[];u.posture='crouch';
 u.intent='A line into '+(this.ensurePerson?.(best)?.name||'him')+', and whole blood';
 return true;
};
const baseContinue=P.continueTreatment;
P.continueTreatment=function(u     ){
 /* (Pristan 7.10) the level's own tiers are seen through here, phase by phase */
 const tier=u.treatTier;
 if(typeof tier==='string'&&tier.charCodeAt(0)===115&&tier.slice(0,3)==='sof'&&MM.care[tier])return this.sofContinue(u);
 if(u.treatTier!=='transfuse')return baseContinue.apply(this,arguments);
 const patient=this.unitById(u.treating),reach=(MM.evac&&MM.evac.reach||1.6)+.6;
 if(!patient||patient.dead||!u.alive||(u.suppression||0)>(MM.evac&&MM.evac.abandonSuppression||.86)||dist(u,patient)>reach+.6){
  u.treating=null;u.treatTier=null;u.treatWound=null;return false;
 }
 u.path=[];
 if(this.time<u.treatUntil)return true;
 u.treating=null;u.treatTier=null;u.treatWound=null;
 if(u.tradeBlood>0&&!patient.tradeTransfusion){
  u.tradeBlood--;
  patient.tradeTransfusion={left:TR.blood.unit,from:u.id,at:this.time};
  const T=this.trades;if(T){T.transfusing=(T.transfusing||0)+1;T.units=(T.units||0)+1;(T.log||(T.log=[])).push({t:this.time,kind:'blood',by:u.id,to:patient.id});}
  this.log?.('MEDICAL',(this.ensurePerson?.(u)?.name||u.squad)+' has whole blood running into '+(this.ensurePerson?.(patient)?.name||patient.squad)+'.');
 }
 return true;
};
/* The units running in, every step: blood back into the man, at the bag's pace, to the cap. */
P.tradesBloodStep=function(dt     ){
 const T=this.trades,B=TR.blood;let n=0;
 for(const v of this.units){
  const X=v.tradeTransfusion;if(!X)continue;
  if(v.dead){v.tradeTransfusion=null;continue;}
  /* (Pristan 7.10) a unit runs at its line's and device's pace, and by gravity once nobody is pumping it */
  if(X.rate!==undefined)this.sofBloodRate(v,X);
  const add=Math.min(X.left,X.rate!==undefined?X.rate*dt:B.unit/B.run*dt);
  if(v.vitals&&v.vitals.blood<B.cap)v.vitals.blood=Math.min(B.cap,v.vitals.blood+add);
  /* ...and blood from the cold box, run without a warmer, cools the man it goes into */
  if(X.rate!==undefined&&!X.warm&&v.coreT!==undefined)v.coreT-=SM.coldUnit*add/B.unit;
  X.left-=add;
  if(X.left<=1e-9){v.tradeTransfusion=null;if(X.rate!==undefined){v.sofUnits=(v.sofUnits||0)+1;this.sofClotK(v);}}else n++;
 }
 T.transfusing=n;
};
if(root.CinderEngine)root.CinderEngine.system({
 name:'trades.blood',
 reads:['units.vitals'],writes:['units.vitals'],
 when:(sim     )=>TR.on===true&&!!sim.trades&&(sim.trades.transfusing||0)>0,
 run(sim     ,dt     ){sim.tradesBloodStep(dt);}
});

/* The patient first. medical.js holds a man back from a casualty while he has the enemy in sight, unless the casualty is
   bleeding fast or the way to him is clear: fire superiority first, which is the line's doctrine and tactical combat
   casualty care's (care under fire). A rescue team divides the work instead: its leader and the aircraft's guns give the
   security, and the pararescuemen go to the patients they can reach, seen or not (the trade's "shield" doctrine). */
/* And a trade's medic goes to a man still bleeding within his reach whom no other medic has: the line's rules (medical.js:
   nobody goes to a man somebody is already treating; ai-company.js: a man goes far only for one bleeding fast, by the
   company's stance) kept three pararescuemen in a fighting position eleven metres from the copilot, bleeding from the
   chest under a crewman's field dressing, for half a minute. A medic takes over from a buddy. */
const baseFind=P.findCasualty;
P.findCasualty=function(u     ){
 if(!on(this)||!u||!u.trade||u.weapon!=='MEDIC')return baseFind.apply(this,arguments);
 let got;
 if(TRADES[u.trade].contact==='shield'&&u.seen&&u.seen.length){const seen=u.seen;u.seen=[];try{got=baseFind.apply(this,arguments);}finally{u.seen=seen;}}
 else got=baseFind.apply(this,arguments);
 if(got)return got;
 const search=(MM.evac&&MM.evac.search)||26;
 let best=null,bs=-1e9;
 for(const v of this.units){
  if(v===u||v.team!==u.team||v.dead||v.aboardHost||!v.vitals||v.vitals.bleed<=TR.blood.controlled||v.draggedBy!=null)continue;
  const d=dist(u,v);if(d>search)continue;
  if(this.units.some((m     )=>m!==u&&m.alive&&m.weapon==='MEDIC'&&(m.treating===v.id||m.errand&&m.errand.care===v.id)))continue;
  const s=v.vitals.bleed*4000-d*.35;if(s>bs){bs=s;best=v;}
 }
 return best;
};

/* Every treatment a trade's man gives is written down for the tally: who, to whom, what, and when. */
const baseApply=P.applyCare;
P.applyCare=function(patient     ,tier     ,wound     ){
 const ok=baseApply.apply(this,arguments);
 if(on(this)&&this.trades&&MM.care[tier]){(this.trades.care||(this.trades.care=[])).push({t:this.time,to:patient.id,tier,ok,by:carer?carer.id:null,trade:carer?carer.trade:null});}
 return ok;
};

/* ---- Pristan 7.10: the level's own care, to the sources (S.sofTradesModel; the table is SM above) ----------------- */

const BLOODTIER=new Set(['sofLine','sofHang','sofPump','sofCalcium']);
const MEDIC_LV=new Set(['pj','socm','medic']);
const hfOf=(sim     ,u     )=>(sim.handlingFactor?.(u)||1)/SM.hf0;
const seedOf=(sim     )=>(sim.operationSeed||sim.seed||1)|0;
const woundKey=(w     )=>Math.round(((w&&(w.openedAt??w.time))||0)*30);
const LINEWORDS     ={iv:'A line into a vein','io-humeral':'A line into the bone of the arm','io-sternal':'A line into the breastbone','io-tibial':'A line into the shin'};

/* Which limb wounds are too high on it for a tourniquet (the groin, the armpit): decided once a wound, by its dice. */
P.sofJunctional=function(v     ,w     ){
 if(!w)return false;
 if(w.sofJunc!==undefined)return w.sofJunc;
 const share=SM.junctional[w.site]||0;
 return w.sofJunc=share>=1||share>0&&hash(seedOf(this),v.id,woundKey(w),97)<share;
};
/* The level's tier for this wound: a tourniquet on a limb where one will go, packing anywhere else, a junctional
   tourniquet once packing a junctional wound has failed; on himself, a tourniquet, or his own dressing (medical.js). */
P.sofCareTier=function(kind     ,patient     ,wound     ,lv     ,t     ){
 if(wound.internal||(wound.control||0)>=1)return t;
 const limb=(wound.region==='arms'||wound.region==='legs')&&!wound.burn,junc=this.sofJunctional(patient,wound);
 let tier;
 if(kind==='self'){if(!limb||junc)return t;tier='sofSelfTq:'+lv;}
 else if(limb&&!junc)tier='sofTq:'+lv;
 else{
  if(carer.weapon==='MEDIC'&&!(carer.medical>0))return t;          // no aid bag left: nothing to pack with (7.6)
  tier=junc&&(wound.sofPacks||0)>0&&SM.junction.who[lv]?'sofJunction':'sofPack:'+lv;
 }
 const K=MM.care[tier];
 return K&&K.control>(wound.control||0)+.04?tier:t;
};
/* A treatment of the level's own begun by medical.js just now: its time, drawn from its band, replaces the table's. (Its
   phases after that are the level's own, below, and keep the man, the wound and the draw: u.sofDrawn.) */
P.sofTreatStarted=function(u     ,S0     ){
 const tier=u.treatTier;
 if(typeof tier!=='string'||tier.slice(0,3)!=='sof'||BLOODTIER.has(tier)||u.treatUntil===S0.until&&u.treating===S0.who&&tier===S0.t)return;
 const fresh=typeof S0.t!=='string'||S0.t.slice(0,3)!=='sof'||S0.who!==u.treating,D=u.sofDrawn;
 if(!fresh&&D&&D.who===u.treating&&D.wound===u.treatWound)return;
 u.sofDrawn={who:u.treating,wound:u.treatWound};
 const lv=tier.slice(tier.indexOf(':')+1),p=u.treating===u.id?u:this.unitById(u.treating),w=u.treatWound;
 let b=null,extra=0;
 if(tier.slice(0,6)==='sofTq:')b=SM.tq[lv];
 else if(tier.slice(0,10)==='sofSelfTq:'){b=SM.tq[lv];extra=w&&w.region==='arms'?SM.self.arms:SM.self.legs;}
 else if(tier.slice(0,8)==='sofPack:'){b=SM.pack[lv];if(w)w.sofBefore=w.control||0;}
 else if(tier==='sofJunction')b=SM.junction.s;
 if(!b)return;
 const n=w?(w.sofTries=(w.sofTries||0)+1):0;
 u.sofPhase=tier.slice(0,8)==='sofPack:'?'pack':null;u.sofFrom=this.time;
 u.treatUntil=this.time+(band(b,seedOf(this),u.id,p?p.id:-1,woundKey(w),n,7)+extra)*hfOf(this,u);
};
/* His evacuation is called: whoever decides it (the leader calling the aircraft in for him, a mission's exfil) marks the
   man, and his care from then on is what goes with him (PACKAGED, above). `why` is kept for the record. False when the
   switch is off or there is nobody to mark; clear u.sofMove to call the move off. */
P.sofPackage=function(v     ,why     ){
 if(!v||v.dead||!sof(this))return false;
 if(!v.sofMove)v.sofMove={at:this.time,why:why||null};
 return true;
};
/* Each think while he is at it: let go under fire or out of reach; done when its time is up. */
P.sofContinue=function(u     ){
 const tier=u.treatTier,E=MM.evac||{},reach=(E.reach||1.6)+.6;
 const p=u.treating===u.id?u:this.unitById(u.treating);
 if(!p||p.dead||!u.alive||(u.suppression||0)>(E.abandonSuppression||.86)||p!==u&&dist(u,p)>reach+.6){this.sofLetGo(u,p);return false;}
 u.path=[];
 /* packaged for the move: a unit he is pumping goes on under its bag, and the pressure he is holding on packing ends
    in its dressing now (sofPackStep) */
 if(p!==u&&p.sofMove){
  if(tier==='sofPump')return this.sofToBag(u,p);
  if(u.sofPhase==='hold'&&this.time<u.treatUntil)u.treatUntil=this.time;
 }
 if(tier==='sofPump')return this.sofPumping(u,p);
 if(this.time<u.treatUntil)return true;
 if(tier==='sofLine')return this.sofLineIn(u,p);
 if(tier==='sofHang')return this.sofHung(u,p,true);
 if(tier==='sofCalcium'){
  p.sofCalcium=this.time;this.sofClotK(p);this.sofNote(u,p,tier,true);
  this.log?.('MEDICAL',nameOf(this,u)+' gave '+nameOf(this,p)+' a gram of calcium after his first unit.');
  this.sofDone(u);return true;
 }
 const w=u.treatWound&&p.wounds&&p.wounds.includes(u.treatWound)?u.treatWound:null;
 if(!w){this.sofDone(u);return true;}
 if(tier.slice(0,8)==='sofPack:')return this.sofPackStep(u,p,w);
 /* a tourniquet, or the junctional one: medical.js's own application, with its die for whether it held */
 const ok=this.applyCare(p,tier,w);
 this.sofNote(u,p,tier,ok);
 if(p!==u){u.medical=Math.max(0,(u.medical||0)-1);this.log?.('MEDICAL',nameOf(this,u)+' applied a '+MM.care[tier].label+' to '+nameOf(this,p)+'.');}
 this.sofDone(u);
 return true;
};
P.sofDone=function(u     ){u.treating=null;u.treatTier=null;u.treatWound=null;u.sofPhase=null;u.sofDrawn=null;};
/* Pulled away: packing he was holding pressure on stays in, with nobody's hands on it. */
P.sofLetGo=function(u     ,p     ){
 const tier=u.treatTier,w=u.treatWound;
 if(p&&w&&u.sofPhase==='hold'&&typeof tier==='string'&&tier.slice(0,8)==='sofPack:'&&p.wounds&&p.wounds.includes(w)){
  w.control=Math.max(w.sofBefore||0,MM.care[tier].control*SM.loose);this.refreshBleeding?.(p);
 }
 this.sofDone(u);
};
/* Packing: packed, then three minutes of his hands on it, then the dressing; or it is still bleeding through. A man
   packaged for the move gets the dressing as soon as the packing is in, or when the move is called during the hold. */
P.sofPackStep=function(u     ,p     ,w     ){
 const tier=u.treatTier,lv=tier.slice(8),K=MM.care[tier],who=nameOf(this,u),name=nameOf(this,p);
 if(u.sofPhase==='pack'&&!(p!==u&&p.sofMove)){
  w.control=Math.max(w.control||0,SM.holdCtl);this.refreshBleeding?.(p);
  u.sofPhase='hold';u.sofHeld=this.time;u.treatUntil=this.time+SM.hold;
  u.intent='Holding pressure on the packing: '+name;
  return true;
 }
 /* dry under the dressing as often as his level's packing is, less for the share of the hold a move cut off it (a hold
    run to its end is all of it: the chance is the level's own) */
 const held=u.sofPhase!=='hold'?0:u.sofHeld==null||this.time>=u.sofHeld+SM.hold?1:(this.time-u.sofHeld)/SM.hold;
 const n=w.sofPacks=(w.sofPacks||0)+1,before=w.sofBefore||0;
 if(hash(seedOf(this),p.id,woundKey(w),n,101)<SM.packOk[lv]*(1-SM.unheld*(1-held))){
  w.control=before;const ok=this.applyCare(p,tier,w);
  this.sofNote(u,p,tier,ok);u.medical=Math.max(0,(u.medical||0)-1);
  this.log?.('MEDICAL',who+' packed '+name+'\'s wound and held it: dry under the dressing.');
  this.sofDone(u);return true;
 }
 /* still bleeding through it: the packing holds half of what it should */
 w.control=Math.max(before,K.control*SM.loose);w.careFailed=true;this.refreshBleeding?.(p);
 this.sofNote(u,p,tier,false);
 if(this.sofJunctional(p,w)&&SM.junction.who[lv]){
  u.treatTier='sofJunction';u.sofPhase=null;u.sofFrom=this.time;
  u.treatUntil=this.time+band(SM.junction.s,seedOf(this),u.id,p.id,woundKey(w),n,103)*hfOf(this,u);
  u.intent='A junctional tourniquet: '+name;
  this.log?.('MEDICAL',name+' is still bleeding through the packing: '+who+' puts a junctional tourniquet on.');
  return true;
 }
 if(n<=SM.repacks){
  u.sofPhase='pack';u.sofFrom=this.time;
  u.treatUntil=this.time+band(SM.pack[lv],seedOf(this),u.id,p.id,woundKey(w),n,105)*hfOf(this,u);
  u.intent='Packing it again: '+name;
  this.log?.('MEDICAL',name+' is still bleeding through the packing: '+who+' packs it again.');
  return true;
 }
 u.medical=Math.max(0,(u.medical||0)-1);
 this.log?.('MEDICAL',name+' is still bleeding through the packing; it is a surgeon\'s now.');
 this.sofDone(u);return true;
};

/* Whole blood: a line (or the one already in), TXA with it, a unit by bag or by infuser, calcium after the first. */
P.sofBloodStart=function(u     ,p     ){
 const hf=hfOf(this,u),name=nameOf(this,p);
 u.treating=p.id;u.treatWound=null;u.path=[];u.posture='crouch';u.sofFrom=this.time;
 if(p.sofLine){
  const ca=(p.sofUnits||0)>0&&!p.sofCalcium&&MEDIC_LV.has(u.tradeMed);
  u.treatTier='sofHang';u.sofCa=ca;u.treatUntil=this.time+(SM.hang+(ca?SM.calcium.seconds:0))*hf;
  u.intent=(ca?'Calcium, and ':'')+'another unit of whole blood into '+name;
  return true;
 }
 const kind=this.sofLineFor(u,p),txa=!p.sofTxa&&this.sofTxaDue(p),n=p.sofLineTries=(p.sofLineTries||0)+1;
 u.treatTier='sofLine';u.sofLineKind=kind;u.sofTxaNow=txa;
 u.treatUntil=this.time+(band(SM.line[kind].s,seedOf(this),u.id,p.id,n,109)+(txa?SM.txa.seconds:0))*hf;
 u.intent=LINEWORDS[kind]+(txa?', TXA,':'')+' and whole blood: '+name;
 return true;
};
/* Which line: a large vein while he still has the pressure to show one, by a man who puts them in; otherwise the bone of
   an arm not shot through at the shoulder, the breastbone where the chest is whole, and the shin last. */
P.sofLineFor=function(u     ,p     ){
 const I=p.injury,L=I&&I.limbs;
 if(SM.line.iv.ok[u.tradeMed]&&!p.sofVeinMissed&&p.vitals&&p.vitals.blood>=SM.line.iv.veins)return'iv';
 const hurt=(s     )=>!!(L&&L[s]>=.9)||(p.wounds||[]).some((w     )=>w.region==='arms'&&w.site==='upper arm'&&(w.side==='L'?'lArm':'rArm')===s);
 if(!hurt('lArm')||!hurt('rArm'))return'io-humeral';
 if(!(p.wounds||[]).some((w     )=>w.region==='chest'))return'io-sternal';
 return'io-tibial';
};
P.sofTxaDue=function(p     ){
 let first=Infinity;for(const w of p.wounds||[])first=Math.min(first,w.openedAt??w.time??Infinity);
 return Number.isFinite(first)&&this.time-first<SM.txa.within;
};
P.sofLineIn=function(u     ,p     ){
 const kind=u.sofLineKind||'io-humeral';
 if(kind==='iv'&&!(hash(seedOf(this),u.id,p.id,p.sofLineTries||0,111)<(SM.line.iv.ok[u.tradeMed]||.6))){
  p.sofVeinMissed=true;this.sofNote(u,p,'sofLine:iv',false);
  this.log?.('MEDICAL',nameOf(this,u)+' cannot find a vein in '+nameOf(this,p)+': into the bone instead.');
  return this.sofBloodStart(u,p);
 }
 p.sofLine={kind,at:this.time,by:u.id};
 if(u.sofTxaNow&&!p.sofTxa){p.sofTxa=this.time;this.sofClotK(p);}
 this.sofNote(u,p,'sofLine:'+kind,true);
 return this.sofHung(u,p,false);
};
/* A unit up: the infuser, pumped by hand, if he has one and nobody else near is waiting on him; the bag if not. */
P.sofHung=function(u     ,p     ,again     ){
 if(again&&u.sofCa&&!p.sofCalcium){p.sofCalcium=this.time;this.sofClotK(p);}
 u.sofCa=false;
 if(!(u.tradeBlood>0)||p.tradeTransfusion){this.sofDone(u);return true;}
 const B=TR.blood,line=p.sofLine.kind,device=u.infuser&&!p.sofMove&&!this.sofOthersWaiting(u,p)?'infuser':'bag',run=SM.line[line].run[device];
 u.tradeBlood--;
 p.tradeTransfusion={left:B.unit,from:u.id,at:this.time,line,device,rate:B.unit/run,pump:device==='infuser'?u.id:null,warm:!!u.warmer};
 const T=this.trades;if(T){T.transfusing=(T.transfusing||0)+1;T.units=(T.units||0)+1;(T.log||(T.log=[])).push({t:this.time,kind:'blood',by:u.id,to:p.id,line,device});}
 this.log?.('MEDICAL',nameOf(this,u)+' has whole blood running into '+nameOf(this,p)+(device==='infuser'?', pumping it in by hand.':' under a pressure bag.'));
 if(device==='infuser'){u.treatTier='sofPump';u.sofFrom=this.time;u.treatUntil=this.time+run;u.intent='Pumping whole blood into '+nameOf(this,p);return true;}
 this.sofDone(u);return true;
};
/* Pumping: his hands on the infuser until the unit is in; then the calcium it calls for. */
P.sofPumping=function(u     ,p     ){
 const X=p.tradeTransfusion;
 if(X&&X.pump===u.id)return true;
 if(!X&&(p.sofUnits||0)>0&&!p.sofCalcium&&MEDIC_LV.has(u.tradeMed)){
  u.treatTier='sofCalcium';u.sofFrom=this.time;u.treatUntil=this.time+SM.calcium.seconds*hfOf(this,u);u.intent='Calcium into '+nameOf(this,p);return true;}
 this.sofDone(u);return true;
};
/* Packaged with a unit going in by his hand: the unit goes on under its pressure bag, hung on the man, and the medic's
   hands are free for the carry. */
P.sofToBag=function(u     ,p     ){
 const X=p.tradeTransfusion;
 if(X&&X.pump===u.id&&X.device==='infuser'){X.device='bag';X.pump=null;X.rate=TR.blood.unit/SM.line[X.line].run.bag;}
 this.log?.('MEDICAL',nameOf(this,u)+' puts the blood running into '+nameOf(this,p)+' under its bag for the move.');
 this.sofDone(u);return true;
};
/* An infuser nobody is pumping runs by gravity. */
P.sofBloodRate=function(v     ,X     ){
 if(X.device!=='infuser')return;
 const m=X.pump!=null?this.unitById(X.pump):null;
 if(m&&m.alive&&m.treating===v.id&&m.treatTier==='sofPump')return;
 X.device='gravity';X.pump=null;X.rate=TR.blood.unit/SM.line[X.line].run.gravity;
};
/* Somebody else of his near him still bleeding with nobody at him: the reason to hang a bag and go. */
P.sofOthersWaiting=function(u     ,p     ){
 const R=(MM.evac&&MM.evac.search)||26;
 for(const v of this.units){
  if(v===u||v===p||v.dead||v.team!==u.team||!v.vitals||v.aboardHost)continue;
  if(Math.abs(v.x-u.x)>R||Math.abs(v.y-u.y)>R||dist(u,v)>R)continue;
  if(v.vitals.bleed>.0009&&!this.units.some((m     )=>m!==u&&m.treating===v.id))return true;
 }
 return false;
};
/* The pace of his clotting against an ordinary man's: TXA quickens it; stored blood without its calcium slows it. */
P.sofClotK=function(v     ){v.sofClot=(v.sofTxa?SM.txa.clot:1)*((v.sofUnits||0)>0&&!v.sofCalcium?SM.calcium.citrate:1);};
/* Clotting at that pace, and at the cold's (cold.js u.coldClot: the lethal triad). Every other man as he was. */
const baseClot=P.clotWounds;
if(baseClot)P.clotWounds=function(u     ,dt     ){
 const a=u&&u.sofClot,b=u&&u.coldClot;
 if(a===undefined&&b===undefined)return baseClot.apply(this,arguments);
 return baseClot.call(this,u,dt*(a===undefined?1:a)*(b===undefined?1:b));
};
/* What was done, how long it took and whether it held: for the tally and the UPDATE's tables. */
P.sofNote=function(u     ,p     ,tier     ,ok     ){
 const T=this.trades;if(!T)return;
 (T.sofCare||(T.sofCare=[])).push({t:Math.round(this.time*10)/10,tier,lv:u.tradeMed||'cls',by:u.id,to:p?p.id:null,
  secs:Math.round((this.time-(u.sofFrom??this.time))*10)/10,ok:!!ok});
};
/* The tally by tier: how many, how long on average and at the extremes, and how many held. */
P.sofMedTally=function(){
 const out     ={};
 for(const r of (this.trades&&this.trades.sofCare)||[]){const k=r.tier+' ('+r.lv+')',o=out[k]||(out[k]={n:0,ok:0,secs:0,min:Infinity,max:0});
  o.n++;o.ok+=r.ok?1:0;o.secs+=r.secs;o.min=Math.min(o.min,r.secs);o.max=Math.max(o.max,r.secs);}
 for(const o of Object.values     (out))o.mean=Math.round(o.secs/o.n*10)/10;
 return out;
};

/* The airway and the breath by the trade's own hands (injuries.js careNeed, in MARCH order): a surgical airway by a
   pararescueman or a special operations medic where the face is broken; the needle by every man of tactical combat
   casualty care and up, not only the medic, and with its own chance of not working. */
const baseNeed=P.careNeed,baseNow=P.careNow,baseStart=P.startSpecialCare,baseFinish=P.finishSpecialCare;
if(baseNeed)P.careNeed=function(c     ,p     ){
 const need=baseNeed.apply(this,arguments);
 if(!c||!p||!c.tradeMed||!sof(this))return need;
 const I=p.injury;if(!I||p.dead)return need;
 const lv=c.tradeMed;
 if(I.facial&&!I.facial.cric&&(lv==='pj'||lv==='socm')&&!this.conscious(p)&&p.draggedBy==null)return'cric';
 if(need==='npa'||need==='recovery'||need==='seal'||need==='needle')return need;
 const ch=I.chest;
 if(ch&&ch.tension&&!ch.decompressed&&this.time>ch.tensionAt-30&&lv!=='cls')return'needle';
 return need;
};
if(baseNow)P.careNow=function(need     ,c     ){return need==='cric'||baseNow.apply(this,arguments);};
if(baseStart)P.startSpecialCare=function(u     ,p     ,need     ){
 const ok=baseStart.apply(this,arguments);
 if(!ok||!u||!u.tradeMed||!sof(this))return ok;
 if(need==='needle'){u.treatUntil=this.time+SM.needle*hfOf(this,u);u.sofFrom=this.time;}
 else if(need==='cric'&&p&&p.injury&&p.injury.facial){
  u.treatUntil=this.time+band(SM.cric[u.tradeMed]||SM.cric.socm,seedOf(this),u.id,p.id,p.injury.facial.tries||0,89)*hfOf(this,u);u.sofFrom=this.time;}
 return ok;
};
if(baseFinish)P.finishSpecialCare=function(u     ,p     ,need     ){
 const I=p&&p.injury;
 if(I&&u&&u.tradeMed&&sof(this)){
  if(need==='needle'&&I.chest&&!I.chest.decompressed){
   const c=I.chest;c.needles=(c.needles||0)+1;
   const ok=this.needleWorks(u,p,c.needles);
   this.sofNote(u,p,'needle',ok);
   if(!ok){
    if(u.weapon==='MEDIC')u.medical=Math.max(0,(u.medical||0)-1);
    this.log?.('MEDICAL',nameOf(this,u)+' put a needle into '+nameOf(this,p)+'\'s chest, and it is still tight.');
    return;
   }
  }
  if(need==='cric'&&I.facial){
   const F=I.facial;F.tries=(F.tries||0)+1;
   const ok=this.cricWorks(u,p,F.tries);
   this.sofNote(u,p,'cric',ok);
   /* a surgical airway is a secured airway: injuries.js's airway knows that as a tube ('npa') */
   if(ok){F.cric=true;I.airway='npa';if(this.injuryStats)this.injuryStats.airways++;}
   if(u.weapon==='MEDIC')u.medical=Math.max(0,(u.medical||0)-1);
   this.log?.('MEDICAL',ok?nameOf(this,u)+' cut an airway into '+nameOf(this,p)+'\'s throat.':nameOf(this,u)+' missed the airway in '+nameOf(this,p)+'\'s throat, and goes again.');
   this.injuryPain?.(p);
   return;
  }
 }
 return baseFinish.apply(this,arguments);
};
/* A wound to the head in a Pristan battle may have broken the face (injuries.js facialAirway). */
const baseWound=P.addWound;
P.addWound=function(u     ,region     ,severity     ,cause     ,energy     ,owner     ){
 if(region!=='brain'||!u||!pristan(this)||!this.facialAirway)return baseWound.apply(this,arguments);
 const n=u.wounds?u.wounds.length:0;
 const r=baseWound.apply(this,arguments);
 if(u.wounds&&u.wounds.length>n&&!u.dead&&this.facialAirway(u,u.wounds[u.wounds.length-1])){const T=this.trades||this.sofTradesBegin();T.facial=(T.facial||0)+1;}
 return r;
};
/* Each second, the broken faces nobody has opened an airway into. */
if(root.CinderEngine)root.CinderEngine.system({
 name:'trades.care',
 reads:['units.injury'],writes:['units.alive'],every:1,
 when:(sim     )=>SOF.on===true&&sim.scenario==='pristan'&&!!sim.trades&&(sim.trades.facial||0)>0,
 run(sim     ,dt     ){let n=0;for(const u of sim.units){const F=u.injury&&u.injury.facial;if(!F||F.cric||u.dead)continue;n++;sim.facialAirwayStep(u,dt);}sim.trades.facial=n;}
});

/* ---- Pristan 7.10: the kit, fitness and language of a trade ---------------------------------------------------------

   What a man carries for his trade's own work (EST where nothing is said): an infrared strobe on every man, off until
   somebody has a reason to show it (jtac.js and cold.js turn u.irStrobe true); flex-cuffs on the assaulters; the
   trade's breaching kit in breach.js's shape on its breacher (charges, a shotgun, a ram) and the know-how on every
   assaulter; an immersion suit and a life vest where the work is on cold water (cold.js reads u.immersion and u.lpu);
   and the aircrew's survival vest: a life preserver, a survival radio (the CSEL: a GPS position good to some fifteen
   metres and two-way voice; EST that one in twelve fails after a wetting), an IR strobe and chemlights.
   FITNESS is selection's edge, which 7.6 left out (r3 4.1): p.physical, read by the heart (heart.js) and the body
   (physique.js), from the trade's centre with a small spread (the design's figures, EST).
   LANGUAGE: how many of a trade speak the other side's Russian, and how well (EST: language is a part of the Special
   Forces pipeline, from which Delta recruits; the rest have little). An interpreter goes with the assault, a linguist
   who speaks it as his own. */
const KIT     =SOF.kit={
 physical:{pj:.85,seal:.88,delta:.9,ranger:.82,cct:.8,swcc:.78,infantry:.6,aircrew:.5},
 speaks:{delta:[.25,.45,.8],seal:[.1,.35,.7],ranger:[.05,.3,.6],pj:[.05,.3,.6],cct:[.05,.3,.6],swcc:[.03,.3,.6],infantry:[.03,.3,.6],aircrew:[.02,.3,.6]},
 cuffs:{delta:6,seal:6,ranger:4,pj:2,cct:2,swcc:2,infantry:2},
 chemlights:{aircrew:2,pj:4,cct:6,default:2},
 breach:{delta:{charge:2,shotgun:true,ram:true,skill:.9},seal:{charge:2,shotgun:true,skill:.85},ranger:{charge:1,ram:true,skill:.75}},
 radio:{err:15,wetFail:.08},
 interpreter:.95,
 coldSuit:12                                 // °C: water below this, and the boat crews and pararescue wear drysuits
};
S.sofBreachKit=function(key     ){const k=KIT.breach[key];return k?{...k}:null;};
/* A Pristan battle's record of the trades (the shape mode-trades.js gives Three trades'), made once. */
P.sofTradesBegin=function(){
 if(this.trades)return this.trades;
 return this.trades={st:{trade:null},mission:null,trade:null,pristan:true,events:[],tasks:{},contact:{},care:[],log:[],tally:null,
  transfusing:0,units:0,secTrade:{},facial:0,sofCare:[]};
};
/* The carbine as it is carried, and the subsonic one beside it for a mission that wants it. */
P.sofGuns=function(guns     ){
 const out=guns.map((g     )=>g==='carbineSuppressed'?'m4sd':g);
 if(out[0]==='m4sd'&&!out.includes('blk300'))out.push('blk300');
 return out;
};
const QUIET=new Set(['m4sd','blk300','carbineSuppressed']);
/* What tradeDress adds: the suppressor on the man and the medic's infuser wherever the trades fight; the rest in Pristan. */
P.sofDress=function(u     ,key     ,role     ,lv     ,seed     ,opt     ){
 if(QUIET.has(u.weaponId))this.fitSuppressor?.(u,true);
 if(role==='MEDIC'&&(lv==='pj'||lv==='socm')){u.infuser=true;u.warmer=true;}
 if(!pristan(this))return;
 u.irStrobe=false;
 u.chemlights=KIT.chemlights[key]??KIT.chemlights.default;
 if(KIT.cuffs[key])u.cuffs=KIT.cuffs[key];
 const bk=KIT.breach[key];
 if(bk)u.breach=role==='BREACHER'||opt.breach?{...bk}:{skill:bk.skill};
 const cold=!!this.coldWater&&!(this.coldWater.tempC>=KIT.coldSuit);
 u.immersion=key==='aircrew'?'flight':(key==='pj'||key==='swcc')&&cold?'drysuit':'none';
 u.lpu=key==='aircrew'?'lpu':key==='swcc'||key==='pj'?'vest':null;
 if(key==='aircrew')u.survivalRadio={ok:true,err:KIT.radio.err,wetFail:KIT.radio.wetFail,calls:0,lastCall:null};
 const p=this.ensurePerson?this.ensurePerson(u):null;
 if(p&&KIT.physical[key]!=null){p.physical=clamp(KIT.physical[key]+(hash(seed,17)-.5)*.1,.3,.97);u._heart=undefined;u.physique=undefined;}
 const L=KIT.speaks[key];
 if(role==='INTERP'){u.interpreter=true;u.speaks={ru:KIT.interpreter};}
 else u.speaks=L&&hash(seed,19)<L[0]?{ru:L[1]+(L[2]-L[1])*hash(seed,23)}:{};
};
/* A mission's own choices for a man: {immersion, lpu, swimmer (fins and a drysuit), rebreather, breach (the trade's
   full kit), interpreter}. Returns him. */
P.sofKit=function(u     ,spec     ){
 if(!u||!spec)return u;
 /* a combat swimmer: fins, a drysuit and its hood, a vest, and no plates and no helmet (nobody swims in them; the page
    draws his hood as the close dark cap it has, u.headgear) */
 if(spec.swimmer){u.fins=true;u.immersion=spec.immersion||'drysuit';u.lpu=spec.lpu||'vest';if(u.armour)u.armour={...u.armour,plate:null,soft:null,helmet:null};u.headgear='beanie';}
 if(spec.immersion)u.immersion=spec.immersion;
 if(spec.lpu!==undefined)u.lpu=spec.lpu;
 if(spec.rebreather)u.rebreather=true;
 if(spec.breach)this.sofIssueBreach(u);
 if(spec.interpreter){u.interpreter=true;u.speaks={...(u.speaks||{}),ru:KIT.interpreter};}
 return u;
};
P.sofIssueBreach=function(u     ){const k=u&&S.sofBreachKit(u.trade);if(k)u.breach=k;return!!k;};
/* The quiet load for a quiet task (the planner's choice): the subsonic .300 Blackout, or back to the 5.56. */
P.sofQuietLoad=function(u     ,quiet=true){
 const want=quiet?'blk300':'m4sd';
 if(!u||!u.tradeGuns||!u.tradeGuns.includes(want)||!this.equipWeapon)return false;
 if(u.weaponId!==want){
  if(!this.equipWeapon(u,want))return false;
  if(this.initAmmunition){u.magazines=null;this.initAmmunition(u);this.syncReserve?.(u);}
 }
 this.fitSuppressor?.(u,true);
 return true;
};
/* How well he speaks a language (0 none, 1 his own). */
P.sofSpeaks=function(u     ,lang     ){return u&&u.speaks&&u.speaks[lang||'ru']||0;};
/* The nearest man of his side within reach who can talk to the other side for him: an interpreter, or a man with good
   enough Russian (.7). */
P.sofInterpreter=function(u     ,r     ){
 const R=r||30;let best=null,bd=R;
 for(const v of this.units){
  if(!v.alive||v.team!==u.team||v===u||!(v.interpreter||this.sofSpeaks(v,'ru')>=.7))continue;
  const d=dist(u,v);if(d<=bd){bd=d;best=v;}
 }
 return best;
};
/* The subsonic .300 Blackout's report on the battle's scale (sound-level.js peaks): about 9 dB under the carbine's (EST,
   from makers' published levels for the two through the same can). */
{const SL=S.soundLevelModel;if(SL&&SL.peaks&&SL.peaks.blk300_sub==null&&SL.peaks.m4a1_556!=null)SL.peaks.blk300_sub=SL.peaks.m4a1_556-9;}

/* ---- doctrine on contact ----------------------------------------------------------------------------------------- */

/* The section's trade: the trade of most of its men. */
P.tradeOfSection=function(key     ){
 if(!on(this))return null;
 const T=this.trades;T.secTrade=T.secTrade||{};
 if(T.secTrade[key]!==undefined)return T.secTrade[key];
 const n     ={};for(const u of this.units)if(u.squad===key&&u.trade)n[u.trade]=(n[u.trade]||0)+1;
 const k=Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||null;
 return T.secTrade[key]=k;
};
/* What the section does once its first seconds down are over (ai-section.js decideAfterContact): a Ranger squad attacks
   what it can, with fewer men to the enemy's than a section of the line needs; a team whose doctrine is to break contact
   or stand over its patients does not attack off the line of march at all, and holds for its leader (the mission's own
   code takes it out or keeps it where it is). A mission may set a section's doctrine for the moment (sim.trades.contact). */
const baseDecide=P.decideAfterContact;
if(baseDecide)P.decideAfterContact=function(sec     ,men     ,teams     ,contact     ,stance     ,style     ){
 const key=on(this)&&sec?this.tradeOfSection(sec.key):null;
 if(!key)return baseDecide.apply(this,arguments);
 const D=(this.trades.contact&&this.trades.contact[sec.key])||TRADES[key].contact;
 if(D==='close')style={...(style||{}),aggression:((style&&style.aggression)||1)*TR.closeAggression};
 else if(D==='break'||D==='shield')style={...(style||{}),aggression:.001};
 return baseDecide.call(this,sec,men,teams,contact,stance,style);
};
})(typeof globalThis!=='undefined'?globalThis:this);
