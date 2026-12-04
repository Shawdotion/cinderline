/* Harness 6.8, arming (arming.js on harness.js's pieces). Shapes and directions; under a minute.
   - a man armed and tied in full is the man who wore it from the start, to every reader; a piece half buckled covers
     where it is buckled and hangs where it is not
   - the plan: a squire is quicker than arming alone, alone the points at the top of the arms are left, and a man who
     has never armed arms in the wrong order (his helm early, the breech of mail that will not go under the breastplate)
   - the acts play the plan: the time it says, every piece on and tied
   - a dead man's harness comes off onto the ground and goes onto another man, the dead man's measure with it (it does
     not fit him)
   - today's kit the same way: a dead soldier's helmet onto a man who has none
   - the Household reckons it into its trials (a squire's knight fights the same bout), or arms them in view first
   - the Hold, roused: the band arms itself, the helm first, while there is time
   - off: nothing of it
   node tests/test-arming-68.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,AM=S.armingModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const SET={mode:'skirmish',scenario:'duel',duelArms:'yard',squads:3,mapSize:'small',timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,
 obstacles:'none',biome:'summer',country:'off',compactLayout:'',landingPrep:{},factions:['coalition','federation']};
const yard=(a,b,seed)=>{S.settings=Object.assign({},SET,{duelYard:{a,b,slow:1}});const s=new S(seed);s.setAutoplay(true);s.operationLimit=1e9;return s;};
/* a yard where nobody fights while the work is watched (the lists' own hold) */
const still=(s,men)=>{s._amHold={t0:0,limit:1e9,men,helpers:[]};};
const run=(s,u,secs)=>{for(let i=0;i<secs*30&&(u.arming||u.hands);i++){s.step(1/30);s.result=null;}};
const PARTS=['brain','eye','face','jaw','neck','trunk','humerus','forearm','hand','femur','knee','tibia'];
const full=u=>u.harness.pieces.length===S.armingSets.plate.length&&u.harness.pieces.every(p=>p.worn==='on');

test('A man armed and tied in full is the man who wore it from the start; half buckled, a piece hangs where it is not and is held where it is',()=>{
 for(const k of ['jack','mail','transitional','plate']){
  const s=yard({side:'army',skill:'knight',weapon:'longsword',harness:k},{side:'army',weapon:'longsword'},2),a=s.units[0];
  /* what every reader made of him as he came into the yard in it, then the same man armed by his squire */
  const read=()=>({key:a.harness.key,visor:a.harness.visor,kg:a.harnessKg,fit:a.harness.fit,effort:s.bodyEffortK(a),cover:PARTS.map(p=>S.harnessCoverOf(a,p,null)).join(),
   gaps:S.harnessGapsOf(a,s).map(g=>g.name+g.cover+g.lat+g.dz+g.half).join()});
  const was=read();s.armingReckon(a,k,{lore:.6});
  assert.ok(a.armingDone&&a.armingDone.undone===0,k+': reckoned, every strap done');
  assert.deepEqual(read(),was,k+': the same man to every reader');
 }
 /* the cuisse (front and sides of his thigh) with its upper strap done and its lower not: hanging open at the side of his thigh */
 const s=yard({side:'army',skill:'knight',weapon:'longsword',harness:'plate'},{side:'army',weapon:'longsword'},2),u=s.units[0];
 s.harnessFasten(u,'cuisse.R',1,false);const cu=u.harness.pieces.find(p=>p.id==='cuisse.R');assert.equal(cu.worn,'hanging');
 const B=s.mcBoxesOf(u,false),leg=B.find(b=>b.region==='legs'&&b.s<0),ab=B.find(b=>b.region==='abdomen');
 const at=(b,frac,relF,relS)=>({box:b,f:b.f+relF*b.hf,lat:b.s+(relS||0)*b.hs,zr:b.z0+frac*(b.z1-b.z0),down:false,tech:'swing',th:.1,key:'longsword',dir:[1,0,0]});
 const side=at(leg,.92,0,-.9);s.coverAt(u,'leg',side,'femur');assert.ok(!(side.harn&&side.harn.piece&&side.harn.piece.def==='cuisse'),'at the side of his thigh it hangs open');
 const front=at(leg,.92,.9);s.coverAt(u,'leg',front,'femur');assert.equal(front.harn.piece.def,'cuisse','his front still in steel');
 /* the other way about, its lower strap done and its upper not: the same piece hanging, but held on his thigh */
 s.harnessFasten(u,'cuisse.R',1,true);s.harnessFasten(u,'cuisse.R',0,false);assert.equal(cu.worn,'hanging');void ab;
 const side2=at(leg,.92,0,-.9);s.coverAt(u,'leg',side2,'femur');assert.equal(side2.harn&&side2.harn.piece&&side2.harn.piece.def,'cuisse','held on his thigh by its lower strap');
});

