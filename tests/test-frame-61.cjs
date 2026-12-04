/* Weight 6.1 — the frame (stage F0): shared infrastructure that changes no battle.

   What is checked, in one process (the digest proofs against the 6.0 tree are the harness's, UPDATE-FRAME-61.md):
   - the load slots of Appendix A, and the chain walk: step-frame.js is the last file of the battle and its step the
     outermost link; each seam is set by the file it was cut from (and by men-index.js where the index answers it);
   - the step frame: inStep for the whole step, the prologue and epilogue in the declared order, placements stamped;
   - the reserved fields are a new man's own;
   - the men index: the same battle with it and without; over heavy fire every answer holds every man it must (the
     shadow, against every man), no man moves further than `pad` from his square (Δ), and no body box reaches
     further than `bodyReach`; the crowding pass with every pair checked;
   - the route scratch: every search of a battle answered with whole-map scratch and with pages, the same route; the
     options (budget, box, keep) and lastSearchCell;
   - the fixtures registry against the objects every step;
   - the segment ring is written and read by no battle file; the page's files write no posture.
   Wall time about a minute. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=GAME;
const W=require('./chain-walk.cjs').walk(base);
const S=CinderSim.Simulation,P=S.prototype,MEN=S.menIndexModel,SCRATCH=S.routeScratchModel,FIX=S.fixtureModel;
let n=0;const t0=Date.now();
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;const a=Date.now();f();n++;console.log('PASS '+name+'  ('+((Date.now()-a)/1000).toFixed(1)+' s)');}
const tac={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation']};
const CASES={
 landing:{...tac,environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',fireSupport:'mortars',squads:6,landingScale:'company',landingPrep:{}},
 battle360:{mode:'battle',mapSize:360,environment:'winter'},
 sk360:{...tac,environment:'woodland',mode:'skirmish',mapSize:360,squads:12,armour:'auto',transport:'seeded',fireSupport:'combined'},
 survival:{mode:'survival',mapSize:180,environment:'winter'}
};
function battle(c,seed){S.settings=JSON.parse(JSON.stringify(CASES[c]));const s=new S(seed);s.setAutoplay(true);return s;}
const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
function digest(s){
 let h=0x811c9dc5;const U=v=>{h^=v;h=Math.imul(h,16777619)>>>0;};
 const N=v=>{if(typeof v!=='number'){Sx(String(v));return;}f64[0]=v;U(u32[0]);U(u32[1]);};const Sx=v=>{const t=String(v);for(let i=0;i<t.length;i++)U(t.charCodeAt(i));U(0x7f);};
 for(const u of s.units){N(u.x);N(u.y);N(u.hp);N(u.facing);N(u.head);N(u.fatigue);N(u.suppression);Sx(u.alive);Sx(u.posture);Sx(u.intent);Sx(u.aimTarget);}
 for(const v of s.vehicles||[]){N(v.x);N(v.y);N(v.angle);N(v.hp);}
 for(const o of s.objects)N(o.hp);N(s.projectiles.length);N(s.units.length);
 return h.toString(16);
}
function fight(s,secs,every,each){const out=[];const steps=Math.round(secs*30);for(let i=0;i<steps&&!s.result;i++){s.step(1/30);if(each)each(s,i);if(every&&i%every===every-1)out.push(digest(s));}return out.join(' ');}

test('load slots: every 6.1 file sits where Appendix A puts it',()=>{
 const all=[...fs.readFileSync(path.join(base,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 const after=(f,g)=>assert.equal(all[all.indexOf(f)-1],g,f+' comes after '+g);
 after('acoustics.js','soldier-shape.js');after('men-index.js','operations.js');after('fixtures.js','men-index.js');
 after('body.js','senses.js');after('body-clock.js','malfunctions.js');after('effort.js','body-clock.js');
 after('locomotion.js','battle-scale.js');/* 6.4: men's balance between them, wrapping the posture body (melee.md §15.6) */after('men-balance.js','locomotion.js');after('routes-pull.js','men-balance.js');assert.equal(all[all.indexOf('routes-pull.js')+1],'minds.js');
 after('hearing.js','minds.js');
 /* The step frame is the last file to wrap the step before portraits.js; a file between them wraps none (7.2: ops-board.js,
    the board the battle answers and never steps). */
 {const sf=all.indexOf('step-frame.js'),pt=all.indexOf('portraits.js');assert.ok(sf>=0&&sf<pt,'step-frame.js before portraits.js');
  for(const f of all.slice(sf+1,pt))assert.ok(!/P\.step\s*=/.test(fs.readFileSync(path.join(base,f),'utf8')),f+' between the step frame and portraits.js wraps no step');}
 /* 6.7.2-6.7.3 (fixed in 6.7.5): reckon.js sits between shore-defence.js and the seal, and hands.js and kit.js between
    the seal and the step frame (the outermost wrappers of switchWeapon, reloadWeapon and the throw). What the slots
    keep is the rule, not the neighbours: the seal is the last file to wrap setup, the step frame the last before
    portraits.js. */
 {const i=f=>all.indexOf(f),sd=i('shore-defence.js'),ss=i('seat-seal.js'),sf=i('step-frame.js');
  assert.ok(sd>=0&&sd<ss&&ss<sf,'shore-defence.js, seat-seal.js, step-frame.js in that order');
  for(const f of all.slice(ss+1,sf))assert.ok(!/P\.setup\s*=/.test(fs.readFileSync(path.join(base,f),'utf8')),f+' after the seal wraps no setup');}
 for(const f of ['acoustics.js','body.js','body-clock.js','effort.js','locomotion.js','routes-pull.js','hearing.js'])assert.ok(fs.existsSync(path.join(base,f)),f+' exists');
});

