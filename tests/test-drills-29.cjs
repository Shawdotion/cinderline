/* Drills 2.9 and what came with them: any man put through a drill as good as he is, the one personnel list,
   the deliberate shot that is the man's own in battle as on the range, sound that adds up, men who put
   down their work to fight, a siege held from open ground all round, resupply at a building's wall, the
   suppressor, a withdrawal that does not advertise itself, a raid that goes for a listening post, and the
   poses the renderer eases between.

   Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
require(base+'ragdoll.js');
const S=CinderSim.Simulation,{dist}=CinderSim,C=CinderCampaign,RD=CinderRagdoll;
if(C.exerciseModel)C.exerciseModel.simulate=false;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const KEYS=['marksmanship','handling','acquisition','observation','discipline','fieldcraft','composure'];
function man(id,level){const skills={};for(const k of KEYS)skills[k]=level;return{id,name:'Man '+id,skills,traits:{caution:.5,composure:.5,discipline:.5,empathy:.5}};}
function field(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:4,scenario:'none',
  compactLayout:'',mapSize:240,armour:'none',transport:'none',fireSupport:'none',fires:'off',obstacles:'none',...extra};
 const s=new S(seed);
 s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s.rebuildSpatial();
 return s;
}

/* ---- the drill ------------------------------------------------------------------------------------ */

test('A drill is fought for real, graded by the man, and the same drill is the same drill',()=>{
 const spec={id:'T1',kind:'range',practice:'grouping',label:'Grouping at 100 m',seed:4242,night:false,
  men:[man('lo',.25),man('mid',.5),man('hi',.92)]};
 const a=C.drillRun(spec),b=C.drillRun(spec);
 assert.deepEqual(a,b,'the same drill came out two different ways');
 const mean=id=>a.men.find(m=>m.id===id).mean;
 assert(mean('lo')>mean('mid')&&mean('mid')>mean('hi'),'groups do not follow skill: '+['lo','mid','hi'].map(mean).join(' / '));
 assert(mean('hi')<20,'a very good shot grouped '+mean('hi')+' cm at 100 m');
 /* Over 50 since The War 4.0: a paper target no longer frightens a man (the arousal model counted a target he had
    just seen as contact), so a poor shot on the range is a little less poor than he was. */
 assert(mean('lo')>50,'a poor shot grouped '+mean('lo')+' cm at 100 m');
});

test('Every man is on the one list; a drill goes on his file and in the book, and can be watched again',()=>{
 const c=C.newCampaign({seed:77,strength:64});
 const rows=C.personnel(c);
 assert(rows.filter(r=>r.kind==='company').length>=c.roster.filter(m=>m.state==='FIT').length,'the company is not all on the list');
 const keys=rows.filter(r=>r.kind==='company'&&r.canDrill).slice(0,2).map(r=>r.key);
 const res=C.drillConduct(c,keys,'application');
 assert(!res.error,res.error);
 assert.equal(C.drillBook(c)[0].id,res.record.id);
 assert(res.record.spec&&res.record.spec.seed,'the drill cannot be watched again');
 const file=C.personFile(c,keys[0]);
 assert.equal(file.drills[0].id,res.record.id,'the drill is not on his file');
 assert(/figures down/.test(file.drills[0].line),'his line reads: '+file.drills[0].line);
 const set=C.drillSettings(res.record.spec);
 assert.equal(set.scenario,'drill');assert.equal(set.drill.men.length,2);
});

test('A candidate\'s drill is watched by the staff: once a week for each practice, folded into what is measured',()=>{
 const c=C.newCampaign({seed:78,strength:64});
 const cand=C.personnel(c).find(r=>r.kind==='depot'&&r.canDrill);
 if(!cand){console.log('   (no candidate under training in this campaign: skipped)');return;}
 const f=C.personnelFind(c,cand.key).obj;
 const before=JSON.stringify(f.measured);
 const first=C.drillConduct(c,[cand.key],'grouping');
 assert(first.record.measured.length,'the staff took nothing from it');
 assert.notEqual(JSON.stringify(f.measured),before,'nothing measured moved');
 const after=JSON.stringify(f.measured);
 const again=C.drillConduct(c,[cand.key],'grouping');
 assert.equal(again.record.measured.length,0,'the same practice counted twice in one week');
 assert.equal(JSON.stringify(f.measured),after);
});

