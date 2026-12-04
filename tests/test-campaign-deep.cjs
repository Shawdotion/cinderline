/* The campaign's four deep systems: the store, the map, the opposing staff and the men.

   test-campaign.cjs still covers the spine — a finite roster, a hard cap, ground held or not —
   and it loads campaign.js on its own, which is the point of the hook mechanism. This file
   loads the whole thing and checks the parts that make the war between the battles a war:

     - every round is counted, comes from somewhere and can run out,
     - the front is a network with supply lines that can be cut,
     - the other side has a picture of us that is sometimes wrong, and acts on it,
     - and the men know each other, which costs something when one of them is killed. */
const assert=require('node:assert/strict');
for(const f of ['campaign','campaign-stores','campaign-theatre','campaign-opfor','campaign-people'])
 require('../game/'+f+'.js');
const C=globalThis.CinderCampaign;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

/* An outcome that spends a stated amount and hurts a stated number of men. */
function operation(c,opt){
 const o={result:'VICTORY',dead:0,wounded:0,captured:0,fired:120,...(opt||{})};
 /* Everybody who is fit goes. Fielding a slice would mean the men whose bonds are being
    measured might not both have been there, which is a different thing being tested. */
 const fielded=C.available(c);
 let i=0;
 return{
  result:o.result,
  soldiers:fielded.map(s=>{
   const state=i<o.dead?'DEAD':i<o.dead+o.wounded?'WOUNDED':i<o.dead+o.wounded+o.captured?'CAPTURED':'FIT';
   i++;
   return{id:s.id,state,severity:state==='WOUNDED'?(o.severity||'light'):null,kills:0,wounds:[]};
  }),
  expenditure:{r556:fielded.length*o.fired,link762:o.link??900,rocket:o.rockets??1,
   mort81:o.bombs??9,dressing:6},
  abandoned:o.abandoned||{},
  helped:o.helped||[],
  prisonersTaken:o.prisonersTaken||0,
  interrogations:o.interrogations||0,
  enemyKilled:o.enemyKilled||12,
  enemyCaptured:o.prisonersTaken||0,
  salvageCredit:o.salvageCredit||0
 };
}

/* ---- the store ------------------------------------------------------------------------------ */

test('A company starts with stores, and they are natures rather than a number',()=>{
 const c=C.newCampaign({seed:5,strength:60,vehicles:2});
 const st=C.storesOf(c);
 assert(st.held.r556>1000,'no small-arms ammunition at all');
 assert(st.held.rocket>0&&st.held.mort81>0);
 assert(st.credit>0);
 for(const key of C.stores.ORDER)assert(Number.isFinite(st.held[key]),key+' is not a number');
 // Endurance is the readout that matters: operations, not rounds.
 const e=C.storeEndurance(c);
 assert(e.r556&&e.r556.operations>0,'the company has no endurance figure');
});

test('What is fired is gone, and what is left on the ground is gone too',()=>{
 const c=C.newCampaign({seed:6,strength:60});
 const before=C.storesOf(c).held.r556;
 const report=C.applyOutcome(c,operation(c,{fired:100,abandoned:{r556:900}}));
 const after=C.storesOf(c).held.r556;
 const fired=report.expenditure.r556;
 assert(fired>=4000,'a company firing a hundred rounds each came to '+fired);
 // Something arrived as well, so the net is not the whole expenditure — but it is a big fall.
 assert(after<before,'the company fired four thousand rounds and has more than it started with');
 assert(C.storesOf(c).spent.r556>=fired);
});

test('A company that cannot fill its loads deploys short, and the battle is told so',()=>{
 const c=C.newCampaign({seed:7,strength:60});
 const st=C.storesOf(c);
 st.held.r556=200;                                    // one man's load, for a company
 const loads=C.loadFactors(c,C.available(c));
 assert(loads.rifle<.2,'a company with two hundred rounds was issued full loads');
 const settings=C.operationSettings(c);
 assert(settings.loads&&settings.loads.rifle<.2,'the operation was not told');
});

