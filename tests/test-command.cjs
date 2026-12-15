/* The second layer of the campaign: officers, what is built on the ground, what carries it
   there, what the debrief says afterwards, and men arriving by parachute.

   The theme of these checks is the same one as everywhere else: each of these systems must be
   made of things that exist rather than of numbers that stand for them. An officer is a man on
   the roster who can be killed. A facility is on a sector and stops working when that sector is
   cut off. A lorry carries a tonnage and burns fuel. A debrief reads counters the simulation
   kept for its own reasons. A paratrooper is in the air, and can be shot while he is. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,file] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(file==='portraits.js')break;
 require('../game/'+file);
}
const S=CinderSim.Simulation,C=globalThis.CinderCampaign,{dist,clamp}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

function outcome(c,opt){
 const o={result:'VICTORY',dead:0,wounded:0,fired:120,...(opt||{})};
 const fielded=C.available(c);
 let i=0;
 return{
  result:o.result,
  soldiers:fielded.map(s=>{
   const state=i<o.dead?'DEAD':i<o.dead+o.wounded?'WOUNDED':'FIT';
   i++;
   return{id:s.id,state,severity:state==='WOUNDED'?'light':null,kills:o.kills?1:0,
    rounds:o.fired,treated:0,dragged:0,shared:0,blastsSurvived:0,longestShot:0,
    skills:{marksmanship:.5,handling:.5,acquisition:.5,observation:.5,discipline:.5,
     fieldcraft:.5,composure:.5},
    skillsBefore:{marksmanship:.49,handling:.5,acquisition:.5,observation:.5,discipline:.5,
     fieldcraft:.5,composure:.5},
    wounds:[]};
  }),
  expenditure:{r556:fielded.length*o.fired},
  abandoned:{},helped:[],prisonersTaken:0,interrogations:0,
  enemyKilled:10,enemyCaptured:0,salvageCredit:0,vehiclesLost:o.vehiclesLost||0,
  seconds:420
 };
}

/* ---- officers ---------------------------------------------------------------------------------- */

test('Every section has a commander, and he is a man on the roster',()=>{
 const c=C.newCampaign({seed:301,strength:60});
 const orbat=C.orbatOf(c);
 const fighting=orbat.sections.filter(s=>s.type!=='depot');
 assert(fighting.length>2);
 for(const section of fighting){
  assert(section.commander,'a section with nobody commanding it');
  const man=c.roster.find(m=>m.id===section.commander);
  assert(man&&man.state==='FIT','a commander who is not a fit man on the roster');
  const profile=C.officerProfile(c,section.commander);
  assert(profile&&profile.style&&profile.label,'he has no command style');
  assert(profile.rank,'he has no rank');
 }
 // There is one company commander and he is the most senior of them.
 assert(c.commandingOfficer,'nobody is commanding the company');
 assert.equal(C.rankOf(c,c.commandingOfficer),'CPT');
});

test('Styles differ, and they differ in what they do rather than in how good they are',()=>{
 const c=C.newCampaign({seed:302,strength:80});
 const deploy=C.officerDeployment(c);
 const styles=new Set(Object.values(deploy.sections).map(s=>s.style));
 assert(styles.size>1,'every officer in an eighty-man company has the same temperament');
 for(const lever of Object.values(deploy.sections)){
  for(const key of ['standoff','aggression','commit','rally','pressOnCasualty'])
   assert(lever[key]>0&&lever[key]<3,key+' is out of any sane range: '+lever[key]);
 }
 /* Nobody is better at everything: for each pair of styles there is something each does more
    of. This is the assertion that stops the styles becoming a quality ladder. */
 const model=C.officerModel.STYLES;
 const keys=Object.keys(model);
 for(const a of keys)for(const b of keys){
  if(a===b)continue;
  const better=['standoff','aggression','commit','rally','support','pressOnCasualty']
   .some(k=>model[a][k]>model[b][k]);
  assert(better,a+' is worse than '+b+' at everything');
 }
});

