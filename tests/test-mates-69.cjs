/* Mates 6.9, part 1: shape-and-direction checks for the slice of defects (mates-fire.js, mates-section.js, mates-close.js):
   the check-fire shift that the arbiter now keeps, the sand's down half choosing its fire and its pinned flag, the trench's
   fire steps given out without crossing, the casualty's two gates reading the way, the Hold's step in and its care, and the
   quiet kill that yields to a grabbed mate. Each is staged in a few seconds of a battle, then asked with its switch on and
   off. Under half a minute.
   node tests/test-mates-69.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
/* the harness's battle settings for the three it stages */
const tac={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation']};
const CASES={battle240:{mode:'battle',mapSize:240,environment:'winter'},
 trench:{...tac,environment:'barren',mode:'trench',mapSize:240,squads:6,armour:'none',transport:'none',fireSupport:'mortars'},
 landing:{...tac,environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',fireSupport:'mortars',squads:6,landingScale:'company',landingPrep:{}}};
const tests=[];const test=(n,f)=>tests.push([n,f]);
const withOff=(names,f)=>{const was=names.map(n=>S[n].on);names.forEach(n=>S[n].on=false);try{return f();}finally{names.forEach((n,i)=>S[n].on=was[i]);}};
const battle=(c,seed,secs)=>{S.settings=JSON.parse(JSON.stringify(CASES[c]));const s=new S(seed);s.setAutoplay(true);for(let i=0;i<Math.round(secs*30);i++)s.step(1/30);return s;};
const hold=(people,seed,secs)=>{S.settings=S.holdSettings({band:{people,kit:'armed',n:8},foe:'dead',place:seed%2?'churchyard':'green',seed});
 const s=new S(seed);s.setAutoplay(true);for(let i=0;i<Math.round(secs*30);i++)s.step(1/30);return s;};
const men=(s,team)=>s.units.filter(u=>u.team===team&&!u.zombie&&!u.civilian&&!u.vehicle&&u.alive&&!u.incapacitated&&!u.editorRemoved);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

test('the six switches, on, listed once; the shift figure reads 1.5 with its model off',()=>{
 const want=['mateClearModel','mateFireModel','mateTrenchModel','mateSandModel','mateCareModel','mateGripsModel'];
 for(const n of want){assert.strictEqual(S[n].on,true,n);assert.strictEqual(S.matesSwitches.filter(x=>x===n).length,1,n);}
 const L=S.lineOfFireModel;
 assert(L.shiftAfter<1&&withOff(['mateClearModel'],()=>L.shiftAfter)===1.5,'on '+L.shiftAfter+', off '+withOff(['mateClearModel'],()=>L.shiftAfter));
});

test('the check-fire shift: kept by the arbiter at its next think, a clear line; held by the unpractised; wiped when off',()=>{
 const s=battle('battle240',1,4),E=men(s,1)[0];
 /* a man standing in his slot, a mate ten metres along his line to the enemy */
 const stage=()=>{for(const u of men(s,0)){if(!u.slot||u.manual)continue;const m=men(s,0).find(v=>v!==u);
   u.x=u.slot.x;u.y=u.slot.y;u.path=[];u.errand=null;u.firm=null;u.pinned=false;u.suppression=0;u._maskedSince=s.time-5;
   const d=dist(u,E);m.x=u.x+(E.x-u.x)/d*10;m.y=u.y+(E.y-u.y)/d*10;
   if(s.ownInLine(u,E)===m)return{u,m};}
  return null;};
 const shift=(A,tau,masked)=>{const g=stage();assert(g,'a man with a mate in his line');const {u,m}=g;
  s.cqbAvail=()=>A;s.cqbTau=()=>tau;u._maskedSince=s.time-masked;
  try{s.openLine(u,E,m);const f=u.firm;s.executeSlot(u);return{u,f,path:u.path.slice()};}finally{delete s.cqbAvail;delete s.cqbTau;}};
 const on=shift(.9,.15,5);
 assert(on.f&&on.f.kind==='clear','the drilled man shifts');
 assert(on.path.length&&Math.hypot(on.path[on.path.length-1].x-on.f.x,on.path[on.path.length-1].y-on.f.y)<.01,'his route still ends at the shift after the next think');
 assert(on.u.slot!==null&&on.u.slot.x!==on.f.x,'his own slot is put back');
 assert(!s.ownInLine(on.u,E,on.f),'nobody of ours in the line from the spot');
 assert(!shift(.1,.15,5).f,'the unpractised and frightened man holds where he is');
 assert(!shift(.9,1,1).f&&shift(.9,1,1.5).f,'the unpractised wait is a second: not shifted after one, shifted after one and a half');
 /* the forced man is left the old shift, at its own second and a half */
 const forced=masked=>{const g=stage();g.u.forcedUntil=s.time+5;g.u._maskedSince=s.time-masked;try{s.openLine(g.u,E,g.m);return g.u.path.length>0;}finally{g.u.forcedUntil=0;}};
 assert(!forced(1)&&forced(2),'forced: no step at 1 s masked, the old step at 2 s');
 const off=withOff(['mateClearModel'],()=>shift(.9,.15,5));
 assert(!off.f&&!off.path.some(p=>dist(p,off.u)>.3),'off: the shift is wiped at the next think (6.7.6): '+JSON.stringify(off.path));
});

test('on the sand: the down half fires where he saw the gun, not pinned at nothing; off, nothing to fire at and pinned',()=>{
 /* the part ships off in 6.9 (mates-fire.js): turned on here to test the model itself */
 const sandWas=S.mateFireModel.sand;S.mateFireModel.sand=true;try{
 const s=battle('landing',1,4);
 while(s.time<90&&!men(s,0).some(u=>u.landedAt!=null&&u.sand))s.step(1/30);
 const u=men(s,0).find(u=>u.landedAt!=null&&u.sand),E=men(s,1).sort((a,b)=>dist(a,u)-dist(b,u))[0];
 assert(u&&E,'a man on the sand');
 /* his slot's area point 60 m off the gun, so that the choice between them shows */
 if(u.slot)u.slot.fire={mode:'area',at:{x:E.x+60,y:E.y}};
 const lie=(supp,A)=>{u.sand={up:false,until:s.time+3};u.seen=[];u.fireAt=null;u.roe='free';u.suppression=supp;u.pinned=true;
  u.memory={x:E.x,y:E.y,time:s.time-1,id:E.id,vehicle:false,source:'sight'};s.cqbAvail=()=>A;
  try{const r=s.reflex(u);return{r,fireAt:u.fireAt,pinned:u.pinned,intent:u.intent};}finally{delete s.cqbAvail;}};
 const on=lie(.1,.9);
 const novice=lie(.1,.2);
 assert(!u.slot||novice.fireAt&&Math.hypot(novice.fireAt.x-E.x-60,novice.fireAt.y-E.y)<1,'the recruit fires where his section\'s fire is laid: '+novice.intent);
 assert(on.r===true&&on.fireAt&&Math.hypot(on.fireAt.x-E.x,on.fireAt.y-E.y)<1&&/firing where he saw/.test(on.intent),'down, he lays on the gun: '+on.intent);
 assert(on.pinned===false,'and he is not flagged pinned at suppression 0.1');
 const heavy=lie(.85,.9);
 assert(!heavy.fireAt&&heavy.pinned===true,'under fire that pins him, he keeps his head down, pinned');
 const off=withOff(['mateFireModel','mateSandModel'],()=>lie(.1,.9));
 assert(!off.fireAt&&off.pinned===true,'off: nothing to fire at, and pinned (6.7.6)');
 assert(withOff(['mateSandModel'],()=>s.mateSandDown(u,false))===true&&s.mateSandDown(u,false)===false,'going down: pinned only if the fire pins him');
 }finally{S.mateFireModel.sand=sandWas;}
});

test('the trench\'s fire steps: given out in order along the trench, nobody crossing; a man firing keeps his step',()=>{
 const s=battle('trench',1,1),E=men(s,1)[0];
 const man=(id,x,seen)=>({id,x,y:0,slot:null,seen:seen||[],team:0});
 /* the drill's own pass: the first man (x 16) takes the step at 20, and the second (x 19) walks past him to 10 */
 const A=man(1,16),B=man(2,19),steps=[{x:10,y:0},{x:20,y:0}];
 const m=s.mateTrenchSteps({},[A,B],steps);
 assert(m.get(1).x===10&&m.get(2).x===20,'in order: 16 to 10, 19 to 20');
 const C=man(3,30,[E.id]),D=man(4,5);
 const m2=s.mateTrenchSteps({},[C,D,A,B],[{x:10,y:0},{x:20,y:0},{x:30.5,y:0},{x:4,y:0}]);
 assert(m2.get(3).x===30.5,'the man at his step with the enemy in sight keeps it');
 const order=[D,A,B].map(u=>m2.get(u.id).x);
 assert(order[0]<order[1]&&order[1]<order[2],'the rest west to east: '+order.join(', '));
 assert(withOff(['mateTrenchModel'],()=>s.mateTrenchSteps({},[A,B],steps))===null,'off: the drill\'s own pass');
});

test('the casualty\'s two gates: an enemy in view who cannot reach the way does not stop him; one who can does',()=>{
 const s=battle('trench',1,2),ours=men(s,0),E=men(s,1)[0];
 /* two men of the front trench a few metres apart, the enemy in sight across no man's land */
 let u=null,v=null;
 for(const a of ours){const b=ours.find(o=>o!==a&&dist(o,a)>2.5&&dist(o,a)<6&&Math.abs(o.y-a.y)<1.5&&s.heightAt(o.x,o.y)<-.5&&s.heightAt(a.x,a.y)<-.5);if(b){u=a;v=b;break;}}
 assert(u&&v,'two men in the trench');
 u.seen=[E.id];
 const trench=s.mateWayClear(u,v,'route');
 assert(trench===true,'in the trench, the parapet between: the way is clear ('+dist(E,u).toFixed(0)+' m)');
 assert(withOff(['mateCareModel'],()=>s.mateWayClear(u,v,'route'))===false,'off: any enemy in view, as before');
 /* the errand kept on the way */
 v.vitals.bleed=.002;u.errand={until:s.time+4,at:{x:v.x,y:v.y},why:'Moving to him',care:v.id};u.path=[{x:v.x,y:v.y}];u.fetching=null;
 const kept=s.errand(u);
 assert(kept===true&&u.errand&&u.errand.care===v.id,'on his way, he keeps on');
 const off=withOff(['mateCareModel'],()=>{u.errand={until:s.time+4,at:{x:v.x,y:v.y},why:'Moving to him',care:v.id};u.path=[{x:v.x,y:v.y}];s.errand(u);return u.errand;});
 assert(off===null,'off: turned back on his next think (6.7.6)');
 /* the same two men with nothing between the enemy and the way (every line open): inside a rifle's reach he waits; at
    400 m, beyond it, he goes */
 const los=s.losBlocked;s.losBlocked=()=>false;
 try{
  E.weapon='RIFLE';E.x=u.x;E.y=u.y-100;
  assert(s.mateWayClear(u,{...v,id:-1},'route')===false,'in the open, 100 m, in reach: he waits');
  E.y=u.y-400;
  assert(s.mateWayClear(u,{...v,id:-2},'route')===true,'beyond the reach of a rifle: he goes');
  /* a line onto the place he goes from, and onto nothing else, stops him as well */
  E.y=u.y-100;s.losBlocked=(a,b)=>!(Math.abs(b.x-u.x)<.01&&Math.abs(b.y-u.y)<.01);
  assert(s.mateWayClear(u,{...v,id:-3},'route')===false,'a rifle with a line onto where he sets off: he waits');
 }finally{s.losBlocked=los;}
});

test('the Hold: a man outside his reach steps in, the frightened novice waits; care is not forced, the errand is his',()=>{
 const s=hold('soldiers',3,2),band=men(s,0),u=band[0],f=s.units.find(z=>z.zombie&&z.alive);
 const R=S.mateModel.close,reach=()=>{const k=s.meleeObjOf(u),o=k&&S.meleeObjects[k],tech=!o?'punch':o.phys.point&&(!o.phys.edge||o.kind==='polearm'||o.kind==='knife')?'thrust':'swing';const d=s.meleeDerive(u,k,tech);return d?d.reach:.8;};
 const place=()=>{const r=reach();f.x=u.x+r+.3;f.y=u.y;f._speed=0;u._mmStep=null;u.errand=null;
  for(const z of s.units)if(z.zombie&&z!==f&&dist(z,u)<6){z.x=u.x-20;z.y=u.y-20;}
  for(const m of band)if(m!==u&&dist(m,f)<3){m.x=u.x-3;m.y=u.y+3;}};
 place();const think=s.handToHand(u);
 assert(u._mmStep&&u._mmStep.why==='step in'&&think===true,'he steps in, and the step is his think: '+u.intent);
 const to=Math.hypot(u._mmStep.x0+u._mmStep.dx-f.x,u._mmStep.y0+u._mmStep.dy-f.y);
 assert(to<reach()&&to>reach()*.7,'to most of his reach ('+to.toFixed(2)+' of '+reach().toFixed(2)+' m)');
 place();s.cqcSkillOf=()=>.05;s.meleeFear=()=>.9;
 try{s.handToHand(u);}finally{delete s.cqcSkillOf;delete s.meleeFear;}
 assert(!u._mmStep,'the frightened untrained man keeps his distance');
 place();withOff(['mateGripsModel'],()=>s.handToHand(u));
 assert(!u._mmStep&&/Fighting where he stands/.test(u.intent),'off: he stands where he is (6.7.6)');
 /* care: the band's order is forced, but not for casualty care */
 assert(s.forcedMan(u)===true,'the Hold inherits the duel\'s forced order');
 const looked=()=>{let n=0;const was=s.findCasualty;s.findCasualty=function(){n++;return null;};u.careAt=0;u.suppression=0;u.treating=null;
  try{s.casualtyCare(u);}finally{s.findCasualty=was;}return n;};
 assert(looked()===1&&withOff(['mateCareModel'],looked)===0,'he looks for a casualty under it; off, he never does');
 assert(s.forcedMan(u)===true,'and the order is as it was after');
 /* on his way to a mate down, with nothing at grips with him: the errand's, not his station's */
 f.x=u.x+15;f.y=u.y;const v=band[1];v.x=u.x-6;v.y=u.y;u.errand={until:s.time+4,at:{x:v.x,y:v.y},why:'Moving to him',care:v.id};u.path=[{x:v.x,y:v.y}];
 assert(s.handToHand(u)===true&&u.errand&&u.errand.care===v.id&&u.path.length&&dist(u.path[u.path.length-1],v)<.1,'handed on to his errand');
 /* an errand that ends on this think leaves him to his station, never to the yard's assault slot */
 const ex=s.executeSlot;let slot=0;s.executeSlot=function(){slot++;return ex.apply(this,arguments);};
 v.draggedBy=band[2].id;
 try{assert(s.handToHand(u)===true&&!u.errand&&slot===0,'the errand over, his station has him: '+u.intent);}finally{delete s.executeSlot;v.draggedBy=null;}
 u.errand={until:s.time+4,at:{x:v.x,y:v.y},why:'Moving to him',care:v.id};
 assert(withOff(['mateCareModel','mateGripsModel'],()=>s.handToHand(u))===true,'off: his station has him (6.7.6)');
});

test('the quiet kill yields to a grabbed mate, in the think and at the trigger',()=>{
 const s=hold('soldiers',3,2),band=men(s,0),[u,w]=band,dead=s.units.filter(z=>z.zombie&&z.alive),[z1,z2]=dead;
 s.initMelee(w);s.initMelee(z2);
 w.x=u.x+4;w.y=u.y;z2.x=w.x+.4;z2.y=w.y;z1.x=u.x-25;z1.y=u.y;
 w.melee.grappledBy=z2.id;z2.melee.grappling=w.id;
 const quiet=()=>({kind:'quiet',on:z1.id,since:s.time,until:s.time+30,rev:s.time+10,key:null,reach:1,Hfire:0,Hquiet:0});
 const rung=S.meleeRungs.get('quiet');
 u.meleeIntent=quiet();
 assert(rung(u,{sim:s,role:'soldier',now:s.time})===false&&u.meleeIntent===null,'in the think: his own quiet one is left');
 u.meleeIntent=quiet();
 withOff(['mateGripsModel'],()=>rung(u,{sim:s,role:'soldier',now:s.time}));
 assert(u.meleeIntent&&u.meleeIntent.kind==='quiet','off: he stays on it (6.7.6)');
 /* a quiet attempt on the one holding the mate is not ended */
 u.meleeIntent={...quiet(),on:z2.id};rung(u,{sim:s,role:'soldier',now:s.time});
 assert(u.meleeIntent&&u.meleeIntent.on===z2.id,'on the holder himself, it stands');
 /* at the trigger: the attempt on another ends and none starts while the mate is held */
 u.meleeIntent=quiet();u._mqAt=0;
 try{s.shoot(u,z1);}catch(e){}
 assert(u.meleeIntent===null&&u._mqAt>=s.time+.5,'at the trigger: ended, and no new one for half a second');
});

let failed=0;const t0=Date.now();
for(const [n,f] of tests){const t=Date.now();try{f();console.log('ok  ',n,'('+(Date.now()-t)+' ms)');}catch(e){failed++;console.log('FAIL',n,'\n   ',e&&e.message);}}
console.log(failed?failed+' failed':'all '+tests.length+' passed',(Date.now()-t0)+' ms');
process.exit(failed?1:0);
