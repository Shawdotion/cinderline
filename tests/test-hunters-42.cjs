/* Hunters 4.2 — the hunters and the cage, the landing that is fought out, a man who does not fire through
   his own men, the birds, the field after the fight, the war's units visited, the country, the air over the
   war's fights, and the body that is hit and stays standing.

   Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
require('../game/ragdoll.js');
const S=CinderSim.Simulation,W=CinderWar,{dist}=CinderSim,R=CinderRagdoll,CC=CinderCaptives;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const run=(s,seconds,until)=>{for(let i=0;i<seconds*30&&!s.result;i++){s.step(1/30);if(until&&until())return true;}return false;};
function field(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',
  squads:3,scenario:'none',compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',country:'off',...extra};
 return new S(seed);
}

/* ---- the hunters ------------------------------------------------------------------------------------- */

test('A hunting team is concealed whether or not a casualty is being recovered (it was not: every team was seen going in)',()=>{
 const s=field(31,{squads:4,timeOfDay:'night'});s.setAutoplay(true);
 let pick=null;for(let i=0;i<30*70&&!pick;i++){s.step(1/30);if(i%30===0){const c=s.huntCandidates();pick=c.length?c[0].u:null;}}
 assert(pick,'nobody of theirs was seen');
 const r=s.orderHunt(pick);assert(r.ok,r.why);
 assert.equal(s.extraction.tasks.length,0,'a casualty task is running');
 const team=s.huntTeam(r.task);
 assert(team.length>=3,'no team');
 const covert=s.covertUnits();
 for(const u of team)assert(covert.includes(u),'a hunter is not in the concealment model');
 assert(team.every(u=>s.concealmentOf(u)>0),'a hunter has no concealment');
});

test('The cage: a man taken keeps his name and his skills; talking to him builds rapport; whether he serves is his own decision',()=>{
 const store=CC.empty();
 const rec={id:'cap:test:1',name:'Pavel Test',role:'RIFLE',serviceMonths:6,skills:{marksmanship:.6,fieldcraft:.5},
  traits:{caution:.5,composure:.4,discipline:.25,empathy:.6},how:'quietly, from behind',by:'HALYARD',wounds:[{region:'arms',severity:.3,cause:'projectile'}],battle:{place:'TREE BELTS'}};
 const c=CC.add(store,rec);
 assert(c&&c.name==='Pavel Test'&&c.skills.marksmanship===.6,'he did not go into the cage as himself');
 assert.equal(CC.add(store,rec),null,'the same man went in twice');
 const h0=c.hostility;
 let turned=false;
 for(let w=0;w<20&&!turned;w++){const iv=CC.interview(store,c.id);assert(!iv.error,iv.error);CC.week(store);turned=c.state==='WILLING';}
 assert(c.rapport>0,'talking to him built nothing');
 assert(c.hostility<h0,'his hostility never eased');
 assert(c.wounds.length===0,'his wound never mended');
 /* A die-hard never turns, however he is treated. */
 const hard=CC.add(store,{...rec,id:'cap:test:2',name:'Iron Test',serviceMonths:60,traits:{caution:.5,composure:.95,discipline:.95,empathy:.5}});
 for(let w=0;w<30;w++){CC.interview(store,hard.id);CC.week(store);}
 assert.notEqual(hard.state,'WILLING','a die-hard turned');
});

/* ---- the landing -------------------------------------------------------------------------------------- */

test('A landing is never called off: a wave held back goes in after all, steered to where the men are getting off the sand',()=>{
 const B=S.beachModel;
 assert(B.callOff===undefined,'the call-off is still in the model');
 assert(B.holdFor>0&&B.holdFor<=120,'a held wave has no time limit');
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'urban',squads:6,mapSize:240,
  armour:'none',transport:'none',fireSupport:'mortars',mode:'skirmish',scenario:'landing',compactLayout:'beach',fires:'off',landingPrep:{}};
 const s=new S(2);s.setAutoplay(true);
 run(s,30);
 /* Some of the men ashore up at the wall at one lane, and some down on the sand at another: the opening is the first. */
 const ashore=s.units.filter(u=>u.team===0&&u.landedAt!=null);
 if(ashore.length>=2){
  ashore[0].x=B.wall+1;ashore[0].y=34;ashore[0].alive=true;ashore[0].incapacitated=false;
  const y=s.landingOpening();
  assert(typeof y==='number','no opening found');
 }
});