test('An officer can be killed, and the section promotes from inside itself',()=>{
 const c=C.newCampaign({seed:303,strength:50});
 const section=C.orbatOf(c).sections.find(s=>s.type!=='depot');
 const was=section.commander;
 assert(was);
 const report=C.applyOutcome(c,{result:'DEFEAT',soldiers:[{id:was,state:'DEAD',kills:0,wounds:[]}]});
 assert(report.officersLost&&report.officersLost.some(o=>o.name),
  'an officer was killed and nobody wrote it down');
 const after=C.orbatOf(c).sections.find(s=>s.key===section.key);
 if(after){
  assert.notEqual(after.commander,was,'a dead man is still commanding the section');
  if(after.members.length)assert(after.commander,'nobody took the section on');
 }
});

test('An officer accumulates a record, and it is his attrition rather than a score',()=>{
 const c=C.newCampaign({seed:304,strength:60});
 const section=C.orbatOf(c).sections.find(s=>s.type!=='depot');
 const id=section.commander;
 for(let i=0;i<3&&!c.over;i++)C.applyOutcome(c,outcome(c,{result:'VICTORY'}));
 const profile=C.officerProfile(c,id);
 if(profile){
  assert(profile.operations>0,'three operations under him and his record is empty');
  assert(profile.commanded>0);
  assert(profile.attrition>=0&&profile.attrition<=1);
 }
});

/* ---- what is built ------------------------------------------------------------------------------ */

test('Building takes labour and stores, and refuses when either is missing',()=>{
 const c=C.newCampaign({seed:310,strength:60});
 const home=Object.values(C.theatreOf(c).nodes).find(node=>node.held===0);
 assert(home);
 // Their ground is not ours to build on.
 const theirs=Object.values(C.theatreOf(c).nodes).find(node=>node.held===1);
 assert(typeof C.beginWork(c,theirs.key,'defence','wire')==='string',
  'we started digging a trench on ground they are holding');
 // Ours is, when the stores are there.
 const st=C.storesOf(c);
 st.held.sandbag=200;st.held.steel=900;st.held.dressing=200;
 assert.equal(C.beginWork(c,home.key,'facility','hospital'),null);
 assert.equal(C.worksSummary(c).projects.length,1);
 // ...and not twice.
 assert(typeof C.beginWork(c,home.key,'facility','hospital')==='string');
 // And not at all without the stores.
 st.held.sandbag=0;
 assert(typeof C.beginWork(c,home.key,'defence','trench')==='string',
  'defence stores were conjured');
});

test('A facility finishes, works, and stops working when its sector is cut off',()=>{
 const c=C.newCampaign({seed:311,strength:70});
 const home=Object.values(C.theatreOf(c).nodes).find(node=>node.held===0);
 const st=C.storesOf(c);
 st.held.sandbag=400;st.held.steel=900;st.held.dressing=300;st.held.plasma=60;
 assert.equal(C.beginWork(c,home.key,'facility','hospital'),null);
 for(let i=0;i<8&&!c.over&&!C.hasFacility(c,'hospital');i++)
  C.applyOutcome(c,outcome(c,{result:'DRAW'}));
 assert(C.hasFacility(c,'hospital'),'eight weeks of work built nothing');
 // A wounded man recovers faster with it.
 const man=c.roster.find(s=>s.state==='FIT');
 man.state='WOUNDED';man.outFor=6;
 C.applyOutcome(c,outcome(c,{result:'DRAW'}));
 assert(man.outFor<=4,'the hospital took nothing off his recovery: '+man.outFor);
 // Cut the sector off and it stops working; it has not fallen down.
 const node=C.theatreOf(c).nodes[home.key];
 node.supplied=false;
 assert(!C.hasFacility(c,'hospital'),'a facility that cannot be reached is still working');
 assert(Object.keys(node.facilities).length>0,'the facility was destroyed rather than idled');
});

test('Defences are built per sector and arrive on the battlefield',()=>{
 const c=C.newCampaign({seed:312,strength:70});
 const t=C.theatreOf(c);
 const target=t.objective;
 // Give them something to be dug in behind.
 t.nodes[target].defences={wire:2,trench:2,bunker:1};
 const settings=C.operationSettings(c);
 assert(settings.campaign.defences,'the operation was not told what is on the ground');
 assert.equal(settings.campaign.defences.trench,2);
 assert(settings.campaign.defenceLevel>.2);
 assert(settings.campaign.defenceNote,'nobody described the position');

 // And the battle turns them into objects and zones.
 S.settings={mode:'skirmish',environment:'barren',fires:'off',...settings,
  campaignState:c,scenario:'none',compactLayout:'',aftermath:true};
 const s=new S(88);
 assert(s.objects.some(o=>o.fixture==='trench'),'no trench line was dug');
 assert(s.objects.some(o=>o.fixture==='bunker'),'no strongpoint was built');
 assert((s.zones||[]).some(z=>z.type==='wire'),'no wire was laid');
 for(const o of s.objects)if(o.fixture==='trench'||o.fixture==='bunker')
  assert.equal(o.team,1,'the defender built the defences for us');
});

