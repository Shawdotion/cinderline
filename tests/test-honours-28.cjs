/* Honours 2.8 — the depot's classes and their cup, the week written down, special operations as news,
   honours for what a man did; and the AI fixes that came with them: a bound goes forward, a base of fire
   lies where it can see what it is to fire on. Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,C=CinderCampaign,A=CinderAcademy,{dist}=CinderSim;
const D=C.depotModel,H=C.honoursModel,XS=C.exerciseModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

/* The depot's bouts decided on paper for the depot tests: the same draws, the same records, a
   fraction of the time. The fought path is the one mode-exercise.js and test-exercise-26 test. */
const simulate=XS.simulate;XS.simulate=false;
const hold=(c,weeks)=>{for(let i=0;i<weeks;i++)C.holdLine(c);};
const c=C.newCampaign({seed:41,strength:64});
/* A company that has been in action: nobody volunteers for selection before he has (The Wing 4.8), and
   this campaign only ever holds the line. */
for(const m of c.roster)m.operations=1;
const seen={weeks:[],left:0,boards:0,cupLines:0};
for(let w=0;w<44;w++){
 C.holdLine(c);
 const d=c.academy.digest&&c.academy.digest[0];
 if(d){seen.weeks.push(d.week);for(const g of d.classes)for(const it of g.items){
  if(it.kind==='left')seen.left++;if(it.kind==='board'&&it.ref&&it.ref.board)seen.boards++;if(it.kind==='cup'&&it.ref&&it.ref.cup)seen.cupLines++;}}
}
const a=c.academy;