test('The plan: a squire is quicker; alone the points at the top of the arms are left; the green arm in the wrong order',()=>{
 const s=yard({side:'army',skill:'knight',weapon:'fist'},{side:'army',weapon:'fist'},1),u=s.units[0];
 u.person.cqc.harness=.8;
 const sq=S.armingPlan(s,u,'plate',{lore:.6}),al=S.armingPlan(s,u,'plate',null);
 assert.ok(sq.T<al.T&&sq.undone.length===0,'with a squire '+(sq.T/60).toFixed(1)+' min and nothing left; alone '+(al.T/60).toFixed(1));
 assert.ok(al.undone.length>0&&al.undone.every(x=>/^pauldron/.test(x.id)&&x.why==='out of his reach alone'),'alone, the points at his shoulders: '+al.undone.map(x=>x.id).join(' '));
 assert.ok(al.order.indexOf('gauntlet.L')>al.order.indexOf('sallet'),'a man who knows, alone, puts his gauntlets on after his helm');
 assert.ok(sq.pieces.find(x=>x.id==='breast').ids.includes('back'),'the back, fauld and tassets go on with the breast');
 u.person.cqc.harness=0;
 const gr=S.armingPlan(s,u,'plate',null);
 assert.ok(gr.order.indexOf('sallet')<gr.order.indexOf('greave.L'),'the green man\'s helm goes on before his legs');
 assert.ok(gr.skipped.some(x=>x.id==='mailskirt'),'and the breech of mail will not go under his breastplate');
 assert.ok(gr.undone.length>al.undone.length,'he leaves more undone ('+gr.undone.length+')');
 const helped=S.armingPlan(s,u,'plate',{lore:.6});
 assert.ok(helped.skipped.length===0&&helped.undone.length===0,'a squire who knows arms him right');
});

test('The acts play the plan: the time it says, every piece on and tied',()=>{
 const s=yard([{side:'army',skill:'knight',weapon:'fist'},{side:'army',skill:'manatarms',weapon:'fist'},{side:'army',weapon:'fist'}],{side:'army',weapon:'fist'},3);
 const [k,h]=s.units;still(s,[k]);h.x=k.x+.6;h.y=k.y;
 const plan=S.armingPlan(s,k,'plate',h),t0=s.time;
 assert.ok(s.armingStart(k,'plate',h),'it starts');
 assert.equal(k.hands&&k.hands.act,'arm');assert.equal(h.hands&&h.hands.act,'arm');
 const pr=s.armingProgress(k);assert.ok(pr&&pr.n===plan.pieces.length&&pr.label,'his progress: '+JSON.stringify(pr));
 run(s,k,900);
 assert.ok(Math.abs(s.time-t0-plan.T)<2,'played '+(s.time-t0).toFixed(1)+' s against '+plan.T.toFixed(1));
 assert.ok(full(k),'every piece on and tied');
 const w=yard({side:'army',skill:'knight',weapon:'fist',harness:'plate'},{side:'army',weapon:'fist'},3).units[0];
 assert.equal(k.harnessKg,w.harnessKg,'what the man who wore it from the start carries');assert.equal(k.harness.key,'plate');
});

