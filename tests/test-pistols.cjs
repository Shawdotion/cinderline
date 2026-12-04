/* Living 2 (pistols) — the handguns (pistols.js). Shape and direction, not golden numbers: every gun of the catalogue
   loads with figures in its class's band and a report that renders; recoil and splits order as the physics says (the
   pocket .380 the snappiest for its mass, the .45 and the .357 slower back on target than a full-size 9 mm, a full-size
   9 mm the fastest of the service guns); a revolver reloads slower than a magazine pistol, slower still a round at a
   time; the issue by era and country picks the right gun, and a 1944 landing's two sides carry theirs; the town's mix
   sums to one; off, the M9 and the Glock 17 duty pistol as before. A few seconds. node tests/test-pistols.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,W=S.weaponProfiles,PM=S.pistolsModel,CAT=S.pistolCatalogue,G=CinderGunAudio;
let n=0;const tests=[];const test=(name,f)=>tests.push([name,f]);
const sandbox=seed=>{S.settings={mode:'sandbox',mapSize:180,environment:'barren',timeOfDay:'day'};return new S(seed);};

test('The switch is a living switch, on; the catalogue has the guns asked for',()=>{
 assert(S.livingSwitches.includes('pistolsModel'));assert.equal(PM.on,true);
 for(const id of ['beretta92','m1911a1','colt1911','g17','g19','m17','m18','mp9','sw10','sw686','lcp','p38','p08','webley6','tt33','makarov'])assert(CAT[id]&&W[id],id);
});

test('Every gun loads with sane figures and a report of its own that renders',()=>{
 for(const id in CAT){
  const w=W[id],p=w.pistol,band=(v,a,b,what)=>assert(v>=a&&v<=b,id+' '+what+' '+v);
  band(w.magazine,6,17,'capacity');band(w.speed,150,460,'m/s');band(w.mass,.002,.02,'kg bullet');band(p.energy,100,900,'J');
  band(w.spread,1.5,4.5,'spread');band(w.pause,.3,.8,'pause');band(w.aim,.2,.35,'aim');band(w.reload,2,8,'reload');
  band(p.recoilSpeed,1,6,'recoil m/s');band(p.split,.15,.6,'split');band(p.db,145,160,'dB');band(w.drag,.0008,.0025,'drag');
  assert.equal(w.cyclic,null,id+' fires a round a pull');assert.equal(w.report,'pistol');
  assert.equal(S.soundLevelModel.peaks[w.sound],p.db,id+' is heard at its level');
  const b=G.renderShot(w.sound,{sampleRate:48000,seed:1});
  assert(b.every(Number.isFinite)&&G.dsp.peak(b)>.5,id+' report renders');
 }
 /* The catalogue Beretta's report is the M9's preset (gunaudio.js's anchor), sample for sample. */
 const a=G.renderShot('p_beretta92',{sampleRate:48000,seed:3}),m=G.renderShot('m9_9mm',{sampleRate:48000,seed:3});
 assert.deepEqual(Array.from(a.subarray(0,400)),Array.from(m.subarray(0,400)));
 /* A .357 from 4 in louder and brighter-flashed than a 9 mm, a .45 lower in its blast band, a .380 quieter. */
 const P=G.PRESETS;
 assert(W.sw686.pistol.db>W.beretta92.pistol.db&&W.sw686.flashScale>2*W.beretta92.flashScale);
 assert(P.p_m1911a1.body.f<P.p_beretta92.body.f&&P.p_m1911a1.body.tau>P.p_beretta92.body.tau,'the .45 is the lower, slower boom');
 assert(W.lcp.pistol.db<W.beretta92.pistol.db&&P.p_sw686.gap&&!P.p_beretta92.gap,'a .380 pops; a revolver has its cylinder gap');
 assert(W.m1911a1.speed<343&&W.beretta92.speed>343,'the .45 is subsonic, the 9 mm is not');
});

test('Recoil and splits order as the physics says',()=>{
 const P=id=>W[id].pistol;
 const snap=Object.keys(CAT).sort((a,b)=>P(b).recoilSpeed-P(a).recoilSpeed)[0];
 assert.equal(snap,'lcp','the pocket .380 the snappiest for its mass');
 for(const nine of ['beretta92','g17','m17','p320','mp9','hipower']){
  for(const big of ['m1911a1','colt1911','sw686'])assert(P(big).recover>P(nine).recover,big+' slower back on target than '+nine);
 }
 assert(P('sw686').recover>P('m1911a1').recover&&P('sw686').split>P('m1911a1').split,'the .357 slower than the .45');
 const service=['beretta92','g17','m17','p320','mp9','hipower','m1911a1','colt1911','g22','sw10','sw686','lcp','p365','g2c','g19','m18'];
 const fastest=service.sort((a,b)=>P(a).split-P(b).split)[0];
 assert(['beretta92','g17','m17','p320','mp9','hipower'].includes(fastest),'a full-size 9 mm the fastest: '+fastest);
 assert(W.lcp.spread>1.6*W.g17.spread,'the pocket gun is hard to shoot well');
 assert(P('beretta92').daFactor>1.2&&P('g17').daFactor===1,'a DA/SA gun\'s first pull is the wide one');
 /* In a man's hands: a quick pair is a split apart, and the next pull waits for the look. */
 const s=sandbox(11);
 let e=s.sandboxApply({kind:'RIFLE',x:60,y:60,team:0,behavior:'hold'});assert(!e,e);
 e=s.sandboxApply({kind:'RIFLE',x:68,y:60,team:1,behavior:'hold'});assert(!e,e);
 const me=s.units.find(u=>u.team===0),him=s.units.find(u=>u.team===1);
 me.rounds=0;me.reserveRounds=0;me.magazines=[];
 him.rounds=0;him.reserveRounds=0;him.magazines=[];him.sidearm=null;him.noFirearm=true;him.armour=null;
 /* (Hands 6.7.2: the pistol in his hand before the clock starts, so the pair measured is the pistol's split, not the
    draw: drawn as an act it came after the target had gone to ground.) */
 s.switchWeapon(me,'secondary');
 const shots=[];let last=0,gun=null;
 for(let i=0;i<300&&shots.length<4;i++){s.step(1/30);if(s.stats.shots>last){shots.push(s.time);last=s.stats.shots;gun=gun||me.weaponId;}}
 assert(gun===s.pistolIssue(me)&&W[gun].pistol,'he fought on his own army\'s pistol: '+gun);
 assert(shots.length>=2&&shots[1]-shots[0]<.5,'a quick pair: '+shots.map(t=>t.toFixed(2)).join(' '));
});