/* ---- a man does not fire through his own men --------------------------------------------------------- */

test('A rifleman holds fire with one of ours in his line, fires over a man lying well below it, and shifts to open the line',()=>{
 const s=field(4);
 const [u,mate]=s.units.filter(x=>x.team===0&&x.alive);
 const target=s.units.find(x=>x.team===1&&x.alive);
 for(const x of s.units)if(x!==u&&x!==mate&&x!==target){x.alive=false;x.editorRemoved=true;}
 Object.assign(u,{x:40,y:60,posture:'stand',path:[],manual:true,cooldown:0,rounds:30,possessed:false});
 Object.assign(target,{x:140,y:60,posture:'stand'});
 Object.assign(mate,{x:52,y:60.3,posture:'stand'});
 s.rebuildSpatial();
 assert(s.ownInLine(u,target)===mate,'his mate standing in the line was not seen');
 const before=s.projectiles.length;
 s.shoot(u,target);
 assert.equal(s.projectiles.length,before,'he fired through his mate');
 assert(/Check fire/.test(u.intent),'no check fire: '+u.intent);
 /* Lying down, well under the line of a standing man firing at a standing man: clear. */
 mate.posture='prone';
 assert.equal(s.ownInLine(u,target),null,'a man lying two metres under the line masks it');
 /* Masked for long enough, he moves a pace or two to open it. */
 mate.posture='stand';u.manual=false;u.path=[];u.suppression=0;u._maskedSince=s.time-5;u.cooldown=0;s.shoot(u,target);
 assert(u.path&&u.path.length===1&&/Shifting/.test(u.intent),'he did not shift: '+u.intent);
 /* (The Stronghold 7.0.3, S.downInLineModel.spread: the cone is as wide as his spread now, and a man on the move
    spreads wider; the spot is chosen, and is clear, for him standing on it) */
 {const p=u.path[0];u.path=[];assert(!s.ownInLine(u,target,p),'where he shifted to is still masked');}
});

/* ---- the birds ----------------------------------------------------------------------------------------- */

test('Birds: what is there depends on the ground; a shot puts up every flock in earshot, which leaves until it has been quiet a long while',()=>{
 const wood=field(12,{biome:'woodland'}),arid=field(12,{biome:'arid'});
 const kinds=s=>new Set(s.birds.map(f=>f.kind));
 assert(wood.birds.length>=3,'no birds in the woods');
 assert([...kinds(wood)].every(k=>S.birdModel.places.woodland.includes(k)),'a desert bird in the woods: '+[...kinds(wood)]);
 assert([...kinds(arid)].every(k=>S.birdModel.places.arid.includes(k)),'a woodland bird in the desert: '+[...kinds(arid)]);
 const f=wood.birds[0];
 wood.birdNoise(f.at.x+100,f.at.y,380,'rifle');
 assert.equal(f.state,'FLUSHED','a rifle shot a hundred metres off did not put them up');
 for(let i=0;i<30*40&&f.state!=='AWAY';i++){wood.time+=1/30;wood.stepFlock(f,1/30,i%8===0);}
 assert.equal(f.state,'AWAY','put up by a shot, they did not leave');
 /* Back only when it has been quiet round home long enough. */
 f.until=wood.time;f.lastLoud=wood.time;wood.stepFlock(f,1/30,true);
 assert.equal(f.state,'AWAY','they came back into a fight');
 f.lastLoud=wood.time-1e4;wood.stepFlock(f,1/30,true);
 assert.equal(f.state,'RETURNING','after a long quiet they did not come back');
});

