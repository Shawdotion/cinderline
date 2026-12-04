/* Depth 2.6 — the fight.

   What these check: that a section gets its man out of a beaten zone with smoke and fire rather than
   leaving him to it. Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,{dist}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function field(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',
  squads:3,scenario:'none',compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',
  /* Open ground is what these are about: no trees in the way of the gun (Field Kit 3.1 grows them). */
  trees:'none',...extra};
 return new S(seed);
}
/* Open ground with a firing point a hundred metres east that sees a man lying on it, and nothing
   within `bare` metres he could crawl into. */
function openGround(s,u,bare){
 /* The gun east of him or west of him, whichever the ground allows: a district generated differently
    has its open ground somewhere else. */
 for(let k=0;k<900;k++)for(const dir of [1,-1]){
  const p=s.standable({x:8+(k*37)%(s.map.w-16),y:12+(k*53)%(s.map.h-24)});
  const g={x:p.x+100*dir,y:p.y};
  if(g.x<5||g.x>s.map.w-5||s.blocked(Math.round(g.x),Math.round(g.y),.3))continue;
  const back={x:p.x-24*dir,y:p.y};
  if(back.x<14||back.x>s.map.w-14||s.blocked(Math.round(back.x),Math.round(back.y),.3))continue;
  if(!s.protectedAt(p,g,'prone')&&!s.findCover(u,g,p,{radius:bare,posture:'prone'}))return{p,g,back};
 }
 return null;
}

function pinnedInTheOpen(seed,bare,flat){
 const s=field(seed);s.setAutoplay(true);
 /* Bare ground: nothing standing and nothing dug, so there is no fold for him to crawl into. */
 if(flat){s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s.rebuildSpatial();}
 /* A test of one gun and one section, not of who wins: with everybody else taken off, the battle
    would otherwise be decided in seconds and the aftermath would send him to the objective. */
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 for(let i=0;i<30;i++)s.step(1/30);
 const key=s.squads.find(q=>q.team===0).key;
 const men=s.units.filter(u=>u.squad===key&&u.alive);
 const gun=s.units.find(v=>v.team===1&&v.alive);
 for(const v of s.units)if(v.team===1&&v!==gun){v.alive=false;v.editorRemoved=true;}
 for(const v of s.units)if(v.team===0&&v.squad!==key){v.alive=false;v.editorRemoved=true;}
 const pinned=men[men.length-1];
 const spot=openGround(s,pinned,bare);
 if(!spot)return null;
 Object.assign(pinned,{x:spot.p.x,y:spot.p.y,path:[],slot:null});
 Object.assign(gun,{x:spot.g.x,y:spot.g.y,path:[],weapon:gun.weapon});
 men.filter(u=>u!==pinned).forEach((u,i)=>{const q=s.standable({x:spot.back.x-(i%3)*1.5,y:spot.back.y+(i-3)*1.6});Object.assign(u,{x:q.x,y:q.y,path:[]});});
 s.rebuildSpatial();
 const start={x:pinned.x,y:pinned.y};
 let screened=null,relieved=null,foldFirst=false,smoked=false,covering=0,ranUnderSmoke=false,gained=0,runFrom=null;
 for(let i=0;i<30*25;i++){
  /* Until smoke is between them the gun has him: under fire and knowing where it is. Relief is the
     first moment something is between them — the smoke, or a fold he has got himself into that the
     gun cannot see into lying down. */
  const onLine=s.smokeAlready(pinned,gun),fold=!flat&&s.protectedAt(pinned,gun,'prone');
  if(!onLine){pinned.suppression=Math.max(pinned.suppression,.95);
   pinned.memory={x:gun.x,y:gun.y,time:s.time,id:gun.id,source:'sight'};}
  if(onLine&&screened==null)screened=s.time;
  if((onLine||fold)&&relieved==null){relieved=s.time;foldFirst=!onLine;}
  if((s.smokes||[]).some(k=>k.thrown&&dist(k,pinned)<30))smoked=true;
  s.step(1/30);
  if(men.some(u=>u!==pinned&&u.slot&&u.slot.fire&&u.slot.fire.at&&dist(u.slot.fire.at,gun)<3))covering++;
  /* How far back from the gun each run under the smoke took him, from where it began. */
  if(/Using the smoke/.test(pinned.intent||'')){ranUnderSmoke=true;if(runFrom==null)runFrom=dist(pinned,gun);gained=Math.max(gained,dist(pinned,gun)-runFrom);}
  else runFrom=null;
  if(relieved!=null&&s.time-relieved>8)break;
 }
 assert(!s.aftermath,'the battle was decided under the test');
 return{s,pinned,gun,start,screened,relieved,foldFirst,smoked,covering,ranUnderSmoke,gained};
}

