/* GENERATED from src/modes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Mode rules are independent of presentation and fixed-step combat. */
(function(){const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,setup=P.setup,step=P.step,resolve=P.resolveObjectives,think=P.thinkUnit,shoot=P.shoot,move=P.movementFactor;
/* Which modes this file is responsible for. It used to test for NOT skirmish and NOT sandbox,
   which quietly made every mode added afterwards — trench, fortress, a campaign battle — into a
   war-economy map with headquarters, credits, an ammunition pool and an AI buying tanks, on top
   of whatever that mode had actually built. The list is positive now: this file runs the economy
   and the horde and nothing else runs through it by accident. */
/* Living 1, area A — the shared fixes (LIVING-PLAN §8.3 A; precinct.md §2.6, §4.1), one switch read where each is
   decided: the shotgun's pellets carry their own energy (arsenal.js); soft armour stops no rifle round (body-armour.js);
   a petrol bomb is thrown no closer than its fire reaches, and two metres more (grenades.js); the siege's pool is
   charged once, when rounds leave it (here and arsenal.js); nobody is made at the map's edge from dice (here). */
const KIT=S.kitFixModel||(S.kitFixModel={on:true,pellets:true,armourGate:true,bottle:true,pool:true,stray:true,charge:true});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('kitFixModel'))L.push('kitFixModel');}
void KIT;
const ECONOMY_MODES=['economy','survival'];
function governed(mode     ){return ECONOMY_MODES.includes(mode);}
const catalog     ={rifles:{name:'Rifle team',cost:160,time:12,pop:5,roles:['RIFLE','RIFLE','RIFLE','MG','MEDIC']},engineers:{name:'Engineer team',cost:140,time:14,pop:3,roles:['ENGINEER','ENGINEER','RIFLE']},support:{name:'Support team',cost:220,time:18,pop:4,requires:'barracks',roles:['MG','MARKSMAN','AT','MEDIC']},armor:{name:'Kestrel carrier',cost:420,time:30,pop:8,requires:'factory'},tank:{name:'Basilisk main battle tank',cost:940,time:55,pop:14,requires:'factory'},barracks:{name:'Barracks',cost:230,time:22,building:true},factory:{name:'Vehicle factory',cost:350,time:30,building:true,requires:'barracks'},depot:{name:'Supply depot',cost:180,time:18,building:true},aid:{name:'Aid post',cost:160,time:16,building:true},generator:{name:'Income generator',cost:240,time:24,building:true},materials:{name:'50 construction supplies',cost:80,time:4},ammo:{name:'300 rounds',cost:70,time:4},logistics:{name:'Logistics upgrade',cost:300,time:30}};S.modeCatalog=catalog;
P.setup=function(){setup.call(this);this.mode=S.settings?.mode||'skirmish';this.modeState={credits:[600,600],ammo:[1200,1200],queues:[[],[]],income:[0,0],upkeep:[0,0],logistics:[0,0],wave:0,maxWaves:clamp(Math.round(S.settings?.waves??10),1,200),nextWave:25,waveActive:false,kills:0,aiAt:5};this.hqs=[];if(!governed(this.mode))return;
 // Economy starts with a small expedition; forces are expanded through production.
 if(this.mode==='economy'){const keep=new Set(this.squads.filter((s     )=>s.index<2).map((s     )=>s.key));this.units=this.units.filter((u     )=>keep.has(u.squad));this.squads=this.squads.filter((s     )=>keep.has(s.key));}
 /* Survival begins with a handful of people, not a garrison. The mode used to hand the
    player every team-0 unit on the map - around twenty-six rifles - which is enough to hold
    any number of infected at range indefinitely, so nothing that happened afterwards
    mattered. A small party has to actually build, ration and give ground. */
 if(this.mode==='survival'){
  /* How many people are left. Asked for rather than assumed: eight is a section, three is a
     last stand and sixteen is a platoon that got cut off, and they are three different games.
     Clamped only so that a typo cannot ask for four hundred. */
  const KEEP=clamp(Math.round(S.settings?.survivors??6),1,24);
  this.units=this.units.filter((u     )=>u.team===0).slice(0,KEEP);
  this.modeState.garrison=this.units.length;
  const alive=new Set(this.units.map((u     )=>u.squad));
  this.squads=this.squads.filter((s     )=>s.team===0&&alive.has(s.key));
  /* And nobody drives. Keeping the survivors' side of the motor pool meant the armour roll
     handed a party of six a carrier, and one time in four a main battle tank: a steel box the
     horde cannot hurt, with a gun that settles every wave from inside it. Survivors walk, and
     whatever they have is what they can carry. */
  this.vehicles=[];this.tank=null;this.transports=[];}
 this.units.forEach((u     ,i     )=>u.id=i);
 /* The survivors know what is coming for them, and choose their ground for it. */
 if(this.mode==='survival')this.meleeFoe={0:true};
 for(const team of this.mode==='survival'?[0]:[0,1]){const p=this.mode==='survival'&&this.openSite?this.openSite(team,5,5)||this.baseSlot(team,5,5):this.baseSlot(team,5,5);const h=this.object(p.x,p.y,5,5,2.8,'concrete',this.mode==='survival'?5200:1600);h.fixture='hq';h.team=team;this.hqs[team]=h;}
 /* The siege opens with the survivors at their stronghold, not a long walk from it: the first wave came
    out of the district onto a party still seventy metres short of its own headquarters. */
 if(this.mode==='survival'&&this.hqs[0]){
  this.rebuildSpatial();
  const h=this.hqs[0],men=this.units.filter((u     )=>u.team===0&&!u.vehicle);
  men.forEach((u     ,i     )=>{const a=i/Math.max(1,men.length)*Math.PI*2;const q=this.standable?this.standable({x:h.x+CinderDMath.cos(a)*5.5,y:h.y+CinderDMath.sin(a)*5.5}):{x:h.x+CinderDMath.cos(a)*5.5,y:h.y+CinderDMath.sin(a)*5.5};u.x=q.x;u.y=q.y;u.path=[];u.goal=null;u.angle=a;});
 }
 this.rebuildSpatial();this.operationLimit=this.mode==='survival'?3600:900;
};
P.baseSlot=function(team     ,w=3,d=3){const base=this.bases[team];for(let ring=0;ring<12;ring++)for(const sign of [1,-1]){const p={x:clamp(base+sign*Math.floor(ring/4)*7,5,this.map.w-5),y:clamp(this.map.h*.5+(ring%4)*8*sign,5,this.map.h-5)};if(!this.solids().some((o     )=>Math.abs(o.x-p.x)<(o.w+w)/2+1&&Math.abs(o.y-p.y)<(o.d+d)/2+1)&&!this.units.some((u     )=>u.alive&&dist(u,p)<4))return p;}return{x:base,y:5};};
/* Where survivors make their stand: the open ground nearest where their base would have been, judged the
   way a man choosing somewhere to hold against the dead judges it — by how far he can see from it, all the
   way round. A headquarters in the middle of a block, walls on every side, gave the horde a covered
   approach to within arm's length from every direction. */
