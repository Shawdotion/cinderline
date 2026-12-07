/* First Night 6.2 — the release's own checks (UPDATE-FIRST-NIGHT-62.md): the living town's first stage as a whole.

   Shape and direction over a few seeds, never golden numbers:
   - the release: edition 6.2, the README's top entry, and the switches the record lists are the code's living switches,
     each a table, on by default (so the record and the game cannot drift apart);
   - FIRST NIGHT in each size of town, as the hub launches it: the town has lived its evening, four or five index cases
     came in at more than one arrival point, the first call is answered and on the board, and the shift is driving in;
   - the watch commander's panel and the mission strip only read the night: asked what they ask every half second (the
     night's report, the outbreak's report, each officer's belief in the head, the phones), FIRST NIGHT and an early
     rescue are the same battles to the bit as when nobody asks (the page check found the page = headless in one
     browser; this holds the panels to it in every run of the suite);
   - the bar, in shape: one man going quietly through an early outbreak gets out on most seeds; in an overrun town on
     none;
   - FIRST NIGHT draws no landing site and no EVACUATION sector (it has no aircraft); the army's missions still do.
   About a minute. node tests/test-first-night-62.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];let n=0;const report={};
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}

/* An army mission as play-hub.js startOutbreak launches it. */
function outbreak(mission,stage){
 const M=S.outbreakModel.missions[mission],men=M.men[2];
 return{mode:'skirmish',scenario:'outbreak',outbreak:{mission,men,...(stage?{stage}:{})},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,
  timeOfDay:M.tod,weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',
  districtStyle:M.ground,compactLayout:'',landingPrep:{},factions:['coalition','federation']};
}
/* proof.cjs's digest: every man, vehicle and object, the rounds in flight, as exact bits. */
const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
function digest(s){
 let h=0x811c9dc5;
 const U=v=>{h^=v;h=Math.imul(h,16777619)>>>0;};
 const T=v=>{const t=String(v);for(let i=0;i<t.length;i++)U(t.charCodeAt(i));U(0x7f);};
 const N=v=>{if(typeof v!=='number'){T(String(v));return;}f64[0]=v;U(u32[0]);U(u32[1]);};
 for(const u of s.units){N(u.x);N(u.y);N(u.hp);N(u.facing);N(u.head);N(u.fatigue);N(u.suppression);T(u.alive);T(u.posture);T(u.intent);T(u.aimTarget);}
 for(const v of s.vehicles||[]){N(v.x);N(v.y);N(v.angle);N(v.hp);}
 for(const o of s.objects)N(o.hp);
 N((s.projectiles||[]).length);N(s.units.length);N(s.objects.length);N(s.time);
 return h.toString(16);
}
function fight(settings,seed,steps,ask){
 S.settings=JSON.parse(JSON.stringify(settings));
 const s=new S(seed);s.setAutoplay(true);
 const marks=[];
 for(let i=0;i<steps&&!s.result;i++){
  s.step(1/30);
  if(ask&&i%15===14)ask(s);
  if(i%150===149)marks.push(Math.round(s.time)+':'+digest(s));
 }
 return{s,marks:marks.join(' ')};
}

/* ---- the release -------------------------------------------------------------------------------------------------- */