/* These two were written for smoke as a disc, which cuts the gun's line the moment it lands. Smoke as a field (Seed 7.1,
   S.smokeFieldModel) takes seconds to build, the pinned man waits for it by what he knows, and the throw goes elsewhere:
   on seed 2222 its grenade is then a dud (the dud's die is keyed on where it lies). The field's rescue is measured in
   test-seed-71-smoke.cjs and the gallery; these keep the disc's. */
const withDiscs=f=>()=>{const M=S.smokeFieldModel,was=M&&M.on;if(M)M.on=false;try{f();}finally{if(M)M.on=was;}};
test('A section gets its man out of a beaten zone: smoke between him and the gun, and its fire on the gun',withDiscs(()=>{
 const r=pinnedInTheOpen(2222,8);
 assert(r,'no open ground to test on');
 /* Smoke goes in for him; he is out of the gun's sight — behind the cloud, or in a fold he crawled to
    under it — inside twenty seconds. */
 assert(r.smoked||r.foldFirst,'no smoke was thrown for him in 25 s, and he found no fold of his own');
 assert(r.relieved!=null,'nothing was put between him and the gun in 25 s');
 assert(r.relieved<20,"getting him out of the gun's sight took "+r.relieved.toFixed(1)+' s');
 assert(r.covering>0,'the section never put its fire on the gun');
 /* Out: under the smoke, or already crawled into a fold the gun cannot see into lying down. */
 /* ...and at the end he is not lying still in the open: he is behind the smoke, in the fold, or crawling for better. */
 assert(r.ranUnderSmoke||r.s.protectedAt(r.pinned,r.gun,'prone')||r.s.smokeAlready(r.pinned,r.gun)||r.pinned.path.length>0&&/crawling/i.test(r.pinned.intent||''),'he lay in the open with the smoke up: '+r.pinned.intent+
  ' (moved '+dist(r.pinned,r.start).toFixed(1)+' m, path '+r.pinned.path.length+', screened at '+(r.screened??-1).toFixed(1)+' s, now '+r.s.time.toFixed(1)+
  ' s, smoke on the line '+r.s.smokeAlready(r.pinned,r.gun)+', suppression '+r.pinned.suppression.toFixed(2)+')');
 assert(dist(r.pinned,r.gun)>=dist(r.start,r.gun)-.5,'he moved towards the gun');
}));

test('With nothing to crawl into, the smoke is how he gets out',withDiscs(()=>{
 const r=pinnedInTheOpen(2222,16,true);
 assert(r,'no bare ground to test on');
 assert(r.screened!=null,'no smoke was put between him and the gun');
 assert(r.ranUnderSmoke,'he lay where he was with the smoke up: '+r.pinned.intent);
 /* While he was using it, he went back from the gun, not towards it. What his section does with him
    once he is out is its own business. */
 assert(r.gained>3,'he did not use the smoke to get back from the gun: '+r.gained.toFixed(1)+' m');
}));

/* ---- night ---------------------------------------------------------------------------------------- */

function darkField(seed,time){
 const s=field(seed,{timeOfDay:time||'night',mapSize:360});
 s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s.rebuildSpatial();
 return s;
}
function lookFor(s,obs,target,seconds){
 for(let t=0;t<seconds;t+=.4){s.time+=.4;s.stepFlares(.4);s.perceive(obs);if((obs.seen||[]).includes(target.id))return true;}
 return false;
}

