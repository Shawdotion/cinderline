/* Close Quarters 2, Stage 0 — the contract's own checks (cqb-contract.js; design/CQB2.md §9, §10.1, §12.0).

   Shape and direction, a few seconds:
   - switches: every CQB 2 model is a table with .on, on by default, listed once in S.cqb2Switches (@cqb2) and once in
     S.livingSwitches; the parts of §10.1 are there; the chosen answers are the defaults (brutal on, real door widths, night
     eyes over minutes, the overlay only in the tools; the hostage hold and the fake surrender off until melee M1b);
   - names: nothing of CQB 2 hides what the battle already has (the cover search, the minefield breach, the passengers);
   - stubs: each answers what today's code would, and says it is a stub until its owner's file replaces it;
   - shapes: the slot and the team state have every field from the start;
   - events: an unknown name is refused; nobody listening puts nothing on the heap; a listener hears the event at the end of
     the step it was emitted in, with plain data;
   - load order: the contract comes after operations.js's switch registry (and the files that must follow it) and before every
     CQB 2 file that exists.
   The battles themselves are proven by harness/proofall.cjs (SWITCHES_OFF=@cqb2 against 6.3.4, all the same).
   node tests/test-cqb2-contract.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=GAME;
const list=[...fs.readFileSync(path.join(base,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of list){if(f==='portraits.js')break;require(path.join(base,f));}
const S=CinderSim.Simulation,P=S.prototype;
let n=0;const test=(name,fn)=>{fn();n++;console.log('PASS '+name);};

test('switches: thirteen tables, on, listed once in @cqb2 and in @living, with their parts and the chosen defaults',()=>{
 /* (House 6.7.4) the thirteenth, cqbAloneModel (cqb-forces.js): a man clears alone only if his own book lets him */
 const want=['coverageModel','reactionModel','roomLightModel','cqbFlowModel','cqbKnowModel','cqbForcesModel','deviceModel','startleModel','stunModel',
  'doorModel','doorBreachModel','roomOccupantModel','cqbAloneModel'];
 assert.deepEqual(S.cqb2Switches.slice().sort(),want.slice().sort());
 for(const k of want){assert(S[k]&&typeof S[k]==='object','S.'+k+' is a table');assert.equal(S[k].on,true,k+' on by default');
  assert.equal(S.livingSwitches.filter(x=>x===k).length,1,k+' listed once in S.livingSwitches');}
 const parts={coverageModel:['measure','attention','drive','merge','believed','bodies','tiers','graph','transit'],
  reactionModel:['near','orient','pid','figures','reflex','lay','vigilance','bridge','prp','stop','variability','friendLine'],
  roomLightModel:['interior','adaptDay','rods','silhouette','glass','torchUse','torchOcclude','bounce','dazzle','nvg'],
  cqbFlowModel:['team','pool','house','size','numbers','chain','threshold','sectors','calls','muzzle','entry','bang','halls','posts','leapfrog','marks','plan','aim','handover','support','contain','teams','rotate','moveCalm'],
  cqbKnowModel:['learn','familiarity','hardWay','wrongLessons'],cqbForcesModel:['town','outbreak','police','civHold','era','defend','bringIn','houseMode','evacuate'],
  deviceModel:['issue','economy','technique','safety','materials','expected','dust','landed'],startleModel:['discharge'],stunModel:['eye','ear','heat'],
  doorModel:['realWidth','info','bump'],roomOccupantModel:['civilians','infected','hostage','fakeSurrender']};
 for(const [m,ps] of Object.entries(parts))for(const p of ps)assert.equal(typeof S[m][p],'boolean',m+'.'+p);
 for(const [m,p] of [['reactionModel','pid'],['reactionModel','figures'],['reactionModel','friendLine'],['startleModel','discharge'],['doorModel','realWidth'],['roomLightModel','rods']])
  assert.equal(S.cqb2Part(m,p),true,m+'.'+p+' on (decided 2026-10-19)');
 assert.equal(S.coverageModel.overlayInPlay,false,'the overlay only in the inspector, the Director and drills');
 assert.equal(S.coverageModel.measure,false,'the exact instrument off in ordinary play');
 assert.equal(S.cqb2Part('roomOccupantModel','hostage'),false);assert.equal(S.cqb2Part('roomOccupantModel','fakeSurrender'),false);
 const C=S.coverageModel;assert.equal(C.cell,.5);assert.deepEqual(C.hider,{walk:1.5,crawl:.4});assert.equal(C.inTouch,8);assert.equal(C.callFresh,10);assert.equal(C.pictureLife,120);
 S.cqbFlowModel.on=false;assert.equal(S.cqb2Part('cqbFlowModel','calls'),false,'a part is off with its model');S.cqbFlowModel.on=true;
});

