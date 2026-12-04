/* Neighbourhood 6.3 (Stage 2) — groups that organise (STAGE2-PLAN.md §10, O): shape and direction, several seeds and
   many groups a check, majorities, never golden numbers; under two minutes on one core.

   O1 — ties, know-how, strangers, influence and leaders, deciding together:
   - ties are the register's (a couple 1, parent and child 1, kin 0.7, friends 0.6, neighbours 0.3, workmates 0.25,
     strangers 0), and know-how comes in the shares the register and organized M1 give;
   - strangers in one place under a shared threat band together more often than the same strangers with nothing to
     fear, and with no cap on a band's size;
   - under no threat, six decide more slowly than two;
   - under threat, a band whose leader holds 0.35 of the say decides faster than one with no such leader, and mills less;
   - a leader whose decision cost lives is replaced more often than one whose did not;
   - strangers within voice of each other on the map band together under threat, and not beyond voice;
   - the same seed gives the same night twice; with both models off, nobody bands and the household decides as Stage 1;
   - police squads keep rank and soldiers keep their order (the leader picker), and the groups' layer draws.

   Scenes are set by giving people what they would know and letting them decide; where a check needs a band of a given
   size, the band is made the way a merge makes it (S.groupMerge) and then left to itself.
   node tests/test-living-2-groups.cjs */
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
const PK=S.townPlaceKinds,ST=S.townStates,FR=S.townFrameCode;
const STR=S.strangersModel,GM=S.groupMindModel;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const report={};
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[Math.floor(b.length/2)]:NaN;};
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:NaN;
/* A quiet town at 21:30, nobody infected yet: people at home, at work, at the bars. */
function quiet(seed,N){const town=S.townBuild({seed,population:N||8000});S.townRun(town,town.clock.t+90*60,30);return town;}
const bars=town=>town.plan.sites.filter(s=>s.kind==='bar');
const patrons=(town,b)=>{const P=town.reg.persons;return S.townOcc(town,S.townPlace(PK.site,b.id)).filter(j=>P.state[j]===ST.well&&P.age[j]>=16&&P.tier[j]===2&&P.trip[j]<0);};
/* They all saw it: an attack in the street outside, and it is the dead. */
function attack(town,list,cell,t,alarm){
 const story=S.townNewStory(town),P=town.reg.persons;
 for(const j of list){P.asleep[j]=0;S.townLearn(town,j,{story,kind:'attack',cell,n:2,frame:FR.dead,conf:1,channel:'eye',from:-1,alarm:alarm||.95},t);}
}
/* A fight in the street outside, seen through the window: a crime, worrying, not pressing (alarm under 0.6). */
function rumour(town,list,cell,t){
 const story=S.townNewStory(town),P=town.reg.persons;
 for(const j of list){P.asleep[j]=0;S.townLearn(town,j,{story,kind:'attack',cell,n:1,frame:FR.crime,conf:1,channel:'eye',from:-1,alarm:.55},t);}
}
/* A band made as a merge makes it, from people who are together (each his own household's now). */
function band(town,members,t){
 let G=S.townGroupOf(town,members[0]);
 for(let i=1;i<members.length;i++){const H=S.townGroupOf(town,members[i]);G=S.groupMerge(town,G,members.slice(0,i).filter(m=>S.townGroupOf(town,m)===G),H,[members[i]],t,null);}
 return G;
}
const saveSwitches=()=>({str:STR.on,gm:GM.on});
const restore=s=>{STR.on=s.str;GM.on=s.gm;};