test('Every course is a class: numbered in the order it formed, named and coloured, and no two share a number or an id',()=>{
 C.depotEnsure(c);
 const all=[...a.intakes,...a.history];
 /* Four at least: the depot forms courses from the day the campaign starts and as long as the draft lasts;
    the three it used to begin with already running were made up and are gone (Field Kit 3.1). */
 assert(all.length>=4,'only '+all.length+' courses in 44 weeks');
 for(const x of all)assert(x.cls&&x.cls.name&&/^#[0-9a-f]{6}$/i.test(x.cls.colour),x.name+' has no class');
 assert.equal(new Set(all.map(x=>x.cls.number)).size,all.length,'two classes share a number');
 assert.equal(new Set(all.map(x=>x.id)).size,all.length,'two courses share an id — the history trimmed and the count went back');
 const byFormed=all.slice().sort((x,y)=>x.formed-y.formed||x.cls.number-y.cls.number);
 for(let i=1;i<byFormed.length;i++)assert(byFormed[i].cls.number>byFormed[i-1].cls.number||byFormed[i].formed===byFormed[i-1].formed,'numbered out of order');
 const k=C.depotClasses(c);
 for(const x of k.running){
  assert(x.merit.length===x.strength,'the order of merit is not the class');
  x.merit.forEach((m,i)=>{assert.equal(m.place,i+1);if(i)assert(m.points<=x.merit[i-1].points,'the order of merit is not in order');});
 }
});

test('The Depot Cup: drawn every eight weeks from the classes far enough on, seeded, a round a week, and nobody drawn who passes out before the final',()=>{
 const cups=a.cups;
 assert(cups.length>=3,'only '+cups.length+' cups in 44 weeks');
 const formed=cups.map(k=>k.formed).sort((x,y)=>x-y);
 for(let i=1;i<formed.length;i++)assert(formed[i]-formed[i-1]>=D.cupEvery,'two cups drawn '+(formed[i]-formed[i-1])+' weeks apart');
 for(const cup of cups.filter(k=>k.state==='DONE')){
  const size=cup.rounds[0].matches.length*2;
  assert(size>=cup.entries.length&&(size&(size-1))===0,'the draw is not a bracket');
  assert(cup.entries.length<=D.cupMax);
  /* The top seed meets the lowest or has a bye. */
  const first=cup.rounds[0].matches.find(m=>m.a===0||m.b===0);
  assert(first.bye||Math.max(first.a,first.b)===cup.entries.length-1||first.b==null,'the top seed did not draw the lowest');
  cup.rounds.forEach((r,i)=>{if(i)assert.equal(r.week,cup.rounds[i-1].week+1,'two rounds in one week, or a week missed');});
  for(const r of cup.rounds)for(const m of r.matches){
   assert(!m.walkover,cup.name+': '+m.score);
   if(m.bye)continue;
   assert(m.legs.length>=2&&m.legs.length<=3,'a tie of '+m.legs.length+' legs');
   assert.equal(m.legs[0].attacker,0);assert.equal(m.legs[1].attacker,1);
   assert.notEqual(m.legs[0].attacking,m.legs[1].attacking,'the same class attacked twice');
   for(const l of m.legs){
    const att=l.men.filter(x=>x.team===l.attacker).length,def=l.men.filter(x=>x.team!==l.attacker).length;
    assert.equal(att,D.team,'the attack was '+att);
    assert.equal(def,Math.round(D.team*D.defend),'the defence was '+def);
   }
   if(m.legs.length===3)assert(m.decider,'a third leg without a tie');
  }
  assert(cup.champion!=null,cup.name+' has no winner');
 }
});

test('What the depot pins on a man — the cup, the best player, top of the class — goes with him to the company, and weighs little there',()=>{
 const done=a.cups.filter(k=>k.state==='DONE'&&k.champion!=null);
 const cup=done[done.length-1];
 const winners=Object.entries(cup.tally).filter(([,t])=>t.entry===cup.champion&&t.bouts).map(([id])=>id);
 assert(winners.length>=D.team,'the winning class fielded '+winners.length);
 /* Wherever they are now: still training, already in the company, or (Suite trust 7.133; met on this seed since The
    roll 7.21 drew other men) through selection and badged into a detachment, his cup with him (selection.js). */
 const holders=[...a.intakes.flatMap(i=>i.candidates),...(a.backsquad||[])].filter(x=>(x.honours||[]).some(h=>h.key==='cup:'+cup.number)).map(x=>x.id);
 const soldiers=[...c.roster,...a.posting].filter(m=>(m.decorations||[]).some(d=>d.key==='cup:'+cup.number)).map(m=>m.academy.candidate);
 for(const d of (a.cadre&&a.cadre.detachments)||[])for(const o of d.operators||[])if((o.decorations||[]).some(x=>x.key==='cup:'+cup.number))soldiers.push(o.id);
 for(const id of winners)assert(holders.includes(id)||soldiers.includes(id)||
  [...a.history].some(h=>(h.board&&h.board.roll||[]).some(r=>r.id===id&&r.state!=='PASSED')),'a winner of '+cup.name+' has no cup');
 assert(cup.best&&cup.best.bouts>=2,'no best player');
 const posted=[...c.roster,...a.posting].filter(m=>(m.decorations||[]).some(d=>d.kind==='depot'));
 assert(posted.length>0,'nobody took a depot honour to the company');
 for(const m of posted){
  assert(m.academy&&m.academy.candidate,'a posted man does not know which candidate he was');
  const depot=m.decorations.filter(d=>d.kind==='depot').length;
  assert(C.honourWeight(m)<=depot*H.weight.depot+(m.decorations.length-depot)*H.weight.ember,'depot honours weigh like gallantry');
 }
 const tops=[...c.roster,...a.posting].filter(m=>(m.decorations||[]).some(d=>d.label==='Top of the Class')).length;
 const boards=a.history.filter(h=>h.board&&!h.board.collapsed&&h.board.passed>=D.boardPrizes).length;
 assert(tops<=boards,'more tops of the class than boards');
});

test('The week is written down class by class — what ran, who left and why, the board, the cup — and the digest is the week just run',()=>{
 assert.equal(seen.weeks.length,44);
 for(let i=1;i<seen.weeks.length;i++)assert.equal(seen.weeks[i],seen.weeks[i-1]+1,'a week was not written down');
 assert(seen.left>0,'nobody left a course in 44 weeks, or nobody said so');
 assert(seen.boards>0,'no board in the digest');
 assert(seen.cupLines>0,'the cup never appeared in the week');
 assert(a.digest.length<=D.digestWeeks);
 const d=a.digest[0];
 assert.equal(d.week,a.week);
 for(const g of d.classes)for(const it of g.items)assert(typeof it.text==='string'&&it.text.length>4,'an empty line in the digest');
 const next=C.depotNext(c);
 assert.equal(next.week,a.week+1);
 for(const k of next.classes)assert(k.items.every(it=>it.text),'next week has a blank period');
});

test('Special operations as news: invitations, the cadre, who passed — and the detachments the formation started with are not news',()=>{
 const feed=a.feed;
 assert(feed.length>0,'no news');
 const founded=(a.cadre.detachments||[]).filter(d=>d.founding).map(d=>'det:'+d.name);
 assert(!feed.some(f=>founded.includes(f.key)),'a detachment older than the campaign was reported as formed');
 assert(feed.some(f=>f.kind==='invite'),'nobody was invited to selection in 44 weeks');
 assert(feed.some(f=>f.kind==='result'),'no cadre ever finished');
 assert(feed.length<=D.feed);
 assert.equal(new Set(feed.map(f=>f.key)).size,feed.length,'the same news twice');
});
XS.simulate=simulate;

/* ---- honours ------------------------------------------------------------------------------------------- */

function line(man,extra){
 return{id:man.id,name:man.name,role:man.role,section:'ALPHA',sectionKey:'k',commander:false,state:'FIT',dead:false,captured:false,
  wounded:false,kills:0,rounds:0,treated:0,dragged:0,draggedUnderFire:0,shared:0,lastStand:false,tookCommand:0,vehicles:0,...extra};
}
test('Gallantry is recommended from what was counted and comes back as it comes back: a step down at most, posthumous for the dead, nothing for a man in their hands',()=>{
 const g=C.newCampaign({seed:7,strength:24});
 const [m1,m2,m3,m4,m5,m6]=g.roster;
 g.operation=1;
 const list=[
  line(m1,{dragged:3,draggedUnderFire:3,wounded:true,state:'WOUNDED'}),          // ember, recommended
  line(m2,{kills:7}),                                                             // a mention at most
  line(m3,{lastStand:true,dead:true,state:'DEAD',kills:1}),                       // gallantry, posthumous
  line(m4,{dragged:4,draggedUnderFire:4,captured:true,state:'CAPTURED'}),         // nothing while he is theirs
  line(m5,{tookCommand:1,kills:2}),                                               // the section came through: a mention
  line(m6,{tookCommand:1,kills:3,sectionKey:'lost'})                              // the section was lost: nothing
 ];
 const rows=[{key:'k',strength:8,lost:1},{key:'lost',strength:6,lost:5}];
 const out=C.awardHonours(g,{result:'DEFEAT'},list,rows);
 const of=m=>out.find(x=>x.id===m.id);
 assert(of(m1)&&['ember','gallantry'].includes(of(m1).kind),'three men dragged in under fire, wounded, earned '+(of(m1)||{}).kind);
 if(of(m1).kind==='gallantry')assert.equal(of(m1).recommended,'Ember Cross');
 assert(!of(m2)||of(m2).kind==='mention');
 assert(of(m3)&&of(m3).posthumous,'the dead man was not decorated posthumously');
 assert(!of(m4),'a man in their hands was decorated');
 assert(!of(m5)||of(m5).kind==='mention');
 assert(!of(m6),'a section that was lost was "held together"');
 for(const x of out){
  const man=g.roster.find(m=>m.id===x.id);
  assert(man.decorations.some(d=>d.key===x.key),'the award is not on his record');
  assert(x.text.startsWith(man.name),'the citation does not name him');
 }
 /* The same operation twice gives the same answer: its own seed. */
 const again=C.newCampaign({seed:7,strength:24});again.operation=1;
 const out2=C.awardHonours(again,{result:'DEFEAT'},list.map(l=>({...l,id:again.roster.find(m=>m.name===l.name)?.id??l.id})),rows);
 assert.deepEqual(out2.map(x=>x.kind),out.map(x=>x.kind));
});

test('Service: the combat badge once, a wound stripe each time he goes to hospital, the star at three operations and a clasp at six',()=>{
 const g=C.newCampaign({seed:9,strength:24});
 const man=g.roster[0],other=g.roster[1];
 const op=(state,rounds)=>C.applyOutcome(g,{result:'VICTORY',soldiers:[{id:man.id,state:'FIT',kills:0,rounds:12},{id:other.id,state,rounds}]});
 op('FIT',0);
 assert.equal(man.decorations.filter(d=>d.kind==='combat').length,1,'no combat badge for a man who fired');
 assert(!other.decorations.some(d=>d.kind==='combat'),'a combat badge for a man who did nothing');
 op('WOUNDED',3);
 assert.equal(other.decorations.filter(d=>d.kind==='wound').length,1);
 assert.equal(other.decorations.filter(d=>d.kind==='combat').length,1);
 op('FIT',5);
 const star=man.decorations.find(d=>d.kind==='star');
 assert(star,'three operations and no star');assert.equal(star.clasps,0);
 op('FIT',5);op('FIT',5);op('FIT',5);
 assert.equal(man.decorations.filter(d=>d.kind==='star').length,1,'more than one star');
 assert.equal(man.decorations.find(d=>d.kind==='star').clasps,1,'no clasp at six');
 assert.equal(man.decorations.filter(d=>d.kind==='combat').length,1,'the badge twice');
});

test('Ribbons are worn in order — gallantry, mentions with their leaves, the star with its clasps, wound stripes, the badge — and the depot’s after all of them',()=>{
 const man={decorations:[
  {kind:'depot',label:'Best Shot'},{kind:'combat',label:'Combat Badge'},{kind:'wound'},{kind:'wound'},
  {kind:'mention'},{key:'carried',label:'Recovered wounded under fire'},{kind:'star',clasps:2},{kind:'gallantry'}]};
 const r=C.ribbonsOf(man);
 assert.deepEqual(r.map(x=>x.kind),['gallantry','mention','star','wound','combat','depot']);
 assert.equal(r.find(x=>x.kind==='mention').count,2,'an old citation is not worn as a mention');
 assert.equal(r.find(x=>x.kind==='wound').count,2);
 assert.equal(r.find(x=>x.kind==='star').clasps,2);
 for(const x of r)assert(x.ribbon.length>=1&&x.ribbon.every(col=>/^#[0-9a-f]{3,6}$/i.test(col)));
});

test('What the battle counts for the honours: a section taken over when its leader fell, an enemy vehicle stopped',()=>{
 const g=C.newCampaign({seed:12,strength:32});
 const settings=C.operationSettings(g);
 S.settings={...settings,environment:settings.biome,fires:'off',campaignState:g,scenario:'none',compactLayout:''};
 const s=new S(1234);
 for(let i=0;i<30;i++)s.step(1/30);
 const node=Object.values(s.commandNet.squads).find(nd=>nd.team===0&&s.units[nd.leader]);
 s.commandEvent(0,'SUCCESSION','Somebody takes command of '+node.key);
 assert.equal(s.units[node.leader].tally.tookCommand,1,'taking a section over was not counted');
 s.commandEvent(1,'SUCCESSION','Somebody takes command of '+node.key);
 assert.equal(s.units[node.leader].tally.tookCommand,1,'their succession was counted as ours');
 const v=s.vehicles.find(x=>x.team===1);
 if(v){
  const shooter=s.units.find(u=>u.team===0&&u.alive);
  s.knockOutVehicle(v,'test',shooter.id);s.destroyVehicle(v,'test',shooter.id);
  assert.equal(shooter.tally.vehicles,1,'one vehicle counted '+(shooter.tally.vehicles||0)+' times');
 }
 const out=s.campaignOutcome();
 const rec=out.soldiers.find(r=>{const e=s.campaign.fielded.find(f=>f.id===r.id);return e&&e.unit===node.leader;});
 if(rec)assert.equal(rec.tookCommand,1,'the outcome does not carry the count');
 assert(Array.isArray(out.recoveries),'the outcome does not carry the recoveries');
});

/* ---- the AI that came with it --------------------------------------------------------------------------- */

function ground(key,per,def,seed){
 const KEYS=A.SKILL_KEYS;
 const man=(t,i)=>({id:'t'+t+'m'+i,name:(t?'Red':'Blue')+' '+i,role:'RIFLE',serviceMonths:1,lead:i===0,
  skills:Object.fromEntries(KEYS.map(k=>[k,.55])),traits:{caution:.5,composure:.5,discipline:.5,empathy:.5}});
 const sides=[0,1].map(t=>Array.from({length:t===0?per:def},(_,i)=>man(t,i)));
 S.settings=C.exerciseSettings({id:'x',kind:'test',label:'Test',ground:key,attacker:0,sides});
 const s=new S(seed||5);s.setAutoplay(true);
 return s;
}
test('A bound goes forward: the cover a rushing man is given is further on than where he lies, never the corner he is already in',()=>{
 const s=ground('fibua',4,3,5);
 const obj=s.sectors[0];
 let tried=0;
 for(const u of s.units.filter(x=>x.team===0)){
  const to={x:obj.x,y:obj.y},by=6;
  const want=s.standable({x:u.x+(obj.x-u.x)*.3,y:u.y+(obj.y-u.y)*.3});
  const p=s.findCover(u,obj,want,{radius:9,fire:true,ahead:{to,from:u,by}});
  if(!p)continue;tried++;
  assert(dist(p,to)<=dist(u,to)-by+.01,'a bound took cover '+(dist(u,to)-dist(p,to)).toFixed(1)+' m further on');
 }
 assert(tried>0,'no cover anywhere forward in the village');
});
test('A base of fire lies where it can see what it is to fire on — the edge of the copse, not the middle nobody can see into',()=>{
 const s=ground('trainingarea',8,4,5);
 const obj=s.sectors[0];
 const men=s.units.filter(u=>u.team===0);
 const from={x:men.reduce((t,u)=>t+u.x,0)/men.length,y:men.reduce((t,u)=>t+u.y,0)/men.length};
 const marks=s.fireMarks(0,obj,from);
 assert(marks.length>=1);
 for(const side of [1,-1]){
  const p=s.sbfPosition(0,obj,from,side);
  assert(marks.some(m=>s.viewFrom(p,m,'crouch')),'the base of fire cannot see a single mark from '+Math.round(p.x)+','+Math.round(p.y));
 }
});
test('The depot sets its drills to be tried: four against three in the village, two to one across the open training area',()=>{
 const ex=k=>XS.exercises.find(x=>x.key===k);
 assert.equal(ex('ex-teams').defend,.75);
 assert.equal(ex('ex-allclass').defend,.5);
 assert(ex('ex-pairs').defend<=.5&&ex('ex-section').defend<=.5);
});

console.log(n+' passed');