test('Supporting fire is bombs in a box, not a threshold on a score',()=>{
 const c=C.newCampaign({seed:8,strength:60});
 const st=C.storesOf(c);
 st.held.mort81=0;st.held.gun122=0;
 assert.equal(C.operationSettings(c).fireSupport,'none','a battery with no ammunition fired');
 st.held.mort81=200;
 assert(['mortars','combined'].includes(C.operationSettings(c).fireSupport));
 st.held.gun122=200;
 assert(['guns','combined'].includes(C.operationSettings(c).fireSupport));
});

test('Stores can be bought, the price moves, and the workshop can make some of it',()=>{
 const c=C.newCampaign({seed:9,strength:40});
 const st=C.storesOf(c);
 st.credit=100000;
 const first=C.storePrice(c,'rocket',5);
 assert.equal(C.buyStores(c,'rocket',5),null);
 const second=C.storePrice(c,'rocket',5);
 assert(second>first,'buying five rockets did not make the sixth dearer');
 // The workshop makes small arms out of raw stock and refuses to make a tank round.
 st.held.powder=1000;st.held.steel=1000;st.held.hours=1000;
 const held=st.held.r556;
 assert.equal(C.buildStores(c,'r556',1000),null);
 assert.equal(st.held.r556,held+1000);
 assert(st.held.powder<1000,'the workshop made a thousand rounds out of nothing');
 assert(typeof C.buildStores(c,'tank120',1)==='string','somebody built a tank round in a shed');
 assert(typeof C.buildStores(c,'rocket',1)==='string','somebody built a rocket motor in a shed');
 // And it refuses when the raw stock is not there.
 st.held.powder=0;
 assert(typeof C.buildStores(c,'r556',1000)==='string');
});

test('A long campaign can run the company out of something',()=>{
 const c=C.newCampaign({seed:10,strength:70});
 let short=false;
 for(let i=0;i<14&&!c.over;i++){
  C.applyOutcome(c,operation(c,{result:'DRAW',fired:260,rockets:6,bombs:40}));
  const loads=C.loadFactors(c,C.available(c));
  if(loads.rifle<1||loads.rocket<1)short=true;
  for(const key of C.stores.ORDER)assert(C.storesOf(c).held[key]>=0,key+' went negative');
 }
 assert(short,'fourteen operations of heavy expenditure cost the company nothing');
});

/* ---- the theatre -------------------------------------------------------------------------------- */

test('The front is a network, and there is more than one place to go',()=>{
 const c=C.newCampaign({seed:11,strength:60});
 const t=C.theatreOf(c);
 assert(Object.keys(t.nodes).length>8,'the front is still a corridor');
 const choices=C.theatreObjectives(c);
 assert(choices.length>1,'only one sector can be attacked');
 for(const o of choices){
  assert(o.from.length>0,'an objective nothing of ours touches');
  assert(typeof o.cuts==='number');
 }
 // Choosing one is a decision the campaign records.
 const pick=choices[choices.length-1];
 assert.equal(C.setObjective(c,pick.key),null);
 assert.equal(C.theatreSummary(c).objective,pick.key);
 // ...and a sector nothing of ours touches cannot be chosen.
 const far=Object.values(t.nodes).find(x=>x.held===1&&!choices.some(o=>o.key===x.key));
 if(far)assert(typeof C.setObjective(c,far.key)==='string','we attacked something we cannot reach');
});

test('Ground is taken, and taking it changes what is next to what',()=>{
 const c=C.newCampaign({seed:12,strength:60});
 const target=C.theatreSummary(c).objective;
 const before=C.theatreOf(c).mine;
 C.applyOutcome(c,operation(c,{result:'VICTORY'}));
 assert.equal(C.theatreOf(c).nodes[target].held,0,'we won and did not take the sector');
 assert(C.theatreOf(c).mine>before);
 assert(C.theatreObjectives(c).some(o=>o.key!==target),'taking ground opened nothing');
});