test('chain walk: step-frame.js is the last file of the battle to wrap the step, and its step the outermost link',()=>{
 /* (7.2: ops-board.js comes after it, a board the battle answers, wrapping nothing; 7.9.6: post.js, the post's orders,
    the same. Each name either sets is its own, so neither can be a link in anybody's chain.) */
 const sf=W.files.indexOf('step-frame.js'),late=['ops-board.js','post.js'];
 /* (The airbase 7.23 on: towbar.js, airbase.js and the later files load after the step frame and wrap methods the step
    calls, airbase.js updateAircraft first; the rule is the load slots': none of them wraps the step) */
 assert.ok(sf>=0,'step-frame.js is loaded');
 for(const f of W.files.slice(sf+1))assert.ok(!W.by(f).includes('step'),f+' after step-frame.js wraps the step');
 for(const f of late)for(const n of W.by(f))assert.equal(W.links(n).length,1,n+' is wrapped after step-frame.js: '+W.links(n).join(' > '));
 const step=W.links('step');
 assert.equal(step.at(-1),'step-frame.js');
 assert.equal(step[0],'sim.js');
 assert.ok(step.length>80,'every file that wraps the step is a link ('+step.length+')');
 console.log('  step: '+step.length+' links, '+step.slice(-4).join(' > '));
});