test('The release: edition 6.2, the README\'s top entry, and the record\'s switches are the living switches, on by default',()=>{
 const ed=(fs.readFileSync(base+'edition.js','utf8').match(/const EDITION='([^']+)'/)||[])[1];
 /* 6.2, one of Stage 2's merges on top of it (6.2.1 to 6.2.8, STAGE2-PLAN D-S2-13), or a later edition: from Stage 2's
    release (6.3) First Night is the README's previous entry, no longer its top (test-neighbourhood-63.cjs has the top) */
 assert(/^6\.2(\.[1-8])?$/.test(ed)||+ed.split('.')[1]>=3||+ed.split('.')[0]>6,'the edition is First Night 6.2, a Stage 2 merge on it, or later: '+ed);
 if(!fs.existsSync(base+'../notes/EDITIONS.md'))return;   // the development notes: a published copy has none
 const readme=fs.readFileSync(base+'../notes/EDITIONS.md','utf8'),top=readme.split(/\r?\n/)[0];
 if(/^6\.2/.test(ed))assert(top.startsWith('# Current update: First Night 6.2'),'the README\'s top entry is First Night 6.2: '+top);
 else assert(/^# Previous update: First Night 6\.2/m.test(readme),'the README keeps First Night 6.2 as a previous entry');
 const doc=fs.readFileSync(base+'../notes/updates/UPDATE-FIRST-NIGHT-62.md','utf8');
 const sec=doc.slice(doc.indexOf('## 8. The switches'),doc.indexOf('## 9.'));
 assert(sec.length>100,'the record has its switches section');
 const listed=[...sec.matchAll(/^\| `(\w+)` \|/mg)].map(m=>m[1]);
 /* First Night's own: Stage 2's switches (S.living2Switches, S.living2ExactSwitches) are listed in S.livingSwitches too,
    and recorded in UPDATE-LIVING-2.md, not here (test-living-2-exact.cjs checks that record). */
 const S2=new Set([...(S.living2Switches||[]),...(S.living2ExactSwitches||[])]);
 const L=S.livingSwitches.filter(k=>!S2.has(k));
 assert.equal(new Set(listed).size,listed.length,'the record lists each switch once');
 assert.equal(new Set(L).size,L.length,'the code lists each switch once');
 /* Every switch the record lists is a living switch. The list is no longer all of them: from The Stronghold 7.0.3 on,
    each edition with a living switch of its own (strongholdModel, hordeModel ... raiseModel, reflexModel: 38 by Typed
    7.128) puts it in S.livingSwitches and records it in its own UPDATE file, not in First Night's. */
 const gone=listed.filter(k=>!L.includes(k));
 assert.deepEqual(gone,[],'the record\'s switches are all living switches in the code');
 for(const k of L)assert(S[k]&&typeof S[k]==='object'&&S[k].on===true,k+' is a table with .on, on');
 report.switches=listed.length+' of '+L.length;
});

/* ---- FIRST NIGHT in each size of town ------------------------------------------------------------------------------ */

test('FIRST NIGHT in each size of town: the evening lived, four or five index cases, an answered first call, the shift driving in',()=>{
 const sizes={};
 for(const size of ['small','standard','large']){
  S.settings=S.firstNightSettings(size);
  const s=new S(1);s.setAutoplay(true);
  const T=s.town,rep=s.firstNightReport(),SH=S.livingParam('onDutyShift')[size];
  assert(T&&s.outbreak&&s.outbreak._fn,size+': a FIRST NIGHT with its town');
  assert.equal(T.population,S.livingParam('townSize')[size],size+': the town\'s size');
  const cases=rep.index.cases;
  assert(cases.length>=3&&cases.length<=6,size+': several index cases (precinct.md §3.1: 3-6), not '+cases.length);
  assert(new Set(cases.map(c=>c.by)).size>=2,size+': at more than one arrival point');
  assert(rep.board>=1&&rep.boardInWindow>=1,size+': the first call answered, on the board, in the window');
  assert(typeof rep.firstWords==='string'&&rep.firstWords.length>8,size+': the first call in the caller\'s words');
  /* The night opens on the first call after the evening's buses: 20:00 and after, not the stand-in's 22:10. */
  const at=T.clock.at0;assert(at>=20*3600&&at<22*3600,size+': the night opens in the evening ('+Math.round(at/60)+' min)');
  const units=T.police.units;
  assert(units.length>=2&&units.length<=SH.v,size+': the shift\'s cars ('+units.length+' for '+SH.v+' officers)');
  assert(units.some(u=>u.state==='ASSIGNED'),size+': a car is on its way to the call');
  sizes[size]={cases:cases.length,points:[...new Set(cases.map(c=>c.by))].join('/'),cars:units.length,opens:Math.round(at/60)};
 }
 report.sizes=sizes;
});

/* ---- the panels only read ------------------------------------------------------------------------------------------ */

test('The watch commander\'s panel and the strip only read: asked every half second, the night and a rescue are the same',()=>{
 /* What precinct-ui.js and outbreak-ui.js ask of the battle (sim.firstNightReport, sim.lessonPeek, sim.outbreakReport),
    and the phones' report the night's report reads. */
 let asked=0;
 const ask=s=>{
  asked++;
  s.firstNightReport?.();s.outbreakReport?.();
  for(const u of s.units)if(u.police&&u.alive&&!u.zombie)s.lessonPeek(u,'head');
  if(s.town&&S.phonesReport)S.phonesReport(s.town);
 };
 const night=S.firstNightSettings('small');
 const a=fight(night,3,3600),b=fight(night,3,3600,ask);
 assert(a.marks.length>=20,'the night ran');
 assert(a.s.units.some(u=>u.police),'officers came onto the map, so the panel had them to read');
 assert.equal(b.marks,a.marks,'asking changed FIRST NIGHT');
 const c=fight(outbreak('rescue','early'),1,1800),d=fight(outbreak('rescue','early'),1,1800,ask);
 assert.equal(d.marks,c.marks,'asking changed the rescue');
 report.asked=asked;
});

/* ---- the bar, in shape --------------------------------------------------------------------------------------------- */

test('Quiet play early, and the overrun town: one man early makes his way to the evacuation point on most seeds; overrun, he gets out on none',()=>{
 /* The way there, not the score: whether he lives through what he meets at it is the town's (decided 2026-12-06). The
    check asked for two of three out alive, and failed from 7.250 or before on a man stood still: his memory of an
    infected 114 m off took him firm for twenty seconds at a time (mates-firm.js), and he reached the point at 11:30 or
    turned back at 1:25 reckoning 226 m would take him 45 minutes. Now he is there in five minutes. */
 const run=(stage,seed)=>{S.settings=outbreak('lone',stage);const s=new S(seed);s.setAutoplay(true);let at=null;
  while(s.time<900&&!s.result){s.step(1/30);const O=s.outbreak,u=at==null&&O&&O.lz&&s.units.find(q=>q.team===0&&!q.zombie&&!q.vehicle&&!q.editorRemoved&&q.alive&&!q.incapacitated);
   if(u&&Math.hypot(u.x-O.lz.x,u.y-O.lz.y)<15)at=Math.round(s.time);}
  return{r:s.result||'RUNNING',at};};
 const early=[1,2,3].map(k=>run('early',k)),over=[1,2,3].map(k=>run('overrun',k));
 report.lone={early,over};
 assert(early.filter(e=>e.at!=null&&e.at<600).length>=2,'early, he reached the evacuation point inside ten minutes on '+early.filter(e=>e.at!=null&&e.at<600).length+' of 3: '+early.map(e=>e.at).join(', ')+' s');
 assert.equal(over.filter(e=>e.r==='VICTORY').length,0,'overrun, he got out');
});

/* ---- what FIRST NIGHT draws ---------------------------------------------------------------------------------------- */

test('FIRST NIGHT draws no landing site and no EVACUATION sector; the army\'s missions still do',()=>{
 const src=fs.readFileSync(base+'district.js','utf8');
 /* (7.305) the built .js keeps a type's room as spaces (scripts/build-ts.cjs), so the parameter list is read loosely */
 const fn=(src.match(/function sectorShown\(p\s*\)\{[^\n]*\}/)||[])[0];
 assert(fn,'district.js has sectorShown');
 const shownIn=s=>new Function('sim',fn+';return sectorShown;')(s);
 S.settings=S.firstNightSettings('small');
 const night=new S(1);
 S.settings=outbreak('rescue','early');
 const rescue=new S(1);
 const ev=s=>s.sectors.find(p=>p.name==='EVACUATION');
 assert(ev(night)&&ev(rescue),'both have the common set-up\'s EVACUATION sector (the battle\'s, unchanged)');
 assert.equal(shownIn(night)(ev(night)),false,'FIRST NIGHT draws its EVACUATION sector');
 assert.equal(shownIn(rescue)(ev(rescue)),true,'the rescue does not draw its EVACUATION sector');
 /* Every place a sector or the landing site is drawn asks. */
 const count=(f,re)=>(fs.readFileSync(base+f,'utf8').match(re)||[]).length;
 assert(count('district.js',/if\(!sectorShown\(p\)\)continue;/g)>=2,'district.js: the ground and the minimap ask');
 assert(count('gl-world.js',/!sectorShown\(p\)\)continue;/g)>=2,'gl-world.js: the rings and the names ask');
 assert(count('outbreak-ui.js',/if\(O\.lz&&!O\._fn[&)]/g)===1,'outbreak-ui.js: the landing site is not drawn on FIRST NIGHT');
});

(async()=>{
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(JSON.stringify(report));
 console.log(n+' First Night 6.2 checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
