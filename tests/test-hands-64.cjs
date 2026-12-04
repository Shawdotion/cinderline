/* Hands 6.4, "Quiet killing" (melee M1a released; UPDATE-HANDS-M1A.md). The integrator's few checks, of the joins made at
   the merge (the builders' own tests hold the models):
   - the edition, the README's top entry and the record, and the four switches listed and in S.livingSwitches;
   - one ground: what C's struggle drops and what a man drops as he goes down lie in one list, once, and a man picks it up;
   - retention is the mind's: a calm trained soldier works the drill on a grabbed rifle, the same man terrified pulls back;
     a calm officer clamps a snatched duty holster, a frightened one does not get there;
   - a placed blow to the head is out or not by its mechanism (seam 1's ko), drawing nothing from the injury stream.
   node tests/test-hands-64.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
const order=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,D=CinderDMath;
const tests=[];const test=(name,f)=>tests.push([name,f]);

function lab(seed){
 S.settings={mode:'survival',mapSize:180,environment:'summer'};
 const s=new S(seed);s.setAutoplay(true);s.modeState.nextWave=1e9;s.hordeTuning={trickleAt:1e9,startedAt:0};
 for(const u of s.units)if(!u.zombie){u.think=1e9;u.roe='hold';u.roeOrder='hold';u.path=[];}
 s.step(1/30);return s;
}
const s=lab(5),men=s.units.filter(u=>u.team===0&&u.alive&&!u.zombie);
function openSpot(){for(let x=20;x<160;x+=3)for(let y=20;y<160;y+=3){let ok=true;for(let dx=-4;dx<=4&&ok;dx++)for(let dy=-4;dy<=4&&ok;dy++)if(s.blocked(x+dx,y+dy,.4))ok=false;if(ok)return{x,y};}throw new Error('no open ground');}
const O=openSpot();
function place(u,x,y,a){u.x=x;u.y=y;u.angle=a||0;u.path=[];u.posture='stand';u._vx=0;u._vy=0;delete u.mbal;if(s.menMoved)s.menMoved(u);}
men.forEach((u,i)=>place(u,O.x-60+i*.01,O.y-60+i*1.5));
function zAt(u,d){const z=s.zRaise({x:u.x+d,y:u.y},'walker','IDLE');z.angle=Math.PI;z.think=1e9;s.zBody(z);return z;}
const calmTrained=u=>{u.person=u.person||{};u.person.cqc={strikes:.4,grappling:.45,edged:.3,stick:.35,bayonet:.35,reading:.4};u.person.traits=Object.assign(u.person.traits||{},{composure:.5});u.suppression=0;};

test('Edition 6.4, and the four melee switches listed and living',()=>{
 assert.match(fs.readFileSync(base+'edition.js','utf8'),/const EDITION='6\.4';/);
 assert.deepEqual(S.meleeSwitches,['menBalanceModel','meleeModel','meleeSoundModel','meleePoseModel']);
 for(const n of S.meleeSwitches){assert(S.livingSwitches.includes(n),n+' in S.livingSwitches');assert.equal(S[n].on,true,n+' on');}
 if(!fs.existsSync(base+'../notes/EDITIONS.md'))return;   // the development notes: a published copy has none
 const readme=fs.readFileSync(base+'../notes/EDITIONS.md','utf8');
 assert(readme.split(/\r?\n/)[0].startsWith('# Current update: Hands 6.4'),'the README\'s top entry');
 assert(/^# Previous update: Neighbourhood 6\.3\.4/m.test(readme),'6.3.4 the previous entry');
 const rec=fs.readFileSync(base+'../notes/updates/UPDATE-HANDS-M1A.md','utf8');
 for(const n of S.meleeSwitches)assert(rec.includes('`'+n+'`'),'the record names '+n);
});

test('One ground: dropped once where he fell, in the list the struggle keeps, and picked up from it',()=>{
 const u=men[0],v=men[1];place(u,O.x,O.y);place(v,O.x+1,O.y);
 const before=s.meleeDropped().length;
 u.meleeObj='hatchet';s.incapacitate(u,false,'test');
 const G=s.meleeDropped();
 assert.equal(G.length,before+1,'one thing on the ground');
 const it=G[G.length-1];
 assert.equal(it.key,'hatchet');assert(Math.abs(it.x-O.x)<1e-9&&Math.abs(it.y-O.y)<1e-9,'where he fell');
 /* a knife already fallen from a cut hand is not dropped again when he goes down */
 const w=men[2];place(w,O.x+3,O.y);w.meleeObj='kitchenknife';w._mfLost={key:'kitchenknife',t:s.time,x:w.x,y:w.y,why:'hand'};
 s.incapacitate(w,false,'test');
 assert.equal(s.meleeDropped().length,before+1,'nothing more');
 assert(s.meleePickUp(v,it),'picked up');
 assert.equal(v.meleeObj,'hatchet');assert.equal(s.meleeDropped().length,before,'gone from the ground');
});

test('Retention is the mind\'s: the drill when calm, a tug when terrified; the clamp at the holster likewise',()=>{
 const pick=k=>men.filter(u=>u.alive&&!u.incapacitated)[k];
 const grab=(u,scared)=>{place(u,O.x+10+(scared?5:0),O.y+8);calmTrained(u);if(scared)u.suppression=1;u._grAct=null;
  const z=zAt(u,.7);const W=s.weaponGrab(z,u,'muzzle');assert(W,'it has the muzzle');return u._grAct&&u._grAct.kind;};
 assert.equal(grab(pick(0),false),'retain','calm and trained: steps in and turns it');
 assert.notEqual(grab(pick(1),true),'retain','the same training, terrified: no drill');
 const cop=pick(2),scared=pick(3);
 for(const [u,sc] of [[cop,false],[scared,true]]){
  place(u,O.x+20+(sc?4:0),O.y+12);u.police=true;calmTrained(u);if(sc)u.suppression=1;
  const z=zAt(u,.6),W=s.holsterSnatch(z,u);
  assert.equal(W&&W.holster,'duty3','an officer\'s duty Level III');
  if(sc)assert(W.clampAt==null,'frightened, his hand does not go to it');else assert(W.clampAt>s.time,'calm, he clamps it');
  u.police=false;
 }
});

test('A placed blow to the head is out or not by its mechanism, and draws nothing from the injury stream',()=>{
 const u=men.filter(m=>m.alive&&!m.incapacitated)[0];place(u,O.x-20,O.y-20);
 let draws=0;const ir=s.injuryRandom;s.injuryRandom=function(){draws++;return ir.apply(this,arguments);};
 const I=s.injuryOf(u),out=()=>!!(I.out&&I.out.until>s.time);
 s._woundCtx={ko:false};s.headStruck(u,I,null,.5,'blunt',700,true);s._woundCtx=null;
 assert(!out(),'a hard blow, but the head barely turned: not out');assert.equal(draws,0,'no draw for whether');
 s._woundCtx={ko:true};s.headStruck(u,I,null,.1,'blunt',120,true);s._woundCtx=null;
 s.injuryRandom=ir;
 assert(out(),'a light blow that turned the head fast: out (for as long as injuries.js says)');
});

let pass=0;
for(const [name,f] of tests){const t0=Date.now();try{f();pass++;console.log('ok  ',name,'('+(Date.now()-t0)+' ms)');}catch(e){console.log('FAIL',name,'\n    ',e.message);process.exitCode=1;}}
console.log(pass+' of '+tests.length+' passed');