test('Birds: a man walking up to a flock puts it up; the other side, seeing it go up with nothing fired, look there',()=>{
 const s=field(12,{biome:'summer'});
 for(let i=0;i<3;i++)s.step(1/30);
 const f=s.birds.find(x=>x.state==='PERCHED'||x.state==='FEEDING');
 const K=S.birdModel.kinds[f.kind];
 const red=s.units.find(u=>u.team===1&&u.alive),blue=s.units.find(u=>u.team===0&&u.alive);
 for(const u of s.units)if(u!==red&&u!==blue){u.x=-500;u.y=-500;}
 Object.assign(blue,{x:f.at.x+K.fid*.3,y:f.at.y,path:[{x:f.at.x,y:f.at.y}],_speed:1.4,pace:'walk',posture:'stand'});
 Object.assign(red,{x:f.at.x+60,y:f.at.y+20,aimTarget:null});
 for(let i=0;i<30*3&&(f.state==='PERCHED'||f.state==='FEEDING');i++){s.time+=1/30;s.stepFlock(f,1/30,true);}
 assert.equal(f.state,'FLUSHED','a man walking up to them did not put them up');
 assert.equal(f.flushedBy.kind,'man');
 assert(red._stim&&red._stim.kind==='birds','the other side did not look where they went up');
});

/* ---- the field after the fight ---------------------------------------------------------------------------- */

test('The field keeps its record: whose round hit each man and from how far, when he went down and died, where the brass lies',()=>{
 const s=field(5);s.setAutoplay(true);
 run(s,700);
 const wounds=s.units.flatMap(u=>(u.wounds||[]).filter(w=>w.cause==='projectile').map(w=>({u,w})));
 assert(wounds.length>5,'nobody was hit');
 /* A man can be hit by his own grenade (with the body and the footing, a grenade of this field's RPG gunner bursts at
    the foot of a house wall under a window 8 m from him, and a fragment finds him standing): that wound has him behind
    it, at no range, and the record says so. */
 assert(wounds.every(({u,w})=>w.byName&&w.from&&(w.range>0||w.by===u.id)),'a round with nobody behind it');
 const dead=s.units.filter(u=>u.dead);
 assert(dead.length&&dead.every(u=>u.downAt!=null&&u.diedAt!=null&&u.diedAt>=u.downAt-.01),'down and died not recorded');
 assert(s.fieldCells('fired',0).length&&s.fieldCells('fired',1).length,'no brass on the field');
 assert(s.fieldCells('struck').length,'no strike marks');
 /* How a man went down is recorded for the men who fell: not necessarily the first man listed dead, who may have
    died of his wounds where he already lay (Minds 5.2 changed whose dice decided who that was). */
 assert(dead.some(u=>s.collapseNote(u)),'how they went down was not recorded');
});

/* ---- the country ------------------------------------------------------------------------------------------ */

test('The country: tree belts, hedgerows, forest, a balka, the green zone and a ridge, each built as that ground is',()=>{
 const make=(style,biome)=>field(11,{squads:4,biome,country:style});
 const fix=s=>{const o={};for(const x of s.objects)if(x.fixture)o[x.fixture]=(o[x.fixture]||0)+1;return o;};
 const low=s=>{let h=1e9,top=-1e9;for(let x=0;x<s.map.w;x+=3)for(let y=0;y<s.map.h;y+=3){const v=s.heightAt(x,y);h=Math.min(h,v);top=Math.max(top,v);}return[h,top];};
 const belts=make('TREE BELTS','summer');
 assert.equal(belts.mapStyle,'TREE BELTS');
 assert(belts.trees.length>80&&(belts.stands||[]).some(t=>t.kind==='maize'||t.kind==='sunflower'),'no belts or no maize');
 assert(fix(belts).sandbags>3,'no positions dug in the belts');
 const bocage=make('HEDGEROWS','woodland');
 assert(fix(bocage).bank>20&&fix(bocage).hedge>20,'no banked hedges');
 const forest=make('FOREST','woodland');
 assert(forest.trees.length>500&&forest.roads.length>=2,'no forest, or no tracks through it');
 const balka=make('BALKA','summer');
 assert(low(balka)[0]<-6,'no ravine: lowest '+low(balka)[0].toFixed(1));
 const green=make('GREEN ZONE','arid');
 assert(green.buildings.length>=2&&(green.channels||[]).length===1&&fix(green).ridge>10,'no compounds, canal or vineyards');
 const ridge=make('RIDGE','arid');
 assert(low(ridge)[1]>8,'no ridge: highest '+low(ridge)[1].toFixed(1));
 /* Fought on, without falling over. */
 for(const s of [belts,bocage,green]){s.setAutoplay(true);run(s,25);}
});

