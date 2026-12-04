/* Living 1b (S) — the outbreak's stage, a starting condition the player chooses, and FIRST NIGHT's arrivals
   (UPDATE-LIVING-1B-S.md). Shape and direction, several seeds, never golden numbers; under two minutes on one core.

   - the stage: a switch listed with the living ones; each mission's default is its story's; the settings choose; off,
     every mission is fought in the week's town;
   - the week (established) is the reference, to the bit: chosen, or with the switch off, the same town is set up;
   - early has fewer of them on the map and beyond the edge than the week, overrun more, each in proportion to the share
     turned; early stands more of its few in the rooms of the houses than overrun does, and has no bloaters on the map or
     in the county;
   - the people at home: the evacuation brings in more early and fewer overrun; the House's street holds fewer early and
     more overrun;
   - the same loud noise in the town wakes fewer of the county early than in the week, and more overrun;
   - the downed crew: once the team has them, the crewman who cannot walk is put down to be carried (off: left awake);
   - the door gunner: with one of the people on his line to the nearest of them, he holds or takes another (off: the
     burst goes through the person);
   - the arrivals: four or five index cases, at the bus, the highway and the ward (the care home in a small town), each a
     person of the register from a household of his own, bitten before he arrived and on a clock that outlasts the
     journey; the driver comes in where an arterial leaves the town and drives home; with the switch off, the traveller
     alone and the night's log as it was;
   - the night: over several towns, more are bitten in two hours with the evening's arrivals than from the traveller
     alone, in more places, and the lone traveller's nights fizzle at least as often;
   - a person bitten at Tier 2 brings his bite onto the map and turns there at his row's time; his row is the one he became
     (and put down with it); one killed there bitten gets up, and his row with him; off, none of it;
   - FIRST NIGHT opens with them, and its report lists them.

   node tests/test-living-1b-stage.cjs   (ONLY=<regex> runs the tests whose names match) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,SM=S.outbreakStageModel,ARR=S.townArrivalsModel,ST=S.townStates,PK=S.townPlaceKinds;
const tests=[];let n=0;const report={};
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const sum=a=>a.reduce((s,v)=>s+v,0);

/* A mission as the hub launches it (play-hub.js startOutbreak), at a stage (undefined: its story's). */
function settings(mission,stage){
 if(mission==='house')return{squads:3,mapSize:120,mode:'survival',scenario:'house',...(stage?{outbreakStage:stage}:{})};
 const M=S.outbreakModel.missions[mission],men=M.men[2];
 return{mode:'skirmish',scenario:'outbreak',outbreak:{mission,men,...(stage?{stage}:{})},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,
  timeOfDay:M.tod,weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',
  districtStyle:M.ground,compactLayout:'',landingPrep:{},factions:['coalition','federation']};
}
function setup(mission,stage,seed){
 S.settings=settings(mission,stage);
 const s=new S(seed);s.setAutoplay(true);
 const z=s.infectedAll().filter(u=>u.zombie&&u.alive&&!u.editorRemoved),C=s.county;
 const bi=S.countyKinds.indexOf('bloater');
 let cb=0;if(C)for(let i=0;i<C.n;i++)if(C.kind[i]===bi&&C.state[i]!==S.countyStates.ON)cb++;
 return{s,on:z.length,indoors:z.filter(u=>s.indoors&&s.indoors(u)).length,bloat:z.filter(u=>u.zombie==='bloater').length,countyBloat:cb,
  rows:C?C.stats.rowsAtStart:0,civ:s.outbreak?s.outbreak.civilians.length:0,stage:s.outbreak?s.outbreak.stage:null,
  digest:z.map(u=>u.zombie+':'+u.x.toFixed(3)+','+u.y.toFixed(3)).join(' ')+'|'+(C?C.n+':'+Array.from(C.x.subarray(0,C.n)).reduce((h,v)=>(h*31+Math.round(v*1000))%1e9,7):'')};
}