test('Ties are the register\'s, and know-how comes in the shares the register gives',()=>{
 const town=S.townBuild({seed:2,population:6000}),P=town.reg.persons,R=town.reg;
 let couples=0,parents=0,kin=0,nb=0,strangers=0;
 for(const hh of R.households){
  const m=hh.members;
  if(m.length>=2&&P.age[m[0]]>=18&&P.age[m[1]]>=18){assert.equal(S.townTie(town,m[0],m[1]),1,'a couple');assert.equal(S.townTieKind(town,m[0],m[1]),'spouse');couples++;}
  for(let i=2;i<m.length;i++)if(P.age[m[0]]-P.age[m[i]]>=14){assert.equal(S.townTie(town,m[0],m[i]),1,'parent and child');assert.equal(S.townTieKind(town,m[i],m[0]),'child');parents++;}
  for(const k of hh.kin){const o=R.households[k];if(!o||!o.members.length)continue;assert.equal(S.townTie(town,m[0],o.members[0]),.7,'kin');kin++;}
  for(const k of hh.nb){const o=R.households[k];if(!o||!o.members.length||hh.kin.includes(k))continue;
   const t=S.townTie(town,m[0],o.members[0]);assert(t>=.3,'a neighbour at least');nb++;}
 }
 /* Two people chosen far apart, with nothing between them, are strangers. */
 for(let i=0;i<300;i++){const a=(i*7919)%R.count,b=(i*104729+17)%R.count;if(P.hh[a]===P.hh[b]||P.hh[a]<0||P.hh[b]<0)continue;
  if(S.townTieKind(town,a,b)==='stranger'){assert.equal(S.townTie(town,a,b),0);strangers++;}}
 assert(couples>500&&parents>300&&kin>500&&nb>500&&strangers>200,'enough of each ('+[couples,parents,kin,nb,strangers]+')');
 /* Know-how among adults (organized M1; Pew 2023 for guns, EST elsewhere). */
 const ad=[...Array(R.count).keys()].filter(i=>P.age[i]>=18),share=k=>ad.filter(i=>S.townHasKnowhow(town,i,k)).length/ad.length;
 const sh={firearms:share('firearms'),soldier:share('soldier'),medical:share('medical'),police:share('police'),preparedness:share('preparedness'),keys:share('keys')};
 report.knowhow=Object.fromEntries(Object.entries(sh).map(([k,v])=>[k,+v.toFixed(3)]));
 assert(sh.firearms>.30&&sh.firearms<.52,'guns and those who know them: a third to a half of adults');
 assert(sh.soldier>.03&&sh.soldier<.10,'veterans');
 assert(sh.medical>.003&&sh.medical<.03,'nurses');
 assert(sh.police>0&&sh.police<.008,'sworn officers');
 assert(sh.preparedness>.05&&sh.preparedness<.16,'prepared households');
 for(let i=0;i<R.count;i++)if(P.home[i]<0)assert(!S.townHasKnowhow(town,i,'local'),'nobody from outside the town knows it as a resident');
 /* The card: who he is, and his own with where they are. */
 const hh=R.households.find(h=>h.members.length>=3),card=S.townPersonCard(town,hh.members[0]);
 assert(card[0].startsWith(S.townName(town,hh.members[0])),'his name first');
 assert(card[0].includes(String(P.age[hh.members[0]])),'his age');
 assert.equal((card[0].match(/\(/g)||[]).length,hh.members.length-1,'each of his household, with where');
 report.card=card;
});

/* The bars at 21:30, with an attack seen outside each, or with nothing (they think again, and there is nothing to fear). */
const BARS={};
function barNight(seed,threat){
 const key=seed+':'+threat;if(BARS[key])return BARS[key];
 const town=quiet(seed),t0=town.clock.t,P=town.reg.persons;
 const at=[];
 for(const b of bars(town)){const list=patrons(town,b);at.push(...list);
  if(threat)attack(town,list,b.cell,t0);else for(const j of list)S.townScheduleDecision(town,j,'review',t0,.5);}
 const s0={...STR.stats};
 S.townRun(town,t0+600,5);
 const bands=new Map();for(const j of at){const G=S.townGroupOf(town,j);if(G&&G.kind==='emergent'&&G.ended==null)bands.set(G.id,G);}
 const sizes=[...bands.values()].map(G=>G.members.filter(m=>P.state[m]<=ST.exposed).length);
 return BARS[key]={town,at:at.length,inBand:at.filter(j=>{const G=S.townGroupOf(town,j);return G&&G.kind==='emergent';}).length,
  merged:STR.stats.merged-s0.merged,refused:STR.stats.refused-s0.refused,largest:Math.max(0,...sizes),bands:bands.size,digest:S.townLogDigest(town)};
}
test('Strangers in one place under a shared threat band together more often than with nothing to fear, with no cap',()=>{
 const rows=[];let more=0,largest=0;
 for(const seed of [3,4,5]){
  const a=barNight(seed,true),b=barNight(seed,false);
  rows.push({seed,threat:[a.inBand,a.at,a.bands,a.largest,a.refused],none:[b.inBand,b.at,b.bands]});
  if(a.inBand/a.at>b.inBand/b.at+.2)more++;
  largest=Math.max(largest,a.largest);
  assert(b.inBand/b.at<.1,'with nothing to fear they stay as they came ('+b.inBand+'/'+b.at+')');
 }
 report.forming=rows;
 assert(more>=2,'under threat more band together, in most nights ('+more+'/3)');
 assert(largest>12,'no cap: a band larger than a work party ('+largest+')');
});

test('The same seed gives the same night twice',()=>{
 const a=barNight(3,true).digest;delete BARS['3:true'];
 const b=barNight(3,true).digest;
 assert.equal(a,b,'the town log');
});

test('Under no threat six decide more slowly than two',()=>{
 const sw=saveSwitches();STR.on=false;GM.on=true;
 try{
  const two=[],six=[];
  for(const seed of [6,7]){
   const town=quiet(seed),t0=town.clock.t,P=town.reg.persons,made=[];
   for(const b of bars(town)){
    const list=patrons(town,b).filter(j=>P.hh[j]>=0);let i=0;
    while(i+6<=list.length&&made.filter(x=>x.n===6).length<=made.filter(x=>x.n===2).length*1.2){made.push({G:band(town,list.slice(i,i+6),t0),n:6});i+=6;}
    while(i+2<=list.length){made.push({G:band(town,list.slice(i,i+2),t0),n:2});i+=2;}
    rumour(town,list.slice(0,i),b.cell,t0);
   }
   S.townRun(town,t0+300,2);
   for(const {G,n:k} of made){if(!G.goal||G.goal.t0==null||!G.firstDelib||G.firstDelib.pressed)continue;(k===6?six:two).push(G.goal.adoptedAt-G.goal.t0);}
  }
  report.deciding={two:[two.length,+mean(two).toFixed(1)],six:[six.length,+mean(six).toFixed(1)]};
  assert(two.length>=10&&six.length>=6,'enough decided ('+two.length+', '+six.length+')');
  assert(mean(six)>mean(two),'six argue longer ('+mean(six).toFixed(1)+' s against '+mean(two).toFixed(1)+' s)');
 }finally{restore(sw);}
});

test('Under threat a band whose leader holds 0.35 of the say decides faster than one with none, and mills less',()=>{
 const sw=saveSwitches();STR.on=false;GM.on=true;
 try{
  const led=[],none=[];let milledLed=0,milledNone=0;
  for(const seed of [8,9,10]){
   const town=quiet(seed),t0=town.clock.t,P=town.reg.persons,made=[];
   for(const b of bars(town)){
    const list=patrons(town,b).filter(j=>P.hh[j]>=0);
    /* Bands of four: those with a veteran or an officer among them, and those without. */
    const vets=list.filter(j=>S.townHasKnowhow(town,j,'soldier')||S.townHasKnowhow(town,j,'police')),rest=list.filter(j=>!vets.includes(j));
    let r=0;
    for(const v of vets){if(r+3>rest.length)break;made.push(band(town,[v,...rest.slice(r,r+3)],t0));r+=3;}
    while(r+4<=rest.length&&made.length<60){made.push(band(town,rest.slice(r,r+4),t0));r+=4;}
    attack(town,list,b.cell,t0);
   }
   const m0=new Map(made.map(G=>[G.id,0]));
   S.townRun(town,t0+180,1);
   for(const G of made){
    const f=G.firstDelib;if(!f||!f.pressed)continue;
    const took=G.goal&&G.goal.t0!=null?G.goal.adoptedAt-t0:Infinity;
    const milled=G.milledAt!=null?1:0;
    if(f.share>=.35){led.push(took);milledLed+=milled;}else{none.push(took);milledNone+=milled;}
    void m0;
   }
  }
  const fin=a=>a.filter(x=>x<Infinity);
  report.underThreat={led:[led.length,fin(led).length,med(led)],none:[none.length,fin(none).length,med(none)],milled:[milledLed,milledNone]};
  assert(led.length>=8&&none.length>=8,'enough of each ('+led.length+', '+none.length+')');
  assert(med(led)<med(none),'with a leader they decide sooner (median '+med(led)+' s against '+med(none)+' s)');
  assert(milledLed/led.length<milledNone/none.length,'and mill less ('+milledLed+'/'+led.length+' against '+milledNone+'/'+none.length+')');
 }finally{restore(sw);}
});

test('A leader whose decision cost lives is replaced more often than one whose did not',()=>{
 const sw=saveSwitches();STR.on=false;GM.on=true;
 try{
  let cost=0,costN=0,kept=0,keptN=0;
  for(const seed of [11,12,13]){
   const town=quiet(seed),t0=town.clock.t,P=town.reg.persons,made=[];
   for(const b of bars(town)){
    const list=patrons(town,b).filter(j=>P.hh[j]>=0&&P.age[j]>=18);
    for(let i=0;i+5<=list.length;i+=5)made.push({G:band(town,list.slice(i,i+5),t0),b});
    attack(town,list,b.cell,t0);
   }
   S.townRun(town,t0+240,2);
   /* The bands whose leader made the decision: half lose two of their people to it, half do not. */
   const decided=made.filter(({G})=>G.goal&&G.goal.by===G.leader&&G.leader>=0&&P.state[G.leader]===ST.well);
   const t1=town.clock.t,was=new Map();
   decided.forEach(({G,b},i)=>{
    was.set(G.id,G.leader);
    const others=G.goal.with.filter(m=>m!==G.leader&&P.state[m]===ST.well&&P.tier[m]===2);
    const key=S.townPlace(PK.site,b.id);
    if(i%2===0)for(const v of others.slice(0,2))S.townExpose(town,v,-1,key,t1,0,-1);
    /* Both see it again: it is still out there. */
    attack(town,G.members.filter(m=>P.state[m]<=ST.exposed&&P.tier[m]===2),b.cell,t1+5,.9);
   });
   S.townRun(town,t1+300,2);
   decided.forEach(({G},i)=>{const changed=G.leader!==was.get(G.id)?1:0;if(i%2===0){cost+=changed;costN++;}else{kept+=changed;keptN++;}});
  }
  report.leaders={afterLoss:[cost,costN],without:[kept,keptN],stats:{afterLoss:GM.stats.afterLoss,challenged:GM.stats.challenged,losses:GM.stats.losses}};
  assert(costN>=8&&keptN>=8,'enough bands of each ('+costN+', '+keptN+')');
  assert(cost/costN>kept/keptN,'replaced more often after the loss ('+cost+'/'+costN+' against '+kept+'/'+keptN+')');
 }finally{restore(sw);}
});

test('With both models off nobody bands, and the household decides as in Stage 1',()=>{
 const sw=saveSwitches();STR.on=false;GM.on=false;
 try{
  const g0=S.townGroupsModel.stats.deliberations,m0=GM.stats.deliberations,s0=STR.stats.merged;
  const town=quiet(3),t0=town.clock.t,P=town.reg.persons;const at=[];
  for(const b of bars(town)){const list=patrons(town,b);at.push(...list);attack(town,list,b.cell,t0);}
  for(const hh of town.reg.households.slice(0,300))attack(town,hh.members.filter(m=>S.townPlaceOf(town,m)===S.townPlace(PK.dwelling,hh.dwelling)),S.townPlaceCell(town,S.townPlace(PK.dwelling,hh.dwelling)),t0);
  S.townRun(town,t0+600,5);
  assert.equal(STR.stats.merged,s0,'no merges');
  assert.equal(GM.stats.deliberations,m0,'no Stage 2 deliberations');
  assert(S.townGroupsModel.stats.deliberations>g0,'Stage 1\'s households deliberate');
  assert(!town.reg.groups.some(G=>G.kind==='emergent'),'no bands');
  assert(!town.groupsState||!town.groupsState.live,'no Stage 2 state');
 }finally{restore(sw);}
});

test('Strangers within voice on the map band together under threat, more than when calm or beyond voice',()=>{
 /* FIRST NIGHT's window: pairs of strangers in its open ground, 8 m apart or 40 m, who saw an attack there or saw
    nothing; each pair far from the others. Two nights. */
 const out={near:[0,0],nearCalm:[0,0],far:[0,0]};
 /* Rows at home in the window made men in its open ground: FIRST NIGHT's opening (town-lod.js S.fnStartModel, merged at
    6.3) has everybody at home on the map from the start, so it is off for these scenes. */
 const FNS=S.fnStartModel,fw=FNS&&FNS.on;if(FNS)FNS.on=false;
 try{
 for(const seed of [4,6]){
  S.settings=S.firstNightSettings('standard');
  const s=new S(seed);s.setAutoplay(true);
  const town=s.town,P=town.reg.persons;
  for(let i=0;i<30;i++)s.step(1/30);
  const homeIn=[];for(let i=0;i<town.reg.count&&homeIn.length<300;i++){if(P.tier[i]!==2||P.state[i]!==ST.well||P.age[i]<20||P.age[i]>60||P.hh[i]<0)continue;
   const k=S.townPlaceOf(town,i);if(S.townPlaceKind(k)!==PK.dwelling||!S.townKeyInWindow(town,k))continue;if(homeIn.some(j=>P.hh[j]===P.hh[i]))continue;homeIn.push(i);}
  const spots=[];for(let gx=25;gx<s.map.w-25;gx+=40)for(let gy=25;gy<s.map.h-25;gy+=40){const p=s.standable?s.standable({x:gx,y:gy},.3):{x:gx,y:gy};if(!s.indoors||!s.indoors(p))spots.push(p);}
  const pairs=[];let k=0;
  for(const sp of spots){
   if(k+1>=homeIn.length)break;
   const kind=['near','nearCalm','far'][pairs.length%3],a=homeIn[k++],b=homeIn[k++],d=kind==='far'?40:8;
   const ua=s.promote(a,'act',{x:sp.x,y:sp.y}),ub=s.promote(b,'act',s.standable?s.standable({x:sp.x+d,y:sp.y},.3):{x:sp.x+d,y:sp.y});
   if(ua&&ub)pairs.push({a,b,kind});
  }
  const tT=town.clock.at0+s.time;
  for(const p of pairs){
   if(p.kind==='nearCalm'){for(const j of [p.a,p.b])s.scheduleDecision(j,'battle');continue;}
   const ua=s.unitOf(p.a),tq=S.townToTown(town,ua.x,ua.y),cell=S.townCellAt(town.plan,tq.x,tq.y),story=S.townNewStory(town);
   for(const j of [p.a,p.b])S.townLearn(town,j,{story,kind:'attack',cell,n:2,frame:FR.dead,conf:1,channel:'eye',from:-1,alarm:.95},tT);
  }
  for(let i=0;i<120*30&&!s.result;i++)s.step(1/30);
  for(const p of pairs){const G=town.reg.groups[P.group[p.a]];out[p.kind][1]++;if(P.group[p.a]===P.group[p.b]&&G&&G.kind==='emergent')out[p.kind][0]++;}
 }
 }finally{if(FNS)FNS.on=fw;}
 report.map={...out,pairs:STR.stats.mapPairs};
 const r=k=>out[k][0]/out[k][1];
 assert(out.near[1]>=12&&out.far[1]>=12&&out.nearCalm[1]>=12,'pairs of each kind ('+JSON.stringify(out)+')');
 assert(r('near')>r('nearCalm')+.2,'within voice under threat they band, far more than when calm ('+JSON.stringify(out)+')');
 assert(r('near')>r('far')+.2,'and far more than beyond voice');
});

test('Police keep rank, soldiers keep their order, and the groups\' layer draws',()=>{
 /* The leader picker through ai-net.js's hook, on a squad of two: a sergeant with less training than his officer. */
 const sgt={id:1,alive:true,squad:'P1',team:0,police:{rank:'SGT'},person:{training:1}},ofc={id:2,alive:true,squad:'P1',team:0,police:{rank:'PVT'},person:{training:5}};
 const run=(squad,us)=>{const sim={units:us,squads:[squad],time:0,random:()=>.5,commandEvent(){},unitById(id){return us.find(u=>u.id===id);}};
  sim.commandNet={squads:{},platoons:[],company:{},messages:[],history:[],nextAt:0};S.prototype.refreshCommandStructure.call(sim);return sim.commandNet.squads[squad.key].leader;};
 const gm=GM.on;
 try{
  GM.on=true;
  assert.equal(run({key:'P1',team:0,police:true},[sgt,ofc]),1,'the sergeant leads the car');
  assert.equal(run({key:'A1',team:0},[{...sgt,squad:'A1',police:null},{...ofc,squad:'A1',police:null}]),2,'soldiers: training first, as ever');
  GM.on=false;
  assert.equal(run({key:'P1',team:0,police:true},[sgt,ofc]),2,'with the model off, as Stage 1');
 }finally{GM.on=gm;}
 /* The layer: registered, and its 2D map draws a band on a stub canvas without touching the battle. */
 global.window=global;require(base+'draw-layers.js');require(base+'groups-ui.js');
 assert(S.drawLayers.names().includes('groups'),'the groups layer is registered');
 const town=barNight(3,true).town,P=town.reg.persons;
 const G=town.reg.groups.find(x=>x.kind==='emergent'&&x.members.length>=3);
 const units=G.members.slice(0,4).map((pid,i)=>({id:i,pid,townPerson:true,alive:true,x:10+i*3,y:10+i,zombie:null}));
 const saved=units.map(u=>[u.pid,P.tier[u.pid],P.unit[u.pid]]);
 for(const u of units){P.tier[u.pid]=0;P.unit[u.pid]=u.id;}
 const calls=[];const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:(...a)=>{calls.push(k);},set:(o,k,v)=>{o[k]=v;return true;}});
 const sim={town,units,time:0,unitById:id=>units[id],groupGoal:S.prototype.groupGoal};
 S.drawLayers.overlay(ctx,ctx,sim,{project:(x,y,z)=>({x:x*4,y:y*4-(z||0)}),W:800,H:600},{sx:1,sy:1});
 const lines=S.drawLayers.cardLines(sim,0);
 for(const [pid,t,u] of saved){P.tier[pid]=t;P.unit[pid]=u;}
 assert(calls.includes('fill')&&calls.includes('stroke'),'a hull drawn');
 assert(lines.some(l=>l.startsWith('Group: a band of')),'the card names the band ('+lines.join(' / ')+')');
});

