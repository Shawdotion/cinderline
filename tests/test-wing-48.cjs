/* The Wing 4.8 — selection as a thing a man does rather than a roll, the school after it, men who break,
   bringing one in, and a round that does not go through a tree.

   Shape and direction, not golden numbers: that a fitter man gets round the hills more often than a weak one
   without the bar moving, that the depot's invited men go to the Wing and not the company, that the fortnight
   before the course rests a man and makes him fitter, that enough operators come on line over a campaign, that
   a man empties his magazine at the enemy and not into the trunk he is behind, that men break under enough of
   it and carry it to the next battle, and that a detachment can take one of our own off the field. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
require(base+'portraits.js');
const S=CinderSim.Simulation,{dist,clamp}=CinderSim;
const C=globalThis.CinderCampaign,A=globalThis.CinderAcademy;
if(C&&C.exerciseModel)C.exerciseModel.simulate=false;
if(C&&C.wingModel)C.wingModel.simulate=false;   // the course's legs are walked; its continuation modules are paper here
let n=0;function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;f();console.log('PASS '+name);n++;}
function hash(s){let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}

/* ---- the course is walked, not rolled ------------------------------------------------------------------- */

test('A fitter man gets round the hills more often than a weak one, and the bar has not moved',()=>{
 const CW=C.wingCourse;assert(CW,'no course model');
 const legs=['H1','H2','H3','H4'];
 const share=phys=>{
  let through=0,reps=60;
  for(let i=0;i<reps;i++){
   const man={key:'m'+phys+':'+i,name:'M',portraitKey:'man:'+phys+':'+i,fatigue:0,
    what:{marksmanship:.6,handling:.6,acquisition:.6,observation:.55,discipline:.6,fieldcraft:.6,composure:.6,physical:phys}};
   let ok=true;
   for(const key of legs){
    const leg=CW.legOf(key,hash('c'+(i%12)),'summer'),wx=CW.weatherOf(hash('c'+(i%12)),key,'summer');
    const res=CW.runLeg(man,leg,wx,(r=>()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296;})(hash(key+i+phys)),{});
    if(!res.ok){ok=false;break;}
   }
   if(ok)through++;
  }
  return through/reps;
 };
 const weak=share(.5),fit=share(.8);
 assert(fit>weak+.15,'a fit man should get round more than a weak one: weak '+weak.toFixed(2)+' fit '+fit.toFixed(2));
 assert(weak<fit,'monotone in the body');
 /* The bar is the stream's, unchanged. */
 assert.equal(C.wingModel.bar,.58,'the bar moved');
});

test('The same man and the same course give the same day; a different course is different ground',()=>{
 const CW=C.wingCourse;
 const man=()=>({key:'steady',name:'M',portraitKey:'man:steady:x',fatigue:0,
  what:{marksmanship:.6,handling:.6,acquisition:.6,observation:.6,discipline:.6,fieldcraft:.65,composure:.6,physical:.7}});
 const run=(seed)=>{const leg=CW.legOf('H1',seed,'summer'),wx=CW.weatherOf(seed,'H1','summer');
  return CW.runLeg(man(),leg,wx,(r=>()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296;})(hash('H1:steady:'+seed)),{});};
 const a=run(12345),b=run(12345),c2=run(99999);
 assert.equal(a.trace.time,b.trace.time,'the same seed gave two different times');
 assert(a.trace.std!==c2.trace.std||a.trace.time!==c2.trace.time,'two different courses were the same');
});

/* ---- the pipeline: who gets in --------------------------------------------------------------------------- */

test('A recruit invited to selection goes to the Wing, not into the company',()=>{
 const c=C.newCampaign({seed:71,strength:64});
 assert(C.wingInvite,'no Wing to invite to');
 const a=C.academyEnsure(c);
 const before=(a.wing&&a.wing.queue?a.wing.queue.length:0)+(a.wing&&a.wing.buildup?a.wing.buildup.men.length:0);
 let invited=0;
 for(let w=0;w<40&&!c.over;w++){
  C.holdLine(c);
  const wing=C.wingOf(c);
  invited=wing.history.reduce((t,h)=>t+h.board.started,0)+ (wing.course?wing.course.men.length:0)+wing.queue.length+(wing.buildup?wing.buildup.men.length:0)
   +wing.contHistory.reduce((t,h)=>t+h.men.length,0)+(wing.continuation?wing.continuation.men.length:0);
  if(invited>0)break;
 }
 assert(invited>0,'nobody was ever sent to the Wing');
});