/* ---- the shot ------------------------------------------------------------------------------------- */

test('A deliberate shot is at a man in sight; fire at a place goes where the fight sends it',()=>{
 const s=field(5);
 const u=s.units.find(v=>v.team===0),e=s.units.find(v=>v.team===1);
 u.x=50;u.y=50;e.x=120;e.y=50;u.seen=[e.id];u.aimReady=s.time-5;u.posture='prone';
 const calm=s.fireCalm(u,e);
 assert(calm!=null&&calm>=0&&calm<=1,'calm '+calm);
 assert.equal(s.fireCalm(u,{x:120,y:50,id:'area:x'}),null,'area fire was given a calm');
 u.seen=[];
 assert.equal(s.fireCalm(u,e),null,'a man out of sight was given a calm');
 /* Coming straight at him is an easier shot than crossing his front. */
 u.seen=[e.id];e.path=[{x:60,y:50}];e.pace='walk';e._travel=Math.PI;
 const head=s.fireCalm(u,e);e._travel=Math.PI/2;
 assert(head>s.fireCalm(u,e),'a man walking straight at him is as hard to hit as one crossing');
});

/* ---- the ear -------------------------------------------------------------------------------------- */

test('Sound adds up: one walker out of earshot, a crowd of them at the same distance heard',()=>{
 const hears=count=>{
  const s=field(6,{mode:'survival',survivors:1,waves:1});
  s.units=s.units.filter(v=>v.team===0).slice(0,1);s.units[0].id=0;
  const u=s.units[0];u.x=100;u.y=100;
  for(let i=0;i<count;i++){const z=s.newInfantry(1,'RIFLE','HORDE',{x:100+42+(i%4)*.8,y:100+(Math.floor(i/4)-1.5)*.8});z.zombie='walker';}
  s.step(1/30);
  for(const z of s.infectedAll().filter(v=>v.zombie)){z.path=[{x:u.x,y:u.y}];z._speed=1;}
  for(let k=0;k<40;k++){u.seen=[];u.memory=null;s.time+=.5;s.hearMovement(u);if(u.memory&&u.memory.source==='sound')return true;}
  return false;
 };
 assert.equal(hears(1),false,'one walker heard beyond his own reach');
 assert.equal(hears(16),true,'sixteen of them at the same distance not heard');
});

/* ---- work put down --------------------------------------------------------------------------------- */

test('An engineer puts his work aside to fight, and goes back to it when it is quiet',()=>{
 const s=field(7);
 const u=s.units.find(v=>v.team===0);u.weapon='ENGINEER';s.supplies[0]=999;
 u.x=22;u.y=26;u.path=[];s.rebuildSpatial();
 assert(s.startBuild(u,'sandbags',{x:26,y:26}),'could not start work');
 const site=u.buildSite;site.status='UNDER FIRE';
 u.memory={x:u.x+40,y:u.y,time:s.time,id:null,source:'sight'};
 s.thinkUnit(u);
 assert.equal(u.buildSite,null,'still at his work with the enemy in sight');
 assert.equal(u.workAside,site);assert(s.sites.includes(site),'the work was thrown away');
 u.seen=[];u.memory=null;u.suppression=0;s.time+=20;
 s.resumeWork(u);
 assert.equal(u.buildSite,site,'he did not go back to it');
});

/* ---- the siege ------------------------------------------------------------------------------------- */

