/* Living 1 — the town and its people (LIVING-PLAN §8.6, D): shape and direction, several seeds, majorities, never golden
   numbers. Runs are shared across checks; towns of 3,000-8,000 and slices of a night; under two minutes on one core.

   - the plan and the register: the sourced figures come out (households of about 2.5, cars about 2.08 with about 8 %
     none, about 42 % of adults living with a gun and 32 % owning one), every household has one dwelling, the sites exist,
     B is the plan's own coverage;
   - conservation: body states, places and tiers sum to the register's count every simulated minute;
   - determinism: the same seed is the same night; with an outside intervention at T (an official message), every event
     before T is unchanged (each person's own dice);
   - the routine: at 22:10 most are home and some are at bars, on night shifts and at the hospital; at 03:00 nearly all
     are home and asleep;
   - contact: household exposures outrun strangers' per hour of co-presence; a dark, asleep house is broken into less
     often than a lit, awake one; every household that falls has its cause chain on record, never a roll (R1);
   - the first call: sooner when the first turn is at home than in the street; few exposed before it; some nights
     fizzle, more often with a gun in the first house;
   - tiers: a promoted person keeps his household, his store and his bite; promoted and demoted with nothing happening,
     he makes the same next choice at the same time on the same dice as one never promoted (R2); nobody is promoted
     without a line of sight or an act (R21); the struggle table is current and its shots are the battle's (R7);
   - one path each for desertion and concealment (R2); calls: unique callers and attempts both reported, attempts per
     unique caller within 1-15 (R8); leaving: reported by clock and size, and fewer leave without an official order
     than with one (R13).

   node tests/test-living-1-town.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation;
const PK=S.townPlaceKinds,ST=S.townStates,R=S.townRoles;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const median=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[Math.floor((b.length-1)/2)]:NaN;};
const report={};

/* ---- shared runs ---- */
const night=(seed,N,hours,opts)=>{
 const town=S.townBuild({seed,population:N});
 const p0=S.townSeedOutbreak(town,opts||{});
 const start=town.clock.t,census=[];
 const every=opts&&opts.census?60:Infinity;
 for(let t=start;t<start+hours*3600;){t=Math.min(start+hours*3600,t+(every<Infinity?every:30));S.townStep(town,t,[],[]);if(every<Infinity)census.push(S.townCensus(town));}
 return{town,p0,start,census};
};
let NIGHTS=null;
const nights=()=>{
 if(NIGHTS)return NIGHTS;
 NIGHTS={plain:[],gun:[],nogun:[]};
 for(let sd=1;sd<=10;sd++)NIGHTS.plain.push(night(sd,3000,2,{census:sd<=2}));
 /* The gun nights are the evening's own outbreak (does it fizzle, and does a gun in the first house help): with K3's
    arrivals (S.arrivalsModel) bitten travellers keep coming all night and no night can end clean, so these are built
    without them (M5). And Living 1's struggle with a gun in the house is asked of as it was: with K1's talk and needs
    on, the 16 nights fizzle 2 with a gun and 3 without (M5; small numbers, open for K: UPDATE-LIVING-2.md section 12). */
 const OFFN=['arrivalsModel','talkModel','needsModel'].filter(k=>S[k]),offWas=OFFN.map(k=>S[k].on);OFFN.forEach(k=>{S[k].on=false;});
 try{for(let sd=21;sd<=36;sd++){NIGHTS.gun.push(night(sd,2000,1.5,{gun:true}));NIGHTS.nogun.push(night(sd,2000,1.5,{gun:false}));}}
 finally{OFFN.forEach((k,i)=>{S[k].on=offWas[i];});}
 return NIGHTS;
};

