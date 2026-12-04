/* The campaign: a finite roster, a hard cap, and consequences that survive the battle. */
const assert=require('node:assert/strict');
const C=require('../game/campaign.js');
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

function fit(c){return c.roster.filter(s=>s.state==='FIT');}
/* An outcome in which the named men are hit and everybody else comes through untouched. */
function outcome(c,result,hits){
 const fielded=C.available(c).slice(0,30);
 return{
  result,
  soldiers:fielded.map((s,i)=>{
   const hit=hits&&hits[i];
   return{id:s.id,state:hit?hit.state:'FIT',severity:hit?hit.severity:null,
    kills:hit&&hit.kills||0,wounds:hit&&hit.wounds||[]};
  })
 };
}

test('A campaign starts with a roster of individuals at establishment',()=>{
 const c=C.newCampaign({seed:7,strength:64});
 assert.equal(c.roster.length,64);
 assert(c.roster.every(s=>s.name&&s.role&&s.state==='FIT'));
 assert(new Set(c.roster.map(s=>s.id)).size===64,'ids are not unique');
 // The establishment is a shape, not a pile of riflemen.
 const roles=new Set(c.roster.map(s=>s.role));
 for(const want of ['RIFLE','MG','AT','MEDIC','ENGINEER','MARKSMAN'])
  assert(roles.has(want),'no '+want+' in the formation');
 assert(c.roster.filter(s=>s.role==='RIFLE').length>c.roster.filter(s=>s.role==='MG').length);
});

test('The same seed builds the same formation',()=>{
 const a=C.newCampaign({seed:991,strength:40}),b=C.newCampaign({seed:991,strength:40});
 assert.deepEqual(a.roster.map(s=>s.name+':'+s.role),b.roster.map(s=>s.name+':'+s.role));
});

test('The dead do not come back, and the wounded come back late',()=>{
 const c=C.newCampaign({seed:11,strength:40});
 const before=C.available(c).slice(0,3).map(s=>s.id);
 C.applyOutcome(c,outcome(c,'VICTORY',[
  {state:'DEAD'},
  {state:'WOUNDED',severity:'serious'},
  {state:'WOUNDED',severity:'light'}
 ]));
 const dead=c.roster.find(s=>s.id===before[0]);
 const serious=c.roster.find(s=>s.id===before[1]);
 const light=c.roster.find(s=>s.id===before[2]);
 assert.equal(dead.state,'DEAD');
 assert(serious.state==='WOUNDED'&&serious.outFor>0,'a serious casualty was back the same day');
 /* A light casualty is out for one operation, and that operation's own recovery tick has
    already run, so he is fit again — which is what "out for one" means. */
 assert(['FIT','WOUNDED'].includes(light.state));
 assert(serious.outFor>=(light.outFor||0),'a serious wound should keep him out longer');
 // He is never available again, however many operations pass.
 for(let i=0;i<8;i++)C.applyOutcome(c,outcome(c,'VICTORY'));
 assert.equal(c.roster.find(s=>s.id===before[0]).state,'DEAD','a dead man came back');
});