test('names: nothing of CQB 2 hides what the battle already has',()=>{
 assert.equal(typeof P.cover,'function','the cover search is still a method');
 assert(S.cqb2Names['sim.coverage']&&!S.cqb2Names['sim.cover'],'SEE\'s grids are sim.coverage');
 assert(S.breachModel&&S.breachModel.bangalore,'S.breachModel is still the minefield breach');
 assert(S.occupantModel&&S.occupantModel.severity,'S.occupantModel is still the passengers');
 assert.deepEqual(S.cqb2Renamed,{'sim.cover':'sim.coverage','S.breachModel':'S.doorBreachModel','S.occupantModel':'S.roomOccupantModel','occupant.js':'room-occupant.js'});
 for(const k of Object.keys(S.cqb2Names))assert(S.cqb2Names[k].owner,k+' has an owner');
 assert.equal(Object.keys(S.cqbTenetKeys).length,26,'the 26 tenets');
 assert.equal(S.cqbFeatures.length,12,'SEE\'s one feature list');
});

test('stubs: each answers as today, and says so until its owner replaces it',()=>{
 const u={id:0,x:0,y:0},b={id:0},r={id:0};
 const off={cqbAvail:[[u,'corner'],1],cqbStress:[[u],0],cqbKnowOf:[[u],null],cqbDescribe:[[u],''],kitYear:[[u],null],cqbDress:[[u,'INF','k'],null],
  cqbTeamMake:[[[u],'test',{}],null],cqbTakeBuilding:[[null,b,{}],false],cqbTakeRoom:[[null,b,r,null,{}],false],cqbHoldRoom:[[[u],b,r],false],cqbInvestigate:[[u,{x:1,y:1}],false],
  cqbCall:[[u,'CLEAR',{}],null],cqbContain:[[null,b],null],indoorLoss:[[r,r],0],expectedArrivals:[[{x:0,y:0},60,5],null],
  roomSerial:[[b,r],0],coverScore:[[null,b,r,[],{}],null],coverCapacity:[[null,b,r],null],searchSpot:[[null,b,r],null],roomCover:[[null,b,r],null],pieSteps:[[u,{}],null],
  reachExposed:[[u],null],threatPicture:[[u],null],darkAt:[[{x:0,y:0}],null],litAt:[[{x:0,y:0}],null],cqbMeasureSnapshot:[[],null],
  deviceFor:[[null,{},r],null],deviceDanger:[[{x:0,y:0},0],0],burstExpected:[[u,{}],false],landedReaction:[[u,{}],null],flashDose:[[u,{}],0],earDose:[[u,140],0],
  doorRecord:[[b,0],null],clearOpening:[[{}],null],doorForce:[[{},0,1],0],blowEnergy:[[u,'boot',{}],null],holeIn:[[{},{x:0,y:0},.5],null],entryOptions:[[null,b,r,null],null],occupantState:[[u],null]};
 for(const [k,[args,want]] of Object.entries(off)){
  assert.equal(typeof P[k],'function','P.'+k);
  if(!P[k].cqbStub)continue;   // its owner's file is in: its own tests say what it answers
  assert.deepEqual(P[k].apply({},args),want,'P.'+k+' off');
 }
 if(P.cqbWeights.cqbStub){const w=P.cqbWeights(u);assert.equal(w,S.cqbDrilledWeights);assert.equal(w.tolerance,.02);
  for(const f of S.cqbFeatures)assert.equal(typeof w.danger[f],'number','drilled danger weight for '+f);}
 if(P.burstSafety.cqbStub)assert.deepEqual(P.burstSafety(u,'FRAG',{x:3,y:0},'lob'),{ok:true,risk:0,why:null},'burstSafety off: today\'s throw goes ahead');
 assert.equal(typeof P.startle,'function','senses.js keeps P.startle');
});