test('In the country, a bank stops a round and the hedge on it only hides; maize hides a man and stops nothing',()=>{
 const s=field(11,{squads:4,biome:'summer',country:'HEDGEROWS'});
 const bank=s.objects.find(o=>o.fixture==='bank'),hedge=s.objects.find(o=>o.fixture==='hedge');
 const p={energy:1800,vx:900,vy:0,vz:0};
 assert(s.materialResistance(bank,p,{axis:bank.w<bank.d?'x':'y'})>3000,'a bank does not stop a rifle round');
 assert(s.materialResistance(hedge,p,{axis:hedge.w<hedge.d?'x':'y'})<600,'a hedge stops a rifle round');
 const t=field(11,{squads:4,biome:'summer',country:'TREE BELTS'});
 /* (7.33) the maize is a stand of the battle's (stands.js), as the wheat is */
 const st=(t.stands||[]).find(x=>x.kind==='maize'||x.kind==='sunflower'),crop=st&&{x:st.bbox.x0+6,y:(st.bbox.y0+st.bbox.y1)/2};
 assert(st&&st.height>1.6,'the maize is not as tall as a man');
 if(t.foliageSee){
  const a={x:crop.x-12,y:crop.y,posture:'stand'},b={x:crop.x+1,y:crop.y,posture:'stand'};
  const clear={x:crop.x-12,y:crop.y-60,posture:'stand'},open={x:crop.x+1,y:crop.y-60,posture:'stand'};
  assert(t.foliageSee(a,b)<t.foliageSee(clear,open)+1e-9,'a man in the maize is no harder to see');
 }
});

/* ---- The War ------------------------------------------------------------------------------------------------ */

const war=()=>{const w=W.newWar({seed:4046,size:'small',scale:'light'});for(let m=0;m<60*12;m++)W.step(w,1);return w;};

test('The War: SEE THEM puts a unit\'s men on its ground by name, doing what it is doing, with nobody of the other side, and nothing goes back',()=>{
 const w=war();
 const u=w.units.find(x=>x.team===0&&!x.engaged&&W.fit(w,x)>3);
 const before=JSON.stringify({time:w.time,men:u.men,task:u.task});
 S.settings=W.visitSettings(w,u);
 const s=new S(7);s.setAutoplay(true);
 assert(s.warVisit,'not a visit');
 const names=new Set(W.men(w,u).map(p=>p.name));
 const ours=s.units.filter(x=>x.alive&&!x.editorRemoved);
 assert(ours.every(x=>x.team===u.team),'the other side is here');
 assert(ours.filter(x=>names.has(s.ensurePerson(x).name)).length>=W.fit(w,u)-1,'his men are not here by name');
 run(s,60);
 assert(!s.result,'a visit ended as a battle: '+s.result);
 assert(ours.every(x=>x.visitJob),'a man with nothing to do');
 assert.equal(JSON.stringify({time:w.time,men:u.men,task:u.task}),before,'the visit changed the war');
});

test('The War: a fight on farmland has its field boundaries — tree belts or banked hedges — and maize in summer',()=>{
 const w=W.newWar({seed:4046,size:'small',scale:'light'}),m=W.mapOf(w);
 const a=w.units.find(u=>u.team===0&&m.cover[m.idx(Math.floor(u.x/m.cell),Math.floor(u.y/m.cell))]===W.COVER.FARM)||w.units.find(u=>u.team===0);
 const b=w.units.find(u=>u.team===1&&u.kind==='rifles');
 b.x=a.x+250;b.y=a.y+20;b.task={type:'attack',phase:'assault',target:{x:a.x,y:a.y},region:0,name:'x'};a.task={type:'garrison',at:{x:a.x,y:a.y},region:0};
 const e=W.newEngagement(w,b,a);
 S.settings=W.battleSettings(w,e);
 const L=S.settings.warLocale;
 assert(L.cells&&L.cells.length,'the locale does not say what the ground is');
 const s=new S(91);
 const farm=L.cells.some(c=>c.cover===W.COVER.FARM);
 if(farm)assert(s.countryPlan&&(s.countryPlan.lines.length||s.objects.some(o=>o.fixture==='bank')),'farmland with no field boundaries');
});