P.openSite=function(team     ,w     ,d     ){
 if(!this.viewAlong)return null;
 if(this.rebuildSpatial)this.rebuildSpatial();
 const base=this.bases[team],cy=this.map.h*.5,solids=this.solids();
 let best=null,score=-Infinity;
 for(let dx=-36;dx<=36;dx+=6)for(let dy=-48;dy<=48;dy+=8){
  const p={x:clamp(base+dx,6,this.map.w-6),y:clamp(cy+dy,6,this.map.h-6)};
  if(solids.some((o     )=>Math.abs(o.x-p.x)<(o.w+w)/2+2&&Math.abs(o.y-p.y)<(o.d+d)/2+2))continue;
  if(this.units.some((u     )=>u.alive&&dist(u,p)<4))continue;
  let view=0;
  for(let k=0;k<12;k++){const b=k*Math.PI/6;view+=this.viewAlong({x:p.x+CinderDMath.cos(b)*6,y:p.y+CinderDMath.sin(b)*6},b,60);}
  const s=view-Math.hypot(dx,dy)*.6;
  if(s>score){score=s;best=p;}
 }
 return best;
};
P.population=function(team     ){return this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie).length+this.vehicles.filter((v     )=>v.alive&&v.team===team&&!v.civilian).length*8;};
P.capacity=function(team     ){return 40+this.objects.filter((o     )=>o.hp>0&&o.team===team&&o.fixture==='depot').length*20;};
P.hasFacility=function(team     ,type     ){return (this.fixtureList&&type?this.fixtureList(type):this.objects).some((o     )=>o.hp>0&&o.team===team&&o.fixture===type);};
P.purchase=function(team     ,key     ){const c=catalog[key],m=this.modeState;if(!governed(this.mode)||!c||!this.hqs[team]||this.hqs[team].hp<=0)return'Mode has no active headquarters.';if(m.queues[team].length>=5)return'Production queue is full.';if(m.credits[team]<c.cost)return'Not enough credits.';if(c.requires&&!this.hasFacility(team,c.requires))return'Requires '+c.requires+'.';if(key==='logistics'&&(m.logistics[team]||m.queues[team].some((q     )=>q.key===key)))return'Logistics already purchased.';const reserved=m.queues[team].reduce((sum     ,q     )=>sum+(catalog[q.key].pop||0),0);if(c.pop&&this.population(team)+reserved+c.pop>this.capacity(team))return'Build a depot for more capacity.';if(c.building&&this.objects.filter((o     )=>o.hp>0&&o.team===team&&o.fixture===key).length+m.queues[team].filter((q     )=>q.key===key).length>=3)return'Facility limit reached.';m.credits[team]-=c.cost;m.queues[team].push({key,remaining:c.time});return null;};
P.cancelPurchase=function(team     ,index     ){const q=this.modeState.queues[team][index];if(!q)return false;this.modeState.credits[team]+=catalog[q.key].cost*.75;this.modeState.queues[team].splice(index,1);return true;};
P.newInfantry=function(team     ,role     ,squad     ,p     ){const u=this.soldier(this.units.length,team,p.x,p.y,role,squad);Object.assign(u,{role,squadType:'ASSAULT',medical:6,charges:2,smokeCharges:1,cooldownPlan:0,commitUntil:0,dead:false,incapacitated:false,vitals:{blood:1,bleed:0,shock:0,brain:0,chest:0,abdomen:0,arms:0,legs:0},wounds:[],reactionUntil:0,stanceOrder:'auto',brain:{mode:'ASSESS',lastRelocate:-30}});this.units.push(u);return u;};
P.deliver=function(team     ,key     ){const c=catalog[key],p=this.baseSlot(team);if(c.roles){const name=(team?'RED ':'BLUE ')+'REINFORCEMENT '+this.squads.length;this.squads.push({key:name,team,type:key==='engineers'?'PIONEER':key==='support'?'SUPPORT':'ASSAULT',initial:c.roles.length,index:this.squads.filter((s     )=>s.team===team).length,aggression:1,flankSign:this.random()<.5?-1:1});for(const [i,role]of c.roles.entries()){let pos={x:p.x+(i%2)*1.2,y:p.y+Math.floor(i/2)*1.2};if(this.blocked(pos.x,pos.y))pos=this.baseSlot(team);this.newInfantry(team,role,name,pos);}this.planAt=0;
 }else if(key==='armor'||key==='tank'){this.makeVehicle(team,key==='tank'?'tank':'carrier',{x:p.x,y:p.y,angle:this.bases[team]>this.map.w/2?Math.PI:0});
 }else if(c.building){const pos=this.baseSlot(team,4,4),o=this.object(pos.x,pos.y,4,4,2.4,'brick',600);o.fixture=key;o.team=team;this.rebuildSpatial();}else if(key==='materials')this.supplies[team]+=50;else if(key==='ammo')this.modeState.ammo[team]+=300;else if(key==='logistics')this.modeState.logistics[team]=1;this.log('PRODUCTION',`${team?'RED':'BLUE'} / ${c.name} ready`);};