test('At night a man out in the dark is not seen; under a flare he is',()=>{
 const s=darkField(4242);
 const obs=s.units.find(u=>u.team===0&&u.weapon==='RIFLE'),target=s.units.find(u=>u.team===1&&u.weapon==='RIFLE');
 for(const u of s.units)if(u!==obs&&u!==target){u.alive=false;u.editorRemoved=true;}
 /* The naked eye: since Factions 4.3 a Coalition rifleman has goggles, and this is about a man without them. */
 Object.assign(obs,{x:40,y:60,posture:'stand',path:[],nightSight:false});Object.assign(target,{x:290,y:60,posture:'stand',path:[]});
 if(s.map.w<300){Object.assign(obs,{x:20});Object.assign(target,{x:20+Math.min(250,s.map.w-30)});}
 const range=dist(obs,target);
 assert(range>180,'not enough ground: '+range);
 assert(s.sight(obs,target),'no line of sight on the flattened ground');
 assert(!lookFor(s,obs,target,8),'seen at '+range.toFixed(0)+' m in the dark');
 const f=s.fireFlare(null,{x:target.x,y:target.y},'MORTAR');
 for(let t=0;t<40&&!f.burning;t+=.5){s.time+=.5;s.stepFlares(.5);}
 assert(f.burning,'the illumination round never lit');
 /* Lit, in the model's own sense of the word: a flare is a lux or two, not daylight (flares.js). */
 assert(s.illuminationAt(target)>=S.flareModel.lit,'the ground under the flare is not lit: '+s.illuminationAt(target).toFixed(2));
 assert(lookFor(s,obs,target,8),'not seen at '+range.toFixed(0)+' m under a flare');
 /* And by day the light a flare adds is nothing. */
 const d=darkField(4242,'day');
 assert.equal(d.lightFactor({x:10,y:10}),1);
});

test('A flare climbs, burns its time, drifts with the wind and goes out',()=>{
 const s=darkField(77);
 const u=s.units.find(v=>v.team===0);
 s.wind={x:3,y:0,speed:3,dir:0,gust:1};
 const f=s.fireFlare(u,{x:u.x+120,y:u.y},'HAND');
 let lit=null,drift=null,outAt=null;
 for(let t=0;t<60;t+=.25){
  s.time+=.25;s.stepFlares(.25);
  if(f.burning&&lit==null){lit=s.time;drift=f.x;}
  if(!s.flares.includes(f)){outAt=s.time;break;}
 }
 assert(lit!=null&&lit-f.born>=2&&lit-f.born<=6,'lit '+(lit-f.born)+' s after firing');
 assert(outAt!=null&&outAt-lit>20&&outAt-lit<40,'burned for '+(outAt-lit)+' s');
 assert(f.x>drift+10,'it did not drift downwind: '+(f.x-drift).toFixed(1)+' m');
});

test('At night a section that can hear the enemy but not see him puts a flare up beyond him; by day it does not',()=>{
 for(const time of ['night','day']){
  const s=field(4242,{timeOfDay:time});s.setAutoplay(true);
  for(let i=0;i<5;i++)s.step(1/30);
  const q=s.squads.find(x=>x.team===0);
  const men=s.sectionMembers(q.key);
  const c={x:men.reduce((a,u)=>a+u.x,0)/men.length,y:men.reduce((a,u)=>a+u.y,0)/men.length};
  const toward=s.bases[1]>c.x?1:-1;
  const heard={x:c.x+toward*170,y:c.y,time:s.time,id:null,source:'sound'};
  const sec=s.sectionState(q.key);
  sec.threat=heard;sec.centre=c;sec.flareAt=0;
  const before=(s.flares||[]).length;
  s.sectionFlare(sec);
  const up=(s.flares||[]).slice(before);
  if(time==='day'){assert.equal(up.length,0,'a flare by day');continue;}
  assert.equal(up.length,1,'no flare over a contact heard at night');
  const f=up[0];
  assert(dist(f.to,c)>dist(heard,c)-25,'the flare was put short of the contact: '+dist(f.to,c).toFixed(0)+' m against '+dist(heard,c).toFixed(0));
  s.sectionFlare(sec);
  assert.equal((s.flares||[]).length,before+1,'a second flare straight after the first');
 }
});

/* ---- mines and wire ------------------------------------------------------------------------------- */

function bareField(seed,extra){
 const s=field(seed,{mapSize:180,...(extra||{})});
 s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s.rebuildSpatial();
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 return s;
}
const walk=(s,u,to,seconds,each)=>{u.path=s.pathTo(u,to);for(let i=0;i<seconds*30;i++){if(!u.path.length)u.path=s.pathTo(u,to);s.step(1/30);if(each&&each())return true;}return false;};