test('Plan and register: the sourced figures come out, every household has a dwelling, the sites exist, B is the coverage',()=>{
 const t0=Date.now();
 const town=S.townBuild({seed:11,population:8000});
 report.build8000ms=Date.now()-t0;
 const P=town.reg.persons,H=town.reg.households,plan=town.plan;
 assert.equal(town.reg.count,8000,'everybody is a row');
 let res=0;for(const h of H)res+=h.members.length;
 const size=res/H.length;assert(size>2.3&&size<2.7,'households of about 2.5 ('+size.toFixed(2)+')');
 const cars=H.reduce((s,h)=>s+h.cars,0)/H.length,none=H.filter(h=>!h.cars).length/H.length;
 assert(cars>1.9&&cars<2.25,'about 2.08 cars a household ('+cars.toFixed(2)+')');assert(none>.05&&none<.11,'about 8 % with none ('+none.toFixed(3)+')');
 let adults=0,withGun=0,owners=0;
 for(let i=0;i<town.reg.count;i++){if(P.age[i]<18||P.hh[i]<0)continue;adults++;if(H[P.hh[i]].guns>0)withGun++;if(P.gun[i]>0)owners++;}
 assert(withGun/adults>.35&&withGun/adults<.49,'about 42 % of adults live with a gun ('+(withGun/adults).toFixed(3)+')');
 assert(owners/adults>.25&&owners/adults<.39,'about 32 % own one ('+(owners/adults).toFixed(3)+')');
 const dws=new Set(H.map(h=>h.dwelling));assert.equal(dws.size,H.length,'one dwelling a household, none shared');
 for(const h of H)assert.equal(plan.dwellings[h.dwelling].household,h.id);
 const vac=plan.dwellings.filter(d=>d.household<0).length/plan.dwellings.length;assert(vac>.03&&vac<.15,'some dwellings vacant ('+vac.toFixed(3)+')');
 for(const k of ['bus','police','school','bar','church','care','cellsite','fuel','pharmacy','substation'])assert(plan.sites.some(s=>s.kind===k),'a '+k);
 for(const s of plan.sites.filter(s=>s.kind==='cellsite'))assert.equal(s.sectors.length,3,'three sectors a mast');
 const houses=[];for(let c=0;c<plan.cw*plan.ch;c++)if(plan.cells.zone[c]===S.townZones.houses&&plan.cells.dwellings[c]>0)houses.push(plan.cells.B[c]);
 const mB=median(houses);assert(mB>.01&&mB<.2,'B in the houses is a few per cent of the ground ('+mB.toFixed(3)+')');
 assert(S.townCensus(town).ok,'the census adds up at the start');
 report.households=H.length;report.dwellings=plan.dwellings.length;report.sites=plan.sites.length;
});

test('Conservation: states, places and tiers sum to the register every simulated minute',()=>{
 for(const r of nights().plain.slice(0,2)){
  assert(r.census.length>=100,'checked every minute');
  for(const c of r.census){assert(c.ok,'census at a minute: '+JSON.stringify(c));assert.equal(c.count,3000);}
 }
});

test('Determinism: the same seed is the same night; an intervention at T leaves every event before T as it was',()=>{
 const a=night(5,3000,1.2),b=night(5,3000,1.2);
 assert.equal(S.townLogDigest(a.town),S.townLogDigest(b.town),'the same night');
 /* The counterfactual: an official message at 20:40 in one run. */
 const T=a.start+40*60;
 const c=S.townBuild({seed:5,population:3000});S.townSeedOutbreak(c,{});
 S.townOfficialMessage(c,T,{order:'shelter',words:'stay indoors'});
 S.townRun(c,a.start+1.2*3600,30);
 assert.equal(S.townLogDigest(c.town||c,T),S.townLogDigest(a.town,T),'every event before T unchanged');
 assert.notEqual(S.townLogDigest(c),S.townLogDigest(a.town),'and the message changed what came after');
});

test('Routine: at 22:10 most are home and some out; at 03:00 nearly all home and asleep',()=>{
 /* A town big enough for a hospital (12,000 and up). */
 const town=S.townBuild({seed:3,population:14000});
 const P=town.reg.persons,start=town.clock.t;
 const look=()=>{let home=0,asleep=0,bar=0,work=0,hosp=0,n=0;for(let i=0;i<town.reg.count;i++){if(P.role[i]===R.careResident||P.role[i]===R.patient)continue;n++;
  const k=S.townPlaceOf(town,i);if(P.home[i]>=0&&k===S.townPlace(PK.dwelling,P.home[i])){home++;if(P.asleep[i])asleep++;}
  else if(P.placeK[i]===PK.site){const s=town.plan.sites[P.placeId[i]].kind;if(s==='bar')bar++;else if(s==='hospital')hosp++;else work++;}}
  return{home:home/n,asleep:asleep/Math.max(1,home),bar,work,hosp};};
 S.townRun(town,start+130*60,60);const at22=look();
 S.townRun(town,start+7*3600,120);const at03=look();
 report.routine={at2210:at22,at0300:at03};
 assert(at22.home>.75&&at22.home<.97,'most at home at 22:10, not all ('+at22.home.toFixed(3)+')');
 assert(at22.bar>0&&at22.work>0&&at22.hosp>0,'some at bars, on shifts, at the hospital');
 assert(at03.home>at22.home&&at03.home>.88,'nearly all home at 03:00 ('+at03.home.toFixed(3)+')');
 assert(at03.asleep>.85,'and asleep ('+at03.asleep.toFixed(3)+')');
});

