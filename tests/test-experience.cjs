/* Skill vectors, practice and the quirks training cannot remove. */
const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','environment','combat-options','fieldcraft','ai-net','ai-picture','ai-section','ai-company','ai-soldier','ai-orders','ai-vehicles','reinforcements','trucks','experience'])require('../game/'+f+'.js');
const S=CinderSim.Simulation;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function make(seed){S.settings={squads:3,mapSize:120,mode:'skirmish'};return new S(seed||741);}
function lab(){S.settings={mode:'sandbox',mapSize:120,environment:'barren'};const s=new S(554);
 // sandboxApply only accepts counts of 1, 5 or 10.
 for(const a of [{kind:'RIFLE',x:20,y:20,team:0,count:5},{kind:'RIFLE',x:60,y:20,team:1,count:1},{kind:'RIFLE',x:70,y:30,team:1,count:1}]){
  const error=s.sandboxApply(a);if(error)throw Error(error);}
 return s;}

test('Ability is a vector, not one number, and the parts differ within a man',()=>{
 const s=make(),p=s.ensurePerson(s.units[0]);
 const values=Object.values(p.skills);
 assert.equal(values.length,Object.keys(S.skillCatalog).length);
 assert(Math.max(...values)-Math.min(...values)>.03,'a man is not uniformly good');
 assert(Math.abs(p.training-s.skillAverage(p))<1e-9,'training is the average of the parts');
});

test('Every man carries quirks, and no two rosters are identical',()=>{
 const s=make();
 const all=s.units.map(u=>s.ensurePerson(u).quirks.map(q=>q.id).sort().join('+'));
 assert(all.every(q=>q.length),'everyone has at least one');
 assert(new Set(all).size>4,'combinations vary across a company: '+new Set(all).size);
 const again=make();
 assert.deepEqual(again.units.map(u=>s.ensurePerson(u).quirks),s.units.map(u=>s.ensurePerson(u).quirks));
});

test('Training mitigates a shallow quirk and never touches a deep one',()=>{
 const s=make(),u=s.units[0],p=s.ensurePerson(u);
 p.quirks=[{id:'fixation',strength:1,sign:1},{id:'flinch',strength:1,sign:1}];
 p.training=0;
 const rawShallow=s.quirk(u,'fixation'),rawDeep=s.quirk(u,'flinch');
 p.training=1;
 assert(s.quirk(u,'fixation')<rawShallow,'training must help with a trainable habit');
 assert(s.quirk(u,'fixation')>0,'and must never remove it');
 assert.equal(s.quirk(u,'flinch'),rawDeep,'a deep quirk ignores training entirely');
});

test('A cold first round is wider for a man who flinches, and only the first',()=>{
 const s=lab(),u=s.units[0],p=s.ensurePerson(u);
 p.quirks=[];const clean=s.weaponSpec(u).spread;
 p.quirks=[{id:'flinch',strength:1,sign:1}];
 s.time=100;u.shotAt=0;                                   // long since he last fired
 const cold=s.weaponSpec(u).spread;
 u.shotAt=99.8;                                           // mid-engagement
 const warm=s.weaponSpec(u).spread;
 assert(cold>clean&&Math.abs(warm-clean)<1e-9);
});

test('Marksmanship narrows the group; the round leaves the muzzle unchanged',()=>{
 const s=lab(),a=s.units[0],b=s.units[1];
 s.ensurePerson(a).quirks=[];s.ensurePerson(b).quirks=[];
 s.ensurePerson(a).skills.marksmanship=.2;s.ensurePerson(b).skills.marksmanship=.9;
 assert(s.weaponSpec(a).spread>s.weaponSpec(b).spread);
 assert.equal(s.weaponSpec(a).energy,s.weaponSpec(b).energy);
});

test('Practice improves the skill that was practised and nothing else',()=>{
 const s=lab(),u=s.units[0],p=s.ensurePerson(u);
 const before={...p.skills};
 for(let i=0;i<400;i++)s.practise(u,'handling',2);
 assert(p.skills.handling>before.handling);
 assert.equal(p.skills.marksmanship,before.marksmanship);
 assert(p.skills.handling<=S.skillCatalog.handling.ceiling);
});