P.spawnWave=function(){const m=this.modeState;m.wave++;m.waveActive=true;const count=8+m.wave*4;for(let i=0;i<count;i++){const edge=Math.floor(this.random()*4);let p={x:edge===0?4:edge===1?this.map.w-4:5+this.random()*(this.map.w-10),y:edge===2?4:edge===3?this.map.h-4:5+this.random()*(this.map.h-10)};for(let tries=0;this.blocked(p.x,p.y)&&tries<20;tries++)p={x:5+this.random()*(this.map.w-10),y:5+this.random()*(this.map.h-10)};const u=this.newInfantry(1,'RIFLE','HORDE',p);u.zombie=m.wave>3&&i%7===0?'brute':m.wave>1&&i%3===0?'runner':'walker';u.roe='hold';u.stanceOrder='stand';u.cooldown=0;}this.log('WAVE '+m.wave,`${count} infected approaching. Defend headquarters.`);};
P.thinkUnit=function(u     ){if(!u.zombie){think.call(this,u);if(this.mode==='survival'&&!this.aiThink&&this.aiControls(u)&&!u.buildSite&&!u.seen.length){const h=this.hqs[0];if(h&&dist(u,h)>15&&this.time>(u.defendAt||0)){u.defendAt=this.time+5;u.commitUntil=0;this.assignTactical(u,{x:h.x+CinderDMath.cos(u.id*2.4)*9,y:h.y+CinderDMath.sin(u.id*2.4)*9},'Defending survivor headquarters');}}return;}
 if(!u.alive)return;u.suppression=0;u.posture='stand';u.seen=[];const nearby=this.units.filter((v     )=>v.alive&&!v.team&&dist(u,v)<18&&this.sight(u,v)).sort((a     ,b     )=>dist(u,a)-dist(u,b));const target=nearby[0]||this.hqs[0];if(!target||target.hp<=0)return;const reach=target.fixture?4:1.4;if(dist(u,target)<reach){u.path=[];if(this.time>(u.meleeAt||0)){u.meleeAt=this.time+(u.zombie==='runner'?.8:1.3);if(target.fixture)target.hp-=u.zombie==='brute'?24:9;else this.addWound(target,this.random()<.5?'arms':'chest',u.zombie==='brute'?.22:.1,'melee',0,u.id);}u.intent='Attacking '+(target.fixture?'headquarters':'survivor');}else if(this.time>(u.chaseAt||0)||!u.path.length){u.chaseAt=this.time+2;u.goal={x:target.x,y:target.y};u.path=this.pathTo(u,target);u.intent='Hunting survivors';}};