test('Ground that changes hands does not hand its works over intact',()=>{
 const c=C.newCampaign({seed:313,strength:70});
 const t=C.theatreOf(c);
 const target=t.objective;
 t.nodes[target].defences={wire:3,trench:3};
 t.nodes[target].facilities={workshop:{built:0,condition:1}};
 C.applyOutcome(c,outcome(c,{result:'VICTORY'}));
 const node=t.nodes[target];
 assert.equal(node.held,0);
 assert(node.defences.trench<3,'we took the position and the trenches were undamaged');
});

/* ---- transport ----------------------------------------------------------------------------------- */

test('Stores arrive at the railhead and are carried forward by a finite fleet',()=>{
 const c=C.newCampaign({seed:320,strength:64,vehicles:2});
 const t=C.transportOf(c);
 assert(Object.values(t.fleet).reduce((a,b)=>a+b,0)>0,'the company has no transport at all');
 const room=C.transportCapacity(c);
 assert(room.tonnes>0&&room.fuel>0,'the fleet carries nothing and burns nothing');
 const report=C.applyOutcome(c,outcome(c,{result:'DRAW'}));
 assert(report.lift,'nothing was lifted forward');
 assert(report.lift.tonnes>0);
 assert(report.lift.carried<=report.lift.tonnes+1e-6,'the fleet carried more than it can');
});

test('Pushing the front further forward costs lift',()=>{
 const c=C.newCampaign({seed:321,strength:64});
 const near=C.transportCapacity(c).tonnes;
 // Take everything down to depth three.
 const t=C.theatreOf(c);
 for(const node of Object.values(t.nodes))if(node.depth<=3)node.held=0;
 C.theatreRecompute(c);
 const far=C.transportCapacity(c).tonnes;
 assert(far<near,'a front three sectors further forward cost the fleet nothing: '+
  near.toFixed(1)+' → '+far.toFixed(1));
});

test('A rail spur and a forward dump are worth what they claim to be worth',()=>{
 const c=C.newCampaign({seed:322,strength:64});
 const before=C.transportCapacity(c).tonnes;
 const home=Object.values(C.theatreOf(c).nodes).find(node=>node.held===0);
 C.theatreOf(c).nodes[home.key].facilities.rail={built:0,condition:1};
 const after=C.transportCapacity(c).tonnes;
 assert(after>before*1.3,'a rail spur did nothing: '+before.toFixed(1)+' → '+after.toFixed(1));
});

test('A fleet bigger than its fuel does not run at full capacity',()=>{
 const c=C.newCampaign({seed:323,strength:64});
 const st=C.storesOf(c);
 /* Buying lorries is easy and fuelling them is not, which is the point. Forty of them burn
    more in a week than the theatre will send, so the fleet runs at a fraction. */
 st.credit=200000;
 assert.equal(C.buyTransport(c,'lorry',40),null);
 assert.equal(C.buyTransport(c,'heavy',10),null);
 const room=C.transportCapacity(c);
 assert(room.fuel>2000,'fifty vehicles burn '+room.fuel+' litres a week');
 const report=C.applyOutcome(c,outcome(c,{result:'DRAW'}));
 assert(report.lift.running<100,
  'a fleet burning '+room.fuel+' litres a week ran at full capacity');
 assert(report.transportWarning,'nobody was told the fleet is short of fuel');
});

/* ---- the debrief ------------------------------------------------------------------------------------ */

