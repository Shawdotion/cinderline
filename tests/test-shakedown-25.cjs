/* Shakedown 2.5 — what the deep pass fixed, stated as rules.

   Searching fire goes at the weapon's own rate and never out of a launcher; heat is a burn that deepens
   and a man walks out of it; nobody burns the building he is in or the room he is about to enter; the
   net is started on the men actually fielded; a place that has to be reached is reached; a battle that
   is over stops killing people; modes end when they are over and not before; a lorry is not held by a
   man standing beside it; the staff never know the enemy better than their intelligence; an order the
   radio cannot carry goes by runner; one failed attack cannot end a campaign on a roll; a man pinned in
   the open crawls out of the fire; and the wounded are got to — one man goes for each, not across the
   enemy's view unless he is bleeding out, the drill does not walk him back, and a carry goes where it
   is going. Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,{dist}=CinderSim,C=globalThis.CinderCampaign;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const run=(s,seconds)=>{for(let i=0;i<seconds*30&&!s.result;i++)s.step(1/30);};
function field(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',
  squads:3,scenario:'none',compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',
  /* These fields predate the trees (Field Kit 3.1): open ground is what they test on. */
  trees:'none',...extra};
 const s=new S(seed);s.setAutoplay(false);return s;
}
const alone=(s,team)=>{for(const u of s.units)if(u.team!==team){u.alive=false;u.editorRemoved=true;}};

test('Searching fire is bursts at the weapon\'s own rate, and a launcher is never fired into the ground',()=>{
 const s=field(4242);alone(s,0);
 const men=s.units.filter(u=>u.team===0&&u.alive).slice(0,4);
 assert.equal(s.formationOrder(men.map(u=>u.id),'rake',{x:men[0].x+60,y:men[0].y}),null);
 run(s,20);
 const fired=s.stats.rakeRounds||0;
 assert(fired>10,'the rake put only '+fired+' rounds down');
 assert(fired<25*men.length,fired+' rounds from '+men.length+' men in 20 s is not searching fire, it is a magazine a second');
 for(const u of men)if(!s.canRake(u))assert.equal(u.rakeShots||0,0,u.weapon+' fired searching fire');
});

test('Heat is a burn that deepens, and a man in it gets up and walks out',()=>{
 const s=field(4242);alone(s,0);
 const u=s.units.find(v=>v.team===0&&v.alive);
 const f=s.startFire(u.x+2,u.y,null,'a test');f.intensity=1;f.fuel=200;
 const start={x:u.x,y:u.y};
 run(s,8);
 assert(u.alive,'he died in eight seconds beside a fire');
 const burns=(u.wounds||[]).filter(w=>w.cause==='burns');
 assert(burns.length<=2,burns.length+' burn wounds: a new one every frame');
 assert(dist(u,start)>3,'he stayed in the heat, '+dist(u,start).toFixed(1)+' m from where it caught him');
 assert(u.posture!=='prone'||dist(u,f)>6,'he lay down in the fire');
});

test('Thermite is for equipment, and nobody puts an incendiary on his own way',()=>{
 const s=field(4242,{mode:'survival',scenario:'house'});
 const u=s.units.find(v=>!v.zombie&&v.team===0);
 assert.equal(s.grenadeCount(u,'THERMITE'),0,'a survivor is carrying thermite');
 /* A room in the building he is standing in, with nowhere in particular to go: whatever he
    carries, no fire goes into it, or against its outside wall. */
 u.grenadeLoad={FRAG:0,HE:0,FLASH:0,SMOKE:0,MOLOTOV:2,THERMITE:2,WP:0};
 const b=s.buildings.filter(o=>!o.roofless&&!o.ruined&&o.w>=8&&o.d>=8).sort((a,c)=>c.w*c.d-a.w*a.d)[0];
 assert(b,'no house to stand in');
 Object.assign(u,{x:b.x-1,y:b.y,slot:null,goal:null,path:[]});
 const room={x:b.x+3,y:b.y-3};
 const kinds=s.grenadeOptions(u,room,{inside:true,conf:.8,group:3,vehicle:null});
 assert(!kinds.some(k=>s.incendiary(k)),'offered '+kinds.join(',')+' into the house he is standing in');
 assert(s.fireOnOwnWay(u,{x:b.x-b.w/2-2,y:b.y}),'a petrol bomb against the outside wall is not on his way');
 /* ...and it is a rule about his own way, not a ban: a crowd in the open, well away from any house
    and from where he is going, can still be burned. */
 const clear=s.standable({x:b.x,y:b.y+b.d/2+30});
 if(!s.buildings.some(o=>Math.abs(clear.x-o.x)<o.w/2+6&&Math.abs(clear.y-o.y)<o.d/2+6)){
  Object.assign(u,{x:clear.x-20,y:clear.y});
  const tasks=s.sectionAI;s.sectionAI={};             // no section task pointing that way either
  assert(!s.fireOnOwnWay(u,clear),'a crowd in the open is refused as though it were in his way');
  s.sectionAI=tasks;
 }
});