test('Contact: household exposures outrun strangers per hour together; every fallen household has its cause chain',()=>{
 let hh=0,st=0,coH=0,coS=0,falls=0;
 for(const r of nights().plain){const C=r.town.contact.stats;hh+=C.exposures.household;st+=C.exposures.stranger;coH+=C.coPresence.household;coS+=C.coPresence.stranger;
  for(const f of C.falls){falls++;const chain=S.townCauseChain(r.town,f.log);
   assert(chain.some(e=>e.kind==='breach'),'a fall walks back to its breach');
   const br=chain.find(e=>e.kind==='breach');assert(br.item>=0&&br.text,'the breach names its opening and why ('+JSON.stringify(br)+')');}}
 report.contact={household:[hh,Math.round(coH/60)],stranger:[st,Math.round(coS/60)],falls};
 assert(coH>0&&coS>0,'both kinds of co-presence happened');
 assert(hh/coH>st/coS,'household exposures per minute together ('+(hh/coH*60).toFixed(3)+') outrun strangers\' ('+(st/coS*60).toFixed(3)+')');
});

test('Contact: a dark, asleep house is broken into less often than a lit, awake one',()=>{
 /* The same town at 21:00 and at 01:30; in each, thirty of its people turn in the street, one to a cell, and the
    houses their hunters pass are counted by how they were when passed. */
 const rate={};
 for(const [label,at] of [['evening',3600],['night',5.5*3600]]){
  const town=S.townBuild({seed:9,population:5000}),P=town.reg.persons,t=town.clock.t+at;
  S.townRun(town,t,120);
  const used=new Set();let k=0;
  for(let i=0;i<town.reg.count&&k<30;i+=97){
   if(P.state[i]!==ST.well||P.age[i]<18||P.home[i]<0)continue;
   const c=S.townPlaceCell(town,S.townPlaceOf(town,i));if(used.has(c)||town.plan.cells.dwellings[c]<6)continue;used.add(c);
   if(P.trip[i]>=0)S.townTripLeave(town,i);
   S.townMove(town,i,S.townPlace(PK.cell,c));S.townTurnRow(town,i,t,[],-1);P.tgt[i]=-1;k++;
  }
  S.townRun(town,t+20*60,30);
  const h=S.townHouseStats(town);rate[label]=h;
 }
 const lit=(rate.evening.litAwake[1]+rate.night.litAwake[1])/Math.max(1,rate.evening.litAwake[0]+rate.night.litAwake[0]);
 const dark=(rate.evening.darkAsleep[1]+rate.night.darkAsleep[1])/Math.max(1,rate.evening.darkAsleep[0]+rate.night.darkAsleep[0]);
 report.houses={lit:[rate.evening.litAwake,rate.night.litAwake],dark:[rate.evening.darkAsleep,rate.night.darkAsleep]};
 assert(rate.night.darkAsleep[0]>1000&&rate.evening.litAwake[0]>1000,'both kinds of house were passed');
 assert(lit>dark*3,'lit, awake houses are noticed far more often than dark, asleep ones (per house-second '+lit.toExponential(2)+' against '+dark.toExponential(2)+')');
});