test('Skill is capped below perfection and a stressed man learns less',()=>{
 const s=lab(),u=s.units[0],p=s.ensurePerson(u);
 for(let i=0;i<20000;i++)s.practise(u,'acquisition',10);
 assert(p.skills.acquisition<=S.skillCatalog.acquisition.ceiling+1e-9);
 const calm=s.units[1],panicked=s.units[2];
 s.ensurePerson(calm).stress=0;s.ensurePerson(panicked).stress=1;
 s.ensurePerson(calm).skills.observation=s.ensurePerson(panicked).skills.observation=.5;
 for(let i=0;i<300;i++){s.practise(calm,'observation',3);s.practise(panicked,'observation',3);}
 assert(s.ensurePerson(calm).skills.observation>s.ensurePerson(panicked).skills.observation);
});

test('A scan drift slows contacts on the weak side only',()=>{
 const s=lab();
 const u=s.units[0];u.x=30;u.y=30;u.angle=0;
 const p=s.ensurePerson(u);p.quirks=[{id:'scan-drift',strength:1,sign:1}];
 const left=s.units.find(v=>v.team===1);left.x=60;left.y=10;             // negative bearing side
 const right=s.units.filter(v=>v.team===1)[1];right.x=60;right.y=50;
 u.spotted={};s.time=0;u.lastPerception=0;
 // Short steps: certainty saturates at 1 within a second at this range, and a saturated
 // reading cannot show a difference.
 for(let i=0;i<3;i++){s.time+=.12;s.perceive(u);}
 assert(u.spotted[right.id]>u.spotted[left.id],
  'his strong side resolves sooner: '+u.spotted[right.id]+' vs '+u.spotted[left.id]);
});

test('Fire discipline holds a shot beyond the range he trusts',()=>{
 const s=lab(),u=s.units[0],t=s.units.find(v=>v.team===1);
 // Clear of his own section: the core will not fire through a friendly body.
 u.x=30;u.y=45;
 s.ensurePerson(u).skills.discipline=.9;s.ensurePerson(u).quirks=[];
 t.x=u.x+s.engagementStandoff(u)*2;t.y=u.y;
 u.cooldown=0;u.rounds=30;u.reloadUntil=0;u.order='move';
 const shots=s.stats.shots;s.shoot(u,t);
 assert.equal(s.stats.shots,shots);
 s.ensurePerson(u).skills.discipline=.2;
 t.x=u.x+8;u.aimTarget=t.id;u.aimReady=0;u.cooldown=0;
 s.shoot(u,t);
 assert(s.stats.shots>shots,'at a sane range he shoots');
});

test('A full operation stays finite, and men measurably learn from it',()=>{
 const s=make(4242);
 s.setAutoplay(true);
 for(let i=0;i<30*180;i++)s.step(1/30);
 const learned=s.units.filter(u=>{const p=s.ensurePerson(u);return Object.values(p.growth).some(v=>v>0);});
 assert(learned.length>0,'somebody must have learned something in three minutes');
 for(const u of s.units){const p=s.ensurePerson(u);
  for(const k in p.skills)assert(Number.isFinite(p.skills[k])&&p.skills[k]>=0&&p.skills[k]<=1,k+' out of range');}
 const gains=s.units.flatMap(u=>Object.values(s.ensurePerson(u).growth));
 assert(Math.max(...gains)<.2,'no instant combat level-ups: '+Math.max(...gains).toFixed(3));
});

test('The profile readout names the quirks and says what training can do',()=>{
 const s=make(),profile=s.personProfile(s.units[0]);
 assert(profile.quirks.length>=1);
 for(const q of profile.quirks){
  assert(q.label&&q.note);
  assert(q.deep?q.trainable==='Not trainable':/trainable$/.test(q.trainable));
 }
});

console.log(n+' experience checks passed');