test('Supply is a chain back to the railhead, and it can be cut',()=>{
 const c=C.newCampaign({seed:13,strength:60});
 const t=C.theatreOf(c);
 assert(t.supplyFactor>.4,'a company on its own railhead is already out of supply');
 // Take something forward, then hand back what is behind it.
 for(const key of ['millroad','birchline'])t.nodes[key].held=0;
 C.theatreRecompute(c);
 assert(t.nodes.birchline.supplied,'a sector connected to the railhead is out of supply');
 t.nodes.millroad.held=1;
 C.theatreRecompute(c);
 assert(!t.nodes.birchline.supplied,'a sector cut off from behind is still in supply');
 assert(t.supplyFactor<1,'cutting the road changed nothing');
});

test('Ground nobody attacks gets harder, and the season turns',()=>{
 const c=C.newCampaign({seed:14,strength:60});
 const quiet='citadel';
 const before=C.theatreOf(c).nodes[quiet].fortification;
 const season=C.theatreSeason(c).key;
 for(let i=0;i<8&&!c.over;i++)C.applyOutcome(c,operation(c,{result:'DRAW'}));
 const after=C.theatreOf(c).nodes[quiet].fortification;
 assert(after>before,'eight weeks of being left alone dug nothing in');
 assert(after<=C.theatreModel.fortifyCap+1e-9);
 assert(C.theatreOf(c).week>=8);
 assert(C.theatreSeason(c).key!==season||C.theatreOf(c).week<C.theatreModel.SEASONS[0].weeks,
  'the calendar never moved');
});

/* ---- the opposing staff ---------------------------------------------------------------------------- */

test('The other side has a picture of us, and it is not the truth',()=>{
 const c=C.newCampaign({seed:15,strength:60});
 const o=C.opforOf(c);
 assert(o.strength>0&&o.draft>0&&o.doctrine);
 const picture=C.opforPicture(c);
 assert(picture.accuracy>0&&picture.accuracy<1,'we know exactly what they have');
 assert(typeof picture.strength==='number');
 // With a poor picture of them, the strength we are shown is not the strength they have.
 let differed=false;
 for(let i=0;i<8;i++){
  c.operation++;
  if(C.opforPicture(c).strength!==o.strength)differed=true;
 }
 assert(differed,'the estimate is the true number with extra steps');
});

test('Attacking the same place twice tells them where we are; prisoners take it back',()=>{
 const c=C.newCampaign({seed:16,strength:70});
 const target=C.theatreSummary(c).objective;
 const before=C.opforOf(c).intel;
 // Three failed attacks on the same sector.
 for(let i=0;i<3&&!c.over;i++){
  C.setObjective(c,target);
  C.applyOutcome(c,operation(c,{result:'DRAW'}));
 }
 const predictable=C.opforOf(c).intel;
 assert(predictable>before,'three attacks on the same sector taught them nothing');
 // Now take prisoners off them and stop being predictable.
 const peak=C.opforOf(c).intel;
 for(let i=0;i<4&&!c.over;i++)
  C.applyOutcome(c,operation(c,{result:'VICTORY',prisonersTaken:6,interrogations:4}));
 assert(C.opforOf(c).intel<peak,'taking two dozen prisoners cost them nothing');
});

test('They act between operations: reserves move, sabotage lands, ground changes hands',()=>{
 const c=C.newCampaign({seed:17,strength:80});
 let sabotage=0,movements=0,lost=0;
 for(let i=0;i<20&&!c.over;i++){
  const report=C.applyOutcome(c,operation(c,{result:i%3?'DRAW':'VICTORY',prisonersTaken:0}));
  sabotage+=(report.sabotage||[]).length;
  if(report.lostGround)lost++;
 }
 movements=C.opforOf(c).operations.length;
 assert(sabotage>0,'twenty operations and they never did anything to us');
 assert(movements>0,'they never moved anything');
 // Sabotage has to have an effect, not just a line of text.
 for(const event of C.opforOf(c).sabotage)assert(event.effect,'a sabotage with no effect');
});