test('The stage: a living switch; each mission\'s default its story\'s; the settings choose; off, the week\'s town',()=>{
 assert(S.livingSwitches.includes('outbreakStageModel')&&S.livingSwitches.includes('townArrivalsModel'),'both switches listed');
 assert.equal(SM.on,true);assert.equal(ARR.on,true);
 const want={lone:'established',demolish:'early',rescue:'early',recover:'established',hold:'established',nest:'overrun',evacuate:'established',house:'established'};
 for(const [m,k] of Object.entries(want))assert.equal(S.outbreakStageKey({},m),k,m+' defaults to '+k);
 assert.equal(S.outbreakStageKey({outbreak:{mission:'nest',stage:'early'}},'nest'),'early','the settings choose');
 assert.equal(S.outbreakStageKey({outbreakStage:'overrun'},'house'),'overrun','the House\'s form chooses');
 assert.equal(S.outbreakStageKey({outbreak:{stage:'nonsense'}},'rescue'),'early','an unknown stage is the story\'s');
 const r=S.outbreakStageScale('established');assert.equal(r.turned,1);assert.equal(r.living,1);
 SM.on=false;try{assert.equal(S.outbreakStageKey({outbreak:{stage:'early'}},'rescue'),null,'off: no stage');}finally{SM.on=true;}
 /* The order of the turned: early, the week, overrun. */
 const T=SM.order.map(k=>SM.stages[k].turned);assert(T[0]<T[1]&&T[1]<T[2]);
});

test('The week is the reference, to the bit: chosen, or with the switch off, the same town',()=>{
 for(const seed of [1,2]){
  const a=setup('rescue','established',seed);
  SM.on=false;let b;try{b=setup('rescue',undefined,seed);}finally{SM.on=true;}
  assert.equal(a.stage,'established');assert.equal(b.stage,null);
  assert.equal(a.digest,b.digest,'the same infected where they were, and the same county (seed '+seed+')');
  assert.equal(a.civ,b.civ,'the same people');
  const d=setup('rescue',undefined,seed);assert.equal(d.stage,'early','the rescue\'s own story is early');
 }
});

test('Early fewer on the map and beyond, overrun more, by the share turned; early in the rooms, and no bloaters',()=>{
 const rows={};
 for(const m of ['lone','demolish','recover'])for(const seed of [1,2])for(const k of SM.order){
  const r=setup(m,k,seed);const R=rows[k]||(rows[k]={on:0,indoors:0,rows:0,bloat:0,countyBloat:0});
  R.on+=r.on;R.indoors+=r.indoors;R.rows+=r.rows;R.bloat+=r.bloat;R.countyBloat+=r.countyBloat;
 }
 report.setup=rows;
 const e=rows.early,w=rows.established,o=rows.overrun,k=SM.stages;
 assert(e.on<w.on&&w.on<o.on,'on the map: early '+e.on+' < the week '+w.on+' < overrun '+o.on);
 assert(e.on<w.on*k.early.turned/k.established.turned*1.6,'early about an eighth of the week on the map ('+e.on+' of '+w.on+')');
 assert(o.on>w.on*1.4,'overrun well over the week on the map ('+o.on+' against '+w.on+')');
 const re=e.rows/w.rows,ro=o.rows/w.rows,te=k.early.turned/k.established.turned,to=k.overrun.turned/k.established.turned;
 assert(Math.abs(re-te)<te*.25,'the county early in proportion to the turned ('+re.toFixed(3)+' against '+te.toFixed(3)+')');
 assert(Math.abs(ro-to)<to*.1,'the county overrun in proportion ('+ro.toFixed(3)+' against '+to.toFixed(3)+')');
 assert(e.indoors/e.on>o.indoors/o.on,'early more of them still in the rooms ('+e.indoors+' of '+e.on+') than overrun ('+o.indoors+' of '+o.on+')');
 assert.equal(e.bloat,0,'early, no bloaters on the map');assert.equal(e.countyBloat,0,'nor in the county');
 assert(w.countyBloat>0,'the week has its bloaters beyond the edge');
});