test('seams: each is set by the file it was cut from (and the men index where it answers it)',()=>{
 const want={moveMan:['sim.js'],effortStep:['sim.js'],laySolution:['sim.js'],friendlyInLine:['sim.js','men-index.js'],
  shotGate:['senses.js'],swingFactor:['senses.js'],gaitFactor:['senses.js'],soundBearing:['senses.js'],blastHeard:['senses.js'],noiseStep:['senses.js'],
  noProgressCheck:['operations.js'],crowdPass:['operations.js','men-index.js'],lastSearchCell:['operations.js'],
  crackPass:['ballistics.js'],chargeRadios:['ai-net.js'],serviceRadios:['fieldcraft.js'],markPlaced:['step-frame.js'],
  menNear:['men-index.js'],menAlong:['men-index.js'],menInCell2:['men-index.js'],menMoved:['men-index.js'],menIndexStale:['men-index.js'],
  fixtureList:['fixtures.js']};
 /* ...and after those, only by a 6.1 stream's own file, as Appendix B has the streams override the seams (Move M1 is the
    first: moveMan and gaitFactor from locomotion.js) */
 const STREAM=new Set(['locomotion.js','routes-pull.js','body.js','body-clock.js','effort.js','hearing.js','acoustics.js']);
 /* ...and the later models named here, each over the seam it owns a part of: 6.3.3's Traverse (traverse.js) carries a
    man over what he is crossing in place of his stride, and holds his no-progress clock while he is on it; the town's
    stuck walk (town-lod.js, S.walkStuckModel) routes a townsperson by his own plan. Steel 6.6's breath
    (melee-steel.js, S.meleeBreathModel) denies a man still in a fight the standing rest effortStep gives back:
    a man trading blows is not resting because his feet have stopped. The Foundry 7.0.20's frames, each only for a
    frame: a Hound's steps and its route fit its 1.7 m hull, not a man's 0.3 m (machines.js moveMan, pathTo); its
    turret, not its trunk, decides whether its gun is on (machines-arms.js shotGate); and going costs a frame nothing it
    notices (machines-mind.js effortStep). */
 /* (and since: The lines 7.26's range shot, range.js friendlyInLine; A man in the wheat 7.30.2's cry, cry.js blastHeard;
    Windage 7.32, windage.js laySolution, and The field 7.33's rocket sight, ordnance.js laySolution; Quick 7.47's fire
    plan, fire-pace.js shotGate; Breaking trail 7.82's footprints, trail.js moveMan) */
 const LATER={moveMan:['traverse.js','machines.js','trail.js'],noProgressCheck:['town-lod.js','traverse.js'],
  effortStep:['melee-steel.js','machines-mind.js'],shotGate:['fire-pace.js','machines-arms.js'],
  laySolution:['windage.js','ordnance.js'],friendlyInLine:['range.js'],blastHeard:['cry.js']};
 for(const [k,v] of Object.entries(want)){const l=W.links(k);
  assert.deepEqual(l.slice(0,v.length),v,k+': '+l.join(' > '));
  for(const f of l.slice(v.length))assert.ok(STREAM.has(f)||(LATER[k]||[]).includes(f),k+' overridden by '+f+', not a 6.1 stream file: '+l.join(' > '));}
 /* pathTo takes the options through every wrapper */
 /* (Ways 7.8: ways.js wraps it too, right after ground-sense.js: the long routes planned coarse and walked by legs.) */
assert.deepEqual(W.links('pathTo'),['sim.js','operations.js','ways.js','trees.js','outbreak.js','machines.js']);
 for(const src of W.sources('pathTo').slice(2))assert.ok(/arguments|opts/.test(src),'a pathTo wrapper passes the options on');
});

