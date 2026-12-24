/* Campaign operations 2.2 — battles that come out of the situation.

   An attack is on held ground: the defender starts on the objective in its own works and holds it,
   and nobody wins on points — the objective is taken when it is held, and an attack fails when it
   breaks or the light goes. Their attacks form up for a week, and the company can go and meet one
   on its own works; if it does not, whoever is on the sector does. Shape and direction, not golden
   numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,C=CinderCampaign,{dist}=CinderSim,OPS=C.opsModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function battle(c,seed){
 const settings=C.operationSettings(c);
 S.settings={...settings,environment:settings.biome,fires:'off',campaignState:c,scenario:'none',compactLayout:'',aftermath:true};
 return new S(seed||((c.seed+c.operation*7919)>>>0));
}
const run=(s,seconds)=>{for(let i=0;i<seconds*30&&!s.result;i++)s.step(1/30);};
/* A campaign with an attack of theirs forming up against a sector of ours. */
function threatened(seed){
 const c=C.newCampaign({seed,strength:64});
 const ex=C.theatreExposed(c)[0];
 C.opforOf(c).pending={sector:ex.key,men:30,attack:1,since:c.operation};
 return{c,key:ex.key};
}

test('An attack is on held ground: they start on the objectives, in their works, facing us',()=>{
 const c=C.newCampaign({seed:5,strength:64});
 C.theatreOf(c).nodes[C.theatreOf(c).objective].defences={trench:2,wire:1};
 const s=battle(c);
 const op=s.campaignOp;
 assert(op&&op.kind==='attack'&&op.defender===1,'the operation is not an attack on held ground');
 assert(s.sectors.every(p=>p.owner===1),'the objectives do not start in their hands');
 const red=s.units.filter(u=>u.team===1&&u.alive&&!u.editorRemoved);
 const near=red.filter(u=>s.sectors.some(p=>dist(u,p)<34)).length;
 assert(near>=red.length*.7,'only '+near+' of '+red.length+' of them start on or by the objectives');
 const works=s.objects.filter(o=>o.team===1&&(o.fixture==='trench'||o.fixture==='fieldwork'));
 assert(works.length,'no works were dug');
 for(const o of works){
  const p=s.sectors.slice().sort((a,b)=>dist(a,o)-dist(b,o))[0];
  assert(dist(o,p)<34,'a work was dug '+Math.round(dist(o,p))+' m from any objective');
  assert(Math.sign(o.x-p.x)===Math.sign(s.bases[0]-p.x),'a work faces away from the attack');
 }
});

test('The side holding the ground defends it; the side coming for it attacks',()=>{
 const c=C.newCampaign({seed:6,strength:64});
 const s=battle(c);
 const theirs=s.missionFor(1),ours=s.missionFor(0);
 assert.equal(theirs.type,'DEFEND');
 assert.equal(theirs.positions.length,s.sectors.length);
 assert(theirs.reserve,'the defence keeps no reserve');
 assert.equal(ours.type,'SEIZE');
 /* A lost objective is counter-attacked, which is the whole of the doctrine of defence. */
 const p=s.sectors[0];p.owner=0;p.control=1;
 const tasks={},why=[];
 s.planDefence(1,s.missionFor(1),s.companySections(1),s.picture(1),tasks,why,s.stanceOf(1));
 assert(Object.values(tasks).some(t=>t.type==='ATTACK'&&t.objectiveId===p.id),'a lost objective was not counter-attacked');
});

test('Nobody wins on points: the objective is taken when it is held, uncontested, for a minute',()=>{
 /* (Breaking trail 7.82) this battle lies under its winter district's 25 cm of snow, and each man still takes the first
    step of the route he is given before the test clears it; the snow prices those routes now, the men stand a little
    differently, and on this seed a round finds their one man in 37 s (34 rounds fired, against 14). This is about the
    clock: the walk in snow is held off. */
 const TR=S.trailModel,trailWas=TR&&TR.on;if(TR)TR.on=false;
 try{
 const c=C.newCampaign({seed:7,strength:64});
 const s=battle(c);
 /* Their men out of the way but not all gone — one far off — and nobody firing: no vehicles, and
    no guns, which would otherwise (correctly) bring defensive fire down on a lost objective with a
    company standing shoulder to shoulder on it. */
 s.vehicles=[];s.tank=null;
 if(s.support)for(const side of s.support){side.available={};side.missions=[];}
 const red=s.units.filter(u=>u.team===1);
 const keep=red.find(u=>u.alive&&!u.editorRemoved&&!u.mounted);
 red.forEach(u=>{if(u!==keep){u.alive=false;u.editorRemoved=true;}else{u.x=s.bases[1];u.y=4;u.roe='hold';}});
 /* ...and he is the whole of their defence, so it is not a broken one — this is about the clock. */
 s.campaignOp.start[1]=1;
 /* (News 7.413) He holds his fire by his order: `roe` alone is laid again from it at every step (ai-soldier.ts), so he fired
    some 270 rounds at the men set out in the open and hit about twenty of the 66, and whether the minute or the third man in
    three came first was chance. */
 const hold=()=>{for(const u of blue)if(u.alive)u.path=[];keep.path=[];keep.x=s.bases[1];keep.y=4;keep.roeOrder='hold';};
 const blue=s.units.filter(u=>u.team===0&&u.alive&&!u.editorRemoved);
 /* Staged man by man, holding fire: their sections do not re-site them or open fire (Field Kit 3.1). */
 s.sectionInitiative=false;
 blue.forEach((u,i)=>{const p=s.sectors[i%s.sectors.length];u.x=p.x+(i%5)-2;u.y=p.y+Math.floor(i/5)%4-2;u.path=[];u.roe='hold';});
 /* The aftermath takes the result over as soon as there is one, so the decision is read there. */
 const decided=()=>s.decided||(s.result?{result:s.result,reason:s.endReason}:null);
 for(let i=0;i<40*30;i++){s.step(1/30);hold();}
 assert(!decided(),'the battle was decided '+Math.round(s.time)+' s in, before the ground was held for a minute: '+decided()?.reason);
 assert(s.sectors.every(p=>p.owner===0),'the objectives did not change hands');
 for(let i=0;i<60*30&&!decided();i++){s.step(1/30);hold();}
 assert.equal(decided()?.result,'VICTORY');
 assert.match(decided().reason,/taken and held/);
 assert(s.sectorScore[0]===0,'somebody is still keeping score');
 }finally{if(TR)TR.on=trailWas;}
});