/* What a besieged survivor position can actually buy.

   Nothing that arrives by road. There is no depot behind the line, no barracks turning out
   fresh sections and no factory: the whole premise of the mode is that these people are what
   is left, so the economy buys ammunition, materials to build with, and an aid post — things
   that make the people you have last longer — and never another rifle section.

   A stray survivor turns up occasionally. That is the only reinforcement there is, it is rare,
   it is one man, and it is not something the player can purchase. */
P.survivalPurchase=function(team     ,m     ){
 if(m.ammo[team]<400)return 'ammo';
 if(this.supplies[team]<40)return 'materials';
 if(!this.hasFacility(team,'aid'))return 'aid';
 if(m.credits[team]>500&&this.supplies[team]<120)return 'materials';
 return null;
};
const RIFLE_PURCHASES=new Set(['rifles','engineers','support','armor','tank','barracks','factory']);
const basePurchase=P.purchase;
P.purchase=function(team     ,key     ){
 if(this.mode==='survival'&&RIFLE_PURCHASES.has(key))
  return 'There is nobody left to send. Survivors are not reinforced.';
 return basePurchase.call(this,team,key);
};
/* One man, on foot, from the edge of the map, at long intervals and never twice in a row
   quickly. He walks in between waves, because nobody crosses that ground during one. */
P.straySurvivor=function(m     ){
 /* Living 1 (S.kitFixModel.stray): a man made from dice at the map's edge is a spawn table, not a person; under this
    switch nobody comes who was not already somewhere (zombies.js's director never called it; this file's does). */
 if(S.kitFixModel&&S.kitFixModel.on&&S.kitFixModel.stray)return;
 if(this.time<(m.strayAt||180))return;
 m.strayAt=this.time+220+this.random()*260;
 if(m.waveActive)return;                       // not during a wave
 if(this.random()>.45)return;                  // and not every time the clock comes round
 const hq=this.hqs[0];
 if(!hq||hq.hp<=0)return;
 const edge=Math.floor(this.random()*4);
 const p={x:edge===0?3:edge===1?this.map.w-3:4+this.random()*(this.map.w-8),
          y:edge===2?3:edge===3?this.map.h-3:4+this.random()*(this.map.h-8)};
 const role=this.random()<.2?'MEDIC':this.random()<.35?'MG':'RIFLE';
 const u=this.newInfantry(0,role,this.squads[0]?.key||'SURVIVORS',p);
 u.rounds=Math.max(1,Math.round((u.rounds||30)*.4));
 this.assignTactical?.(u,{x:hq.x,y:hq.y},'Making for the survivor position');
 this.log('SURVIVOR',(this.ensurePerson?.(u)?.name||'Somebody')+' has come in from the '+
  ['west','east','north','south'][edge]+' edge. He is low on ammunition.');
};