test('Survivors start at their stronghold, on open ground, and hold it all round',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'survival',squads:4,
  mapSize:180,fireSupport:'none',scenario:'none',compactLayout:'',survivors:6,waves:10,biome:'auto',transport:'none',armour:'none',fires:'off'};
 const s=new S(202);s.setAutoplay(true);
 const h=s.hqs[0],men=s.units.filter(u=>u.team===0);
 assert(men.every(u=>dist(u,h)<9),'a survivor starts '+Math.max(...men.map(u=>dist(u,h))).toFixed(0)+' m from the stronghold');
 const m=s.missionFor(0);
 assert.equal(m.type,'DEFEND');assert(m.positions.every(p=>p.allRound),'one section given a side of the square');
 for(let i=0;i<20*30;i++)s.step(1/30);
 const slots=men.filter(u=>u.alive&&u.slot&&u.slot.ring).map(u=>Math.atan2(u.slot.y-h.y,u.slot.x-h.x));
 assert(slots.length>=4,'the ring was not formed');
 const faces=men.filter(u=>u.slot&&u.slot.ring).map(u=>Math.atan2(u.slot.face.y-h.y,u.slot.face.x-h.x)).sort((a,b)=>a-b);
 let gap=0;for(let i=0;i<faces.length;i++)gap=Math.max(gap,((faces[(i+1)%faces.length]-faces[i])+Math.PI*4)%(Math.PI*2));
 assert(gap<Math.PI,'a side of the stronghold nobody faces: a gap of '+Math.round(gap*180/Math.PI)+' degrees');
});

test('A man out of ammunition fills his pouches at a building\'s wall, not its middle',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'survival',squads:4,
  mapSize:180,fireSupport:'none',scenario:'none',compactLayout:'',survivors:6,waves:10,biome:'auto',transport:'none',armour:'none',fires:'off'};
 const s=new S(203);
 const h=s.hqs[0],u=s.units.find(v=>v.team===0&&v.weapon==='RIFLE')||s.units.find(v=>v.team===0);
 u.x=h.x+h.w/2+.8;u.y=h.y;u.magazines=[];u.rounds=0;u.ammoState='BLACK';u.ammoSeekAt=0;
 s.modeState.ammo[0]=999;
 /* with Kit 6.7.3 (kit.js) a man beside him hands magazines across only once they stand close, and the boxes fill his
    pouches by hand; the 6.7.2 drill is checked with the kit off */
 const K=S.kitModel,kw=K&&K.on;if(K)K.on=false;
 try{s.seekAmmunition(u);}finally{if(K)K.on=kw;}
 assert(u.magazines.length>0,'nothing drawn at the wall of the headquarters');
});

/* ---- the suppressor --------------------------------------------------------------------------------- */

test('A suppressor keeps the report close and the flash off the hedge; it does not stop the crack',()=>{
 const s=field(8,{timeOfDay:'night'});
 const u=s.units.find(v=>v.team===0&&v.weapon==='RIFLE');
 const loud=s.weaponSpec(u).quiet||1;
 s.fitSuppressor(u,true);
 assert(u.suppressor,'a rifle would not take a suppressor');
 assert((s.weaponSpec(u).quiet||1)<loud*.5,'the report carries as far suppressed');
 u.shotAt=s.time;u.path=[];u.posture='prone';
 const quiet=s.conspicuity(u);u.suppressor=false;const flash=s.conspicuity(u);
 assert(quiet<flash*.5,'firing suppressed at night is as conspicuous as firing loud: '+quiet+' against '+flash);
 const mg=s.units.find(v=>v.weapon==='MG');if(mg){s.fitSuppressor(mg,true);assert(!mg.suppressor,'a belt-fed gun took a rifle suppressor');}
});

/* ---- the withdrawal ---------------------------------------------------------------------------------- */