test('A revolver reloads slower than a magazine pistol, and slower still a round at a time',()=>{
 const reloadTime=(id,pouch)=>{
  const s=sandbox(5);s.sandboxApply({kind:'RIFLE',x:60,y:60,team:0,behavior:'hold'});
  const u=s.units[0],w=W[id];
  Object.assign(u,{weapon:'PISTOL',weaponId:id,rounds:0,magazines:pouch||s.pistolPouch(w),spareMagazines:[],activeSlot:'secondary'});
  s.syncReserve(u);s.reloadWeapon(u);const t=u.reloadUntil-s.time;s.handsFinish&&s.handsFinish(u);return{t,rounds:u.rounds,left:u.reserveRounds};
 };
 const mag=reloadTime('beretta92'),sl=reloadTime('sw686'),loose=reloadTime('sw10',[{rounds:12,size:12,loose:true}]);
 assert.equal(mag.rounds,15);assert.equal(sl.rounds,6);assert.equal(sl.left,6);assert.equal(loose.rounds,6);assert.equal(loose.left,6);
 assert(sl.t>mag.t*1.4,'speedloader '+sl.t.toFixed(2)+' s vs magazine '+mag.t.toFixed(2));
 assert(loose.t>sl.t*1.5,'loose '+loose.t.toFixed(2)+' s vs speedloader '+sl.t.toFixed(2));
});

test('The issue by era and country picks the right gun; a 1944 landing carries it; off, the M9',()=>{
 const one=(c,y)=>S.pistolIssueFor(c,y).map(([id])=>id).sort().join(',');
 assert.equal(one('us',1944),'m1911a1');assert.equal(one('us',1990),'beretta92');assert.equal(one('us',2020),'m17,m18');
 assert.equal(one('germany',1944),'p08,p38');assert.equal(one('ussr',1944),'tt33');assert.equal(one('ussr',1970),'makarov');
 assert.equal(one('britain',1944),'enfield2,webley6');assert.equal(one('britain',1990),'hipower');assert.equal(one('britain',2020),'g17');
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['coalition','federation'],
  environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',fireSupport:'mortars',squads:4,
  landingScale:'company',landingPrep:{},landingDoctrine:'neptune'};
 const s=new S(3),men=s.units.filter(u=>!u.zombie&&!u.vehicle&&u.sidearm);
 const by=t=>[...new Set(men.filter(u=>u.team===t).map(u=>u.sidearm.weaponId))].sort().join(',');
 assert.equal(by(0),'m1911a1','the Americans carry the M1911A1');assert(/p38|p08/.test(by(1))&&!/m9|beretta/.test(by(1)),'the Germans carry P38s and P08s: '+by(1));
 for(const u of men)assert.equal(u.sidearm.magazines.reduce((a,m)=>a+m.rounds,0),u.sidearm.reserveRounds,'his pouch is his reserve');
 PM.on=false;
 try{const t=sandbox(2);t.sandboxApply({kind:'RIFLE',x:60,y:60,team:0,behavior:'hold'});assert.equal(t.units[0].sidearm.weaponId,'m9');assert.equal(t.policeDutyPistol(),'glock17');}
 finally{PM.on=true;}
});

test('The town\'s handguns: the mix sums to one, of guns in the catalogue, and draws as it says',()=>{
 const sum=PM.civil.reduce((a,[,s])=>a+s,0);assert(Math.abs(sum-1)<1e-9,'sums to '+sum);
 for(const [id] of PM.civil)assert(CAT[id],id);
 const count={};for(let pid=0;pid<20000;pid++){const id=S.civHandgunMix(77,pid);count[id]=(count[id]||0)+1;}
 for(const [id,share] of PM.civil)assert(Math.abs(count[id]/20000-share)<.012,id+' '+count[id]/20000+' vs '+share);
 assert.equal(S.civHandgunMix(77,5),S.civHandgunMix(77,5));
 const dept=new Set();for(let seed=1;seed<60;seed++){const s=Object.create(S.prototype);s.operationSeed=seed;dept.add(s.policeDutyPistol());}
 assert(dept.has('g17')&&[...dept].every(id=>PM.police.some(([p])=>p===id)),'the department carries one of its duty pistols');
});

(async()=>{for(const [name,f] of tests){const t0=Date.now();await f();n++;console.log('PASS '+name+' ('+(Date.now()-t0)+' ms)');}console.log(n+' passed');})()
 .catch(e=>{console.error(e);process.exit(1);});