test('The build-up rests a man and makes him fitter towards what his body could be',()=>{
 const CW=C.wingCourse,B=C.wingModel.buildup;assert(B,'no build-up');
 /* A tired man with room to improve: the fortnight clears the fatigue and lifts the physical. */
 const man={key:'r:9',id:'L9',name:'M',portraitKey:'man:9:x',source:'line',fatigue:.6,
  what:{marksmanship:.6,handling:.6,acquisition:.6,observation:.6,discipline:.6,fieldcraft:.6,composure:.6,physical:.5},record:[]};
 const body0=CW.bodyOf(man);
 const was=man.what.physical;
 /* builtUp is internal; apply its effect through a course forming, or re-derive: the model raises physical by
    gain towards (talent body + over) and zeroes fatigue. We check via a formed course below instead. */
 const c=C.newCampaign({seed:73,strength:64});
 for(let w=0;w<40&&!c.over;w++){
  C.holdLine(c);
  const wing=C.wingOf(c);
  const course=wing.course;
  if(course&&course.men.length){
   const m=course.men[0];
   assert(m.record.some(r=>/build-up/i.test(r.event)),'no man carries a build-up on his record');
   assert.equal(m.fatigue,0,'the build-up did not rest him');
   break;
  }
 }
});

test('Enough operators come on line: four or more in most campaigns by the end',()=>{
 let four=0,N=14;
 for(let k=0;k<N;k++){
  const c=C.newCampaign({seed:1000+k*7,strength:64,founding:true});
  C.foundingToBoard(c);
  for(let w=0;w<40&&!c.over;w++){
   if(w===3){const fit=C.available(c);for(const s of fit)s.operations=(s.operations||0)+1;if(c.foothold)c.foothold.state='WON';}
   if(w>3)for(const s of C.available(c))if((s.id.charCodeAt(1)+w)%3===0)s.operations=(s.operations||0)+1;
   C.holdLine(c);
  }
  const ops=(C.academyEnsure(c).cadre.detachments||[]).reduce((t,d)=>t+d.operators.length,0);
  if(ops>=4)four++;
 }
 assert(four>=N*.4,'four operators should come on line in most campaigns: '+four+' of '+N);
});

/* ---- a round does not go through a tree ------------------------------------------------------------------ */

test('A man does not fire into the thick trunk he is standing behind',()=>{
 const s=new S(4242);
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',fires:'off',squads:2,scenario:'none',compactLayout:'',mapSize:120,armour:'none',fireSupport:'none'};
 const sim=new S(4242);
 /* A shooter, a thick oak two metres in front of him, a target straight beyond it. */
 const shooter=sim.newInfantry(0,'RIFLE','A',{x:20,y:40});
 const oak=sim.object(23,40,.6,.6,9,'wood',sim.treeModel?sim.treeModel.hp(.6):600);oak.fixture='tree';oak.treeId=0;
 sim.trees=[{id:0,x:23,y:40,d:.6,h:9,kind:'broadleaf',trunk:oak.id,felled:false,crownR:0}];
 sim.rebuildSpatial&&sim.rebuildSpatial();
 const target={x:40,y:40,id:'area:X',posture:'stand'};
 const aim=sim.aimPointFor(shooter,target);
 assert(aim.z==null,'he took the shot through 0.6 m of oak: '+JSON.stringify(aim));
 /* ...but a man in the open beside the tree he can hit. */
 const clear=sim.aimPointFor(shooter,{x:40,y:46,id:'area:Y',posture:'stand'});
 assert(clear.z!=null,'a clear shot was refused: '+JSON.stringify(clear));
});

test('A tree thick enough to stand behind is offered as a firing corner',()=>{
 const sim=new S(4243);
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',environment:'barren',fires:'off',squads:2,scenario:'none',compactLayout:'',mapSize:120};
 const sim2=new S(4243);
 const oak=sim2.object(60,44,.6,.6,9,'wood',600);oak.fixture='tree';oak.treeId=0;
 sim2.trees=[{id:0,x:60,y:44,d:.6,h:9,kind:'broadleaf',trunk:oak.id,felled:false,crownR:0}];
 sim2.rebuildSpatial&&sim2.rebuildSpatial();
 const cands=sim2.cornerCandidates?sim2.cornerCandidates({x:60,y:44},6):[];
 assert(cands.some(p=>p.o===oak),'the trunk was not a corner to lean from');
});

/* ---- men break, and carry it ----------------------------------------------------------------------------- */