test('The net is started on the men fielded: orders from the first seconds, and the campaign\'s commander leads',()=>{
 const s=field(1060,{mode:'survival',scenario:'house'});s.setAutoplay(true);
 run(s,1);
 const co=s.companyNode(0);
 assert(!(co.handoverUntil>s.time),'a handover at the start of the house: '+co.handoverUntil);
 const c=C.newCampaign({seed:11,strength:64});
 const st=C.operationSettings(c);
 S.settings={...st,environment:st.biome,fires:'off',campaignState:c,scenario:'none',compactLayout:'',aftermath:true};
 const t=new S((c.seed+c.operation*7919)>>>0);
 let led=0,marked=0;
 for(const q of t.squads.filter(q=>q.team===0)){
  const cmdr=t.units.find(u=>u.squad===q.key&&u.isCommander&&!u.editorRemoved);if(!cmdr)continue;marked++;
  if(t.commandNet.squads[q.key]&&t.commandNet.squads[q.key].leader===cmdr.id)led++;}
 assert(marked>0,'no section had a campaign commander to test');
 assert.equal(led,marked,'the campaign\'s section commanders do not lead their sections ('+led+' of '+marked+')');
});

test('A place that has to be reached is reached, not approached',()=>{
 const s=field(1061,{mode:'survival',scenario:'house'});s.setAutoplay(true);
 for(const u of s.infectedAll())if(u.zombie){u.alive=false;u.editorRemoved=true;}
 s.modeState.nextWave=Infinity;
 run(s,120);
 assert.equal(s.result,'VICTORY','with nobody in the house he did not reach the stair: '+s.endReason);
});

test('A battle that is over: the beaten side\'s vehicles leave, and nobody shoots the men walking away',()=>{
 const s=field(4242,{armour:'carriers'});s.setAutoplay(true);
 run(s,5);
 const red=s.vehicles.find(v=>v.team===1&&v.hp>0);
 assert(red,'no red vehicle to test with');
 s.result='VICTORY';s.endReason='test';s.beginAftermath();
 assert(s.aftermath&&s.aftermath.loser===1);
 const shots=s.stats.shots;
 for(let i=0;i<30*40&&!s.result;i++){s.step(1/30);for(const u of s.units)if(u.team===1&&u.alive)u.withdrawing=true;}
 assert(red.withdrawing||red.editorRemoved,'the beaten side\'s carrier is still on its old job');
 const blue=s.units.filter(u=>u.team===0&&u.alive&&!u.editorRemoved);
 assert(blue.every(u=>u.roe==='hold'||s.units.some(v=>v.team===1&&v.alive&&!v.editorRemoved&&dist(u,v)<45)),'a winner is free to fire with nobody near him');
 assert(s.stats.shots-shots<400,(s.stats.shots-shots)+' rounds after the decision');
});

test('Modes end when they are over, and not before',()=>{
 /* Nothing follows a fight between two men. */
 const d=field(7,{mode:'skirmish',scenario:'duel',duelArms:'pistol'});d.setAutoplay(true);
 run(d,120);
 assert(d.result&&!d.aftermath,'the duel went into an aftermath');
 /* A war of production is not ended by the first section it loses. */
 S.settings={mode:'economy',mapSize:120,squads:3};
 const e=new S(1055);e.setAutoplay(true);
 for(const u of e.units.filter(u=>u.team===1).slice(0,6)){u.alive=false;u.dead=true;}
 run(e,120);
 assert(!e.decided||!/breaking off/.test(e.decided.reason||''),'the economy war was ended by a break-off: '+(e.decided&&e.decided.reason));
 /* The siege is over when nobody is left on his feet. */
 S.settings={mode:'survival',mapSize:120,squads:3,survivors:4};
 const z=new S(5);
 for(const u of z.units)if(!u.zombie){u.alive=false;u.dead=true;u.incapacitated=false;}
 run(z,8);                                              // the rule waits out the first five seconds
 assert.equal(z.result,'DEFEAT','the siege went on with nobody left');
});

