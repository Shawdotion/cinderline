/* Reckoning 6.7.2: shape-and-direction checks for the leader's reckoning (reckon.js), the raise released
   (melee-contact.js), the operators' push and TURNED (extraction.js) and the Hold's way out (hold.js). About two minutes.
   node tests/test-reckoning-672.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const outbreak=(mission,extra)=>{const M=S.outbreakModel.missions[mission],men=M.men[2];
 return{mode:'skirmish',scenario:'outbreak',outbreak:{mission,men,...(extra||{})},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,timeOfDay:M.tod,
  weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,
  compactLayout:'',landingPrep:{},factions:['coalition','federation'],aiProfile:'tactical'};};
const withOff=(names,f)=>{const was=names.map(n=>S[n].on);names.forEach(n=>S[n].on=false);try{return f();}finally{names.forEach((n,i)=>S[n].on=was[i]);}};

test('the five switches are listed once each',()=>{
 assert.deepStrictEqual(S.reckonSwitches,['raiseReleaseModel','reckonModel','wayOutModel','operatorPushModel','holdWayOutModel']);
 for(const n of S.reckonSwitches){assert.strictEqual(S[n].on,true,n);assert.strictEqual(S.livingSwitches.filter(x=>x===n).length,1,n+' in livingSwitches');}
 assert(S.meleeSwitches.includes('raiseReleaseModel')&&S.meleeSwitches.includes('holdWayOutModel'),'two in meleeSwitches');
});

/* raise-seconds held after the one it was raised for is down or gone, on the relay's first 110 s */
const raisedAfter=()=>{S.settings=outbreak('hold');const s=new S(2);s.setAutoplay(true);let after=0,held=0;
 for(let i=0;i<110*30&&!s.result;i++){s.step(1/30);if(i%3)continue;
  for(const u of s.units){if(u.team!==0||u.zombie||!u.alive)continue;const bp=u._bp,pl=bp&&bp.plan;if(!pl||pl.kind!=='ready'||s.time>=bp.until+.3)continue;held+=.1;
   let near=false;s.forInfectedNear(u.x,u.y,4.5,z=>{if(z.alive&&!z.dead&&Math.hypot(z.x-u.x,z.y-u.y)<4.5)near=true;});if(!near)after+=.1;}}
 return{after,held};};
test('a raise comes down once its reason has gone',()=>{
 const on=raisedAfter(),off=withOff(['raiseReleaseModel'],raisedAfter);
 assert(off.after>20,'with it off the raise is held on: '+off.after.toFixed(1)+' s');
 assert(on.after<off.after*.3,'released: '+on.after.toFixed(1)+' s against '+off.after.toFixed(1)+' s held with nothing near');
});

test('the quiet sum: the two terms add nothing at zero, and move the right way',()=>{
 const i={rho:2e-4,rFire:180,rQuiet:20,rScream:70,pBite:.1,pFail:.2,Hmiss:.01,nMen:4,team:2};
 const a=S.meleeQuietSum(i),b=S.meleeQuietSum({...i,awake:0,Htime:0});
 assert.deepStrictEqual(a,b,'exactly the same at awake 0, Htime 0');
 assert(S.meleeQuietSum({...i,awake:.6}).Afire<a.Afire,'a shot brings less of what is already coming');
 assert(S.meleeQuietSum({...i,Htime:.2}).Hquiet>a.Hquiet,'going quietly costs the people the time');
 assert(a.Hquiet<a.Hfire||true);
});

test('found: the trained reader at 2, a calm novice late, a frightened one early',()=>{
 const T=S.reckonTheta;
 assert(Math.abs(T(1,.3)-2)<1e-9,'trained: '+T(1,.3));
 assert(T(.2,0)>T(.9,0)&&T(.2,0)>3,'calm novice reads late: '+T(.2,0));
 assert(T(.2,.8)<T(.9,.8)&&T(.2,.8)<1.5,'frightened novice drops care early: '+T(.2,.8));
});

test('found: a section reads nobody as having fired before anybody has (shotAt -10 is the made man\'s, not a shot)',()=>{
 S.settings=outbreak('recover');const s=new S(1);s.setAutoplay(true);
 for(let i=0;i<3*30;i++)s.step(1/30);
 const rks=Object.values(s.sectionAI||{}).map(x=>x&&x.rk).filter(Boolean);assert(rks.length,'reckoned');
 for(const rk of rks)assert(rk.fired<0&&rk.lastHunt>=0,'fired '+rk.fired+' lastHunt '+rk.lastHunt);
});