test('The people at home: the evacuation brings in more early, fewer overrun; the House\'s street likewise',()=>{
 const ev=SM.order.map(k=>setup('evacuate',k,1).civ);
 report.evacuationPeople=ev;
 assert(ev[0]>ev[1]&&ev[1]>ev[2],'people to bring in: early '+ev[0]+', the week '+ev[1]+', overrun '+ev[2]);
 const hs=SM.order.map(k=>setup('house',k,2).rows);
 report.houseStreet=hs;
 assert(hs[0]<hs[1]&&hs[1]<hs[2],'the House\'s street: '+hs.join(', '));
 SM.on=false;let off;try{off=setup('house',undefined,2).rows;}finally{SM.on=true;}
 assert.equal(off,hs[1],'off, the week\'s street');
});

test('The same loud noise in the town wakes fewer of the county early than in the week, and more overrun',()=>{
 const woke={};
 for(const k of SM.order){
  woke[k]=0;
  for(const seed of [1,2]){
   const {s}=setup('lone',k,seed);
   /* A grenade in the middle of the town at once, then two minutes. */
   s.soundEvent('blast',s.map.w/2,s.map.h/2,{L1:165});
   for(let i=0;i<30*120&&!s.result;i++)s.step(1/30);
   woke[k]+=s.county.stats.woken;
  }
 }
 report.woken=woke;
 assert(woke.early<woke.established&&woke.established<woke.overrun,'woken beyond the edge: '+JSON.stringify(woke));
});

test('The downed crew: once found, the crewman who cannot walk is put down to be carried; off, he is left on the ground awake',()=>{
 const CC=S.crewCarryModel;
 assert(S.livingSwitches.includes('crewCarryModel')&&CC.on===true,'a living switch, on');
 const run=on=>{
  const was=CC.on;CC.on=on;
  try{
   S.settings=settings('recover','early');
   const s=new S(1);s.setAutoplay(true);
   const O=s.outbreak,crew=O.crew.map(id=>s.units[id]);
   s.step(1/30);   // (injuries.js reads his legs on the step)
   const lame=crew.find(u=>u.injury&&u.injury.mobility&&u.injury.mobility!=='walk');
   assert(lame,'one of the crew cannot walk (the broken shin)');
   /* One of ours at the wreck. */
   const m=s.units.find(u=>u.team===0&&!u.zombie&&!u.civilian&&!u.crew&&u.alive);
   const p=s.standable({x:lame.x+3,y:lame.y});m.x=p.x;m.y=p.y;m.path=[];
   for(let i=0;i<30*4&&!O.crewFound;i++)s.step(1/30);
   for(let i=0;i<30;i++)s.step(1/30);
   return{found:O.crewFound,down:lame.incapacitated,alive:!lame.dead,why:lame.intent};
  }finally{CC.on=was;}
 };
 const a=run(true),b=run(false);
 report.crewCarry={on:a,off:b};
 assert(a.found&&b.found,'the crew are found both ways');
 assert(a.down&&a.alive&&/to be carried/.test(a.why),'on: down to be carried ('+a.why+')');
 assert(!b.down,'off: left awake on the ground');
});