test('A man who treads on a mine sets it off; his section stands still, then backs out on its own footprints',()=>{
 const s=bareField(4242);s.setAutoplay(false);
 const q=s.squads.find(x=>x.team===0);
 const men=s.sectionMembers(q.key);
 for(const v of s.units)if(!men.includes(v)){v.alive=false;v.editorRemoved=true;}
 const lead=men[0];
 men.forEach((u,i)=>Object.assign(u,{x:40-i*1.2,y:60,path:[],manual:true}));
 const f=s.layMinefield(1,{x:70,y:60,angle:Math.PI/2,length:20,depth:8,count:0,marked:false});
 s.mines.push({id:'mx',kind:'AP',x:65,y:60,team:1,field:f.id,found:[false,true],gone:false,surface:false});s.indexMines();
 let struck=false;
 for(let i=0;i<30*30&&!struck;i++){lead.path=[{x:90,y:60}];s.step(1/30);struck=s.stats.mineStrikes>0;}
 assert(struck,'he walked through the mine: at '+lead.x.toFixed(1));
 assert(lead.vitals.legs>.5,'the man on it has no leg wound: '+lead.vitals.legs);
 assert(s.suspect[0].length===1,'the ground round it is not suspect');
 const near=men.filter(u=>u!==lead&&u.alive&&dist(u,lead)<30);
 assert(near.length&&near.every(u=>u.freezeUntil>s.time),'his section did not stop');
 /* After the freeze, a man inside the suspect ground goes back the way he came. */
 const inside=near.find(u=>dist(u,{x:65,y:60})<s.suspect[0][0].r*.8);
 if(inside){
  for(let i=0;i<30*6;i++)s.step(1/30);
  assert(/backing out/.test(inside.intent||'')||dist(inside,{x:65,y:60})>=s.suspect[0][0].r*.8,'he did not back out: '+inside.intent);
 }
});

test('Routes cross a minefield nobody knows about, and go round one that is known',()=>{
 const s=bareField(77);
 const u=s.units.find(v=>v.team===0);
 const f=s.layMinefield(1,{x:90,y:66,angle:Math.PI/2,length:44,depth:14,count:30,marked:true});
 f.known[0]=false;
 const inside=path=>path.filter(p=>S.mineGeometry.inField(f,p)).length;
 Object.assign(u,{x:60,y:66});
 const blind=s.pathTo(u,{x:120,y:66});
 assert(inside(blind)>0,'a route kept out of a field nobody knew about');
 f.known[0]=true;
 const seeing=s.pathTo(u,{x:120,y:66});
 assert.equal(inside(seeing),0,'the route went through a known minefield: '+inside(seeing)+' steps in it');
 assert(seeing.length>0,'no route round it');
});

test('An anti-tank mine takes no notice of a man and stops a vehicle',()=>{
 const s=bareField(4242,{armour:'carriers'});
 const u=s.units.find(v=>v.team===0&&!v.embarkedUnit&&!s.embarked?.(v)&&!v.vehicle);
 for(const v of s.units)if(v!==u){v.alive=false;v.editorRemoved=true;}
 for(const v of s.vehicles)if(v.team!==0)v.editorRemoved=true;
 Object.assign(u,{x:40,y:40,path:[],manual:true});
 s.mines.push({id:'at1',kind:'AT',x:50,y:40,team:1,field:null,found:[false,true],gone:false});s.indexMines();
 for(let i=0;i<30*20&&u.x<54;i++){u.path=[{x:70,y:40}];s.step(1/30);}
 assert(u.x>=54,'he did not get past it: '+u.x.toFixed(1));
 assert.equal(s.stats.mineStrikes||0,0,'a man set off an anti-tank mine');
 const v=s.vehicles.find(x=>x.team===0&&x.hp>0);
 assert(v,'no vehicle to test with');
 s.mines.push({id:'at2',kind:'AT',x:v.x+8*Math.cos(v.angle||0),y:v.y+8*Math.sin(v.angle||0),team:1,field:null,found:[false,true],gone:false});s.indexMines();
 const target={x:v.x+30*Math.cos(v.angle||0),y:v.y+30*Math.sin(v.angle||0)};
 for(let i=0;i<30*20&&!(s.stats.mineStrikes>0);i++){v.path=[target];v.playerOrderedUntil=s.time+10;s.step(1/30);}
 assert(s.stats.mineStrikes>0,'the vehicle drove over an anti-tank mine without setting it off');
 assert.equal(s.vehicleMobility(v),0,'it can still move after an anti-tank mine');
});