/* Wave pacing, bounties and the victory check. Separated so a horde module can replace the
   pacing wholesale without having to fight this one for control of the schedule. */
P.survivalDirector=function(m     ){
 for(const u of this.infectedAll())if(u.zombie&&!u.alive&&!u.rewarded){u.rewarded=true;m.credits[0]+=u.zombie==='brute'?25:10;m.kills++;}
 if(m.waveActive&&!this.infectedAll().some((u     )=>u.zombie&&u.alive)){m.waveActive=false;m.credits[0]+=100+m.wave*25;m.nextWave=this.time+25;
  if(m.wave>=m.maxWaves){this.result='VICTORY';this.endReason='All '+m.maxWaves+' waves survived';}}
 if(!m.waveActive&&this.time>=m.nextWave)this.spawnWave();
 this.straySurvivor(m);
};
/* Living 1 (zbody.js): the infected's speed was multiplied here and again in zombies.js. With the infected's bodies
   on, zbody.js keeps the one table (what the two gave together) and this one is not applied. */
P.movementFactor=function(u     ){if(u.zombie&&S.zbodyModel&&S.zbodyModel.on)return move.call(this,u);return move.call(this,u)*(u.zombie==='runner'?1.65:u.zombie==='brute'?.65:u.zombie==='walker'?.8:1);};
/* Living 1 (S.kitFixModel.pool): the pool was charged a round for every shot here, and the whole magazine again at
   every magazine change (ammunition.js), so the siege's 400 rounds fired took 702 from it. A position's stock is what
   is in the boxes at the headquarters: it falls when men fill their magazines from it (ammunition.js resupplyAt), and
   a man fires what he carries, whatever is left in the boxes. The siege's only (survival): War Economy's pool is its
   own game of purchases, with no infected in it, and a living switch has no business changing it (the 6.2 review). */
P.shoot=function(u     ,target     ){if(u.zombie)return;if(!governed(this.mode))return shoot.call(this,u,target);if(S.kitFixModel&&S.kitFixModel.on&&S.kitFixModel.pool&&this.mode==='survival')return shoot.call(this,u,target);if(this.modeState.ammo[u.team]<=0){u.intent='Out of ammunition: purchase supplies';return;}const count=this.stats.shots;shoot.call(this,u,target);if(this.stats.shots>count)this.modeState.ammo[u.team]--;};
P.resolveObjectives=function(dt     ){if(!governed(this.mode))return resolve.call(this,dt);if(this.mode==='economy'){for(const p of this.sectors){const counts=[0,0];for(const u of this.units)if(u.alive&&dist(u,p)<S.sectorRadius)counts[u.team]++;p.contested=!!(counts[0]&&counts[1]);if(counts[0]&&!counts[1])p.control=clamp(p.control+dt/12,-1,1);if(counts[1]&&!counts[0])p.control=clamp(p.control-dt/12,-1,1);if(p.control>=1)p.owner=0;if(p.control<=-1)p.owner=1;if(p.owner>=0&&!p.contested)this.sectorScore[p.owner]+=dt*p.weight;}if(Math.max(...this.sectorScore)>=1000||this.time>=900){this.result=this.sectorScore[0]===this.sectorScore[1]?'DRAW':this.sectorScore[0]>this.sectorScore[1]?'VICTORY':'DEFEAT';this.endReason='Economic campaign control resolved';}if(this.hqs[1]?.hp<=0){this.result='VICTORY';this.endReason='Enemy headquarters destroyed';}}
 if(this.hqs[0]?.hp<=0){this.result='DEFEAT';this.endReason='Headquarters overrun';}
 /* Nobody left on his feet and nobody on the way: the siege is over whatever the headquarters'
    walls say. It used to go on until the horde had beaten down five thousand points of concrete
    with nobody left inside to watch it. */
 else if(this.mode==='survival'&&this.time>5&&!this.units.some((u     )=>u.alive&&u.team===0&&!u.zombie&&!u.incapacitated)&&
  !this.modeState.queues[0].some((q     )=>catalog[q.key]&&catalog[q.key].roles)&&
  !(this.transports||[]).some((t     )=>!t.team&&t.hp>0&&t.roles&&t.roles.length)){this.result='DEFEAT';this.endReason='The last survivor has fallen';}
 this.capture=this.mode==='survival'?this.modeState.wave/this.modeState.maxWaves:this.sectorScore[0]/1000;};