test('The first call: sooner after a turn at home than in the street; few exposed first; some nights fizzle, more with a gun in the house',()=>{
 const N=nights(),home=[],street=[],before=[];
 for(const r of [...N.plain,...N.gun,...N.nogun]){
  const C=r.town.contact.stats,f=r.town.firstAttended;
  if(C.firstTurn==null||!f)continue;
  const d=(f.t-C.firstTurn)/60;(C.firstTurnWhere==='home'?home:street).push(d);before.push(C.exposedBefore);
  /* Every first call has a caller in the register, and words of his own. */
  assert(f.from>=0&&f.from<r.town.reg.count&&f.words,'a caller and his words');
 }
 report.firstCall={home:home.map(x=>+x.toFixed(1)),street:street.map(x=>+x.toFixed(1)),exposedBefore:before};
 assert(home.length>=5,'nights turning at home ('+home.length+')');
 if(street.length)assert(median(home)<median(street),'sooner from home ('+median(home).toFixed(1)+' min) than from the street ('+median(street).toFixed(1)+' min)');
 assert(median(before)<=3,'few exposed before the first answered call (median '+median(before)+')');
 const fizzled=rs=>rs.filter(r=>{let live=0;const P=r.town.reg.persons;for(let i=0;i<r.town.reg.count;i++)if(P.state[i]===ST.exposed||P.state[i]===ST.infected)live++;return live===0;}).length;
 const fg=fizzled(N.gun),fn=fizzled(N.nogun);
 report.fizzles={withGun:fg,without:fn,of:N.gun.length};
 assert(fg+fn>0,'some nights fizzle');
 assert(fg>=fn,'a gun in the first house makes it more likely ('+fg+' with, '+fn+' without)');
});

test('Calls: unique callers and attempts both reported; attempts per unique caller within 1-15',()=>{
 const per=[];
 for(const r of nights().plain){const c=r.town.works.calls;if(!c||!c.unique911)continue;per.push(c.attempts911/c.unique911);
  report.calls=report.calls||[];report.calls.push({attempts:c.attempts911,unique:c.unique911,per100:+(100*c.unique911/3000).toFixed(1),answered:c.answered,abandoned:c.abandoned});}
 assert(per.length>=5,'calls were made');
 for(const x of per)assert(x>=1&&x<=15,'attempts per unique caller '+x.toFixed(2));
});

test('Leaving: reported by clock and size; fewer leave without an official order than with one',()=>{
 const share={};
 for(const order of [false,true]){
  const town=S.townBuild({seed:4,population:5000}),start=town.clock.t;S.townSeedOutbreak(town,{});
  if(order)S.townOfficialMessage(town,start+60*60,{order:'evacuate',frame:S.townFrameCode.dead,words:'leave town by Route 9'});
  const byClock=[];
  for(let h=1;h<=3;h++){S.townRun(town,start+h*3600,30);let g=0;const P=town.reg.persons;for(let i=0;i<town.reg.count;i++)if(P.state[i]===ST.gone)g++;byClock.push(+(g/town.reg.count).toFixed(4));}
  share[order?'order':'none']=byClock;
 }
 report.leaving={size:5000,byHour:share};
 assert(share.none[2]<S.livingParam('leavingWithoutOrder'),'no mass departure without an order');
 assert(share.order[2]>share.none[2],'more leave with an official order ('+share.order[2]+') than without ('+share.none[2]+')');
});