test('A lorry is held by a man in front of it, not by one standing beside it',()=>{
 const s=field(77,{mode:'sandbox'});
 const truck={id:'t1',team:0,x:40,y:40,z:0,w:5.5,d:2.5,h:2.6,material:'steel',hp:260,maxHp:260,transport:true,angle:0,
  navRadius:1.35,roles:[],path:[{x:50,y:50}],state:'ARRIVING',entry:{x:4,y:40},drop:{x:50,y:50},unloadAt:1e9,departed:false};
 s.transports=[truck];
 s.sandboxApply({kind:'RIFLE',x:38,y:38.3,team:0});
 const guard=s.units[s.units.length-1];guard.manual=true;
 const from={x:truck.x,y:truck.y};
 for(let i=0;i<30*4;i++){s.step(1/30);guard.x=38;guard.y=38.3;guard.path=[];}
 assert(dist(truck,from)>4,'a man standing off the lorry\'s rear quarter stopped it: moved '+dist(truck,from).toFixed(2)+' m');
});

test('The staff never know the enemy better than their intelligence',()=>{
 for(const seed of [5,6,7]){
  const c=C.newCampaign({seed,strength:64});
  const key=c.theatre.objective,node=c.theatre.nodes[key];
  const card=C.weekChoices(c).find(x=>x.kind==='attack');
  const est=C.sectorEstimate(c,key);
  assert.equal(card.theirs,est.garrison,'the attack card and the estimate disagree');
  assert.equal(card.ours,C.operationSettings(c).campaign.fielded,'"ours" is not what will be fielded');
  /* With no picture of the sector at all, the estimate is a spread of what we believe they have, not
     the true garrison. */
  c.opfor.intelOverride=0;
  const blind=JSON.parse(JSON.stringify(c));
  const pic=C.opforPicture(blind);
  if(!pic.sectors.find(x=>x.key===key&&x.garrison!=null)){
   const e2=C.sectorEstimate(blind,key);
   assert(!e2.known,'an estimate with nothing behind it is marked as known');
   assert(e2.fortification===null,'the works are known with no intelligence on them');
  }
 }
});

test('An order the radio cannot carry goes by runner, and the player is told how long',()=>{
 const s=field(4242);
 for(let i=0;i<30;i++)s.step(1/30);
 const cdr=s.companyCommander(0);
 const key=s.squads.filter(q=>q.team===0).map(q=>q.key).find(k=>{const l=s.sectionLeader(k);return l&&l!==cdr&&dist(l,cdr)>25;});
 assert(key,'no section far enough from its commander');
 for(const u of s.units)if(u.squad===key)u.radioBattery=0;
 const men=s.sectionMembers(key);
 const r=s.groupOrder(men.map(u=>u.id),'move',{x:men[0].x+(s.bases[1]>men[0].x?30:-30),y:men[0].y},{});
 assert(/runner/.test(r.note||''),'the player was not told: '+r.note);
 const node=s.commandNet.squads[key];
 const eta=s.commandNet.messages.find(m=>m.type==='ORDER'&&m.link==='runner');
 assert(eta,'no runner went');
 let got=null;
 for(let i=0;i<30*120&&got==null;i++){s.step(1/30);if(node.order&&node.order.task&&node.order.task.by==='player')got=s.time;}
 assert(got!=null,'the runner never arrived');
 assert(got>=eta.at-.01,'the order arrived before the runner could have');
});