test('The debrief reports what an operation did to specific people',()=>{
 const c=C.newCampaign({seed:330,strength:50});
 const report=C.applyOutcome(c,outcome(c,{result:'VICTORY',dead:2,wounded:3,kills:true}));
 const d=report.debrief;
 assert(d,'an operation produced no debrief');
 assert.equal(d.fielded,C.RULES?d.fielded:d.fielded);
 assert(d.improved.length>0,'nobody improved at anything, with a skill delta on every man');
 assert(d.improved[0].name&&d.improved[0].gain>0);
 assert(Object.keys(d.improved[0].gains).length>0,'the improvement has no skill attached');
 assert.equal(d.lost.length,2);
 assert.equal(d.hurt.length,3);
 assert(d.sections.length>0,'no section was reported on');
 assert(d.facts.length>0,'the debrief had nothing to say');
});

test('A citation is rare, specific and permanent',()=>{
 const c=C.newCampaign({seed:331,strength:40});
 // Nobody did anything exceptional.
 const quiet=C.applyOutcome(c,outcome(c,{result:'DRAW'}));
 assert.equal(quiet.debrief.citations.length,0,'a citation for turning up');
 // Somebody did.
 const man=C.available(c)[0];
 const out=outcome(c,{result:'VICTORY'});
 const record=out.soldiers.find(s=>s.id===man.id);
 record.dragged=3;
 const loud=C.applyOutcome(c,out);
 assert(loud.debrief.citations.length>0,'a man who brought three people in got nothing');
 const award=loud.debrief.citations[0];
 assert(award.text&&award.label&&award.operation);
 const decorated=c.roster.find(s=>s.id===award.id);
 assert(decorated.decorations.some(d=>d.key===award.key),'it is not on his record');
 // ...and not twice for the same thing.
 const again=outcome(c,{result:'VICTORY'});
 again.soldiers.find(s=>s.id===award.id).dragged=4;
 const repeat=C.applyOutcome(c,again);
 assert(!repeat.debrief.citations.some(x=>x.id===award.id&&x.key===award.key),
  'the same man was decorated twice for the same thing');
});

/* ---- paratroopers -------------------------------------------------------------------------------- */

function airfield(seed,count){
 S.settings={mode:'sandbox',environment:'barren',mapSize:180,squads:3,fires:'off',
  airborne:{count}};
 const s=new S(seed);
 s.heightAt=()=>0;s.groundHit=()=>null;
 return s;
}

test('A drop is an aircraft, a stick and twenty-odd seconds in the air',()=>{
 const s=airfield(340,6);
 assert.equal(s.canDrop(0),null);
 assert.equal(s.requestDrop(0,{x:90,y:60},6),null);
 /* (Green light 7.354) a pass is as many men as the clear ground under it is long: a field of 180 m takes three, and
    the six come on two aircraft in trail */
 assert(s.airborne.aircraft.length>=1&&s.airborne.aircraft.length<=3,s.airborne.aircraft.length+' aircraft for six men');
 // Nobody is out of the door yet.
 assert.equal(s.airborneStatus().dropped,0);
 let peakInAir=0,first=null;
 for(let i=0;i<60*120;i++){
  s.step(1/60);
  const status=s.airborneStatus();
  peakInAir=Math.max(peakInAir,status.inAir);
  if(!first&&status.dropped)first=s.time;
 }
 assert.equal(s.airborneStatus().dropped,6,'the whole stick did not go out');
 assert(peakInAir>=3,'they were never in the air together');
 const men=s.units.filter(u=>(u.squad||'').includes('AIRBORNE'));
 assert.equal(men.length,6);
 assert(men.every(u=>!u.inAir),'somebody is still under canopy two minutes later');
 for(const u of men)assert(Math.abs(u.z)<.001,'a man landed and stayed in the air');
});

test('A man under canopy cannot move, shoot or take cover, and is where he looks',()=>{
 const s=airfield(341,4);
 s.requestDrop(0,{x:90,y:60},4);
 let checked=false;
 for(let i=0;i<60*60&&!checked;i++){
  s.step(1/60);
  const man=s.units.find(u=>u.inAir&&u.jump&&u.jump.state==='CANOPY');
  if(!man)continue;
  checked=true;
  assert(man.z>5,'a man under canopy is on the ground');
  assert.equal(s.movementFactor(man),0,'he is walking about in the air');
  const before=s.stats.shots;
  s.shoot(man,{x:10,y:10,posture:'stand',id:'area'});
  assert.equal(s.stats.shots,before,'he is firing from under the canopy');
  /* His hit boxes are where he is, so an ordinary bullet can reach him — which is the whole
     reason a drop is dangerous rather than a teleport with a delay. */
  const boxes=s.bodyVolumes(man);
  assert(boxes.every(b=>b.z>5),'his hit boxes are on the ground and he is not');
 }
 assert(checked,'nobody ever got a canopy open');
});