test('The door gunner does not fire through our own: one of the people on his line, he holds or takes another; off, he fires',()=>{
 const DL=S.doorGunLineModel;
 assert(S.livingSwitches.includes('doorGunLineModel')&&DL.on===true,'a living switch, on');
 const run=on=>{
  const was=DL.on;DL.on=on;
  try{
   const {s}=setup('rescue','early',1),O=s.outbreak;
   /* The aircraft down at the landing site; one of them 15 m off with a clear line; one of the people halfway. */
   const h={x:O.lz.x,y:O.lz.y,z:0,gunAt:0};
   let v=null,at=null;
   for(let k=0;k<16&&!at;k++){const a=k/16*Math.PI*2,q={x:h.x+Math.cos(a)*15,y:h.y+Math.sin(a)*15};if(!s.blocked(q.x,q.y,.5)&&!s.ray({x:h.x,y:h.y},q))at={a,q};}
   assert(at,'open ground round the landing site');
   const near=s.infectedAll().filter(u=>u.zombie&&u.alive).sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y));
   v=near[0];v.x=at.q.x;v.y=at.q.y;
   for(const w of near.slice(1))if(Math.hypot(w.x-h.x,w.y-h.y)<20){w.x+=60;w.y+=60;}   // nobody else as near
   const c=s.units[O.civilians[0]];c.x=h.x+Math.cos(at.a)*7.5;c.y=h.y+Math.sin(at.a)*7.5;c.posture='stand';c.incapacitated=false;
   const before=s.projectiles.length,st={...DL.stats};
   s.heliGunner(h);
   const shots=s.projectiles.slice(before).filter(p=>p.doorGun);
   const atPerson=shots.filter(p=>{const d=Math.hypot(p.vx,p.vy),ux=p.vx/d,uy=p.vy/d,fx=c.x-h.x,fy=c.y-h.y;return Math.abs(fx*uy-fy*ux)<1&&fx*ux+fy*uy>0;}).length;
   return{shots:shots.length,atPerson,held:DL.stats.held-st.held,shifted:DL.stats.shifted-st.shifted};
  }finally{DL.on=was;}
 };
 const a=run(true),b=run(false);
 report.doorGun={on:a,off:b};
 assert.equal(a.atPerson,0,'on: no burst through the person on his line ('+JSON.stringify(a)+')');
 assert(a.held+a.shifted===1,'on: he held, or took another');
 assert(b.shots>0&&b.atPerson>0,'off: the burst goes through the person, as before ('+JSON.stringify(b)+')');
});

/* ---- the arrivals ---- */
const night=(seed,N,hours,arrivals)=>{
 const town=S.townBuild({seed,population:N});
 const p0=S.townSeedOutbreak(town,{arrivals});
 const t0=town.clock.t;S.townRun(town,t0+hours*3600,30);
 const P=town.reg.persons;let bitten=0,live=0;const cells=new Set();
 for(let i=0;i<town.reg.count;i++){
  if(P.expAt[i]>=0){bitten++;}
  if(P.state[i]===ST.exposed||P.state[i]===ST.infected)live++;
 }
 for(const e of S.townLogFind(town,['exposed','turned']))if(e.place>=0)cells.add(S.townPlaceCell(town,e.place));
 return{town,p0,t0,bitten,live,places:cells.size};
};

test('The arrivals: four or five index cases at the bus, the highway and the ward, each the register\'s, each on his own clock',()=>{
 for(const [seed,N] of [[3,14000],[4,5000]]){
  const town=S.townBuild({seed,population:N}),P=town.reg.persons,plan=town.plan,G=plan.cw;
  const p0=S.townSeedOutbreak(town,{arrivals:true}),t0=town.clock.t;
  S.townRun(town,t0+90*60,30);
  const A=town.arrivals;
  report['arrivals'+N]=A.map(a=>({item:a.item,at:Math.round((a.t-t0)/60),turnIn:Math.round((a.turnAt-a.t)/60)}));
  assert(A.length>=4&&A.length<=5,'four or five index cases ('+A.length+')');
  assert.equal(A[0].pid,p0,'the traveller first');
  const items=new Set(A.map(a=>a.item));
  assert(items.has(0)&&items.has(2),'the bus and the highway');
  const hosp=plan.sites.some(s=>s.kind==='hospital');
  assert(items.has(hosp?3:4),hosp?'a transfer to the hospital':'a resident back to the care home');
  const hhs=A.map(a=>P.hh[a.pid]).filter(h=>h>=0);
  assert.equal(new Set(hhs).size,hhs.length,'each from a household of his own');
  for(const a of A){
   assert(!a.due,'every one has come in by half past nine');
   assert(a.pid>=0&&a.pid<town.reg.count,'a person of the register');
   assert(P.expAt[a.pid]<=a.t,'bitten before he arrived');
   if(a.pid!==p0)assert(a.turnAt>a.t+60,'still himself when he arrives, on a clock from his bite');
   const log=S.townLogFind(town,['arrival'],e=>e.pid===a.pid);assert(log.length===1,'his arrival on record');
  }
  /* The driver came in where an arterial leaves the town, and set out for home by car. */
  const d=A.find(a=>a.item===2);
  const at=S.townLogFind(town,['arrival'],e=>e.pid===d.pid)[0],c=S.townPlaceCell(town,at.place),x=c%G,y=Math.floor(c/G);
  assert(x===0||y===0||x===G-1||y===plan.ch-1,'at the edge of the town');
  const moved=S.townLogFind(town,['moved'],e=>e.pid===d.pid&&e.t>=d.t);
  assert(moved.length&&moved[0].item===1,'and home by car');
  assert(S.townCensus(town).ok,'the census adds up');
 }
});