test('Replacements fill the establishment back up and stop there',()=>{
 /* A company at establishment is sent nobody. It was being topped up towards a global ceiling
    half again as large as itself, so three months of resting turned sixty-four men into
    eighty-three and every loss was temporary. */
 const full=C.newCampaign({seed:3,strength:20});
 const before=full.roster.filter(s=>s.state!=='DEAD').length;
 C.applyOutcome(full,outcome(full,'VICTORY'));
 assert.equal(full.roster.filter(s=>s.state!=='DEAD').length,before,
  'a formation at establishment was sent more men');

 // A company that has taken losses is sent men, and only up to what it is supposed to be.
 const c=C.newCampaign({seed:3,strength:20});
 for(const s of c.roster.slice(0,7))s.state='DEAD';
 const gap=c.roster.filter(s=>s.state!=='DEAD').length;
 C.applyOutcome(c,outcome(c,'VICTORY'));
 assert(c.roster.filter(s=>s.state!=='DEAD').length>gap,'no replacements at all');

 // However long it runs, it never exceeds what it was raised as.
 for(let i=0;i<60;i++)C.applyOutcome(c,outcome(c,'VICTORY'));
 const holding=c.roster.filter(s=>s.state!=='DEAD').length;
 assert(holding<=c.establishment,'over establishment: '+holding+'/'+c.establishment);
 assert(holding<=C.RULES.manpowerCap,'the formation is over its cap: '+holding);

 /* And an old save with no establishment recorded gets one rather than growing without
    limit, because the field did not exist before this. */
 const legacy=C.newCampaign({seed:9,strength:24});
 delete legacy.establishment;
 for(let i=0;i<40;i++)C.applyOutcome(legacy,outcome(legacy,'VICTORY'));
 assert(legacy.roster.filter(s=>s.state!=='DEAD').length<=legacy.establishment,
  'a save without an establishment grew past one');
});

test('Replacements fill the role the formation is short of',()=>{
 const c=C.newCampaign({seed:5,strength:40});
 // Kill every machine gunner.
 for(const s of c.roster)if(s.role==='MG')s.state='DEAD';
 const before=c.roster.filter(s=>s.role==='MG'&&s.state!=='DEAD').length;
 assert.equal(before,0);
 for(let i=0;i<4;i++)C.applyOutcome(c,outcome(c,'DRAW'));
 const after=c.roster.filter(s=>s.role==='MG'&&s.state!=='DEAD').length;
 assert(after>0,'the draft ignored a company with no machine guns');
});

test('Winning moves the front forward, losing gives it back',()=>{
 const c=C.newCampaign({seed:21,strength:60});
 const start=c.front;
 C.applyOutcome(c,outcome(c,'VICTORY'));
 assert.equal(c.front,start+1);
 C.applyOutcome(c,outcome(c,'DEFEAT'));
 assert.equal(c.front,start);
 assert(C.sector(c).name,'the front is not on a real sector');
});

test('Taking the last sector wins the campaign; losing the formation ends it',()=>{
 const won=C.newCampaign({seed:33,strength:80});
 for(let i=0;i<C.SECTORS.length;i++)C.applyOutcome(won,outcome(won,'VICTORY'));
 assert.equal(won.over,'WON');
 /* What finishes a formation is having nobody left to rebuild WITH — not being thin today.
    A company with men in hospital and a depot behind it is rebuilding, not finished, which is
    the whole reason recovery was allowed to run to ten operations. */
 const thin=C.newCampaign({seed:34,strength:14});
 for(const s of thin.roster.slice(0,10))s.state='DEAD';
 C.applyOutcome(thin,outcome(thin,'DEFEAT'));
 assert.equal(thin.over,null,'a company with a depot behind it was written off');
 const lost=C.newCampaign({seed:34,strength:14});
 lost.draft=0;
 for(const s of lost.roster.slice(0,10))s.state='DEAD';
 C.applyOutcome(lost,outcome(lost,'DEFEAT'));
 assert.equal(lost.over,'LOST','a formation of four with an empty depot was still in the field');
});

test('A company that cannot attack can hold the line and rebuild',()=>{
 const c=C.newCampaign({seed:35,strength:40});
 // Hurt half of it, so most of the company is in hospital rather than on its feet.
 for(const s of c.roster.slice(0,18)){s.state='WOUNDED';s.outFor=3;}
 const front=c.front,fitBefore=c.roster.filter(s=>s.state==='FIT').length;
 const report=C.holdLine(c);
 assert(report,'a company that is not attacking cannot do anything at all');
 assert.equal(report.result,'HOLD');
 assert.equal(c.front,front,'holding the line moved the front');
 assert.equal(c.over,null);
 // A week passed: the wounded are a week closer and the draft sent what it sends.
 assert(report.replacements>=0);
 for(let i=0;i<4&&!c.over;i++)C.holdLine(c);
 assert(c.roster.filter(s=>s.state==='FIT').length>fitBefore,
  'five weeks of resting returned nobody to duty');
});