test('A section not being fought slips away; one under fire breaks contact, and runs the last of it',()=>{
 const s=field(9);
 for(let i=0;i<30;i++)s.step(1/30);
 const key=s.squads.find(q=>q.team===0).key,sec=s.sectionAI[key],men=s.sectionMembers(key);
 const c={x:men.reduce((a,u)=>a+u.x,0)/men.length,y:men.reduce((a,u)=>a+u.y,0)/men.length};
 const contact={x:c.x+60,y:c.y,time:s.time};
 const teams={A:men.slice(0,Math.ceil(men.length/2)),B:men.slice(Math.ceil(men.length/2))};
 for(const u of men){u.shotAtAt=-99;u.suppression=0;}
 const far={id:'w1',type:'WITHDRAW',at:{x:c.x-120,y:c.y}};
 s.withdrawDrill(sec,men,teams,contact,far);
 assert.equal(sec.status,'WITHDRAWING UNSEEN');
 assert(men.every(u=>!u.slot||u.slot.pace==='slow'&&u.slot.stealth),'sneaking away at a run');
 men[0].shotAtAt=s.time;
 const near={id:'w2',type:'WITHDRAW',at:{x:c.x-20,y:c.y}};
 s.withdrawDrill(sec,men,teams,contact,near);
 assert.equal(sec.status,'BREAKING CONTACT');
 assert(men.every(u=>!u.slot||u.slot.pace==='sprint'),'the last twenty metres under fire were not run');
});

/* ---- the raid ----------------------------------------------------------------------------------------- */

test('A raid goes for a listening post of three men, from its flank, not for the section behind it',()=>{
 const c=C.newCampaign({seed:11,strength:64});
 assert.equal(C.setOperationKind(c,'raid'),null);
 const settings=C.operationSettings(c);
 S.settings={...settings,environment:settings.biome,fires:'off',campaignState:c,scenario:'none',compactLayout:''};
 const s=new S((c.seed+c.operation*7919)>>>0);
 const P0=s.patrol,o=P0.outpost;
 assert(o,'no outpost');
 const post=s.units.filter(u=>u.squad===o.key&&u.alive);
 assert(post.length>=2&&post.length<=3,post.length+' men at the listening post');
 assert(post.filter(u=>!u.resting).length===1,'one man awake at it');
 assert(P0.via&&P0.from,'no way in by the flank');
 const toward=Math.sign(s.bases[0]-o.at.x)||1;
 const front=(P0.from.x-o.at.x)*toward,side=Math.abs(P0.from.y-o.at.y);
 assert(side>front,'the assault position is in front of the post, not on its flank');
 assert(dist(P0.from,o.at)<18,'the rush starts '+dist(P0.from,o.at).toFixed(0)+' m out');
 assert(post.every(u=>u.x!==undefined)&&s.units.filter(u=>u.team===1&&u.squad!==o.key&&dist(u,o.at)<15).length===0,'the rest of the section is out at the post');
 assert(s.units.filter(u=>u.team===0&&u.suppressor).length>0,'the raid went out without its suppressors');
});

/* ---- the poses ------------------------------------------------------------------------------------------ */

test('The dead that walk are posed as themselves, every kind, and the stride eases to a stop',()=>{
 const out=new Float32Array(RD.JOINTS*3);
 for(const type of ['walker','runner','brute','crawler','screamer','bloater'])
  for(const [moving,attack,stagger,scream] of [[true,0,0,0],[false,1,0,0],[true,0,1,0],[false,0,0,1]]){
   RD.zombiePose(out,{x:10,y:10,g:0,facing:.7,type,phase:3.1,moving,strideScale:.6,attack,stagger,scream,seed:1234,time:5});
   for(let i=0;i<out.length;i++)assert(Number.isFinite(out[i]),type+' joint '+i+' is not a number');
   assert(out[RD.J.head*3+2]>(type==='crawler'?.2:1),type+' head at '+out[RD.J.head*3+2].toFixed(2)+' m');
  }
 const still=new Float32Array(RD.JOINTS*3),ease=new Float32Array(RD.JOINTS*3);
 const s={x:0,y:0,g:0,facing:0,posture:'crouch',pace:'walk',phase:2,aiming:false,weapon:'RIFLE'};
 RD.livingPose(still,{...s,moving:false});RD.livingPose(ease,{...s,moving:true,strideScale:0});
 for(let i=0;i<still.length;i++)assert(Math.abs(still[i]-ease[i])<1e-6,'a stride eased to nothing is not a man standing still (joint '+Math.floor(i/3)+')');
});

console.log(n+' drills and 2.9 checks passed');