test('A dead man\'s harness comes off onto the ground and goes on another man, his measure with it',()=>{
 const s=yard([{side:'army',body:'big',skill:'knight',weapon:'longsword',harness:'plate'},{side:'army',body:'slight',skill:'manatarms',weapon:'fist'},{side:'army',weapon:'fist'},{side:'army',weapon:'fist'}],{side:'army',weapon:'fist'},5);
 const [K,M]=s.units;still(s,[M]);M.x=K.x+.7;M.y=K.y;
 s.incapacitate(K,true,'test');
 assert.ok(s.armingStrip(M,K,['gauntlet.L','gauntlet.R']),'he starts on the gauntlets');
 run(s,M,120);
 const G=(s.groundItems||[]).filter(it=>it.kind==='harness');
 assert.equal(G.length,2,'both on the ground');assert.ok(G.every(it=>it.keep&&it.piece.from===K.id&&it.piece.ms&&it.piece.ms.H>1.8),'kept, and the big man\'s measure');
 assert.ok(S.harnessGroundOf(s).length===2,'harness.js\'s own record of them');
 assert.ok(!K.harness.pieces.some(p=>/^gauntlet/.test(p.id)),'off the dead man');
 assert.ok(s.armingStart(M,{items:G},null));run(s,M,120);
 assert.ok(M.harness&&M.harness.pieces.filter(p=>/^gauntlet/.test(p.id)).length===2,'on him');
 assert.equal(S.harnessCoverOf(M,'hand',null),'harness','his hands in steel');
 assert.ok(M.harness.fit<1,'a big man\'s gauntlets on a slight one: they do not fit him ('+M.harness.fit.toFixed(2)+')');
 assert.ok(!(s.groundItems||[]).some(it=>it.kind==='harness'),'nothing left lying');
});

test('Today\'s kit the same way: a dead soldier\'s helmet onto a man without one',()=>{
 const s=yard([{side:'army',weapon:'fist'},{side:'army',weapon:'fist'},{side:'army',weapon:'fist'},{side:'army',weapon:'fist'}],{side:'army',weapon:'fist'},6);
 const [A,B]=s.units;still(s,[B]);B.x=A.x+.7;B.y=A.y;
 A.armour={helmet:{limit:900,cover:.55}};A.headgear='helmet';B.armour=null;B.headgear='bare';
 s.incapacitate(A,true,'test');
 assert.ok(s.armingStrip(B,A,['helmetM']));run(s,B,60);
 const it=(s.groundItems||[]).find(x=>x.kind==='harness'&&x.piece.id==='helmetM');assert.ok(it&&!A.armour,'off him');
 const plan=S.armingPlan(s,B,{items:[it]},null);assert.ok(plan.T>1&&plan.T<15,'a helmet and its chin strap in '+plan.T.toFixed(1)+' s');
 assert.ok(s.armingStart(B,{items:[it]},null));run(s,B,60);
 assert.ok(B.armour&&B.armour.helmet&&B.armour.helmet.limit===900&&B.headgear==='helmet','on him');
});

function house(seed){const H=S.householdNew({seed});H.purse=1000;
 const add=(trade,k)=>{const r=S.householdRungs.findIndex(x=>x&&x.trade===trade),mk=S.householdOpponent(H,r,k);mk.id='t'+k;mk.fee=0;H.market=[mk];S.householdHire(H,mk.id);return H.men[H.men.length-1];};
 return{H,add};}
const digest=s=>s.units.map(u=>[u.x,u.y,u.hp,u.fatigue,(u.wounds||[]).length].join(',')).join(';');
test('The Household reckons it into its trials: a squire\'s knight fights the bout he fought before',()=>{
 const {H,add}=house(7);const K=add('knight',1);add('squire',2);
 const T={kind:'lists',men:[K.id],rung:8,arms:'sharps'};
 const go=on=>{AM.on=on;try{S.settings=S.householdTrialSettings(H,T);const s=new S(11);s.setAutoplay(true);for(let i=0;i<20*30&&!s.result;i++)s.step(1/30);return s;}finally{AM.on=true;}};
 const a=go(true),b=go(false);
 assert.equal(digest(a),digest(b),'the same bout');
 const u=a.units.find(x=>x.kept===K.id);assert.ok(u.armingDone&&u.armingDone.T>120&&u.armingDone.undone===0,'armed by his squire, '+(u.armingDone.T/60).toFixed(1)+' min, all tied');
 assert.ok(a.events.some(e=>e.title==='THE ARMING'&&/Peter|armed by/.test(e.body)),'the yard says so');
 const {H:H2,add:add2}=house(7);const K2=add2('knight',1);
 S.settings=S.householdTrialSettings(H2,{kind:'lists',men:[K2.id],rung:8,arms:'sharps'});
 const c=new S(11);c.setAutoplay(true);c.step(1/30);
 const u2=c.units.find(x=>x.kept===K2.id);assert.ok(u2.armingDone.undone>0,'with nobody to arm him, points are left ('+u2.armingDone.undone+')');
});