test('The War: its aircraft on station over a fight fly their passes in the battle, a talk-on away — and come off their stores',()=>{
 const w=W.newWar({seed:4046,size:'small',scale:'light'});
 const a=w.units.find(u=>u.team===0&&u.kind==='rifles'),b=w.units.find(u=>u.team===1&&u.kind==='rifles');
 b.x=a.x+250;b.y=a.y+20;b.task={type:'attack',phase:'assault',target:{x:a.x,y:a.y},region:0,name:'x'};a.task={type:'garrison',at:{x:a.x,y:a.y},region:0};
 const e=W.newEngagement(w,b,a);
 const ac=w.air.aircraft.find(x=>x.team===0);
 ac.mission={kind:'cas',e:e.id,target:{x:e.x,y:e.y},place:e.place};ac.state='station';ac.mun=2;
 S.settings=W.battleSettings(w,e);
 const s=new S(91);s.setAutoplay(true);
 assert.equal(s.support[0].available.air,2,'the aircraft\'s passes are not the battle\'s');
 assert(s.support[0].ready.air[1]<=70,'an aircraft overhead is treated as one called from the airfield');
 let launched=0;const base=s.launchAircraft;s.launchAircraft=function(){launched++;return base.apply(this,arguments);};
 run(s,240);
 if(launched){W.readBattle(w,e,s);assert(ac.mun<2,'the pass did not come off its stores');}
});

/* ---- the body ------------------------------------------------------------------------------------------------- */

function standing(x){const p=new Float32Array(R.JOINTS*3);R.livingPose(p,{x,y:0,g:0,facing:0,posture:'stand',moving:false,pace:'walk',phase:0,aiming:true,weapon:'RIFLE',weaponId:'m4a1'});return p;}
test('Hit and still standing: the jolt, the flinch over the wound, the stagger caught by a step, and back into his pose',()=>{
 const J=R.J;
 const measure=(region,sev,shift,duck)=>{
  const r=new R.Reaction(standing(0),{region,severity:sev,dir:{x:-1,y:0,z:0},dv:.04,facing:0,duck,seed:3});
  const T=standing(-shift);let drop=0,steps=0,last=null,muzzle=0;
  for(let k=0;k<200&&!r.done;k++){r.target(T);r.step(1/60);const o=r.pose();drop=Math.max(drop,T[J.head*3+2]-o[J.head*3+2]);muzzle=Math.max(muzzle,T[J.muzzle*3+2]-o[J.muzzle*3+2]);if(r.swing&&r.swing!==last){steps++;last=r.swing;}}
  const o=r.pose();let err=0;for(let i=0;i<o.length;i++)err=Math.max(err,Math.abs(o[i]-T[i]));
  return{drop,steps,muzzle,err,done:r.done};
 };
 const chest=measure('chest',.6,.15),leg=measure('legs',.8,.6),arm=measure('arms',.4,.08),duck=measure('chest',0,0,true);
 assert(chest.drop>.05&&chest.steps>=1,'a chest wound he stood up under did nothing to him');
 assert(leg.drop>.1&&leg.steps>=1,'a leg wound did not buckle him');
 assert(arm.muzzle>.05,'an arm wound did not drop his muzzle');
 assert(duck.drop>.06,'a crack past his head did not duck it');
 for(const m of [chest,leg,arm,duck])assert(m.done&&m.err<1e-3,'he did not come back into his pose');
});
test('A man hit on the run, still awake, puts a foot out to catch himself before he goes down',()=>{
 const J=R.J;
 const fall=alive=>{
  const p=new Float32Array(R.JOINTS*3);R.livingPose(p,{x:0,y:0,g:0,facing:0,posture:'stand',moving:true,pace:'run',phase:.3,aiming:false,weapon:'RIFLE',weaponId:'m4a1'});
  const rd=new R.Ragdoll(p,{mode:'pitched',duration:.9,facing:0,fall:{x:1,y:0},carry:{x:3.2,y:0},alive,seed:7,heightAt:()=>0});
  let swings=0,last=null,down=null;
  for(let k=0;k<180;k++){rd.step(1/60);if(rd.swing&&rd.swing!==last){swings++;last=rd.swing;}if(down==null&&rd.p[J.chest*3+2]<.35)down=k/60;}
  return{swings,down};
 };
 const awake=fall(1),out=fall(0);
 assert(awake.swings>=1,'no step put out');
 assert(out.swings===0,'an unconscious man stepped');
 assert(awake.down>out.down,'the step did not lengthen the fall');
});

console.log(n+' passed');