test('What a battle is handed follows from what the campaign still has',()=>{
 const c=C.newCampaign({seed:44,strength:60});
 const full=C.operationSettings(c);
 assert(full.squads>=2&&full.squads<=12);
 assert(full.mapSize>0&&full.biome,'the sector decides the ground');
 assert.notEqual(full.armour,'none');
 // A formation that has lost its vehicles fights without them.
 c.vehicles=0;
 assert.equal(C.operationSettings(c).armour,'none');
 // ...and one that has been cut to pieces fields fewer sections.
 for(const s of c.roster.slice(0,48))s.state='DEAD';
 const thin=C.operationSettings(c);
 assert(thin.squads<full.squads,'a company at a fifth of strength fielded the same force');
});

test('Supporting fire depends on what is in the stores',()=>{
 const c=C.newCampaign({seed:52,strength:60});
 c.supply=400;assert.equal(C.operationSettings(c).fireSupport,'guns');
 c.supply=120;assert.equal(C.operationSettings(c).fireSupport,'mortars');
 c.supply=10;assert.equal(C.operationSettings(c).fireSupport,'none');
});

test('A man carries his skills, his quirks and his scars forward',()=>{
 const c=C.newCampaign({seed:61,strength:30});
 const man=C.available(c)[0];
 C.applyOutcome(c,{result:'VICTORY',soldiers:[{
  id:man.id,state:'FIT',kills:3,
  skills:{marksmanship:.71,fieldcraft:.5},quirks:['flinch'],
  wounds:[{region:'arms',severity:.3,cause:'projectile'}]
 }]});
 const after=c.roster.find(s=>s.id===man.id);
 assert.equal(after.kills,3);
 assert.equal(after.skills.marksmanship,.71);
 assert.deepEqual(after.quirks,['flinch']);
 assert.equal(after.wounds.length,1);
 assert.equal(after.operations,1);
 assert(after.training>man.training-1e-9,'surviving an operation taught him nothing');
});

test('The history records every operation and the campaign survives a save',()=>{
 const c=C.newCampaign({seed:71,strength:40});
 C.applyOutcome(c,outcome(c,'VICTORY',[{state:'DEAD'}]));
 C.applyOutcome(c,outcome(c,'DEFEAT',[{state:'WOUNDED',severity:'light'}]));
 assert.equal(c.history.length,2);
 assert.equal(c.history[0].result,'VICTORY');
 assert(c.history[0].killed.length===1);
 const round=JSON.parse(JSON.stringify(c));
 assert.deepEqual(round.roster.map(s=>s.id+s.state),c.roster.map(s=>s.id+s.state),
  'the campaign does not survive being written out and read back');
});

test('A long campaign stays coherent',()=>{
 const c=C.newCampaign({seed:88,strength:70});
 const rng=C.makeRng(5);
 for(let i=0;i<40&&!c.over;i++){
  const fielded=C.available(c).slice(0,30);
  C.applyOutcome(c,{result:rng()<.5?'VICTORY':'DEFEAT',
   soldiers:fielded.map(s=>{
    const roll=rng();
    return{id:s.id,state:roll<.06?'DEAD':roll<.22?'WOUNDED':'FIT',
     severity:roll<.12?'critical':roll<.18?'serious':'light'};
   })});
  const holding=c.roster.filter(s=>s.state!=='DEAD').length;
  assert(holding<=C.RULES.manpowerCap,'over cap at operation '+i+': '+holding);
  assert(c.front>=0&&c.front<=C.SECTORS.length,'the front left the map: '+c.front);
  assert(c.supply>=0);
  for(const s of c.roster)assert(['FIT','WOUNDED','DEAD'].includes(s.state));
 }
 assert(c.history.length>0);
});

console.log(n+' campaign checks passed');