test('Off, the traveller alone, and the night as it was',()=>{
 const a=night(5,3000,1,false);
 ARR.on=false;let b;try{b=night(5,3000,1,true);}finally{ARR.on=true;}
 assert.equal(S.townLogDigest(b.town),S.townLogDigest(a.town),'the same night');
 assert(!b.town.arrivals,'no arrivals');
});

test('The night: more bitten with the evening\'s arrivals than from the traveller alone, in more places; his alone fizzle as often',()=>{
 const one=[],many=[];
 for(let seed=11;seed<=16;seed++){one.push(night(seed,3000,2,false));many.push(night(seed,3000,2,true));}
 const r=a=>a.map(x=>({bitten:x.bitten,live:x.live,places:x.places}));
 report.night={traveller:r(one),arrivals:r(many)};
 assert(sum(many.map(x=>x.bitten))>sum(one.map(x=>x.bitten)),'more bitten in two hours ('+sum(many.map(x=>x.bitten))+' against '+sum(one.map(x=>x.bitten))+')');
 assert(sum(many.map(x=>x.places))>sum(one.map(x=>x.places)),'in more places');
 const fz=a=>a.filter(x=>x.live===0).length;
 assert(fz(one)>=fz(many),'the traveller alone fizzles at least as often ('+fz(one)+' against '+fz(many)+')');
});