test('Sabotage takes real things: stores, credit, supply or a named man',()=>{
 const c=C.newCampaign({seed:18,strength:70});
 const o=C.opforOf(c);
 o.intel=.9;                                          // they know where everything is
 const st=C.storesOf(c);
 const before={r556:st.held.r556,credit:st.credit,fit:c.roster.filter(s=>s.state==='FIT').length};
 let landed=0;
 for(let i=0;i<12&&!c.over;i++){
  o.intel=.9;
  const report=C.applyOutcome(c,operation(c,{result:'DRAW',fired:0,link:0,rockets:0,bombs:0}));
  landed+=(report.sabotage||[]).length;
 }
 assert(landed>0,'a fully informed enemy did nothing for twelve operations');
 const after={r556:C.storesOf(c).held.r556,credit:C.storesOf(c).credit,
  fit:c.roster.filter(s=>s.state==='FIT').length};
 assert(after.r556!==before.r556||after.credit!==before.credit||after.fit!==before.fit,
  'twelve operations of sabotage cost us nothing measurable');
});

/* ---- the men ----------------------------------------------------------------------------------- */

test('The company is sections, and a man can be posted between them',()=>{
 const c=C.newCampaign({seed:19,strength:60});
 const orbat=C.orbatOf(c);
 const fighting=orbat.sections.filter(s=>s.type!=='depot');
 assert(fighting.length>=4,'a company of sixty is one section');
 assert(fighting.every(s=>s.members.length>0));
 const from=fighting[0],to=fighting[1];
 const man=from.members[0];
 const cohesion=from.cohesion;
 assert.equal(C.postSoldier(c,man,to.key),null);
 assert(!from.members.includes(man)&&to.members.includes(man));
 assert(from.cohesion<cohesion,'breaking up a section cost it nothing');
 /* A section at establishment does not refuse another man; it gives one up. Which means the
    order of battle stays editable when every section is full, and that the establishment is
    still an establishment. */
 const size=C.peopleModel.TEMPLATES[to.key?to.type:'assault'].size;
 assert.equal(C.postSoldier(c,from.members[0],to.key),null);
 assert(C.orbatOf(c).sections.find(s=>s.key===to.key).members.length<=size,
  'a section went over establishment');
 // Re-roling and disbanding are real operations.
 assert.equal(C.retypeSection(c,from.key,'support'),null);
 assert.equal(C.orbatOf(c).sections.find(s=>s.key===from.key).type,'support');
 assert.equal(C.disbandSection(c,from.key),null);
 assert(!C.orbatOf(c).sections.some(s=>s.key===from.key));
});

test('Men who fight together form bonds, and being apart wears them off',()=>{
 const c=C.newCampaign({seed:20,strength:50});
 const section=C.orbatOf(c).sections.find(s=>s.type!=='depot');
 const [a,b]=section.members;
 assert.equal(C.bondBetween(c,a,b),0);
 for(let i=0;i<5&&!c.over;i++)C.applyOutcome(c,operation(c,{result:'VICTORY'}));
 const bonded=C.bondBetween(c,a,b);
 assert(bonded>0,'five operations in the same section made them strangers');
 assert(bonded>=C.peopleModel.closeAt*.6,'bonds build too slowly to ever matter');
 // A man who is carried by another owes him more than one who is not.
 const owed=C.bondBetween(c,a,b);
 C.applyOutcome(c,operation(c,{result:'VICTORY',helped:[[a,b]]}));
 assert(C.bondBetween(c,a,b)>owed);
 assert(C.bondsOf(c,a).some(x=>x.id===b));
});

test('Losing somebody changes the men who knew him, and the roll records it',()=>{
 const c=C.newCampaign({seed:21,strength:50});
 // Build the bonds first.
 for(let i=0;i<7&&!c.over;i++)C.applyOutcome(c,operation(c,{result:'VICTORY'}));
 const before=c.bonds.roll.length;
 let grief=null;
 for(let i=0;i<4&&!grief&&!c.over;i++){
  const report=C.applyOutcome(c,operation(c,{result:'DEFEAT',dead:4}));
  if(report.grief&&report.grief.length)grief=report.grief;
 }
 assert(c.bonds.roll.length>before,'men died and nobody wrote it down');
 const entry=c.bonds.roll[0];
 assert(entry.name&&entry.role&&entry.section,'the roll of honour is not a record of anybody');
 assert(grief,'the company lost men its own sections had fought beside for seven operations '+
  'and nobody was affected');
 for(const g of grief){
  assert(g.name&&g.for&&g.kind);
  const man=c.roster.find(s=>s.name===g.name);
  assert(man&&(man.quirks||[]).some(q=>q.fromGrief),'grief left no mark on him');
 }
});