test('An engineer sweeping finds a buried mine; a rifleman walking past it does not',()=>{
 const s=bareField(4242);
 const eng=s.units.find(v=>v.team===0&&v.weapon==='ENGINEER')||s.units.find(v=>v.team===0);
 eng.weapon='ENGINEER';
 const rifle=s.units.find(v=>v.team===0&&v!==eng&&v.weapon==='RIFLE');
 for(const v of s.units)if(v!==eng&&v!==rifle){v.alive=false;v.editorRemoved=true;}
 Object.assign(eng,{x:40,y:40,path:[]});Object.assign(rifle,{x:40,y:80,path:[]});
 const a={id:'b1',kind:'AP',x:41,y:40.5,team:1,field:null,found:[false,true],gone:false,surface:false};
 const b={id:'b2',kind:'AP',x:50,y:82.5,team:1,field:null,found:[false,true],gone:false,surface:false};
 s.mines.push(a,b);s.indexMines();
 for(let i=0;i<30*6;i++){eng.path=[];eng.sweeping=true;rifle.path=[{x:70,y:80}];s.step(1/30);}
 assert(a.found[0],'the engineer did not find a mine at his feet in six seconds');
 assert(!b.found[0],'a rifleman walking past found a buried mine');
});

test('A marked field is read from a distance; a nuisance cluster is not',()=>{
 const s=bareField(11);
 const u=s.units.find(v=>v.team===0);
 for(const v of s.units)if(v!==u){v.alive=false;v.editorRemoved=true;}
 const marked=s.layMinefield(null,{x:80,y:60,angle:Math.PI/2,length:20,depth:8,count:8,marked:true});marked.known=[false,false];
 const nuisance=s.layNuisance(null,{x:80,y:110},6,5);nuisance.known=[false,false];
 for(const m of s.mines)m.found=[false,false];
 Object.assign(u,{x:50,y:60,path:[]});
 for(let i=0;i<30*3;i++)s.step(1/30);
 assert(marked.known[0],'the marking was not read at 30 m in daylight');
 Object.assign(u,{x:50,y:110,path:[]});
 for(let i=0;i<30*3;i++)s.step(1/30);
 assert(!nuisance.known[0],'an unmarked cluster was known from 30 m');
});

test('Wire slows a man to a crawl; a tank through it leaves a gap',()=>{
 const s=bareField(4242,{armour:'full'});
 const u=s.units.find(v=>v.team===0&&!v.embarkedUnit&&!s.embarked?.(v)&&!v.vehicle);
 for(const v of s.units)if(v!==u){v.alive=false;v.editorRemoved=true;}
 for(const v of s.vehicles)if(v.team!==0)v.editorRemoved=true;
 const b=s.layWireBelt(1,60,20,60,110,[]);
 Object.assign(u,{x:59.5,y:40,path:[]});
 assert(s.movementFactor(u)<.15,'a man in the wire moves at '+s.movementFactor(u).toFixed(2));
 Object.assign(u,{x:50,y:40});
 assert(s.movementFactor(u)>.3,'a man clear of the wire is slowed');
 const tank=s.vehicles.find(v=>v.team===0&&v.vehicleClass==='tank')||s.vehicles.find(v=>v.team===0&&v.vehicleClass==='carrier');
 assert(tank,'no tracked vehicle');
 Object.assign(tank,{x:52,y:70,angle:0,path:[]});
 for(let i=0;i<30*20&&!b.crushed;i++){tank.path=[{x:75,y:70}];tank.playerOrderedUntil=s.time+10;s.step(1/30);}
 assert(b.crushed>0,'the tank crossed the wire without leaving a gap');
 assert(!S.mineGeometry.onBelt(b,{x:60,y:70},0),'there is no gap where the tank went through');
});

test('A generated operation with obstacles lays marked fields, unmarked mines and wire, known to nobody',()=>{
 const s=field(4242,{obstacles:'some'});
 assert(s.minefields.length>=2,'fields: '+s.minefields.length);
 assert(s.minefields.some(f=>f.marked)&&s.minefields.some(f=>f.nuisance),'no mix of marked and unmarked');
 assert(s.belts.length>=1,'no wire');
 assert(s.minefields.every(f=>!f.known[0]&&!f.known[1]),'somebody starts knowing where they are');
 assert(s.mines.length>20,'only '+s.mines.length+' mines');
 const plain=field(4242,{obstacles:'none'});
 assert.equal(plain.mines.length,0);assert.equal(plain.belts.length,0);
});

