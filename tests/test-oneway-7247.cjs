/* One way 7.247 — the page watches the battle at its outlet and puts nothing on it; what a fight leaves on the ground
   is the battle's.

   Shape and direction, quick (the page's battles against the headless ones, to the bit, are test-engine-60-parity.cjs's):
     1. a watcher at the outlet sees the battle's call begin and end, cannot hand the battle anything else or take
        anything else back, and one that throws leaves the battle going; a point nobody watches carries no wrap;
     2. headless, a mine leaves its crater and a burst its scorch (a bigger burst a bigger one), and a wounded man his
        blood on the ground: they were the page's, so headless there had been none;
     3. none of the seven page files that wrapped the battle puts a method on it (three others, found when the parity
        test's scan learnt to follow other names for the battle, are listed and reviewed there), and none has a cry of
        its own. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const base=GAME+'/';
const scripts=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts.slice(0,scripts.indexOf('portraits.js')))require(base+f);
const S=CinderSim.Simulation,P=S.prototype,O=S.outlet;
let n=0;
function test(name,f){f();console.log('PASS '+name);n++;}

test('A watcher at the outlet sees the call begin and end, and cannot change what the battle is handed or returns',()=>{
 assert(O&&Array.isArray(O.points)&&O.points.includes('blast')&&O.points.includes('cryCall'),'the battle has no outlet');
 assert.throws(()=>O.watch('fire',{}),/not watched at fire/,'a point the battle does not list was watched');
 /* a point nobody watches carries no wrap of the outlet's */
 assert.notEqual(P.voiceRate&&P.voiceRate.outlet,'voiceRate');
 const was=P.cryCall;assert.notEqual(was.outlet,'cryCall','cryCall was wrapped before anyone watched it');
 S.settings={mode:'battle',mapSize:180,environment:'winter'};
 const s=new S(5);s.setAutoplay(true);
 const u=s.units.find(x=>x.alive&&!x.vehicle),c={kind:'call',L1:80};
 const seen=[];
 const w1=O.watch('cryCall',{
  before(sim,a){seen.push('before '+a[1].kind);a[1]={kind:'scream'};return 7;},             // tries to hand the battle another cry
  after(sim,a,r,tok,threw){seen.push('after '+(r===c)+' '+tok+' '+threw);}});
 const w2=O.watch('cryCall',{after(){throw new Error('a watcher that throws');}});
 assert.equal(P.cryCall.outlet,'cryCall','the first watcher put no wrap on the point');
 const warn=console.warn;let warned=0;console.warn=()=>{warned++;};
 let r;try{r=s.cryCall(u,c);}finally{console.warn=warn;}
 assert.equal(r,c,'the battle\'s result was not handed back as it came, or the battle was handed something else');
 assert.deepEqual(seen,['before call','after true 7 false'],'the watcher did not see the call begin and end: '+seen);
 assert.equal(warned,1,'a watcher that threw was not warned of once');
 O.unwatch(w1);O.unwatch(w2);
 assert.deepEqual(O.covered(),[],'a watched point is not outermost');
});

test('Headless, a mine leaves its crater, a burst its scorch (a bigger burst a bigger one), and a wounded man his blood',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['coalition','federation'],
  environment:'woodland',mode:'skirmish',mapSize:240,squads:6,armour:'none',transport:'none',fireSupport:'none',obstacles:'heavy'};
 const s=new S(11);s.setAutoplay(true);
 assert(Array.isArray(s.scorch),'headless, the battle has no list of scorches');
 for(let i=0;i<60;i++)s.step(1/30);
 const m=s.mines.find(x=>!x.gone),u=s.units.find(x=>x.alive&&x.team===0&&!x.vehicle);
 s.mineStrike(m,u,null);
 for(let i=0;i<240;i++)s.step(1/30);
 assert(s.scorch.length>=1,'the mine left no mark');
 const marks=(s.decals||[]).length;
 assert(marks>=1,'the man the mine hit left no blood on the ground');
 /* a bigger burst, a bigger scorch: 1.0 k^0.6 + 0.35 m across, k its blast scale */
 const r=k=>{const sc=s.scorch.length,x=20+k*30;s.blast({x,y:20,z:.3,blastScale:k,team:1,cosmetic:true});return s.scorch[s.scorch.length-1].r;};
 const g=r(.35),h=r(2.5);
 assert(h>g&&Math.abs(g-(Math.pow(.35,.6)+.35))<1e-9&&Math.abs(h-(Math.pow(2.5,.6)+.35))<1e-9,'the scorch is not 1.0 k^0.6 + 0.35 across: '+g+', '+h);
 console.log('  '+s.scorch.length+' scorch marks and '+marks+' of blood, headless; a grenade\'s scorch '+g.toFixed(2)+' m, a 120 mm\'s '+h.toFixed(2)+' m');
 /* the blood's stream ground-marks.js keeps for a test that loads it alone is bodies.js's, number for number */
 const own=P.bloodRandom,copy=S.groundMarksModel.bloodStream;
 assert(typeof copy==='function'&&copy!==own,'the stream for a test without bodies.js was not kept apart');
 for(const seed of [1,7,12345,0x7fffffff,4294967295])for(const o of [{operationSeed:seed},{seed},{}]){
  const a={...o},b={...o};for(let i=0;i<300;i++)assert(Object.is(own.call(a),copy.call(b)),'the blood\'s streams part at draw '+i+' of '+JSON.stringify(o));}
});

test('None of the seven page files that wrapped the battle puts a method on it, the three left are the reviewed ones, and the page has no cry of its own',()=>{
 const r=cp.spawnSync(process.execPath,[require('node:path').join(__dirname,'test-engine-60-parity.cjs')],{cwd:GAME,encoding:'utf8',env:{...process.env,ONLY:'^Every page file'}});
 assert.equal(r.status,0,'the inventory failed:\n'+(r.stdout||'')+(r.stderr||''));
 /* the scan follows every name for the battle now: what it finds is the reviewed list, which holds none of the seven */
 const src=fs.readFileSync(base+'../tests/test-engine-60-parity.cjs','utf8'),list=src.slice(src.indexOf('const PAGE_WRAPPERS={'),src.indexOf('};',src.indexOf('const PAGE_WRAPPERS={')));
 for(const f of ['sound-tap.js','gore-fx.js','impact-voice.js','voices-out.js','machines-fx.js','blast-fx.js','casualty-fx.js'])
  assert(!list.includes("'"+f+"'"),f+' is listed among the page files that put a method on the battle');
 assert(/\b3 page files put 4 methods on the battle\b/.test(r.stdout),'not the three reviewed (atlas-place, director-stream, run-on): '+r.stdout);
 const page=scripts.slice(scripts.indexOf('portraits.js'));
 const crying=page.filter(f=>/\bcryOut\s*=|vocalReaction\s*=/.test(fs.readFileSync(base+f,'utf8')));
 assert.deepEqual(crying,[],'a page file still makes a cry of its own');
});

console.log(n+' One way 7.247 checks passed');