test('One failed attack cannot end the campaign on a roll',()=>{
 let lostAtOne=0;
 for(let seed=1;seed<=24;seed++){
  const c=C.newCampaign({seed,strength:64});
  const fit=c.roster.filter(s=>s.state==='FIT');
  const soldiers=fit.slice(0,46).map((s,i)=>({id:s.id,state:i%3?'WOUNDED':'DEAD',severity:'serious'}));
  C.applyOutcome(c,{result:'DEFEAT',soldiers});
  assert.equal(c.theatre.nodes.railhead.held,0,'seed '+seed+': the railhead was taken by a follow-up roll');
  if(c.over==='LOST')lostAtOne++;
 }
 assert.equal(lostAtOne,0,lostAtOne+' campaigns ended at operation 1');
});

test('A man pinned in the open crawls out of the fire rather than lying in it',()=>{
 const s=field(4242);
 const u=s.units.find(v=>v.team===0&&v.alive),gun=s.units.find(v=>v.team===1&&v.alive);
 for(const v of s.units)if(v!==u&&v!==gun){v.alive=false;v.editorRemoved=true;}
 /* Open ground, a gun a hundred metres off that can see him lying down. */
 let spot=null;
 for(let k=0;k<900&&!spot;k++)for(const dir of [1,-1]){
  if(spot)break;
  const p=s.standable({x:8+(k*37)%(s.map.w-16),y:12+(k*53)%(s.map.h-24)});
  const g={x:p.x+100*dir,y:p.y};
  if(g.x<5||g.x>s.map.w-5||s.blocked(Math.round(g.x),Math.round(g.y),.3))continue;
  if(!s.protectedAt(p,g,'prone')&&!s.findCover(u,g,p,{radius:6}))spot={p,g};
 }
 assert(spot,'no open ground to test on');
 Object.assign(u,spot.p);Object.assign(gun,spot.g);
 u.memory={x:gun.x,y:gun.y,time:s.time,id:gun.id,source:'sight'};u.suppression=1;u.pinned=true;u.path=[];u.crawlCheckAt=-1;
 s.reflex(u);
 assert(u.path.length,'he lay still in the open: '+u.intent);
 const end=u.path[u.path.length-1];
 assert(s.protectedAt(end,gun,'prone'),'he crawled somewhere the gun can still see him lying down');
});

test('A man going to a casualty gets there, however often his drill moves his place',()=>{
 /* Care is looked at every two seconds; a bounding drill re-writes a man's place more often than
    that. Before 2.5 the drill won every time and the helper stood ten metres off the casualty. */
 for(const auto of [true,false]){
  const s=field(4242);s.setAutoplay(auto);alone(s,0);
  run(s,2);
  const men=s.units.filter(u=>u.team===0&&u.alive&&!u.incapacitated&&u.weapon!=='MEDIC');
  const helper=men[0],hit=men[1];
  const spot=s.standable({x:helper.x+(helper.x<s.map.w/2?12:-12),y:helper.y});
  Object.assign(hit,{x:spot.x,y:spot.y,path:[]});
  assert(dist(helper,hit)>9,'no room to put the casualty away from him');
  for(const v of s.units)if(v!==hit&&v!==helper&&v.team===0){v.alive=false;v.editorRemoved=true;}
  s.addWound(hit,'legs',1.45,'projectile',0,null);
  const home={x:helper.x,y:helper.y};let reached=false;
  for(let i=0;i<30*40&&!reached;i++){
   if(i%15===0){helper.slot={x:home.x+((i/15)%2?1.5:-1.5),y:home.y,posture:'move',pace:'walk',why:'Bounding back'};helper.slotMoved=true;}
   s.step(1/30);
   reached=hit.draggedBy!=null||helper.treating===hit.id;
  }
  assert(reached,(auto?'':'under the player, ')+'he never got to the casualty: '+dist(helper,hit).toFixed(1)+' m off, '+helper.intent);
 }
});