test('A section that cannot go round a known minefield makes a lane through it: the engineer sweeps, lifts, and they go through',()=>{
 const s=bareField(4242);s.setAutoplay(false);
 const q=s.squads.find(x=>x.team===0);
 const men=s.sectionMembers(q.key);
 for(const v of s.units)if(!men.includes(v)){v.alive=false;v.editorRemoved=true;}
 for(const v of s.vehicles)v.editorRemoved=true;
 const eng=men.find(u=>u.weapon==='ENGINEER')||men[men.length-1];eng.weapon='ENGINEER';
 men.forEach((u,i)=>Object.assign(u,{x:40+(i%3)*1.5,y:60+Math.floor(i/3)*1.5,path:[]}));
 const f=s.layMinefield(1,{x:90,y:s.map.h/2,angle:Math.PI/2,length:s.map.h-6,depth:10,count:70,marked:true,mix:{AP:1}});
 f.known[0]=true;
 const r=s.groupOrder(men.map(u=>u.id),'move',{x:140,y:60},{});
 assert(!r||!r.error,'the order was refused: '+(r&&r.error));
 let breached=false,lane=null;
 for(let i=0;i<30*360;i++){
  s.step(1/30);
  const sec=s.sectionAI?.[q.key];
  if(sec&&sec.breach)breached=true;
  if(!lane&&s.lanes&&s.lanes.length)lane=s.time;
  if(lane&&men.filter(u=>u.alive&&!u.incapacitated).every(u=>u.x>101))break;
 }
 assert(breached,'the section never started a breach');
 assert(lane!=null,'no lane was ever opened (stats: '+JSON.stringify({strikes:s.stats.mineStrikes||0,found:s.stats.minesFound||0})+')');
 const across=men.filter(u=>u.alive&&!u.incapacitated&&u.x>101).length,standing=men.filter(u=>u.alive&&!u.incapacitated).length;
 assert(across>=Math.max(1,standing-1),'only '+across+' of '+standing+' got through the lane');
 assert((s.stats.mineStrikes||0)<=2,(s.stats.mineStrikes||0)+' mine strikes making and using the lane');
});

/* ---- whose fire controls the ground ------------------------------------------------------------ */

test('The fire map is off unless asked for; on, it follows each side\'s rounds and fades when they stop',()=>{
 /* The first seconds of a firefight are one side's as often as both sides': the map is asked about the first of a
    few seeds in which both sides have fired (Factions 4.3 changed who fires first on the old seed). */
 let s,M,total,fired=null;
 for(const seed of [4242,4243,4244,4245,4246]){
  s=field(seed);s.setAutoplay(true);
  assert(!s.fireMapOn&&!s.fireMap,'the fire map runs unasked');
  s.setFireMap(true);
  fired=null;
  for(let i=0;i<30*120&&!s.result;i++){s.step(1/30);if(fired==null&&s.stats.shots>40)fired=s.time;if(fired!=null&&s.time-fired>8)break;}
  M=s.fireMap;total=t=>M.teams[t].reduce((a,v)=>a+v,0);
  if(fired!=null&&total(0)>5&&total(1)>5)break;
 }
 assert(fired!=null,'no firefight to map');
 assert(total(0)>5&&total(1)>5,'the map did not fill: blue '+total(0).toFixed(1)+', red '+total(1).toFixed(1));
 /* Blue's rounds go towards red's side of the field: blue's weight lies nearer the red base. */
 const centre=t=>{let w=0,x=0;for(let k=0;k<M.teams[t].length;k++){const v=M.teams[t][k];if(!v)continue;w+=v;x+=((k%M.gw)+.5)*M.C*v;}return x/w;};
 const toward=Math.sign(s.bases[1]-s.bases[0]);
 assert((centre(0)-centre(1))*toward<40,'the two sides\' fire is laid the wrong way round');
 /* Stop everything and let it fade. */
 const before=total(0)+total(1);
 s.projectiles=[];for(const u of s.units)u.alive=false;
 for(let i=0;i<30*20;i++){s.projectiles=[];s.stepFireMap(1/30);s.time+=1/30;}
 assert(total(0)+total(1)<before*.2,'the map did not fade: '+(total(0)+total(1)).toFixed(1)+' of '+before.toFixed(1));
});

console.log(n+' depth checks passed');