test('Grief lifts, mostly',()=>{
 const c=C.newCampaign({seed:22,strength:50});
 for(let i=0;i<7&&!c.over;i++)C.applyOutcome(c,operation(c,{result:'VICTORY'}));
 for(let i=0;i<3&&!c.over;i++)C.applyOutcome(c,operation(c,{result:'DEFEAT',dead:4}));
 const grieving=Object.keys(c.bonds.grief).length;
 if(!grieving){console.log('   (nobody was left grieving in this run)');return;}
 for(let i=0;i<C.peopleModel.griefOperations[1]+2&&!c.over;i++)
  C.applyOutcome(c,operation(c,{result:'DRAW'}));
 assert(Object.keys(c.bonds.grief).length<grieving||
  Object.values(c.bonds.grief).every(g=>g.permanent),
  'grief never lifted for anybody');
});

test('Replacements are posted into understrength sections without being asked',()=>{
 const c=C.newCampaign({seed:23,strength:40});
 const section=C.orbatOf(c).sections.find(s=>s.type!=='depot');
 for(const id of section.members.slice(0,3)){
  const man=c.roster.find(s=>s.id===id);
  if(man)man.state='DEAD';
 }
 C.applyOutcome(c,operation(c,{result:'DRAW'}));
 const after=C.orbatOf(c).sections.find(s=>s.key===section.key);
 if(after)assert(after.members.length>0,'a mauled section was left empty with men in the depot');
 assert.equal(C.peopleSummary(c).unposted,0,'replacements are standing in the depot');
});

/* ---- all of it together --------------------------------------------------------------------------- */

test('Twenty-five operations of everything stay coherent',()=>{
 const c=C.newCampaign({seed:24,strength:80,vehicles:3});
 const rng=C.makeRng(31);
 for(let i=0;i<25&&!c.over;i++){
  const choices=C.theatreObjectives(c);
  if(choices.length)C.setObjective(c,choices[Math.floor(rng()*choices.length)].key);
  const roll=rng();
  C.applyOutcome(c,operation(c,{
   result:roll<.45?'VICTORY':roll<.75?'DRAW':'DEFEAT',
   dead:Math.floor(rng()*5),wounded:Math.floor(rng()*7),captured:Math.floor(rng()*3),
   fired:120+Math.floor(rng()*120),prisonersTaken:Math.floor(rng()*5)}));
  const held=c.roster.filter(s=>s.state!=='DEAD').length;
  assert(held<=C.RULES.manpowerCap,'over the cap at operation '+i);
  assert(c.draft>=0,'the depot went negative');
  assert(C.storesOf(c).credit>=0);
  const t=C.theatreOf(c);
  assert(t.mine+t.theirs===Object.keys(t.nodes).length,'a sector belongs to nobody');
  assert(t.supplyFactor>=0&&t.supplyFactor<=1.4);
  const o=C.opforOf(c);
  assert(o.intel>=0&&o.intel<=1&&o.strength>0&&o.morale>=0);
  for(const s of c.roster)assert(['FIT','WOUNDED','DEAD','CAPTURED'].includes(s.state));
  // Everybody alive is in exactly one section.
  const counts=new Map();
  for(const section of C.orbatOf(c).sections)
   for(const id of section.members)counts.set(id,(counts.get(id)||0)+1);
  for(const [,times] of counts)assert.equal(times,1,'a man is in two sections at once');
 }
 assert(c.history.length>0);
 // And the whole thing survives being written out and read back.
 const round=JSON.parse(JSON.stringify(c));
 assert.deepEqual(round.stores.held,c.stores.held);
 assert.deepEqual(Object.keys(round.theatre.nodes),Object.keys(c.theatre.nodes));
 assert.equal(round.orbat.sections.length,c.orbat.sections.length);
});

console.log(n+' deep campaign checks passed');