test('One man goes for a casualty, a medic may come too, and nobody crosses their view for a man who is not bleeding out',()=>{
 const s=field(4242);s.setAutoplay(true);alone(s,0);
 run(s,1);
 const men=s.units.filter(u=>u.team===0&&u.alive&&!u.incapacitated);
 const hit=men.find(u=>u.weapon!=='MEDIC');
 const helpers=men.filter(u=>u!==hit&&u.weapon!=='MEDIC').slice(0,4);
 const medic=men.find(u=>u.weapon==='MEDIC');
 helpers.forEach((u,i)=>Object.assign(u,{x:hit.x+6+i*1.5,y:hit.y+2,path:[],seen:[],suppression:0,careAt:0,errand:null}));
 s.addWound(hit,'legs',1.45,'projectile',0,null);
 for(const u of helpers)s.casualtyCare(u);
 const going=helpers.filter(u=>u.errand&&u.errand.care===hit.id).length;
 assert.equal(going,1,going+' men set off for the same casualty');
 if(medic){
  Object.assign(medic,{x:hit.x-8,y:hit.y,path:[],seen:[],suppression:0,careAt:0,errand:null});
  s.casualtyCare(medic);
  assert(medic.errand&&medic.errand.care===hit.id,'the medic was kept off a casualty one man was already going to');
 }
 /* On his way, the enemy comes into view: for a man who is not bleeding out he goes back to his
    drill; for one who is, he keeps going. */
 const u=helpers.find(h=>h.errand&&h.errand.care===hit.id);
 const enemy=s.units.find(v=>v.team===1);
 u.seen=[enemy.id];
 hit.vitals.bleed=.001;
 assert.equal(s.errand(u),false,'he carried on across their view for a man who was not bleeding out');
 assert.equal(u.errand,null);
 u.errand={until:s.time+4,at:{x:hit.x,y:hit.y},why:'test',care:hit.id};u.path=s.pathTo(u,hit);
 hit.vitals.bleed=.004;
 assert.equal(s.errand(u),true,'he turned back from a man bleeding out');
});

test('A casualty on somebody\'s shoulders goes where he is being carried, and a man carried off stays off',()=>{
 const s=field(4242);s.setAutoplay(false);alone(s,0);
 run(s,1);
 const [bearer,hit,other]=s.units.filter(u=>u.team===0&&u.alive&&!u.incapacitated&&u.weapon!=='MEDIC');
 /* Out in the field, so that there is somewhere to carry him to: nobody's aid post comes with the ground
    any more (Field Kit 3.1), and a man hit at the collection point is already there. */
 const mid=s.standable({x:s.map.w/2,y:s.map.h/2});
 Object.assign(bearer,{x:mid.x,y:mid.y,path:[]});
 Object.assign(hit,{x:bearer.x+.8,y:bearer.y,path:[]});
 s.addWound(hit,'legs',1.45,'projectile',0,null);
 /* He is on his way to another section, in the far corner from where the casualty has to go, when
    he picks the man up. */
 const far=s.squads.find(q=>q.team===0&&q.key!==bearer.squad);
 const going=s.dragDestination(bearer,hit);
 const corner=s.standable([{x:8,y:8},{x:s.map.w-8,y:8},{x:8,y:s.map.h-8},{x:s.map.w-8,y:s.map.h-8}]
  .sort((a,b)=>dist(b,going)-dist(a,going))[0]);
 for(const v of s.units)if(v.squad===far.key&&v!==hit&&v!==other){v.x=corner.x;v.y=corner.y;v.path=[];}
 bearer.rejoining=far.key;
 assert(s.beginDrag(bearer,hit),'he could not pick him up');
 const to=bearer.dragTo,from=dist(hit,to);
 let strayed=null;
 for(let i=0;i<30*20&&!s.result;i++){
  s.step(1/30);
  if(bearer.dragging!=null&&bearer.path.length&&dist(bearer.path.at(-1),to)>3)strayed=strayed||bearer.intent;
 }
 assert(!strayed,'with a man on his shoulders he set off somewhere else: '+strayed);
 assert(dist(hit,to)<from-4||bearer.dragging==null&&dist(hit,to)<3.5,
  'the casualty went '+(from-dist(hit,to)).toFixed(1)+' m towards where he was being taken: '+bearer.intent);
 /* Off the field in a withdrawal: not a casualty for anybody here to go and get. */
 Object.assign(hit,{alive:false,editorRemoved:true,withdrawnOff:true,draggedBy:null});
 if(bearer.dragging!=null)s.dropCasualty(bearer,null);
 Object.assign(other,{x:hit.x+2,y:hit.y,careAt:0,seen:[]});
 assert.notEqual(s.findCasualty(other),hit,'a man already carried off the field was picked up again');
});

console.log(n+' shakedown checks passed');