P.step=function(dt     ){if(this.result)return;step.call(this,dt);if(!governed(this.mode)||this.result)return;const m=this.modeState;for(const team of this.mode==='survival'?[0]:[0,1]){let generators=0;for(const o of (this.fixtureList?this.fixtureList('generator'):this.objects))if(o.fixture==='generator'&&o.team===team&&o.hp>0)generators++;const sectors=this.sectors.filter((p     )=>p.owner===team&&!p.contested).length;m.income[team]=2+sectors*3+generators*2;m.upkeep[team]=this.population(team)*.045*(m.logistics[team]?.65:1);m.credits[team]=Math.max(0,m.credits[team]+dt*(m.income[team]-m.upkeep[team]));const q=m.queues[team][0];if(q){if(q.remaining<=0||!catalog[q.key].requires||this.hasFacility(team,catalog[q.key].requires)){q.remaining-=dt;if(q.remaining<=0){m.queues[team].shift();this.deliver(team,q.key);}}}}
 if(this.time>=m.aiAt){m.aiAt=this.time+8;for(const team of this.mode==='survival'?(this.autoplay?[0]:[]):(this.autoplay?[0,1]:[1])){const key=this.mode==='survival'?this.survivalPurchase(team,m):m.ammo[team]<300?'ammo':this.supplies[team]<20?'materials':this.population(team)>this.capacity(team)-6?'depot':!this.hasFacility(team,'aid')?'aid':!this.hasFacility(team,'generator')?'generator':!this.hasFacility(team,'barracks')?'barracks':this.population(team)<32?'rifles':!this.hasFacility(team,'factory')?'factory':this.random()<.25?'tank':this.random()<.45?'armor':'support';if(key&&!m.queues[team].some((q     )=>q.key===key))this.purchase(team,key);}}
 if(this.mode==='survival')this.survivalDirector(m);
};
/* Survival's mission: a ring of positions round the headquarters, facing out, one per section, with
   whoever is left over in reserve inside it. The company commander plans it like any defence. */
(S.missionHooks??=[]).push(function(           team     ){if(this.mode!=='survival'||team!==0||!this.hqs?.[0])return null;const h=this.hqs[0];const n=Math.max(1,(this.squads||[]).filter((s     )=>s.team===0&&!s.destroyed).length);
 /* One or two sections cannot each take a side of the square: a single section given one side stood in
    a line facing one way with its back to the rest of the perimeter, and the waves come from anywhere.
    They ring the building instead, every man facing out over his own sector (ai-section.js ringSlots),
    the second section a ring outside the first. */
 if(n<3)return{type:'DEFEND',reserve:false,positions:Array.from({length:n},(_,i)=>({id:'hq'+i,x:h.x,y:h.y,allRound:true,radius:6+i*6,name:'the headquarters, all round',weight:2-i}))};
 const ring=Math.min(n,4);return{type:'DEFEND',reserve:n>ring,reserveAt:{x:h.x,y:h.y+5},positions:Array.from({length:ring},(_,i)=>{const a=i*Math.PI*2/ring+.4;return{id:'hq'+i,x:h.x+CinderDMath.cos(a)*11,y:h.y+CinderDMath.sin(a)*11,face:{x:h.x+CinderDMath.cos(a)*60,y:h.y+CinderDMath.sin(a)*60},name:'the headquarters perimeter',weight:1};})};});
const plan=P.planSquads;P.planSquads=function(forced     ){plan.call(this,forced);if(this.stepCompany)return;if(this.mode==='survival')for(const p of (Object.values(this.plans)       ))if(!p.team&&!p.contact){p.state='DEFEND';p.goal={x:this.hqs[0].x,y:this.hqs[0].y};p.reason='Guard headquarters and cover survivor approaches';}};
const command=P.command;P.command=function(ids     ,kind     ,p     ){command.call(this,ids,kind,p);for(const v of this.vehicles)if(v.id!=='tank'&&ids.includes(v.id)&&v.alive){v.path=kind==='hold'?[]:p?this.pathTo(v,p,true):[];this.armorManual=true;}};
})();