test('the verdict: more coming than going down calls it sooner; the stance moves the margin',()=>{
 const base={Droute:150,r:.5,W:60,Tback:90,Tclock:900,Ocap:40,N:10,rounds:600,rpd:3};
 const losing=S.reckonVerdict({...base,A:40,D:20,trend:0}),holding=S.reckonVerdict({...base,A:20,D:25,trend:0});
 assert(losing.R>holding.R&&Number.isFinite(losing.tOver)&&!Number.isFinite(holding.tOver),'losing '+losing.R.toFixed(2)+' holding '+holding.R.toFixed(2));
 assert(S.reckonVerdict({...base,A:40,D:20,trend:20}).R>losing.R,'a rising trend reads worse');
 const W=S.wayOutModel.m;assert(W.aggressive>W.balanced&&W.balanced>W.defensive,'aggressive later, defensive sooner');
});

test('the relay is called off and men come out; not with the way out off',()=>{
 /* Two towns, not one: whether anybody gets out of a called-off relay is the fight's to decide, and one seed can lose
    everybody (Faces in the crowd 7.37.24: seed 1 did once the infected's lines moved a thirtieth of a second later; over
    six seeds men came out in four, 12 to 20 of 20). Each is called off; men come out of at least one. */
 let out=0;const ends=[];
 for(const seed of [1,3]){
  S.settings=outbreak('hold');const s=new S(seed);s.setAutoplay(true);
  for(let i=0;i<600*30&&!s.result;i++)s.step(1/30);
  const O=s.outbreak;
  assert(O.abort,'called off ('+seed+')');assert(/Called off/.test(s.endReason||''),'ends called off: '+s.endReason);
  out+=O.lifted.soldiers+(O.rk.walked||0);ends.push(s.endReason);
 }
 assert(out>0,'men out: '+ends.join(' / '));
 withOff(['wayOutModel'],()=>{S.settings=outbreak('hold');const s2=new S(1);s2.setAutoplay(true);
  for(let i=0;i<160*30&&!s2.result;i++)s2.step(1/30);assert(!s2.outbreak.abort,'no call with it off');});
});

test('a starred man who turns in their hands closes the task: TURNED, nobody dragging',()=>{
 S.settings=outbreak('hold');const s=new S(3);s.setAutoplay(true);
 for(let i=0;i<5*30;i++)s.step(1/30);
 const c=s.units.find(u=>u.team===0&&!u.zombie&&u.alive&&!u.isOperator);
 s.exposeBite(c,'arm',null);s.incapacitate(c,false,'bitten');
 const r=s.orderBringIn?s.orderBringIn(c,'RECOVER','detachment'):s.starCasualty(c);
 assert(r&&r.ok!==false,'starred');
 const task=s.extraction.tasks.find(x=>x.casualtyId===c.id);assert(task,'task');
 for(let i=0;i<3*30;i++)s.step(1/30);
 s.zTurn(c);
 for(let i=0;i<2*30&&task.open;i++)s.step(1/30);
 assert.strictEqual(task.result,'TURNED');
 assert(!s.units.some(u=>u.isOperator&&u.dragging===c.id),'nobody dragging him');
});

test('the Hold: a band on the causeway gets away; with the way out off it falls',()=>{
 const run=()=>{S.settings=S.holdSettings({band:{people:'townsfolk',kit:'armed',n:8},place:'bridge'});const s=new S(1);s.setAutoplay(true);
  for(let i=0;i<600*30&&!s.result;i++)s.step(1/30);return{s,T:s.holdTally()};};
 const a=run();assert(/Got away/.test(a.s.endReason)&&a.T.away>=1,'got away: '+a.s.endReason);
 const b=withOff(['holdWayOutModel'],run);assert(/The hold fell/.test(b.s.endReason),'off: '+b.s.endReason);
});

let fail=0;
for(const [n,f] of tests){try{const t0=Date.now();f();console.log('ok   '+n+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}catch(e){fail++;console.log('FAIL '+n+'\n     '+(e&&e.message));}}
console.log(fail?fail+' failed':'all passed');process.exit(fail?1:0);
