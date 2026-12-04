/* Colours 4.4: the armies of the Vir as themselves — their names and histories, their peoples' ways of naming a
   man, their ranks, callsigns, flags and dress, the flag raised over held ground, and Article Four. Shape and
   direction, not golden numbers; every check set up small enough to be quick. `ONLY=<regex>` runs some of them. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,{dist}=CinderSim;
const C=globalThis.CinderCampaign,W=globalThis.CinderWar,N=globalThis.CinderNames;
let n=0;function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;f();console.log('PASS '+name);n++;}
const run=(s,seconds,dt=1/30)=>{for(let i=0;i<seconds/dt&&!s.result;i++)s.step(dt);};
function battle(pair,seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'urban',squads:4,mapSize:180,
  armour:'none',fireSupport:'none',fires:'off',factions:pair,...extra};
 return new S(seed||9);
}
const men=(s,t)=>s.units.filter(u=>u.team===t&&!u.zombie&&!u.vehicle&&!u.editorRemoved);

test('Every army is itself: a name of its own, a history, a code, ranks, a net, a flag, a pattern and colours',()=>{
 const A=S.armies,F=S.factions;
 assert.deepEqual(Object.keys(A).sort(),Object.keys(F).sort(),'an army without its identity, or the other way round');
 const old=['The Coalition','The Federation','The Ardesh Legion','The Militia','Baseline'];
 /* (Suite trust 7.133) and the Union (trades.js, Three trades 7.6), the trades' missions' army, never offered for a
    skirmish: it had a faction and no book until 7.133 */
 for(const k of [...S.armyOrder,'usa']){
  const a=A[k],f=F[k];
  assert(!old.includes(f.name),k+' is still called '+f.name);
  assert.equal(a.name,f.name,k+': two names');
  for(const field of ['native','official','motto','self','from','naming','emblem','tapeNote'])assert(a[field],k+' has no '+field);
  assert(a.history.length>=2&&a.fights.length>=3,k+' has no history or no way of fighting');
  assert(a.code&&a.code.name&&a.code.text.length>40,k+' has no rule for a man with his hands up');
  for(const r of ['PVT','CPL','SGT','LT','CPT'])assert(a.ranks[r]&&a.ranks[r].title,k+' has no '+r);
  assert(a.callsigns.family.length===2&&a.callsigns.family[0]!==a.callsigns.family[1],k+' needs two callsign families');
  assert(a.flag&&a.flag.kind&&a.camo&&a.camo.colours.length>=1&&a.vehicle&&a.vehicle.hull&&a.theme&&a.theme.accent,k+' is missing its colours');
  assert(a.units.regiments.length>=2,k+' has no units');
 }
 /* One river: the world has its years, in order. */
 const Y=S.theVir.years.map(([w])=>w);
 assert(Y[0].startsWith('Four hundred')&&Y[Y.length-1]==='Now','the Vir\'s years are out of order: '+Y.join(' / '));
 /* The flags and patterns are each their own. */
 assert.equal(new Set(S.armyOrder.map(k=>A[k].flag.kind)).size,S.armyOrder.length,'two armies share a flag');
 assert.equal(new Set(S.armyOrder.map(k=>A[k].camo.name)).size,S.armyOrder.length,'two armies share a pattern');
});

test('A man is named as his people name men: a coast, a patronymic and a district, a house, a callsign',()=>{
 const P=S.factionPools;
 const s=battle(['coalition','federation'],21);
 for(const u of men(s,0)){
  const p=s.ensurePerson(u);
  const coast=Object.values(P.northsea.coasts).find(c=>c.coast===p.coast);
  assert(coast,'a fencible from no coast: '+p.name);
  const first=p.name.split(' ')[0];
  assert((coast.FIRST.rank||coast.FIRST).includes(first),p.name+' is not named as '+p.coast+' names men');
 }
 /* Zarechye: a patronymic, and a section from one district but for the odd man. */
 const z=men(s,1);
 for(const u of z){const p=s.ensurePerson(u);assert(/(ovich|evich|ich)$/.test(p.patronymic||''),'no patronymic: '+p.name+' '+p.patronymic);}
 const bySquad={};for(const u of z){const p=s.ensurePerson(u);(bySquad[u.squad]??=[]).push(p.hometown);}
 for(const [k,towns] of Object.entries(bySquad)){
  const top=Math.max(...Object.values(towns.reduce((a,t)=>(a[t]=(a[t]||0)+1,a),{})));
  assert(top/towns.length>=.5,k+' is not zemlyaki: '+towns.join(', '));
 }
 assert.equal(S.patronymic('Sergei'),'Sergeyevich');assert.equal(S.patronymic('Ivan'),'Ivanovich');
 assert.equal(S.patronymic('Ilya'),'Ilyich');assert.equal(S.patronymic('Pavel'),'Pavlovich');
 /* The Fifth: a house, with what it means; some of them on the far side of the line. The Whistle: callsigns. */
 const v=battle(['legion','militia'],22);
 const fifth=men(v,0).map(u=>v.ensurePerson(u));
 for(const p of fifth){assert(/^Ca’/.test(p.house)&&p.houseMeaning&&p.name.endsWith(p.house),'a man of the Fifth with no house: '+p.name);}
 assert(fifth.some(p=>p.houseLost)&&fifth.some(p=>!p.houseLost),'every house, or none, in the Low Valley');
 const whistle=men(v,1).map(u=>v.ensurePerson(u));
 for(const p of whistle)assert(p.alias&&p.aliasMeaning,'a fighter of the Whistle with no callsign: '+p.name);
 assert.equal(new Set(whistle.map(p=>p.alias)).size,whistle.length,'two fighters with one callsign');
 /* The Establishment: posted in from the others, keeping their own names and nothing of their armies' habits. */
 const e=battle(['baseline','baseline'],23);
 const posted=men(e,0).map(u=>e.ensurePerson(u));
 assert(posted.every(p=>p.postedFrom&&!p.alias),'an exercise enemy not posted in from somewhere');
 assert(new Set(posted.map(p=>p.postedFrom)).size>=2,'the exercise enemy posted from one army only');
});