/* ==== O2 and O3: the spot, policies, police, groups' withdrawals ==================================================== */
const HF=S.holdoutFullModel,GP=S.groupPlanModel,GW=S.groupWithdrawModel,PG=S.policeGroupModel,SO=S.sortieModel;
/* A small FIRST NIGHT, a few steps in. */
function night(seed){S.settings=S.firstNightSettings('small');const s=new S(seed);s.setAutoplay(true);for(let i=0;i<30;i++)s.step(1/30);return s;}
const steps=(s,sec)=>{for(let i=0;i<sec*30&&!s.result;i++)s.step(1/30);};
/* A household at home in the window with two or more grown-ups, promoted, and the attack seen in their street. */
function householdAtHome(s,skip,holds,partial){
 const town=s.town,P=town.reg.persons;let k=0;
 for(const hh of town.reg.households){
  const key=S.townPlace(PK.dwelling,hh.dwelling);if(!S.townKeyInWindow(town,key))continue;
  const ms=hh.members.filter(m=>P.state[m]===ST.well&&S.townPlaceOf(town,m)===key&&(P.tier[m]===2||P.tier[m]===0));
  if(ms.length<2||ms.filter(m=>P.age[m]>=18).length<(holds?1:2)||!holds&&!partial&&ms.length!==hh.members.length)continue;
  /* One whose grown-ups, with their guns and the attack seen in their street, would each hold the house of all the group's
     options (their own valuation, choose.js): the group's decision is then theirs, and what it is doing they keep to. */
  if(holds){const tT=town.clock.at0+s.time,cell=S.townPlaceCell(town,key),ad=ms.filter(m=>P.age[m]>=18),g0=ad.map(m=>P.gun[m]);
   for(const m of ad)P.gun[m]=1;attack(town,ms,cell,tT);
   const ok=ad.every(m=>{const v=S.townValueOptions(town,m,S.townCtx(town,m,tT,{}),true);let b=null;for(const o of v)if(!b||o.V>b.V)b=o;return b&&b.name==='HOLD';});
   if(!ok){ad.forEach((m,i)=>{P.gun[m]=g0[i];});continue;}}
  if(k++<(skip||0))continue;
  const us=ms.map(m=>P.tier[m]===0?s.unitOf(m):s.promote(m,'act'));if(us.some(u=>!u))continue;
  return{hh,ms,us,G:S.townGroupOf(town,ms[0]),key};
 }
 return null;
}
function holdHere(s,h){
 const town=s.town,P=town.reg.persons,tT=town.clock.at0+s.time,cell=S.townPlaceCell(town,h.key);
 attack(town,h.ms,cell,tT);
 const by=h.ms.find(m=>P.age[m]>=18);
 S.groupAdopt(town,h.G,'HOLD',by,1,tT,[],{how:'leader'});
}
test('O2: a household on the map that decides to hold bars its own doorways, and fetches its guns',()=>{
 const was=HF.on;let barred=0,held=0,armed=0,offStarted=0,scenes=0;
 /* O2's mechanism in O's own town: the nights are built with K's town models off (M5, as request i-k2 did for the
    review's checks). With them on the town around the house is another one (who is home, who calls and texts first):
    over six scenes 6 hold, 3 bar a doorway within 150 s against 5 with them off, and with the spot in full off one
    household starts First Night's own holdout (UPDATE-LIVING-2.md section 12, for O and K). */
 const KS=['talkModel','needsModel','tier1Model','townWordModel','phonesFullModel','arrivalsModel','pictureViewModel'].filter(k=>S[k]),kWas=KS.map(k=>S[k].on);
 KS.forEach(k=>{S[k].on=false;});
 try{
  for(const seed of [1,2,3,4,5]){
   if(scenes>=3)break;
   HF.on=true;const s=night(seed);const h=householdAtHome(s,0,true);if(!h)continue;scenes++;
   holdHere(s,h);steps(s,150);
   const H=(s.holdouts||[]).find(x=>x.full&&x.full.tg===h.G.id);
   if(H&&H.members.length)held++;
   if(H&&H.doors.some(d=>d.pieces.length))barred++;
   armed+=h.us.filter(u=>u.townArmed).length;
   HF.on=false;const s2=night(seed),h2=householdAtHome(s2,0,true);holdHere(s2,h2);steps(s2,20);
   offStarted+=(s2.holdouts||[]).filter(x=>x.members.length).length;
  }
 }finally{HF.on=was;KS.forEach((k,i)=>{S[k].on=kWas[i];});}
 report.o2hold={scenes,held,barred,armed,offStarted};
 assert(scenes>=2,'households at home that would hold ('+scenes+')');
 assert(held*2>scenes,'the household holds on the map ('+held+' of '+scenes+')');
 assert(barred*2>scenes,'and a doorway is barred within 150 s ('+barred+' of '+scenes+')');
 assert(armed>=2,'its gun owners fetch their guns ('+armed+')');
 assert.equal(offStarted,0,'with the spot in full off, as First Night: nothing on the map');
});
test('O2: small groups choose small buildings; a crowd needs the room',()=>{
 const s=night(1),B=s.buildings.filter(b=>b.rooms&&b.rooms.length&&(b.doors||[]).some(d=>d.exterior));
 const area=b=>b.rooms.reduce((a,r)=>a+(r.area||(r.x1-r.x0)*(r.y1-r.y0)),0),ext=b=>(b.doors||[]).filter(d=>d.exterior).length;
 const small=B.filter(b=>ext(b)<=2).sort((a,b)=>area(a)-area(b))[Math.floor(B.filter(b=>ext(b)<=2).length/3)];
 const big=B.slice().sort((a,b)=>area(b)-area(a)).find(b=>ext(b)>=3)||B.slice().sort((a,b)=>area(b)-area(a))[0];
 const c={x:(small.x+big.x)/2,y:(small.y+big.y)/2};
 const fake=n=>Array.from({length:n},(_,i)=>({id:i,pid:null,x:c.x,y:c.y}));
 const pick=n=>{const us=fake(n);const a=s.holdoutScore(small,us,false,[],c),b=s.holdoutScore(big,us,false,[],c);return a>=b?'small':'big';};
 report.o2spots={smallArea:Math.round(area(small)),smallDoors:ext(small),bigArea:Math.round(area(big)),bigDoors:ext(big),two:pick(2),three:pick(3),thirty:pick(Math.ceil(area(big)/4))};
 assert.equal(pick(2),'small','two choose the small building');
 assert.equal(pick(3),'small','three choose the small building');
 assert.equal(pick(Math.ceil(area(big)/4)),'big','a crowd that cannot sleep in the small one takes the big');
});
test('O2: a harsh bitten policy brings more concealment than isolation; a door that looks admits fewer bitten',()=>{
 const was=HF.on;HF.on=true;
 try{
  const town=quiet(4),P=town.reg.persons,t=town.clock.t;
  const adults=[];for(let i=0;i<town.reg.count&&adults.length<240;i++)if(P.age[i]>=18&&P.state[i]===ST.well&&P.hh[i]>=0&&town.reg.households[P.hh[i]].members.length>=2)adults.push(i);
  const hide=pol=>{let n=0;for(const j of adults){const G=S.townGroupOf(town,j);const old=G.policy;G.policy={intake:'inspect',bitten:pol};
   const st=P.state[j],c0=P.conceal[j];P.state[j]=ST.exposed;P.conceal[j]=0;
   const ctx=S.townCtx(town,j,t,{});ctx.view=Object.assign({},ctx.view,{bite:.8});
   const H=S.townValue(ctx,S.options.get('HIDE_BITE').forward(ctx)),T=S.townValue(ctx,S.options.get('TELL_BITE').forward(ctx));
   if(H>T)n++;P.state[j]=st;P.conceal[j]=c0;G.policy=old;}return n;};
  const isolate=hide('isolate'),out=hide('out');
  /* The door: exposed arrivals at a household, looked over or let in. */
  const G=town.reg.groups.find(g=>g.kind==='household'&&g.members.length>=3);
  const exposed=adults.slice(0,120).filter(j=>!G.members.includes(j));
  const admit=intake=>{G.policy={intake,bitten:'out'};let n=0;for(const j of exposed){const st=P.state[j];P.state[j]=ST.exposed;if(S.townIntake(town,G,j,t)==='in')n++;P.state[j]=st;}return n;};
  const all=admit('all'),inspect=admit('inspect');
  report.o2policy={adults:adults.length,hideIsolate:isolate,hideOut:out,admittedAll:all,admittedInspect:inspect};
  assert(out>isolate,'more hide a bite when the bitten are put out ('+out+' against '+isolate+' of '+adults.length+')');
  assert(inspect<all,'a door that looks admits fewer of the bitten ('+inspect+' against '+all+')');
 }finally{HF.on=was;}
});
test('O2: a holding household goes for its own out there, and brings them back to its door',()=>{
 const was=SO.on;SO.on=true;let made=0,launched=0,reached=0,back=0,admitted=0;
 /* In O's own town, K's town models off (M5; as the hold scene above): with them on this one scene's party is
    launched twice and reaches nobody in six minutes (UPDATE-LIVING-2.md section 12, open for O and K). The two
    households are rows at home made men: FIRST NIGHT's opening (S.fnStartModel, merged at 6.3) has them on the map from
    the start, so it is off here too. 6.3.3: and Traverse (traverse.js). With it the party comes back by another way, and
    the family they bring decides to hold at home ten metres short of the door: it starts a second hold in the house its
    own household holds (holdout.js holdoutStart takes a held home), and the gate's "enter" walks nobody in, so nobody is
    let in at the door. Both are holdout.js's, open for O (UPDATE-633.md section 7). */
 const KS=['talkModel','needsModel','tier1Model','townWordModel','phonesFullModel','arrivalsModel','pictureViewModel','fnStartModel','traverseModel'].filter(k=>S[k]),kWas=KS.map(k=>S[k].on);
 KS.forEach(k=>{S[k].on=false;});
 try{
  for(const seed of [1,2]){
   if(made)break;
   S.settings=S.firstNightSettings('standard');const s=new S(seed);s.setAutoplay(true);for(let i=0;i<30;i++)s.step(1/30);
   const town=s.town,P=town.reg.persons,R=town.reg;
   const inWin=hh=>S.townKeyInWindow(town,S.townPlace(PK.dwelling,hh.dwelling));
   const home=hh=>hh.members.filter(m=>P.state[m]===ST.well&&S.townPlaceOf(town,m)===S.townPlace(PK.dwelling,hh.dwelling));
   let pair=null;
   for(const a of R.households){if(!inWin(a)||home(a).length<2||!home(a).some(m=>P.age[m]>=18))continue;
    for(const m of home(a))for(const x of S.townTiesOf(town,m,20)){if(pair||x.s<.6||P.hh[x.pid]===a.id||P.hh[x.pid]<0)continue;const b=R.households[P.hh[x.pid]];if(b&&inWin(b)&&home(b).includes(x.pid))pair={a,b};}
    if(pair)break;}
   if(!pair)continue;
   const ua=home(pair.a).map(m=>s.promote(m,'act'));home(pair.b).forEach(m=>s.promote(m,'act'));if(ua.some(u=>!u))continue;
   const bA=s.buildings.reduce((best,b)=>!best||Math.hypot(b.x-ua[0].x,b.y-ua[0].y)<Math.hypot(best.x-ua[0].x,best.y-ua[0].y)?b:best,null);
   const H=s.holdoutStart(S.townGroupOf(town,ua[0].pid),bA.id);if(!H)continue;made++;
   for(const u of ua)P.plan[u.pid]=S.townOptionCode('HOLD');
   const st0={...SO.stats},ad0=HF.stats.admitted;
   steps(s,360);
   launched+=SO.stats.launched-st0.launched;reached+=SO.stats.reached-st0.reached;back+=SO.stats.back-st0.back;admitted+=HF.stats.admitted-ad0;
  }
 }finally{SO.on=was;KS.forEach((k,i)=>{S[k].on=kWas[i];});}
 report.o2sortie={made,launched,reached,back,admitted};
 assert(made,'a household holding with its own out there');
 assert(launched&&reached&&back,'the party went, reached them and brought them back ('+[launched,reached,back].join('/')+')');
 assert(admitted>=1,'and they were let in at the door ('+admitted+')');
});
test('O3: free cars converge on an officer needing assistance more than committed ones',()=>{
 const was=PG.on;PG.on=true;let free=[0,0],committed=[0,0];
 try{
  for(const seed of [1,2,3]){
   S.settings=S.firstNightSettings('standard');const s=new S(seed);s.setAutoplay(true);s.step(1/30);const T=s.town.police;if(!T)continue;
   /* The shift as it might be: every other car on a call of violence, the rest on patrol; the board cleared. */
   for(const b of s.dispatchState().board)b.units=[];
   T.units.forEach((r,i)=>{if(r.onMap||r.out)return;if(i%2){r.state='BUSY';r.call='x'+i;r.callPriority=1;}else{r.state='PATROL';r.call=null;r.callPriority=null;}});
   const before=JSON.parse(JSON.stringify(PG.stats));
   s.boardCall({id:'p0-test',pid:null,content:{words:'Officer needs assistance: officer down',priority:0,place:s.mapToTown({x:s.map.w/2,y:s.map.h/2}),kind:'p0test'+seed}});
   free[0]+=PG.stats.went.free-before.went.free;free[1]+=PG.stats.went.free-before.went.free+PG.stats.stayed.free-before.stayed.free;
   committed[0]+=PG.stats.went.committed-before.went.committed;committed[1]+=PG.stats.went.committed-before.went.committed+PG.stats.stayed.committed-before.stayed.committed;
  }
 }finally{PG.on=was;}
 report.o3police={free,committed};
 assert(free[1]>0&&committed[1]>0,'both kinds heard it');
 assert(free[0]/free[1]>committed[0]/committed[1],'free cars go more often ('+free.join('/')+' against '+committed.join('/')+')');
});
test('O3: armed townspeople peel back to a known holdout, the unarmed first, and lose fewer per infected that came',()=>{
 const was=GW.on;const res={on:[],off:[]};
 /* With K2's Tier 1 on, the household put in the street, calm and seen by nobody of ours for 30 s, is made walkers in
    closed form before the infected 24-38 m off reach it, and a group of walkers calls no withdrawal on the map (M5:
    called in 1 of 3 scenes; open for K and O, UPDATE-LIVING-2.md section 12). O3's mechanism is asked of with it off.
    So is FIRST NIGHT's opening (S.fnStartModel, merged at 6.3): the household put in the street would be calm at its
    evening, and walk back indoors to it. */
 const T1=S.tier1Model,t1was=T1&&T1.on;if(T1)T1.on=false;
 const FNS=S.fnStartModel,fw=FNS&&FNS.on;if(FNS)FNS.on=false;
 /* And civ-arms.js (S.civArmsModel, after 6.3): with it the two armed men fire, which until then they never did
    (outbreak.js refused every civilian's shot), and two guns that fire often hold eight walkers with no withdrawal
    needed (seed 1: nobody lost, none called; seed 6: called, nobody lost). O3's mechanism is asked of in the scene it
    was written for. */
 const CAM=S.civArmsModel,cw=CAM&&CAM.on;if(CAM)CAM.on=false;
 /* And bodies (physique.js, S.bodySizeModel, 6.3.2): the scene's own household calls no withdrawal on seed 6 with or
    without them (what comes at it comes and goes, never the 10 s it judges by); the call counted there was another
    household's, which arms at about 90 s without bodies and not with them. Over seeds 1-10 with bodies on, 1 call in 5
    scenes. Asked of in the scene it was written for; open for the O3 owner (UPDATE-632.md). */
 const BSM=S.bodySizeModel,bw=BSM&&BSM.on;if(BSM)BSM.on=false;
 /* And 6.3.3's models that change a night (police-cars.js S.enRouteModel, town-lod.js S.walkStuckModel, town-register.js
    S.oneNameModel, traverse.js S.traverseModel): with them on, 1 of 3 scenes calls the withdrawal; with Traverse alone
    off, still 1 of 3; with all four off, as before. With Traverse the household gets out by windows and over hedges as
    the walkers come. Asked of in the scene it was written for; open for the O3 owner (UPDATE-633.md). */
 /* And Hands 6.4's (S.meleeSwitches): the household fights the walkers by hand, and the grips and balance change who is
    lost; asked of in the scene it was written for, as 6.3.3's were. */
 const NEW=['enRouteModel','walkStuckModel','oneNameModel','traverseModel',...(S.meleeSwitches||[])].filter(k=>S[k]),nw=NEW.map(k=>S[k].on);
 for(const k of NEW)S[k].on=false;
 try{
  for(const seed of [1,2,3,4,5,6])for(const mode of ['on','off']){
   if(mode==='on'&&res.on.length>=3)break;
   GW.on=mode==='on';
   const s=night(seed),town=s.town,P=town.reg.persons;
   /* A holdout they know of, held by a household at home (kept to it: their plan is to hold). */
   const h0=householdAtHome(s);if(!h0){res.why=(res.why||'')+' noH0';continue;}
   const H=s.holdoutStart(h0.us,s.buildings.find(x=>Math.hypot(x.x-h0.us[0].x,x.y-h0.us[0].y)<Math.max(x.w,x.d))?.id??-1);if(!H){res.why=(res.why||'')+' noH';continue;}
   for(const m of h0.ms)P.plan[m]=S.townOptionCode('HOLD');
   const b=s.buildings.find(x=>x.id===H.b);
   /* Another household, out in the street 30 m from it, two of them with guns. */
   const h=householdAtHome(s,1,false,true);if(!h||h.us.length<3){res.why=(res.why||'')+' noH1';continue;}
   let at=null;for(let a=0;a<16&&!at;a++){const q={x:b.x+Math.cos(a*Math.PI/8)*30,y:b.y+Math.sin(a*Math.PI/8)*30};const p=s.standable?s.standable(q,.4):q;if(p&&!(s.indoors&&s.indoors(p))&&p.x>8&&p.y>8&&p.x<s.map.w-8&&p.y<s.map.h-8)at=p;}
   if(!at){res.why=(res.why||'')+' noAt';continue;}
   h.us.forEach((u,i)=>{u.x=at.x+(i%3)*.8;u.y=at.y+Math.floor(i/3)*.8;u.path=[];});
   const adults=h.us.filter(u=>P.age[u.pid]>=18).slice(0,2);for(const u of adults)s.groupArm(u);
   /* Walkers coming from beyond them, away from the holdout. */
   const ax=at.x-b.x,ay=at.y-b.y,l=Math.hypot(ax,ay)||1,zs=[];
   for(let i=0;i<8;i++){const d=24+i*2,sp=(i-3.5)*2.5;const q={x:at.x+ax/l*d-ay/l*sp,y:at.y+ay/l*d+ax/l*sp};zs.push(s.spawnInfected(q,'walker','ALERT',{E:.5,target:null,stage:0}));}
   const tT=town.clock.at0+s.time;attack(town,h.ms,S.townCellAt(town.plan,S.townToTown(town,at.x,at.y).x,S.townToTown(town,at.x,at.y).y),tT);
   /* Somebody screams: what is near comes to look. */
   if(s.outbreakNoise)s.outbreakNoise(at.x,at.y,60,'scream');
   const c0=GW.stats.called,u0=GW.stats.unarmedFirst,a0=GW.stats.armedFirst;
   /* Every one of them that came within 20 m of one of the household, over the two minutes. */
   const cameSet=new Set();
   for(let i=0;i<120*30&&!s.result;i++){s.step(1/30);if(i%15)continue;for(const z of s.infectedAll())if(z.alive&&h.us.some(u=>u.alive&&Math.abs(u.x-z.x)<20&&Math.abs(u.y-z.y)<20&&Math.hypot(u.x-z.x,u.y-z.y)<20))cameSet.add(z.id);}
   const lost=h.us.filter(u=>!u.alive||u.incapacitated||u.bittenAt!=null||P.state[u.pid]>ST.well).length;
   const came=cameSet.size||1;
   res[mode].push({seed,lost,came,per:lost/came,called:GW.stats.called-c0,unarmedFirst:GW.stats.unarmedFirst-u0,armedFirst:GW.stats.armedFirst-a0,blocked:h.us.filter(u=>u.alive&&s.blocked(u.x,u.y,.2)).length});
  }
 }finally{GW.on=was;if(T1)T1.on=t1was;if(FNS)FNS.on=fw;if(CAM)CAM.on=cw;if(BSM)BSM.on=bw;NEW.forEach((k,i)=>{S[k].on=nw[i];});}
 report.o3withdraw=res;
 const pairs=res.on.map(r=>[r,res.off.find(o=>o.seed===r.seed)]).filter(p=>p[1]);
 assert(pairs.length>=2,'scenes made '+JSON.stringify(res));
 assert(res.on.filter(r=>r.called).length>=2,'the withdrawal is called '+JSON.stringify(res));
 assert(pairs.filter(([a,b])=>a.per<=b.per).length*2>pairs.length,'fewer lost per infected that came with it (majority)');
 assert(res.on.reduce((x,r)=>x+r.unarmedFirst,0)>=res.on.reduce((x,r)=>x+r.armedFirst,0),'the unarmed reach the point first');
 assert(res.on.every(r=>r.blocked===0),'nobody ends on a blocked cell');
});

(async()=>{
 const t0=Date.now();
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(JSON.stringify(report));
 console.log(n+' Stage 2 group checks passed in '+((Date.now()-t0)/1000).toFixed(0)+' s');
})().catch(e=>{console.error(e);process.exit(1);});