test('Their attack forms up for a week, and the company can go and meet it on its own works',()=>{
 const {c,key}=threatened(8);
 const node=C.theatreOf(c).nodes[key];
 node.defences={trench:1,wire:1};
 const choices=C.weekChoices(c);
 const meet=choices.find(x=>x.kind==='defend');
 assert(meet&&meet.sector===key,'the week does not offer to meet their attack');
 assert(choices.some(x=>x.kind==='attack')&&choices.some(x=>x.kind==='hold'));
 assert.equal(C.setOperationKind(c,'defend'),null);
 const settings=C.operationSettings(c);
 assert.equal(settings.campaign.kind,'defend');
 assert.equal(settings.campaign.sector,key);
 assert.deepEqual(settings.campaign.defences,{trench:1,wire:1},'the defence is not fought from our own works');
 const s=battle(c);
 assert(s.campaignOp&&s.campaignOp.defender===0);
 assert(s.sectors.every(p=>p.owner===0),'the objectives do not start in our hands');
 assert(s.objects.some(o=>o.team===0&&o.fixture==='trench'),'our works were not on the ground');
 /* Every section of the company — not a drone crew attached from the battalion, which runs itself (Drone Crews 4.7). */
 for(const q of s.squads.filter(q=>q.team===0&&!q.droneCrew&&s.units.some(u=>u.squad===q.key&&u.alive&&!u.editorRemoved))){
  const t=s.commandNet.squads[q.key]?.order?.task;
  assert(t&&['DEFEND','RESERVE'].includes(t.type)&&t.by==='player',q.key+' has no standing orders to hold');
 }
 const theirs=s.missionFor(1);
 assert.equal(theirs.type,'SEIZE');assert(theirs.press,'their attack is not pressed');
});

test('A met attack is decided by the battle; an unmet one by whoever was on the sector',()=>{
 /* Met, and held. */
 {const {c,key}=threatened(9);
  C.setOperationKind(c,'defend');
  C.applyOutcome(c,{result:'VICTORY',kind:'defend',sector:key,soldiers:[],enemyKilled:14});
  assert.equal(C.theatreOf(c).nodes[key].held,0,'we held it and it changed hands anyway');
  const o=C.opforOf(c);
  assert(!(o.pending&&o.pending.since===0),'the attack we beat is still forming up');}
 /* Met, and lost. */
 {const {c,key}=threatened(10);
  C.setOperationKind(c,'defend');
  C.applyOutcome(c,{result:'DEFEAT',kind:'defend',sector:key,soldiers:[]});
  assert.equal(C.theatreOf(c).nodes[key].held,1,'we lost the defence and still hold the ground');}
 /* Not met: the company attacked somewhere else, and the sector was held or lost without it. */
 {const {c,key}=threatened(11);
  const report=C.applyOutcome(c,{result:'DRAW',kind:'attack',soldiers:[]});
  assert(report.heldGround===key||report.lostGround===key,'an attack nobody met just went away');}
});

test('Every choice but resting carries a cost estimate, and prepared ground costs more to attack',()=>{
 const c=C.newCampaign({seed:12,strength:64});
 const t=C.theatreOf(c),node=t.nodes[t.objective];
 node.fortification=.1;
 const light=C.operationEstimate(c,'attack');
 node.fortification=.9;
 const heavy=C.operationEstimate(c,'attack');
 for(const e of [light,heavy])assert(e.losses[0]<=e.losses[1]&&e.losses[1]>0,'an estimate with no cost');
 assert(heavy.losses[1]>light.losses[1],'attacking prepared ground is estimated no dearer');
 for(const choice of C.weekChoices(c))if(choice.kind!=='hold')assert(choice.losses,'a choice with no estimate');
});

console.log(n+' campaign operation checks passed');