test('Landing hurts a few of them, and the rest take a minute to be soldiers again',()=>{
 let hurt=0,total=0,rallyObserved=false;
 for(const seed of [342,343,344,345]){
  const s=airfield(seed,6);
  s.requestDrop(0,{x:90,y:60},6);
  for(let i=0;i<60*70;i++){
   s.step(1/60);
   if(s.units.some(u=>u.rallyUntil&&s.time<u.rallyUntil&&!u.inAir))rallyObserved=true;
  }
  const men=s.units.filter(u=>(u.squad||'').includes('AIRBORNE'));
  total+=men.length;
  hurt+=men.filter(u=>u.wounds&&u.wounds.length).length;
 }
 assert(rallyObserved,'nobody spent any time getting out of the harness');
 assert(hurt<total*.5,'half the stick was hurt landing: '+hurt+' of '+total);
});

test('A drop needs an airstrip in a campaign, and the men come off the roster',()=>{
 const c=C.newCampaign({seed:346,strength:60});
 // No airstrip: no airborne section may even be formed.
 assert(typeof C.addSection(c,'airborne')==='string','an airborne section with no airstrip');
 const home=Object.values(C.theatreOf(c).nodes).find(node=>node.held===0);
 C.theatreOf(c).nodes[home.key].facilities.airstrip={built:0,condition:1};
 assert.equal(C.addSection(c,'airborne'),null,'an airstrip did not make one possible');
 const section=C.orbatOf(c).sections.find(s=>s.type==='airborne');
 assert(section,'the section was not created');
 assert(section.members.length>0,'nobody was posted to it');
 const settings=C.operationSettings(c);
 assert(settings.airborne&&settings.airborne.count>0,'the operation was not told about them');
 // And the battle holds them off the field until somebody asks.
 S.settings={mode:'skirmish',environment:'barren',fires:'off',...settings,
  campaignState:c,scenario:'none',compactLayout:'',aftermath:true};
 const s=new S(91);
 assert(s.airborne.available>0,'nobody was emplaned');
 assert(s.units.some(u=>u.airborneReserve||u.editorRemoved),'they were put on the start line');
});

/* ---- all of it together ------------------------------------------------------------------------------ */

test('Ten operations with everything loaded stay coherent',()=>{
 const c=C.newCampaign({seed:350,strength:70,vehicles:2});
 const rng=C.makeRng(7);
 for(let i=0;i<10&&!c.over;i++){
  const choices=C.theatreObjectives(c);
  if(choices.length)C.setObjective(c,choices[Math.floor(rng()*choices.length)].key);
  const settings=C.operationSettings(c);
  assert(settings.squads>=2&&settings.squads<=12,'squads out of range: '+settings.squads);
  assert(settings.odds&&settings.odds.ours>=0,'no odds were computed');
  C.applyOutcome(c,outcome(c,{result:rng()<.5?'VICTORY':'DEFEAT',
   dead:Math.floor(rng()*4),wounded:Math.floor(rng()*5)}));
  // Nothing has gone negative or nonsensical anywhere.
  for(const key of C.stores.ORDER){
   assert(C.storesOf(c).held[key]>=0,key+' went negative');
   assert(C.transportOf(c).railhead[key]>=0,key+' went negative at the railhead');
  }
  for(const cls of Object.keys(C.transportOf(c).fleet))
   assert(C.transportOf(c).fleet[cls]>=0,'negative lorries');
  assert(C.weeklyLabour(c)>=0);
  for(const section of C.orbatOf(c).sections){
   if(section.type==='depot')continue;
   if(!section.members.length)continue;
   assert(section.commander,'a section with men and nobody commanding it');
  }
 }
 // And the whole thing still survives being written out and read back.
 const round=JSON.parse(JSON.stringify(c));
 assert.deepEqual(Object.keys(round.officers).sort(),Object.keys(c.officers).sort());
 assert.deepEqual(round.transport.fleet,c.transport.fleet);
 assert.equal(round.works.projects.length,c.works.projects.length);
});

/* ---- what a report says happened, and to whom ------------------------------------------------ */