test('step frame: inStep for the whole step; prologue and epilogue in the declared order',()=>{
 const log=[];let on=true;
 const hook=name=>function(dt){if(!on)return;log.push(name+':'+this.inStep+':'+S.stepFrame.depth+':'+(dt>0));};
 /* The end hooks the loaded files have registered already (Living 1: the lanes, the battle's events, the town's barrier,
    the batched rebuild) run first; one registered after them runs after them. */
 const end0=S.stepFrameOrder().end;
 /* The start hooks likewise: the declared prologue (the men index, then 6.1's ears and body clock) first whatever the
    order they were registered in, then the hooks later files registered as they loaded (CQB2's cover jobs, coverage,
    team idle, chains and calls since 6.4.2; the Seed 7.1's engine, whose systems run from it and from its end hook; the Foundry 7.0.20's mind, which takes the near misses off its frames,
    and its guns, which read the step's length for the rotary's clock), in load order; one registered after them all
    runs last. */
 const PRO=['menIndex','earDelivery','bodyClock'],start0=S.stepFrameOrder().start.filter(n=>!PRO.includes(n));
 /* Each named with the file that registers it, so a new start hook has to be named here, and they must run in the order
    index.html loads those files (read from the order alone, a hook moved or added passed). */
 const LATER_START={engine:'engine.js',coverJobs:'room-grid.js',coverage:'coverage.js','cqb-team-idle':'cqb-team.js',cqbChain:'cqb-door.js',cqbCalls:'cqb-calls.js',
  machinesMind:'machines-mind.js',foundryArms:'machines-arms.js'};
 const loadOrder=[...fs.readFileSync(path.join(base,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 for(const [k,f] of Object.entries(LATER_START))assert.ok(loadOrder.includes(f)&&fs.readFileSync(path.join(base,f),'utf8').includes("onStepStart('"+k+"'"),k+' is registered by '+f);
 assert.deepEqual(start0,Object.keys(LATER_START).sort((a,b)=>loadOrder.indexOf(LATER_START[a])-loadOrder.indexOf(LATER_START[b])),'the later start hooks, named, in load order: '+start0.join(' > '));
 S.onStepStart('zz-test-late',hook('zz-test-late'));
 S.onStepStart('bodyClock',hook('bodyClock'));
 S.onStepStart('earDelivery',hook('earDelivery'));
 S.onStepEnd('zz-test-end',hook('zz-test-end'));
 const order=S.stepFrameOrder();
 assert.deepEqual(order.start,[...PRO,...start0,'zz-test-late']);
 assert.deepEqual(order.end,[...end0,'zz-test-end']);
 const s=battle('landing',1);
 let inside=0,outside=0;const think=P.thinkUnit;
 P.thinkUnit=function(u){if(on){if(this.inStep===true&&S.stepFrame.depth===1&&S.stepFrame.sim===this)inside++;else outside++;}return think.call(this,u);};
 try{for(let i=0;i<20;i++)s.step(1/30);}finally{P.thinkUnit=think;}
 on=false;
 assert.ok(inside>0&&outside===0,'thinking happens inside the step ('+inside+' in, '+outside+' out)');
 assert.equal(s.inStep,false);assert.equal(S.stepFrame.depth,0);
 assert.equal(log.length,80);
 assert.deepEqual(log.slice(0,4),['earDelivery:true:1:true','bodyClock:true:1:true','zz-test-late:true:1:true','zz-test-end:true:1:true']);
 /* The men index is told first of all. */
 const stale=P.menIndexStale;let first=null;P.menIndexStale=function(){if(first===null)first=log.length;return stale.call(this);};
 on=true;s.step(1/30);on=false;P.menIndexStale=stale;
 assert.equal(first,80,'the index is marked before the other hooks run');
 /* A placement is stamped. */
 const u=s.units.find(m=>m.alive&&s.hasBody(m));s.faceNow(u,1.2);assert.equal(u._placedAt,s.tick);
});

test('fields: a new man carries every reserved 6.1 field as his own',()=>{
 const s=battle('landing',3),R=S.soldierShape.reserved61;
 const names=[].concat(R.move,R.motor,R.physio,R.ears);
 assert.equal(names.length,36);
 for(const u of [s.units[0],s.soldier(999,0,5,5,'RIFLE','TEST')])for(const k of names)assert.ok(Object.prototype.hasOwnProperty.call(u,k),'own field '+k);
});

test('men index: the same battle with it and without (company landing, 40 s)',()=>{
 MEN.use=true;const a=fight(battle('landing',1),40,150);
 MEN.use=false;const b=fight(battle('landing',1),40,150);
 MEN.use=true;
 assert.equal(a,b);
});

test('men index: over heavy fire every answer holds every man it must (shadow, Δ, body reach)',()=>{
 let maxBox=0;const bv=P.bodyVolumes;P.bodyVolumes=function(u){const b=bv.call(this,u);for(const x of b){const r=Math.hypot(Math.abs(x.x-u.x)+x.w/2,Math.abs(x.y-u.y)+x.d/2);if(r>maxBox)maxBox=r;}return b;};
 MEN.shadow='throw';MEN.check=true;MEN.violations.length=0;MEN.maxMoved=0;
 const q0=MEN.queries;let peak=0,shots=0;
 try{
  for(const [c,seed,secs] of [['landing',1,50],['sk360',2,20]]){
   const s=battle(c,seed),sh=s.stats.shots;
   fight(s,secs,0,s=>{peak=Math.max(peak,s.projectiles.length);});
   shots+=s.stats.shots-sh;
  }
 }finally{MEN.shadow=false;MEN.check=false;P.bodyVolumes=bv;}
 const asked=MEN.queries-q0;
 console.log('  '+asked+' questions, '+shots+' shots, '+peak+' rounds in flight at peak; furthest a man moved from his square '+MEN.maxMoved.toFixed(3)+' m (pad '+MEN.pad+'), body boxes reach '+maxBox.toFixed(3)+' m (allowed '+MEN.bodyReach+'); crowding squares made '+MEN.crowdBuilt);
 assert.equal(MEN.violations.length,0,JSON.stringify(MEN.violations.slice(0,3)));
 assert.ok(peak>=30,'heavy fire: '+peak+' rounds in flight at peak');
 assert.ok(asked>5000);
 assert.ok(MEN.maxMoved<=MEN.pad);
 assert.ok(maxBox<=MEN.bodyReach);
});

test('men index: answers in the order of the roll, the tail and the men nowhere included',()=>{
 const s=battle('landing',2);fight(s,2);
 const u=s.units[5];
 const near=s.menNear(u.x,u.y,10);
 for(let i=1;i<near.length;i++)assert.ok(near[i-1]<near[i]);
 assert.ok(near.includes(5));
 /* a man with no position is in every answer; a man added since is too */
 const odd=s.units[7],x=odd.x;odd.x=NaN;s.menIndexStale();
 assert.ok(s.menNear(-500,-500,1).includes(7));odd.x=x;s.menIndexStale();
 const extra=s.soldier(s.units.length,0,-300,-300,'RIFLE','TEST');s.units.push(extra);
 assert.ok(s.menAlong(0,0,1,1,1).includes(s.units.length-1));
 s.units.pop();
 /* the 2 m question */
 const c=s.menInCell2(u.x,u.y);assert.ok(c.includes(5));
});

test('route scratch: every search of a battle answered with whole-map arrays and with pages, the same (battle360, 60 s)',()=>{
 const fast=P.pathTo;let calls=0,bad=0,first=null,pts=0;
 const same=(a,b)=>a.length===b.length&&a.every((p,i)=>Object.is(p.x,b[i].x)&&Object.is(p.y,b[i].y));
 P.pathTo=function(u,target,vehicle,opts){
  SCRATCH.mode='whole';const a=fast.apply(this,arguments);
  SCRATCH.mode='paged';const b=fast.apply(this,arguments);
  calls++;pts+=a.length;if(!same(a,b)){bad++;if(!first)first={t:this.time,a:a.slice(0,3),b:b.slice(0,3)};}
  return b;
 };
 const p0=SCRATCH.pagedSearches;
 try{fight(battle('battle360',3),60);}finally{P.pathTo=fast;SCRATCH.mode='auto';}
 console.log('  '+calls+' searches, '+pts+' waypoints; '+(SCRATCH.pagedSearches-p0)+' paged; pool '+SCRATCH.poolPages+' pages, at most '+SCRATCH.peakPages+' used by one search');
 assert.ok(calls>200);assert.equal(bad,0,JSON.stringify(first));
});

test('route options: budget, box, keep, and lastSearchCell',()=>{
 const s=battle('battle360',3);fight(s,1);
 const u=s.units.find(m=>m.alive&&!m.vehicle);
 const far={x:s.map.w/2,y:s.map.h/2},near={x:u.x+8,y:u.y+3};
 const plain=s.pathTo(u,near);
 assert.ok(plain.length>0);
 assert.deepEqual(s.pathTo(u,near,false,{}),plain,'no options: the same search');
 /* lastSearchCell: the route's cells were reached, at a cost that grows along it */
 let g=-1;for(const p of plain){const c=s.lastSearchCell(p.x,p.y);assert.ok(c&&c.reached&&c.blocked===false,'cell on the route');assert.ok(c.g>g);g=c.g;}
 assert.equal(s.lastSearchCell(-5,-5),undefined);
 /* budget: too few cells opened to get there */
 assert.deepEqual(s.pathTo(u,far,false,{budget:3}),[]);
 /* box: a route that would leave the box is not found; one inside it is */
 const r0=s.pathTo(u,far);if(r0.length>20)assert.deepEqual(s.pathTo(u,far,false,{box:6}),[]);
 const inBox=s.pathTo(u,near,false,{box:40});
 for(const p of inBox)assert.ok(Math.abs(p.x-Math.round(u.x))<=20&&Math.abs(p.y-Math.round(u.y))<=20);
 /* keep: a kept search stays readable after another */
 const kept=s.pathTo(u,near,false,{keep:true}),last=kept.at(-1),gk=s.lastSearchCell(last.x,last.y).g;
 s.pathTo(u,far);
 assert.equal(s.lastSearchCell(last.x,last.y,true).g,gk);
});

test('fixtures registry: the relay and radio lists equal the objects, every step (Zombie Siege: a headquarters, radios)',()=>{
 FIX.check=true;const c0=FIX.checked;
 let relays=0,radios=0;
 try{
  const s=battle('survival',4);
  relays=s.objects.filter(o=>o.fixture==='hq'||o.fixture==='radio').length;
  fight(s,10);radios=s.units.filter(u=>u.radio).length;
  /* a mast put up mid-battle is in the next list */
  const o=s.object(30,30,1.2,1.2,2.8,'steel',260);o.fixture='radio';o.team=0;
  assert.ok(s.fixtureList('radio').includes(o));assert.ok(s.fixtureList(FIX.relayKinds).includes(o));
  s.step(1/30);
  /* a new list of objects is gathered afresh */
  s.objects=s.objects.slice();assert.ok(s.fixtureList('radio').includes(o));
 }finally{FIX.check=false;}
 console.log('  '+(FIX.checked-c0)+' lists checked against the objects; '+relays+' relays on the field at the start, '+radios+' men with sets');
 assert.ok(FIX.checked-c0>300);assert.ok(relays>0&&radios>0);
});

test('segment ring: every flight segment written for the page, and no battle file reads it',()=>{
 const s=battle('landing',1);fight(s,25);
 const r=s.segmentRing;assert.ok(r&&r.seq>200,'segments written');
 const i=(r.seq-1)%r.cap;assert.ok(r.t0[i]<=r.t1[i]&&r.t1[i]<=s.time+1e-9&&r.speed[i]>0);
 /* (soldier-shape.js names it among the fields the battle is made with, 7.3: a declaration, not a reading.) */
 for(const f of W.files){if(f==='ballistics.js'||f==='soldier-shape.js')continue;assert.ok(!/segmentRing/.test(fs.readFileSync(path.join(base,f),'utf8')),f+' reads the segment ring');}
});

test('lint: the page\'s files write no posture (the ones that do are listed)',()=>{
 const all=[...fs.readFileSync(path.join(base,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 const page=all.slice(all.indexOf('portraits.js'));
 /* gl-world.js names the pose it draws (A is the drawing's own record, not a man); inspect.js walks the field after
    the fight, outside the battle (Move 6.1, M4, owns it). */
 const known=new Set(['gl-world.js','inspect.js']);
 const writers=page.filter(f=>/\.posture\s*=[^=]/.test(fs.readFileSync(path.join(base,f),'utf8')));
 for(const f of writers)assert.ok(known.has(f),f+' writes posture from the page');
 console.log('  page files writing posture: '+(writers.join(', ')||'none'));
});

test('seam spies: each seam runs where its code ran, and a battle with them watched is the same battle',()=>{
 const seams=['moveMan','effortStep','laySolution','friendlyInLine','shotGate','swingFactor','gaitFactor','soundBearing','blastHeard','noiseStep','noProgressCheck','crowdPass','crackPass','chargeRadios','serviceRadios'];
 const plain=fight(battle('landing',1),30,150);
 const count={},orig={};
 for(const k of seams){orig[k]=P[k];count[k]=0;P[k]=function(){count[k]++;return orig[k].apply(this,arguments);};}
 let spied;try{spied=fight(battle('landing',1),30,150);}finally{for(const k of seams)P[k]=orig[k];}
 assert.equal(spied,plain);
 const quiet=seams.filter(k=>!count[k]);
 console.log('  '+seams.map(k=>k+' '+count[k]).join(', '));
 assert.deepEqual(quiet,[],'seams never called: '+quiet.join(', '));
});

console.log(n+' passed in '+((Date.now()-t0)/1000).toFixed(0)+' s');