test('Ranks by their army\'s titles; the net by the army\'s callsigns; a Whistle man by his own',()=>{
 const s=battle(['legion','militia'],31);
 const lead=men(s,0).find(u=>u.rank==='SGT'),fant=men(s,0).find(u=>u.rank==='PVT');
 assert.equal(s.rankTitle(lead),'Bandierer');assert.equal(s.rankTitle(fant),'Fant');
 assert.equal(s.rankTitle(men(s,1).find(u=>u.rank==='PVT')),'Boyets');
 assert.equal(S.rankTitleFor('coalition','PVT'),'Fencible');assert.equal(S.rankTitleFor('federation','CPT'),'Kapitan');
 const q0=s.squads.find(q=>q.team===0);
 assert(s.squadCallsign(q0.key).startsWith('URSINA'),'the Fifth on the wrong net: '+s.squadCallsign(q0.key));
 const w=men(s,1)[0],p=s.ensurePerson(w);
 assert.equal(s.callsign(w),p.alias.toUpperCase(),'a Whistle man not called by his callsign');
 /* A mirror: the East on its army's second family, in red bands, and called the East. */
 const m=battle(['federation','federation'],32);
 assert(m.squadCallsign(m.squads.find(q=>q.team===1).key).startsWith('KEDR'),'the East on the West\'s net');
 assert.equal(m.sideName(1),'Zarechye (East)');
 assert.equal(m.tapeOf(1).colour,S.mirrorTape.colour,'the East in its army\'s tape');
 assert.equal(m.tapeOf(0).colour,'#eeeae0','the West lost its white tape');
 /* The enemy's sections by their own designation; this battle's formation from its army's units. */
 assert.equal(s.sectionLabel('RED 2'),'Link 2');
 const fm=s.formationOf(0);
 assert(S.armies.legion.units.regiments.includes(fm.regiment)&&/Company/.test(fm.company),'no formation: '+JSON.stringify(fm));
});

test('Ground held is marked: a man goes to the pole, takes their flag down and puts his army\'s up',()=>{
 const s=battle(['legion','federation'],41);
 const p=s.sectors[0],f=p.flag,pole=s.flagPole(p);
 assert(f&&f.state==='none','a sector flagged at the start of a district fight');
 const step=()=>{s._flagLook=0;s.stepFlags();s.time+=.5;};
 /* Held, long enough, with nobody contesting it. */
 Object.assign(p,{owner:0,control:1,contested:false});
 for(const u of s.units)if(u.team===1){u.x=170;u.y=170;}
 const u=men(s,0)[0];Object.assign(u,{x:pole.x+6,y:pole.y,suppression:0,seen:[],errand:null,manual:false,path:[]});
 for(let i=0;i<50&&f.by==null;i++)step();
 assert.equal(f.by,u.id,'nobody was sent to the pole');
 assert(u.errand&&u.errand.flag===p.id&&/flag/.test(u.intent),'the man was not sent: '+u.intent);
 u.x=pole.x;u.y=pole.y;
 for(let i=0;i<40&&f.state!=='up';i++)step();
 assert.equal(f.state,'up');assert.equal(f.team,0);assert.equal(f.faction,'legion');
 assert.equal(f.raisedBy,s.ensurePerson(u).name,'the flag was raised by nobody');
 assert(s.events.some(e=>e.title==='COLOURS'&&/The Fifth/.test(e.body)),'the flag going up was not reported');
 assert(s.ensurePerson(u).deeds.some(d=>/Raised the flag/.test(d.what)),'not on his record');
 /* Theirs now: their man takes ours down first. */
 Object.assign(p,{owner:1,control:-1,contested:false});f.heldBy=null;
 const r=men(s,1)[0];Object.assign(r,{x:pole.x,y:pole.y,suppression:0,seen:[],errand:null,manual:false,path:[]});
 for(const x of men(s,0))if(x!==r){x.x=10;x.y=10;}
 let lowered=false;
 for(let i=0;i<120&&!(f.team===1&&f.state==='up');i++){step();if(f.state==='lowering')lowered=true;}
 assert(lowered,'our flag was never taken down');
 assert(f.team===1&&f.faction==='federation'&&f.state==='up','their flag did not go up: '+JSON.stringify(f));
 /* Nobody raises a flag on an exercise. */
 const e=battle(['legion','federation'],42);e.exercise=true;e.setupFlags();
 assert(!e.sectors[0].flag||e.sectors[0].flag.state==='none');
});