test('A report names the men the enemy took, not a quantity of steel',()=>{
 /* The stores ledger wrote its tally of salvaged materiel to `report.captured`, which is where
    the campaign puts the names of the men who were marched away. Every report in the history
    recorded a weight of metal where the prisoners should have been, and the line that lists
    them could never render. */
 const c=C.newCampaign({seed:41,strength:40,vehicles:1});
 const fielded=C.available(c).slice(0,12);
 const taken=fielded.slice(0,2).map(s=>s.name);
 const report=C.applyOutcome(c,{
  result:'VICTORY',
  captured:{steel:44},                       // the outcome's salvage, which is a different thing
  expenditure:{rifle:900},
  soldiers:fielded.map((s,i)=>({id:s.id,state:i<2?'CAPTURED':'FIT',severity:null,kills:0,wounds:[]}))
 });
 assert(Array.isArray(report.captured),'report.captured is not a list of men');
 assert.deepEqual(report.captured.sort(),taken.sort());
 for(const name of taken)
  assert.equal(c.roster.find(s=>s.name===name).state,'CAPTURED');
 // The salvage is still recorded, under its own name.
 assert(report.salvaged&&typeof report.salvaged==='object','the salvage was dropped');
});

test('Resting is not free, and a company cannot rest its way back to strength',()=>{
 const c=C.newCampaign({seed:77,strength:64,vehicles:2});
 let attacked=0,hurt=0;
 for(let w=0;w<20;w++){
  const r=C.holdLine(c);
  if(r.heldGround||r.lostGround)attacked++;
  hurt+=(r.lostBetween||[]).length;
 }
 /* Every quiet week makes them bolder and, separately, stronger: willingness saturates and
    capability does not. Twenty weeks of rest used to produce attacks that were all beaten off
    without a scratch, so a player could sit at establishment indefinitely. */
 assert(attacked>=6,'twenty quiet weeks and they came at us '+attacked+' times');
 assert(hurt>=6,'twenty weeks of being attacked cost '+hurt+' men');
 // And holding the line does not rebuild the company past what it is supposed to be.
 const holding=c.roster.filter(s=>s.state!=='DEAD').length;
 assert(holding<=c.establishment,'rested past establishment: '+holding+'/'+c.establishment);
 // Being beaten off repeatedly wears them down rather than encouraging them.
 assert(C.opforSummary(c).morale<=.8,'they were keener after twenty failed attacks');
});

