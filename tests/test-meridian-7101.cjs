/* Meridian 7.10.1 (UPDATE-MERIDIAN-7101.md): the company and its issue (plates, goggles, a radio each, suppressors on the
   rifle roles, tourniquets, role loads the legs read), names from coherent homes, the radio net, the contract read from
   received SITREPs only, mirror matches and The War, and the ledger that reads without spending. Thirteen checks.
   node tests/test-meridian-7101.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,file] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){
 if(file==='portraits.js')break;
 require('../game/'+file);
}
const S=CinderSim.Simulation;
function battle(pair=['meridian','federation'],seed=31,extra={}){
 S.settings={mode:'skirmish',aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:3,mapSize:180,district:'classic',armour:'none',fireSupport:'none',fires:'off',drones:0,factions:pair,...extra};
 return new S(seed);
}
const men=(s,t)=>s.units.filter(u=>u.team===t&&!u.vehicle&&!u.zombie&&!u.editorRemoved&&!u.droneCrew);
function run(s,seconds){for(let i=0;i<seconds*30&&!s.result;i++)s.step(1/30);}
function reports(s,loss=0,ammo=1){
 const co=s.companyNode(0);co.readiness={};
 for(const [key,n] of Object.entries(s._contractEstablishment[0]))co.readiness[key]={time:s.time,men:n*(1-loss),ammo};
 return co;
}
module.exports={S,battle,men,run};
if(require.main===module){
 let n=0;function test(name,fn){fn();console.log('PASS '+name);n++;}
 test('A selectable faction has its complete identity, naming pool, ranks and unique flag',()=>{
  assert(S.factionList().some(f=>f.key==='meridian'));
  for(const key of S.factionOrder){assert(S.armies[key]);assert(S.factionPools[S.factions[key].culture]);}
  const a=S.armies.meridian;assert(a.history.length>=3);assert.equal(a.flag.kind,'meridian');
  assert.equal(new Set(S.armyOrder.map(k=>S.armies[k].flag.kind)).size,S.armyOrder.length);
  for(const rank of ['PVT','CPL','SGT','LT','CPT'])assert(a.ranks[rank].title);
 });
 test('Every contractor is issued finite protection, goggles, a radio and the correct role load',()=>{
  const s=battle(),K=S.factions.meridian.kit;
  assert(men(s,0).length>10);
  for(const u of men(s,0)){
   assert.equal(u.faction,'meridian');assert(u.armour.plate&&u.armour.soft&&u.armour.helmet);
   assert.equal(u.armour.plate.limit,4300);assert(u.nightSight&&u.radio);
   /* (The load 7.209) his load is what his outfit weighs (outfit.ts S.outfitKg), the company's estimate kept on his record */
   assert.equal(s.locoLoad(u),S.outfitKg(u,s));assert.equal(u.issuedLoadKg,K.loads[u.weapon]);assert.equal(u.kit.tq,3);
   if(u.weapon==='MEDIC')assert(u.medical>=10);
   assert.equal(!!u.suppressor,K.suppressed.includes(u.weapon));
  }
 });
 test('Issue is idempotent: it cannot refill used tourniquets or a flat radio',()=>{
  const s=battle(),u=men(s,0)[0];u.kit.tq=1;u.radioBattery=.03;s.issueKit(u);
  assert.equal(u.kit.tq,1);assert.equal(u.radioBattery,.03);
 });
 test('Suppressors reduce the actual report; machine guns retain their full signature',()=>{
  const s=battle(),u=men(s,0).find(u=>u.weapon==='RIFLE'),mg=men(s,0).find(u=>u.weapon==='MG');
  const quiet=s.weaponSpec(u).quiet;u.suppressor=false;const loud=s.weaponSpec(u).quiet||1;
  assert(quiet<loud);assert(!mg.suppressor);assert(!s.weaponSpec(mg).suppressed);
 });
 test('A contractor carries more mass than a matching generic role',()=>{
  const s=battle(),u=men(s,0).find(u=>u.weapon==='RIFLE');
  assert(s.locoLoad(u)>S.locomotionModel.load.RIFLE);
  assert(Math.abs(s.locoMass(u)-s.locoLoad(u)-s.bodyOf(u).mass)<1e-9);
 });
 test('Names retain coherent origins and experienced people retain individual differences',()=>{
  const s=battle(),people=men(s,0).map(u=>s.ensurePerson(u));
  assert(people.every(p=>p.people==='contractors'&&p.postedFrom&&p.name&&!p.name.includes('undefined')));
  assert(new Set(people.map(p=>p.name)).size===people.length);
  assert(new Set(people.map(p=>p.training)).size>3);
 });
 test('The commander cannot read silent casualties or silent ammunition',()=>{
  const s=battle();s.time=40;s.companyNode(0).readiness={};
  for(const u of men(s,0)){u.dead=true;u.rounds=0;u.reserveRounds=0;}
  const r=s.contractReadiness(0);assert.equal(r.clause,'check');assert.equal(r.coverage,0);assert.equal(r.loss,0);
 });
 test('Fresh received losses and ammunition activate separate contract clauses',()=>{
  const s=battle();s.time=40;
  reports(s,.3,1);assert.equal(s.contractReadiness(0).clause,'withdraw');assert.equal(s.commanderStance(0).key,'withdraw');
  reports(s,0,.15);assert.equal(s.contractReadiness(0).clause,'resupply');assert.equal(s.commanderStance(0).key,'defensive');
  reports(s,0,.8);assert.equal(s.contractReadiness(0).clause,'within');
 });
 test('Reports expire; a minority of reporting teams cannot abort the whole company',()=>{
  const s=battle();s.time=40;const co=reports(s,.5,0);
  s.time+=25;assert.equal(s.contractReadiness(0).clause,'check');
  co.readiness={};const [key,count]=Object.entries(s._contractEstablishment[0])[0];co.readiness[key]={time:s.time,men:0,ammo:0};
  assert(s.contractReadiness(0).coverage<.5);assert.equal(s.contractReadiness(0).clause,'check');
 });
 test('The live company net supplies the contract picture through ordinary messages',()=>{
  const s=battle();run(s,14);const r=s.contractReadiness(0);
  assert(r.reports>0);assert(r.coverage>0);assert(r.coverage<=1);
  assert(s.units.every(u=>Number.isFinite(u.x)&&Number.isFinite(u.y)));
 });
 test('A personal radio still fails beyond range and with a flat battery',()=>{
  const s=battle(),[a,b]=men(s,0);a.x=10;a.y=10;b.x=40;b.y=10;
  assert.equal(s.radioLink(a,b).kind,'radio');b.radioBattery=0;assert.equal(s.radioLink(a,b),null);
  /* (The sky wave 7.41: beyond range is the old 600 m rule's, with radio-net.ts off: a man 1,200 m off on a map of 180 m
     is off the map, and the radio model's own reach is test-wave-741.cjs's to check) */
  const M=S.radioLinkModel,was=M&&M.on;if(M)M.on=false;
  b.radioBattery=1;b.x=1200;assert.equal(s.radioLink(a,b),null);
  if(M)M.on=was;
 });
 test('Mirror matches, either side, campaign names and war doctrine accept Meridian',()=>{
  const s=battle(['meridian','meridian']);assert(s.isMirror());assert.notEqual(s.callFamily(0),s.callFamily(1));
  assert.equal(s.army(1).key,'meridian');assert(s.sideName(1).includes('East'));
  const war=CinderWar.newWar({seed:31,factions:['meridian','federation']});assert.equal(war.factions[0],'meridian');
 });
 test('Equipment reporting is read-only and a repeated seed repeats the fight',()=>{
  const a=battle(),before=a.seed;const u=men(a,0)[0];u.kit.tq=0;
  a.factionEquipmentReport(0);a.factionEquipmentReport(0);assert.equal(u.kit.tq,0);assert.equal(a.seed,before);
  const b=battle(),c=battle();run(b,8);run(c,8);
  assert.deepEqual(b.units.map(u=>[u.id,u.x,u.y,u.hp,u.rounds]),c.units.map(u=>[u.id,u.x,u.y,u.hp,u.rounds]));
 });
 console.log(n+' Meridian checks passed.');
}
