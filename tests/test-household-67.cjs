/* Household 6.7 (UPDATE-HOUSEHOLD-67.md). Shapes and directions; about half a minute.
   - a man's skill is his practice: training moves it, rest does not, and a better partner teaches more
   - his skill in a fight is his record's for what is in his hands now
   - a teacher's habits pass to his pupil
   - the household saves and loads as it was
   - a trial writes the record; the dead stay dead; knighthood comes only with the bar met
   node tests/test-household-67.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
/* a household of chosen people: three ploughmen and a master, hired from a market made for the test */
function house(seed){
 const H=S.householdNew({seed});H.purse=1000;
 const add=(trade,k)=>{const r=S.householdRungs.findIndex(x=>x&&x.trade===trade),mk=S.householdOpponent(H,r,k);mk.id='t'+k;mk.fee=0;H.market=[mk];S.householdHire(H,mk.id);return H.men[H.men.length-1];};
 return{H,add};
}

test('Skill is practice: training moves it, rest does not, and a master teaches more than a novice',()=>{
 const {H,add}=house(3);const a=add('ploughman',1),b=add('ploughman',2),c=add('ploughman',3),M=add('master',4),d=add('ploughman',5);
 assert(Math.abs(a.cqc.stick-S.householdSkill(a.X.stick,a.talent))<.006,'his skill is read off his hours');
 H.plan[a.id]={partner:M.id,arms:'wasters'};H.plan[M.id]={partner:a.id,arms:'wasters'};H.plan[b.id]={partner:c.id,arms:'wasters'};H.plan[c.id]={partner:b.id,arms:'wasters'};H.plan[d.id]={act:'rest'};
 const X0=JSON.parse(JSON.stringify(H.men.map(m=>m.X))),rep=S.householdWeek(H);
 const gain=(m,i)=>Object.keys(m.X).reduce((s,k)=>s+m.X[k]-(X0[i][k]||0),0);
 const ga=gain(a,0),gb=gain(b,1),gc=gain(d,4);
 assert(ga>0&&gb>0,'the trained gained hours ('+ga.toFixed(1)+', '+gb.toFixed(1)+')');
 assert(gc<=0,'the resting man did not ('+gc.toFixed(2)+')');
 assert(rep.men[a.id].drill.answered>rep.men[b.id].drill.answered,'the master fed him at his edge ('+rep.men[a.id].drill.answered+' vs '+rep.men[b.id].drill.answered+')');
 assert(rep.men[a.id].drill.X.reading>rep.men[b.id].drill.X.reading*1.5,'and his drills taught him more reading');
});

test('In a fight his skill is his record\'s, for what is in his hands now',()=>{
 const {H,add}=house(4);const a=add('manatarms',1);
 S.settings=S.householdTrialSettings(H,{kind:'lists',men:[a.id],rung:1,arms:'sharps'});
 const s=new S(5);s.setAutoplay(true);const u=s.units.find(x=>x.kept===a.id);
 assert(u&&u.person.cqcRec&&u.cqcSkill==null,'a kept man with his record');
 assert.equal(s.cqcSkillOf(u),a.cqc[S.householdCompOf(u.meleeObj)],'his poleaxe: his staff weapons');
 u.meleeObj='rondel';assert.equal(s.cqcSkillOf(u),a.cqc.edged,'his rondel drawn: his dagger');
 assert.equal(u.person.name,a.name,'and he is himself');
});

test('A teacher\'s habits pass to his pupil',()=>{
 const {H,add}=house(5);const a=add('ploughman',1),M=add('master',2);
 M.habits={school:'italian',lines:{down:.15,diag:.2,flat:0,up:-.05},thrust:.3};
 H.plan[a.id]={partner:M.id,arms:'drills'};H.plan[M.id]={partner:a.id,arms:'drills'};
 for(let i=0;i<4;i++)S.householdWeek(H);
 assert(a.habits.thrust>.1,'he thrusts more readily ('+a.habits.thrust+')');
 assert(a.habits.lines.diag>.05&&a.habits.taughtBy===M.name,'and favours his master\'s line');
});

test('The household saves and loads as it was; a stranger\'s file is refused',()=>{
 const {H,add}=house(6);add('squire',1);S.householdWeek(H);
 const back=S.householdLoad(S.householdSave(H));
 assert.deepEqual(back,JSON.parse(JSON.stringify(H)));
 assert.throws(()=>S.householdLoad('{"v":99,"men":[]}'));
});

test('A trial writes the record; the dead stay dead; knighthood only with the bar met',()=>{
 const {H,add}=house(7);const a=add('squire',1),b=add('ploughman',2);
 const T={kind:'lists',men:[a.id],rung:1,arms:'blunts'};
 S.settings=S.householdTrialSettings(H,T);const s=new S(11);s.setAutoplay(true);for(let i=0;i<180*30&&!s.result;i++)s.step(1/30);
 const O=s.householdOutcome();S.householdTrialApply(H,T,O);
 assert.equal(a.record.lists.fought,1,'the bout is on his record');
 /* a man dead in a trial is gone from the household for good */
 S.householdTrialApply(H,{kind:'gap',men:[b.id],waves:3},{result:'DEFEAT',reason:'',men:[{id:b.id,name:b.name,dead:'killed outright',down:true,wounds:[],ev:{thrown:{},landed:0,parried:0,missed:0,faced:0,answered:0,taken:0,grip:0,bind:0,grapple:0,downed:0,deadDown:0,saved:0}}],foes:[]});
 assert(!H.men.includes(b)&&H.fallen.includes(b),'the dead stay dead');
 /* the bar: renown, a fight to the death won, the skill */
 a.X.edged=a.X.reading=4000;   // skill enough: the bar's other parts are what is tested
 a.renown=60;a.record.outrance=1;S.householdWeek(H);assert(!a.knighted,'not dubbed short of renown');
 a.renown=120;a.record.outrance=0;S.householdWeek(H);assert(!a.knighted,'not dubbed without a fight to the death won');
 a.record.outrance=1;H.plan[a.id]={act:'rest'};S.householdWeek(H);
 assert(a.knighted,'dubbed once the bar is met');
 assert.equal(a.kit.harness,'plate','his own harness');
});

let fail=0;
for(const [n,f] of tests){try{const t0=Date.now();f();console.log('ok   '+n+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}catch(e){fail++;console.log('FAIL '+n+'\n     '+(e&&e.message));}}
console.log(tests.length-fail+'/'+tests.length+' passed');
process.exit(fail?1:0);