test('shapes: the slot and the team state have every field from the start',()=>{
 const s=S.cqbSlot({x:1,y:2,why:'Through the door'});
 assert.deepEqual(Object.keys(s),S.cqbSlotFields);assert.equal(s.cqb,true);assert.equal(s.x,1);assert.equal(s.sector,null);
 for(const k of ['role','via','first','face','arc','sector','carry','follow','forced','light','pace'])assert(S.cqbSlotFields.includes(k),'slot.'+k);
 assert.deepEqual(S.cqbSector(1,.5),{c:1,w:.5,from:.5,to:1.5});
 const t=S.cqbtMake();for(const k of ['team','number','side','rank','carry','finger','selector','ahead','cue','heard','bracedUntil','handshake','contact'])assert(k in t,'u.cqbt.'+k);
 assert.notEqual(S.cqbtMake(),S.cqbtMake(),'a fresh record each time');
 assert.equal(S.cqbTeamStates.length,9);assert.equal(S.cqbTeamModes.length,5);assert.deepEqual(S.cqbTiers,['quiet','wary','clearing']);
 /* (7.316) quiet, 56 dB: talk kept down between men a few metres apart (chatter.js) */
 assert.deepEqual(S.cqbCallLevels,{normal:62,raised:68,loud:75,shouted:82,quiet:56});
});

test('events: unknown names refused; nobody listening puts nothing on the heap; a listener hears it at the step\'s end',()=>{
 assert.throws(()=>S.cqbOn('cqb:nonsense',()=>{}));
 S.settings={mode:'battle',mapSize:240,environment:'winter'};
 const s=new S(1);s.setAutoplay(true);s.step(1/30);
 const before=S.cqb2Contract.stats.unknown;
 assert.equal(s.cqbEmit('cqb:nope',1),false);assert.equal(S.cqb2Contract.stats.unknown,before+1,'counted');
 const heapBefore=s._livingHeap?s._livingHeap.size:0;
 assert.equal(s.cqbEmit('device:burst',1,{kind:'FRAG'}),false,'nobody listens');
 assert.equal(s._livingHeap?s._livingHeap.size:0,heapBefore,'nothing on the heap');
 const got=[];const off=S.cqbOn('device:burst',function(ev){got.push({t:ev.t,kind:ev.kind,a:ev.a,b:ev.b,sim:this===s});});
 assert.equal(s.cqbEmit('device:burst',7,{kind:'FRAG'}),true);
 assert.equal(got.length,0,'not before the step ends');
 s.step(1/30);
 assert.equal(got.length,1);assert.equal(got[0].kind,'device:burst');assert.equal(got[0].a,7);assert.deepEqual(got[0].b,{kind:'FRAG'});assert(got[0].sim,'called on the battle');
 off();assert.equal(s.cqbEmit('device:burst',7,null),false,'unsubscribed');
 for(const g of Object.keys(S.cqb2Events))assert(['cqb','device','door','breach'].includes(g));
});

test('load order: after operations.js\'s registry and its followers, before every CQB 2 file that exists',()=>{
 const i=list.indexOf('cqb-contract.js');assert(i>0,'in index.html');
 assert.equal(list[i-1],'fixtures.js','straight after fixtures.js (which follows men-index.js, which follows operations.js)');
 assert(list.indexOf('operations.js')<i);
 for(const f of ['room-grid.js','coverage.js','coverage-fx.js','reaction.js','room-light.js','cqb-team.js','cqb-door.js','cqb-calls.js','cqb-muzzle.js','cqb-halls.js',
  'cqb-know.js','cqb-forces.js','room-occupant.js','devices.js','startle.js','stun.js','doors.js','breach.js']){const j=list.indexOf(f);if(j>=0)assert(j>i,f+' after the contract');}
 /* (7.2 on: ops-board.js and the files after it sit between the step frame and portraits.js, none wrapping the step;
    test-frame-61.cjs keeps the same rule) the step frame is the last file to wrap the step */
 {const sf=list.indexOf('step-frame.js'),pt=list.indexOf('portraits.js');assert(sf>=0&&sf<pt,'step-frame.js before portraits.js');
  for(const f of list.slice(sf+1,pt))assert(!/P\.step\s*=/.test(fs.readFileSync(path.join(base,f),'utf8')),f+' after the step frame wraps no step');}
});
console.log(n+' passed');