test('A bitten person brings his bite onto the map and turns there at his time; his row is the one he became; off, he never turns there',()=>{
 const EX=S.exposedOnMapModel;
 assert(S.livingSwitches.includes('exposedOnMapModel')&&EX.on===true,'a living switch, on');
 /* Rows at home in the window, promoted by sight: FIRST NIGHT's opening (town-lod.js S.fnStartModel) puts everybody at
    home on the map from the start, so it is off here (the bite comes onto the map with him the same way either way). */
 const FNS=S.fnStartModel;
 const run=on=>{
  const was=EX.on,fw=FNS&&FNS.on;EX.on=on;if(FNS)FNS.on=false;
  try{
   S.settings=S.firstNightSettings('small');
   const s=new S(2);s.setAutoplay(true);
   const town=s.town,P=town.reg.persons,at0=town.clock.at0;
   /* Two well at home in the window, bitten a minute ago; then seen (promoted). The first is due to turn in ten
      seconds; the second is killed on the map before his time, and gets up. */
   const pids=[];
   for(const d of Object.keys(town.plan.window.bind.dwellings)){
    for(const j of S.townOcc(town,S.townPlace(PK.dwelling,+d)))if(P.tier[j]===2&&P.state[j]===ST.well&&P.age[j]>=18&&pids.length<2)pids.push(j);
    if(pids.length>=2)break;
   }
   assert(pids.length===2,'two at home in the window');
   const [pid,p2]=pids;
   for(const j of pids){P.state[j]=ST.exposed;P.expAt[j]=at0+s.time-60;P.turnAt[j]=at0+s.time+(j===pid?10:3600);}
   const u=s.promote(pid,'sight'),u2=s.promote(p2,'sight');assert(u&&u2,'onto the map');
   s.incapacitate(u2,true,'test');
   const name=j=>Object.keys(ST).find(k=>ST[k]===P.state[j]);
   for(let i=0;i<30*15;i++)s.step(1/30);
   const z=s.infectedAll().find(v=>v.zombie&&v.pid===pid&&v.turnedFrom===u.id);
   const r={turned:!!u.turned,carried:!!(u.exposure&&u.exposure.fromRow),state:name(pid),follows:!!z&&P.unit[pid]===z.id,killed:name(p2)};
   /* Put down on the map: his row is put down. */
   if(z){s.incapacitate(z,true,'test');for(let i=0;i<45;i++)s.step(1/30);r.after=name(pid);}
   /* The other gets up (infection.js: 35-110 s) and his row with him. */
   for(let i=0;i<30*110&&!s.result;i++)s.step(1/30);
   const z2=s.infectedAll().find(v=>v.zombie&&v.pid===p2&&v.turnedFrom===u2.id);
   /* (His row follows the one that got up: its unit, or a row again if it went indoors unseen and was demoted.) */
   r.rose=!!(u2.risen&&z2);r.risenRow=name(p2);r.risenFollows=!!z2&&(P.unit[p2]===z2.id||P.tier[p2]===2&&z2.editorRemoved);r.risenTier=P.tier[p2];
   return r;
  }finally{EX.on=was;if(FNS)FNS.on=fw;}
 };
 const a=run(true),b=run(false);
 report.exposedOnMap={on:a,off:b};
 assert(a.carried&&a.turned,'on: he carried his bite and turned on the map ('+JSON.stringify(a)+')');
 assert(a.state==='infected'&&a.follows,'his row is the one he became');
 assert.equal(a.after,'putDown','and put down when that one is');
 assert.equal(a.killed,'dead','one killed on the map is dead in his row');
 assert(a.rose&&a.risenRow==='infected'&&a.risenFollows,'and when he gets up, his row is the one that got up ('+JSON.stringify(a)+')');
 assert(!b.turned&&!b.carried&&b.state==='exposed','off: no bite on him, and he walks past his time ('+JSON.stringify(b)+')');
 assert(!b.rose&&b.risenRow==='dead','off: killed with no bite on him on the map, he stays dead, as before');
});

test('FIRST NIGHT opens on the evening\'s arrivals, and its report lists them',()=>{
 S.settings=S.firstNightSettings('small');
 const s=new S(3);s.setAutoplay(true);
 for(let i=0;i<30*5;i++)s.step(1/30);
 const rep=s.firstNightReport();
 assert(rep.index&&rep.index.cases.length>=4,'the index cases on the report ('+(rep.index?rep.index.cases.length:0)+')');
 assert(rep.index.cases.some(c=>c.by==='bus')&&rep.index.cases.some(c=>c.by==='highway')&&rep.index.cases.some(c=>c.by==='care home'||c.by==='hospital'),
  'by the bus, the highway and the ambulance');
 /* Those still on their way when the shift was called come in during the night. */
 const due=rep.index.cases.filter(c=>c.now==='on his way');
 for(const c of due)assert(c.at>s.town.clock.t-s.time,'one still to come is due after the call');
 report.firstNight={cases:rep.index.cases,bitten:rep.index.bitten,call:s.town.preroll&&s.town.preroll.call&&s.town.preroll.call.words};
});

(async()=>{
 const t0=Date.now();
 for(const [name,f] of tests){const a=Date.now();await f();console.log('PASS '+name+' ('+((Date.now()-a)/1000).toFixed(1)+' s)');n++;}
 console.log(JSON.stringify(report));
 console.log(n+'/'+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(0)+'s');
})().catch(e=>{console.error(e);process.exit(1);});