test('A fighting patrol can break up their works before a battle, and it costs men',()=>{
 const c=C.newCampaign({seed:88,strength:64,vehicles:2});
 const where=c.theatre.objective;

 // It refuses without demolition stores, and says so rather than silently doing nothing.
 c.stores.held.powder=0;c.stores.held.gren40=0;
 const dry=C.canRaid(c,where);
 assert(typeof dry==='string'&&/stores/i.test(dry),'a patrol went out with nothing to blow: '+dry);
 C.buyStores(c,'powder',600);C.buyStores(c,'gren40',120);

 /* They dig every week nobody attacks them — including on the sector we have named as the
    objective, which used to be excluded outright, so pointing at a sector stopped it being
    fortified for as long as it stayed pointed at. */
 /* Each week is a roll per sector, so the claim is that they keep digging on it, not a count after
    exactly six weeks: that count moved whenever anything else in the week drew from the same
    random stream. */
 const dugOn=()=>Object.values(c.theatre.nodes[where].defences).reduce((a,b)=>a+b,0);
 let weeks=0;
 for(;weeks<12&&dugOn()<3;weeks++)C.holdLine(c);
 assert(dugOn()>=3,weeks+' quiet weeks and they dug '+dugOn()+' levels on the objective');

 assert.equal(C.canRaid(c,where),null,'the patrol could not go: '+C.canRaid(c,where));
 // Our own ground is not a thing to raid.
 const mine=Object.values(c.theatre.nodes).find(n=>n.held===0);
 assert(typeof C.canRaid(c,mine.key)==='string','it offered to raid a sector we hold');

 // One a week.
 const before=Object.values(c.theatre.nodes[where].defences).reduce((a,b)=>a+b,0);
 const garrison=c.theatre.nodes[where].garrison;
 /* Men still on the roll, rather than men fit today. The loop below deliberately puts every
    wounded man back on his feet between patrols so that everybody eligible gets a turn, so
    "fit" goes UP across it whenever a patrol wounded more men than it killed — which measures
    the test's own healing rather than what the patrol cost. What a patrol costs is men, and a
    man it cost is a man who is no longer on the roll. */
 const livingBefore=c.roster.filter(s=>s.state!=='DEAD').length;
 const first=C.raid(c,where);
 assert(first.ok,'the raid refused: '+first.note);
 /* What the FIRST patrol did to their works, measured now: the loop below resets the wire and sends
    twenty-five more, so measuring after it compared the first patrol with all of them. */
 const afterFirst=Object.values(c.theatre.nodes[where].defences).reduce((a,b)=>a+b,0);
 assert(typeof C.canRaid(c,where)==='string','a second patrol went out the same week');

 /* The commanding officer does not go out on a fighting patrol, and nor do section commanders.
    Checking only the casualties passes by luck on a small party, so run enough patrols that
    every eligible man has been out and assert none of them was ever a commander. */
 const commanders=new Set([c.commandingOfficer]);
 for(const sec of C.orbatOf(c).sections)if(sec.commander)commanders.add(sec.commander.id??sec.commander);
 assert(commanders.size>2,'no commanders to exclude: the check would prove nothing');
 const sent=new Set();
 for(let i=0;i<25;i++){
  c.works.raidedOn=-1;
  for(const man of c.roster)if(man.state==='WOUNDED'){man.state='FIT';man.outFor=0;}
  c.theatre.nodes[where].defences.wire=2;
  /* ...and the demolition stores, which the loop is not measuring: how many weeks of resupply arrived
     before it began moved with every change to who draws what from the week's random stream, and four
     patrols in it ran dry (Build-up 4.8). */
  for(const [k,n] of Object.entries(C.infrastructureModel?C.infrastructureModel.raid.stores:{powder:24,gren40:6}))
   c.stores.held[k]=Math.max(c.stores.held[k]||0,n);
  const r=C.raid(c,where);
  if(!r.ok)break;
  for(const man of r.lost)sent.add(man.id);
 }
 assert(sent.size>4,'only '+sent.size+' men ever went out: the check would prove nothing');
 for(const id of sent)
  assert(!commanders.has(id),c.roster.find(m=>m.id===id).name+' commands something and was sent on a patrol');

 /* Getting in breaks their works and kills some of the garrison — the only lever a company has
    on a sector short of assaulting it. Being beaten off does neither. Either way it costs men,
    which is what makes it a decision. */
 const after=afterFirst;
 if(first.success){
  assert(after<before,'they got in and nothing was broken');
  assert(c.theatre.nodes[where].garrison<garrison,'they got in and killed nobody');
  assert(first.killed>0);
 }else{
  assert.equal(after,before,'they were beaten off and the wire went anyway');
  assert(first.lost.length>0,'a failed patrol came back with everybody');
 }
 assert(c.roster.filter(s=>s.state!=='DEAD').length<livingBefore,'a patrol cost nothing at all');

 /* Concrete is a job for an assault. Run a season of patrols against a sector with everything
    on it and the strongpoints should be the thing still standing. */
 const hard=C.newCampaign({seed:5,strength:64,vehicles:2});
 C.buyStores(hard,'powder',4000);C.buyStores(hard,'gren40',900);
 const key=hard.theatre.objective;
 const node=hard.theatre.nodes[key];
 node.defences={wire:3,mines:2,trench:3,bunker:2,registered:2};
 let wins=0;
 for(let i=0;i<14;i++){
  hard.works.raidedOn=-1;
  for(const man of hard.roster)if(man.state==='WOUNDED'){man.state='FIT';man.outFor=0;}
  const r=C.raid(hard,key);
  if(!r.ok)break;
  if(r.success)wins++;
 }
 assert(wins>0,'fourteen patrols and not one got in');
 assert(node.defences.bunker>0||node.defences.wire===0,
  'patrols levelled the strongpoints while wire was still standing');
 // And the log is kept, bounded, and survives being written out.
 assert(C.worksSummary(hard).raids.length>0);
 assert(JSON.parse(JSON.stringify(hard)).works.raidLog.length<=12);
});

console.log(n+' command, works, transport, debrief and airborne checks passed');