test('In view: the squires arm them in the lists, then go out, and the marshal lets them go',()=>{
 const {H,add}=house(7);const K=add('knight',1);add('squire',2);
 S.settings=S.householdTrialSettings(H,{kind:'lists',men:[K.id],rung:8,arms:'sharps',arming:'watch'});
 const s=new S(11);s.setAutoplay(true);
 s.step(1/30);
 const u=s.units.find(x=>x.kept===K.id);
 assert.ok(!u.harness||u.harness.pieces.length<3,'he starts in his shirt');assert.ok(u.arming&&s._amHold,'and is being armed; nobody fights');
 let i=0;for(;i<900*30&&s._amHold;i++)s.step(1/30);
 assert.ok(!s._amHold,'armed after '+(s.time/60).toFixed(1)+' min');
 assert.ok(full(u),'in his harness');
 assert.equal(u.harness.preset,K.harness.preset,'his own harness, as the household\'s record has it ('+K.harness.preset+')');
 assert.ok(s.units.filter(x=>x.editorRemoved&&x.withdrawnOff).length===2,'the two squires have gone out');
 assert.ok(s.events.some(e=>/Laissez aller/.test(e.body)));
});

test('The Hold, roused: in their padding, they arm themselves while there is time, the helm first',()=>{
 S.settings=S.holdSettings({band:{people:'menatarms',kit:'heavy',n:8},place:'churchyard',roused:true});
 const s=new S(1);s.setAutoplay(true);const goes=[];const lg=s.log;s.log=function(t,b){if(/goes for/.test(b))goes.push(b);return lg.apply(this,arguments);};
 s.step(1/30);
 const band=s.units.filter(u=>u.team===0);
 assert.ok(band.every(u=>u.harness&&u.harness.pieces.length===1&&u.harness.pieces[0].def==='gambeson'),'roused in their gambesons');
 assert.equal((s.groundItems||[]).filter(it=>it.kind==='harness').length,8*(S.armingSets.transitional.length-1),'their harness at their feet');
 for(let i=0;i<40*30;i++)s.step(1/30);
 assert.ok(goes.length>=6,goes.length+' went for a piece');
 /* (each man's first act: what turns the most bites aside a second, his face and neck) */
 const first={};for(const b of goes){const n=b.split(' goes for')[0];if(!(n in first))first[n]=b;}
 const F=Object.values(first);assert.ok(F.filter(b=>/bascinet/.test(b)).length>=F.length*.7,'the helm first, mostly: '+F.slice(0,3).join(' | '));
 assert.ok(band.some(u=>u.harness.pieces.some(p=>p.def==='bascinet'&&p.worn==='on')),'and has it on');
});

test('Off: no arming, no reckoning, the settings and the Hold as they were',()=>{
 AM.on=false;
 try{
  const s=yard({side:'army',skill:'knight',weapon:'fist'},{side:'army',weapon:'fist'},1);
  assert.equal(s.armingStart(s.units[0],'plate',null),null);
  const {H,add}=house(7);const K=add('knight',1);
  const st=S.householdTrialSettings(H,{kind:'lists',men:[K.id],rung:8,arms:'sharps'});assert.equal(st.duelYard.arming,undefined);
  const h=S.holdSettings({band:{people:'menatarms',kit:'heavy',n:4},roused:true});assert.equal(h.hold.roused,undefined);
 }finally{AM.on=true;}
});

let n=0;const t0=Date.now();
for(const [name,f] of tests){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))continue;const a=Date.now();f();n++;console.log('PASS '+name+'  ('+((Date.now()-a)/1000).toFixed(1)+' s)');}
console.log(n+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