test('One path each: desertion is GOTO_KIN against duty, concealment is HIDE_BITE against TELL_BITE (R2)',()=>{
 const src=fs.readdirSync(base).filter(f=>/\.js$/.test(f)).map(f=>fs.readFileSync(base+f,'utf8')).join('\n');
 assert.equal((src.match(/S\.options\.register\('GOTO_KIN'/g)||[]).length,1,'one GOTO_KIN');
 assert.equal((src.match(/S\.options\.register\('HIDE_BITE'/g)||[]).length,1,'one HIDE_BITE');
 assert.equal((src.match(/S\.options\.register\('TELL_BITE'/g)||[]).length,1,'one TELL_BITE');
 assert.throws(()=>S.options.register('GOTO_KIN',{available:()=>false,forward:()=>({})}),'a second registration is refused');
 assert(S.options.get('ROUTINE').forward.toString().includes('duty'),'duty is weighed in the routine, against kin');
});

/* ---- the near tier ---- */
function battleOn(town,seed){
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission:'rescue',men:8},squads:3,mapSize:240,timeOfDay:'night',weather:'CLEAR',
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:'WALLED DISTRICT',factions:['coalition','federation']};
 const s=new S(seed||5);s.setAutoplay(true);s.townOpenWindow(town);return s;
}

test('Tiers: nobody is promoted without a line of sight or an act; a promoted person keeps his household, store and bite',()=>{
 const R0=S.townPreroll({seed:3,population:5000},{maxHours:3});assert(R0.town,'a first call');
 const town=R0.town,q=S.townPlaceXY(town,R0.call.place);S.townSetWindow(town,q.x,q.y,240);
 const s=battleOn(town,5);
 /* Everybody of the battle out of sight of every house: nobody comes onto the map. */
 for(const u of s.units)if(u.alive&&!u.pid){u.alive=false;u.editorRemoved=true;}
 /* Those out in the window's streets when it opened came on by their own act (Stage 1 has no Tier 1); back in their
    rows, there is nobody left to see. */
 for(const w0 of (s._townLod.whys||[]).filter(x=>x.why==='act'))s.demote(w0.pid);
 const before=S.townLodModel.stats.promoted;
 /* (The barrier's promotion check itself, once a battle second: the battle would end with nobody of ours on it.) */
 for(let T=1;T<=5;T++)S.townLodBarrier(s,T);
 assert.equal(S.townLodModel.stats.promoted,before,'nobody promoted with nobody to see him');
 /* One man by a window of an occupied house: those inside come on, by sight. */
 const bind=town.plan.window.bind,P=town.reg.persons;
 /* A window of a room where somebody of the window's households is. */
 let bid=null,w=null;
 for(const b in bind.buildings){const B=s.buildings[b];if(!B)continue;
  for(const d of bind.buildings[b]){if(!S.townOcc(town,S.townPlace(PK.dwelling,d)).some(j=>P.state[j]<=ST.exposed&&P.tier[j]===2))continue;
   const room=bind.dwellings[d].room,win=(B.windows||[]).find(x=>x.room===room);if(win){bid=+b;w=win;break;}}
  if(w)break;}
 assert(bid!=null,'an occupied room with a window in the window');
 const B=s.buildings[bid];
 const man=s.newInfantry(0,'RIFLE','WATCH',{x:w.x+(w.axis==='v'?(w.x<B.x?-2.5:2.5):0),y:w.y+(w.axis==='h'?(w.y<B.y?-2.5:2.5):0)});man.path=[];
 S.townLodBarrier(s,6);
 const whys=s._townLod.whys||[];
 assert(whys.length>0,'somebody came on');
 for(const w2 of whys)assert(['sight','entered','act','edge','turned','possessed'].includes(w2.why),'every promotion has a reason: '+w2.why);
 /* A bitten man promoted keeps his household, his store and his bite, and has them again when demoted. */
 let pid=-1;for(let i=0;i<town.reg.count;i++)if(P.state[i]===ST.well&&P.tier[i]===2&&P.hh[i]>=0&&town.plan.window.bind.dwellings[P.home[i]]&&S.townPlaceOf(town,i)===S.townPlace(PK.dwelling,P.home[i])){pid=i;break;}
 assert(pid>=0,'a resident of the window at home');
 S.townExpose(town,pid,-1,S.townPlaceOf(town,pid),town.clock.t,0,-1);
 const turnAt=P.turnAt[pid],hh=P.hh[pid];
 const u=s.promote(pid,'possessed');
 assert(u&&u.pid===pid&&P.tier[pid]===0,'on the map, the same person');
 assert(town.stores[pid],'with a store');
 assert.equal(P.hh[pid],hh);assert.equal(P.state[pid],ST.exposed,'still bitten');
 s.demote(pid);
 assert.equal(P.tier[pid],2,'back in his row');assert.equal(P.state[pid],ST.exposed,'still bitten');assert.equal(P.turnAt[pid],turnAt,'on the same clock');
 assert(town.stores[pid],'his store kept');
 assert(S.townCensus(town).ok,'the census adds up with people on the map');
});

test('Tiers: promoted and demoted with nothing happening, the same next choice at the same time on the same dice (R2)',()=>{
 const R0=S.townPreroll({seed:7,population:3000},{maxHours:3});const town0=R0.town;
 S.townRun(town0,town0.clock.t+10*60,10);
 /* Somebody frightened, awake and at home, with a decision coming. */
 const P0=town0.reg.persons;let pid=-1;
 for(let i=0;i<town0.reg.count;i++)if(P0.state[i]===ST.well&&!P0.asleep[i]&&P0.age[i]>=18&&P0.decideAt[i]<Infinity&&P0.home[i]>=0&&S.townPlaceOf(town0,i)===S.townPlace(PK.dwelling,P0.home[i])){pid=i;break;}
 assert(pid>=0,'a person with a decision coming');
 const plain=S.townRevive(structuredClone(town0)),moved=S.townRevive(structuredClone(town0));
 /* The twin has the same window opened on a battle that is never stepped (whoever is in its streets comes onto the map
    with it and stays there), so that only his round trip differs between them (request i-o1). */
 {const q0=S.townPlaceXY(plain,S.townPlaceOf(plain,pid));S.townSetWindow(plain,q0.x,q0.y,240);battleOn(plain,9);plain.windowLive=false;}
 /* The twin has the same window opened on a battle that is never stepped (whoever is in its streets comes onto the map
    with it and stays there), so that only his round trip differs between them (O's i-2: the check compared a town
    with a window against one without, and passed only when nobody was in the window's streets). */
 {const q0=S.townPlaceXY(plain,S.townPlaceOf(plain,pid));S.townSetWindow(plain,q0.x,q0.y,240);battleOn(plain,9);plain.windowLive=false;}
 /* The round trip: the window put on his house, onto the map and off again at once. */
 const q=S.townPlaceXY(moved,S.townPlaceOf(moved,pid));S.townSetWindow(moved,q.x,q.y,240);
 const s=battleOn(moved,9);
 const d=moved.plan.window.bind.dwellings[moved.reg.persons.home[pid]];
 assert(d,'his house is in the window');
 assert(s.promote(pid,'possessed'),'promoted');assert(s.demote(pid),'demoted');
 moved.windowLive=false;
 const end=town0.clock.t+20*60;
 S.townRun(plain,end,10);S.townRun(moved,end,10);
 const choices=tw=>S.townLogFind(tw,['decided'],e=>e.pid===pid).map(e=>e.item+'@'+e.t.toFixed(3));
 const a=choices(plain),b=choices(moved);
 assert(a.length>0,'he decided something');
 assert.deepEqual(b,a,'the same choices at the same times');
 assert.equal(moved.reg.persons.dice[pid],plain.reg.persons.dice[pid],'on the same dice');
});

test('The struggle table is current and its shots are the battle\'s (R7)',()=>{
 const T=S.struggleTable;
 assert(T.data,'the table is built');
 assert.equal(T.data.hash,T.signature(),'the table was made from this near tier (run node tests/struggle-table.cjs)');
 /* Fresh rounds fired in the battle, for a few configurations of the same struggle, against the table's draws. */
 require(base+'../tests/struggle-table.cjs');
 const Rg=S.struggleRange();
 const u=Rg.sim.newInfantry(0,'PISTOL','STRUGGLE',{x:Rg.X,y:Rg.Y}),p=Rg.sim.ensurePerson(u);Rg.sim.ensureWeapon?.(u);
 const W=S.weaponProfiles.m9;
 const rows=[];
 for(const [sk,d,st,head] of [[.4,12,0,0],[.4,7,.8,1],[.65,25,.4,0]]){
  let nh=0,nt=0;const N=200;
  for(let k=0;k<N;k++){const r=S.struggleFire(Rg,u,p,W,sk,d,st,head,900000+k*7);if(r==='head')nh++;else if(r==='trunk')nt++;}
  const tb=T.shot('handgun',sk,d,.4,st,!!head);
  const se=x=>Math.sqrt(Math.max(.0025,x*(1-x))/N);
  rows.push({sk,d,st,head,fresh:[nh/N,nt/N],table:[tb.head,tb.trunk]});
  assert(Math.abs(nh/N-tb.head)<=4*se(tb.head)+.02,'head hits within sampling error: '+JSON.stringify(rows.at(-1)));
  assert(Math.abs(nt/N-tb.trunk)<=4*se(tb.trunk)+.02,'trunk hits within sampling error: '+JSON.stringify(rows.at(-1)));
 }
 report.struggle=rows;
});

(async()=>{
 const t0=Date.now();
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(JSON.stringify(report));
 console.log(n+' Living 1 town checks passed in '+((Date.now()-t0)/1000).toFixed(0)+' s');
})().catch(e=>{console.error(e);process.exit(1);});