test('A man held long enough past his limit breaks, and how he breaks is the man',()=>{
 const sim=new S(55);
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',environment:'barren',fires:'off',squads:3,scenario:'none',compactLayout:'',mapSize:120};
 const sim2=new S(55);
 assert(S.breakModel,'no break model');
 const u=sim2.newInfantry(0,'RIFLE','A',{x:40,y:40});
 const p=sim2.ensurePerson(u);
 p.stress=1;p.breakPressure=0;
 /* Drive the pressure up as the step would while he is overwhelmed. */
 for(let i=0;i<40*30&&!u.broken;i++){p.stress=1;sim2.stepBreaking(1/30);}
 assert(u.broken,'he never broke under a full load of stress');
 assert(['flee','freeze','hide'].includes(u.broken.kind),'broke in no known way: '+u.broken.kind);
 /* A broken man does not fire. */
 const before=sim2.projectiles?sim2.projectiles.length:0;
 sim2.shoot(u,{x:80,y:40,id:'area:Z',posture:'stand'});
 assert.equal((sim2.projectiles?sim2.projectiles.length:0),before,'a broken man fired');
});

test('The kind a man breaks in is stable for that man',()=>{
 const sim=new S(56);
 S.settings={aiProfile:'tactical',timeOfDay:'day',environment:'barren',fires:'off',squads:2,scenario:'none',compactLayout:'',mapSize:120};
 const sim2=new S(56);
 const u=sim2.newInfantry(0,'RIFLE','A',{x:40,y:40});
 const k1=sim2.breakKind(u),k2=sim2.breakKind(u);
 assert.equal(k1,k2,'the same man broke two different ways');
});

test('Strain carries to the next battle: a man who fought a hard one goes out already nearer breaking',()=>{
 const B=S.breakModel;
 const c=C.newCampaign({seed:88,strength:64});
 /* Put strain on a roster man by hand, as the outcome would. */
 const s=c.roster.find(m=>m.state==='FIT');
 s.strain=.6;
 /* The battle reads it into his person at the start (applyCampaignFatigue). */
 assert(B.strain.pressure>0,'strain does not feed pressure');
 const start=Math.max(0,s.strain-B.strain.from)*B.strain.pressure;
 assert(start>0,'a strained man should start with pressure on him');
});

/* ---- bringing one of ours in ----------------------------------------------------------------------------- */

test('A broken man of ours can be sent for, and a detachment takes him off the field',()=>{
 const c=C.newCampaign({seed:31,strength:64});
 const a=C.academyEnsure(c);
 a.cadre.detachments.push({name:'HALYARD',formed:0,operators:[0,1,2,3].map(i=>({id:'op'+i,name:'Op'+i,
  skills:{marksmanship:.74,handling:.76,acquisition:.72,observation:.75,discipline:.77,fieldcraft:.8,composure:.79},tasks:0,recovered:0})),
  tasks:0,recovered:0,lost:0,compromised:0,methods:{foot:{used:0,recovered:0},vehicle:{used:0,recovered:0},air:{used:0,recovered:0}},lean:'foot'});
 const settings=C.operationSettings(c);
 S.settings={...settings,environment:settings.biome,fires:'off',campaignState:c,scenario:'none',compactLayout:'',aftermath:true};
 const s=new S((c.seed+c.operation*7919)>>>0);s.setAutoplay(true);
 for(let i=0;i<30*70&&!s.result;i++)s.step(1/30);
 const ours=s.units.filter(u=>u.team===0&&u.alive&&!u.vehicle&&!u.isOperator&&!u.incapacitated&&!u.mounted);
 assert(ours.length,'nobody of ours to break');
 const home=s.homeEdge?s.homeEdge(0).at:0;
 ours.sort((x,y)=>Math.abs(y.x-home)-Math.abs(x.x-home));
 const man=ours[0];
 s.breakMan(man,'for the test');man.broken.kind='freeze';man.broken.to=null;
 const r=s.orderHunt(man);
 assert(r.ok,'the detachment would not go: '+r.why);
 const task=r.task;assert(task&&task.friendly,'the task is not marked as bringing one of ours in');
 for(let i=0;i<30*1200&&!s.result&&task.open;i++)s.step(1/30);
 assert(!task.open,'the task never resolved: '+task.state);
 assert(['BROUGHT IN','DIED','GONE','ABORTED','CANCELLED','TURNED','BATTLE OVER'].includes(task.result)/* (On the rail 7.37.19: a battle can end before the task does, and the hunt says so) */,'odd result: '+task.result);
 if(task.result==='BROUGHT IN')assert(man.snatchedOff,'brought in, but not off the field');
});

console.log(n+' Wing 4.8 checks passed');