test('A garrison flies its flag over the village it has held for weeks',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'urban',squads:6,mapSize:240,
  armour:'none',transport:'none',fireSupport:'mortars',mode:'skirmish',scenario:'landing',compactLayout:'beach',fires:'off',landingPrep:{},factions:['coalition','federation']};
 const s=new S(5);
 const v=s.flagsReport().find(f=>/VILLAGE/.test(f.name));
 assert(v&&v.team===1&&v.faction==='federation'&&v.state==='up','the village is not under Zarechye\'s flag: '+JSON.stringify(v));
});

test('Article Four: in the assault a man of the Fifth does not stop for a wounded friend; a fencible does',()=>{
 const care=(pair)=>{
  const s=battle(pair,51);
  const [u,v]=men(s,0).filter(x=>x.squad===men(s,0)[0].squad);
  Object.assign(v,{x:u.x+.8,y:u.y});
  s.addWound(v,'legs',.5,'test',0,null);v.vitals.bleed=Math.max(v.vitals.bleed,.01);
  u.suppression=0;u.careAt=0;u.seen=[];
  s.sectionAI??={};s.sectionAI[u.squad]=Object.assign(s.sectionAI[u.squad]||{},{phase:'assault',assault:{startMen:6,since:0,pinnedSince:null}});
  s.casualtyCare(u);
  return{treating:u.treating,errand:u.errand,v:v.id,four:s.articleFour||0};
 };
 const fifth=care(['legion','federation']);
 assert(fifth.treating==null&&!(fifth.errand&&fifth.errand.care!=null),'the Fifth stopped in the assault for a wounded man');
 assert(fifth.four>0,'Article Four was not counted');
 const compact=care(['coalition','federation']);
 assert(compact.treating===compact.v||compact.errand,'a fencible did not go to his wounded friend');
});

test('A company keeps its people\'s names on its roll, and its men their callsigns in battle',()=>{
 const c=C.newCampaign({seed:61,strength:24,own:'militia',enemy:'federation'});
 assert(c.roster.every(m=>m.alias&&m.aliasMeaning),'a Whistle roll without callsigns');
 const v=C.newCampaign({seed:62,strength:24,own:'legion',enemy:'federation'});
 assert(v.roster.every(m=>/^Ca’/.test(m.house)),'a Fifth roll without houses');
 /* The record's callsign is the man's, not the battle's draw (campaign-battle.js). */
 const rec=c.roster[0];
 const p={name:'x',alias:'WRONG'};
 for(const k of S.personExtras)if(rec[k]!==undefined)p[k]=rec[k];else delete p[k];
 assert.equal(p.alias,rec.alias);
 /* A richer way of naming takes no more of the caller's stream than a first name and a surname did. */
 let draws=0;const counted=()=>{draws++;return .37;};
 const who=N.personFor('valleys',counted,new Set());
 assert(/^Ca’/.test(who.house)&&draws===2,'naming a valley man took '+draws+' draws from the caller');
});

test('The War calls its sides by the armies\' short names',()=>{
 W.newWar({seed:71,size:'small',scale:'light',factions:['legion','militia']});
 assert.equal(W.TEAMS[0].name,'Fifth');assert.equal(W.TEAMS[1].name,'Whistle');
 W.newWar({seed:72,size:'small',scale:'light',factions:['baseline','baseline']});
 assert.equal(W.TEAMS[0].name,'Establishment West');assert.equal(W.TEAMS[1].name,'Establishment East');
});

test('The renderer and the interface have what they draw from',()=>{
 const core=fs.readFileSync(base+'gl-core.js','utf8'),world=fs.readFileSync(base+'gl-world.js','utf8'),ui=fs.readFileSync(base+'colours-ui.js','utf8');
 assert(/CAMO_GLSL/.test(core)&&/camo\(c,pat/.test(core),'no camouflage in the shaders');
 assert(/function glFlags/.test(world)&&/function drawTape/.test(world)&&/function vehicleMarks/.test(world),'no flags, tape or vehicle marks in the renderer');
 for(const k of ['coalition','federation','legion','militia'])assert(S.armies[k].camo.kind!=='plain','no pattern for '+k);
 assert(/window\.sideLabel=/.test(ui)&&/function openBook/.test(ui)&&/function showOpfor/.test(ui),'the interface is missing the book, the opposing forces or the side labels');
 const idx=fs.readFileSync(base+'index.html','utf8');
 assert(idx.indexOf('factions.js')<idx.indexOf('peoples.js')&&idx.indexOf('peoples.js')<idx.indexOf('colours.js')&&idx.indexOf('play-hub.js')<idx.indexOf('colours-ui.js'),'load order');
});

console.log(n+' passed');
