/* Magazines rather than a round count, and what a man does when they are empty. */
const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','environment','combat-options','fieldcraft','ai-net','ai-picture','ai-section','ai-company','ai-soldier','ai-orders','ai-vehicles','reinforcements','trucks','experience','comms','fire-support','ammunition','arsenal'])require('../game/'+f+'.js');
const S=CinderSim.Simulation,{dist}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
/* An empty sandbox: two men, placed where I put them, and nothing else. */
function lab(){
 S.settings={mode:'sandbox',mapSize:120,environment:'barren'};
 const s=new S(554);
 for(const a of [{kind:'RIFLE',x:20,y:20,team:0,count:5},{kind:'RIFLE',x:70,y:60,team:1,count:1}]){
  const error=s.sandboxApply(a);if(error)throw Error(error);
 }
 // Scatter them so "the man next to him" is only true when a test makes it true.
 s.units.forEach((u,i)=>{u.x=10+i*18;u.y=15+i*11;});
 return s;
}

test('A man carries magazines, and the count matches his role',()=>{
 const s=lab(),u=s.units[0];
 assert(Array.isArray(u.magazines));
 assert.equal(u.magazines.length,S.ammunitionLoads.RIFLE.carried);
 assert.equal(u.rounds,s.magazineSize(u));
 assert.equal(u.reserveRounds,u.magazines.reduce((t,m)=>t+m.rounds,0));
 assert.equal(u.ammoState,'GREEN');
});

test('A magazine change stows the part-used one rather than topping it up',()=>{
 const s=lab(),u=s.units[0];
 u.rounds=7;
 s.reloadWeapon(u);
 assert.equal(u.rounds,30,'he fits the fullest one he has');
 const partial=u.magazines.filter(m=>m.rounds===7);
 assert.equal(partial.length,1,'and the seven rounds are still in his pouch');
 assert.equal(u.magazines.length,S.ammunitionLoads.RIFLE.carried,'he did not gain or lose a magazine');
});

test('Seven magazines with three rounds each is not two hundred rounds',()=>{
 const s=lab(),u=s.units[0];
 for(const m of u.magazines)m.rounds=3;
 u.rounds=0;
 s.syncReserve(u);
 // Twenty-one rounds spread over seven magazines is a man who is nearly out, not a full one.
 assert.equal(u.reserveRounds,21);
 assert.equal(u.ammoState,'RED');
 s.reloadWeapon(u);
 assert.equal(u.rounds,3,'each change buys him three rounds');
});

test('Running dry is a state the man knows he is in',()=>{
 const s=lab(),u=s.units[0];
 u.magazines=[];u.rounds=0;s.syncReserve(u);
 assert.equal(u.ammoState,'BLACK');
 s.reloadWeapon(u);
 assert.match(u.intent,/Out of ammunition/);
});

test('The man beside him is the first place he looks',()=>{
 const s=lab(),u=s.units[0],mate=s.units[1];
 mate.x=u.x+2;mate.y=u.y;mate.squad=u.squad;
 u.magazines=[];u.rounds=0;s.syncReserve(u);
 const before=mate.magazines.length;
 u.ammoSeekAt=0;
 assert.equal(s.seekAmmunition(u),true);
 assert(u.magazines.length>0,'he has magazines now');
 assert(mate.magazines.length<before,'and his mate has fewer');
 assert(mate.magazines.length>=2,'who kept enough to fight with');
});

test('A casualty is stripped, and only for magazines that fit',()=>{
 const s=lab(),u=s.units[0],body=s.units[2];
 body.x=u.x+1;body.y=u.y;body.alive=false;body.dead=true;
 u.magazines=[];u.rounds=0;s.syncReserve(u);
 const had=body.magazines.length;
 assert.equal(s.stripCasualty(u,body),had);
 assert.equal(body.magazines.length,0);
 assert.equal(u.magazines.length,had);
 // A different calibre does not transfer.
 const other=s.units[3];
 other.weapon='PISTOL';                       // equipWeapon only offers what the role carries
 assert.equal(s.equipWeapon(other,'m9'),true);
 assert.notEqual(s.magazineSize(other),s.magazineSize(u));
 assert.equal(s.crossLevel(other,u,3),0,'a pistol magazine does not fit a rifle');
});

test('A resupply point fills his pouches, and the walk is the cost',()=>{
 const s=lab(),u=s.units[0];
 u.magazines=[];u.rounds=0;s.syncReserve(u);
 const depot=s.object(u.x+40,u.y,3,3,2.4,'brick',600);
 depot.fixture='depot';depot.team=0;s.rebuildSpatial();
 assert.equal(s.ammunitionPoints(0).length,1);
 u.ammoSeekAt=0;
 assert.equal(s.seekAmmunition(u),true);
 assert.match(u.intent,/falling back to resupply/,'he sets off rather than teleporting');
 u.x=depot.x-1;u.ammoSeekAt=0;
 assert.equal(s.seekAmmunition(u),true);
 assert.equal(u.magazines.length,S.ammunitionLoads.RIFLE.carried);
 assert.equal(u.ammoState,'GREEN');
});

test('The bearer carries the section reserve forward',()=>{
 const s=lab(),bearer=s.units[0],needy=s.units[1];
 bearer.weapon='SUPPLY';bearer.magazines=null;s.initAmmunition(bearer);
 assert((bearer.spareMagazines||[]).length>0,'a bearer carries a reserve nobody else does');
 needy.x=bearer.x+30;needy.y=bearer.y;
 needy.magazines=[];needy.rounds=0;s.syncReserve(needy);
 bearer.supplyAt=0;
 assert.equal(s.supplyRun(bearer),true);
 assert.match(bearer.intent,/Carrying ammunition forward/);
 bearer.x=needy.x-1;bearer.supplyAt=0;
 assert.equal(s.supplyRun(bearer),true);
 assert(needy.magazines.length>0,'and hands it over when he gets there');
});

test('A man who is nearly out fights differently',()=>{
 const s=lab(),u=s.units[0];
 const full=s.weaponSpec(u);
 u.conserving=true;
 const thin=s.weaponSpec(u);
 assert(thin.pause>full.pause,'longer between shots');
 assert(thin.burst<=full.burst,'and no longer than the burst he was firing');
 assert.equal(thin.energy,full.energy,'the round is unchanged');
 assert.equal(thin.spread,full.spread,'and so is his accuracy');
});

test('An ammunition state change is reported on the net once, not every magazine',()=>{
 const s=lab(),u=s.units[0];
 const node=s.commandNet.squads[u.squad];
 if(node){
  const leader=s.units.find(v=>v!==u&&v.squad===u.squad);
  if(leader){node.leader=leader.id;leader.x=u.x+3;leader.y=u.y;}
 }
 u.ammoState='BLACK';u.ammoReported=null;u.ammoReportAt=0;
 s.reportAmmunition(u);
 const first=s.radioLog.length;
 s.reportAmmunition(u);
 assert.equal(s.radioLog.length,first,'he does not say it twice');
});

test('A pooled-ammunition mode still draws from the pool',()=>{
 /* War Economy keeps its own pool whatever the living switches say (the 6.2 review): charged at a change, as before. */
 S.settings={squads:3,mapSize:120,mode:'economy'};
 const s=new S(741),u=s.units.find(v=>!v.team&&v.magazines);
 s.modeState.ammo[0]=60;
 u.rounds=0;
 s.reloadWeapon(u);
 assert(s.modeState.ammo[0]<60,'the magazine came out of the team pool');
 /* Living 1 (S.kitFixModel.pool), the siege's: rounds leave the pool once, when men fill their magazines from it; a
    magazine change moves rounds from a pouch to the gun. Off, the old charge at the change. */
 S.settings={mode:'survival',mapSize:180,environment:'winter'};
 const q=new S(741),v=q.units.find(x=>!x.team&&!x.zombie&&x.magazines&&x.magazines.length);
 q.modeState.ammo[0]=60;
 v.rounds=0;
 q.reloadWeapon(v);
 const K=S.kitFixModel;
 if(K&&K.on&&K.pool){
  assert.equal(q.modeState.ammo[0],60,'a magazine change does not touch the siege\'s pool');
  v.magazines=[];q.syncReserve(v);
  const hq=q.objects.find(o=>o.fixture==='hq'&&o.team===0)||{fixture:'hq',x:v.x,y:v.y};
  q.resupplyAt(v,hq);
  assert(q.modeState.ammo[0]<60,'a resupply came out of the team pool');
 }else assert(q.modeState.ammo[0]<60,'the magazine came out of the team pool');
});

test('A full operation keeps every pouch consistent and finite',()=>{
 S.settings={squads:3,mapSize:180,mode:'skirmish'};
 const s=new S(9001);s.setAutoplay(true);
 for(let i=0;i<30*240;i++)s.step(1/30);
 for(const u of s.units){
  if(!u.magazines)continue;
  assert(u.magazines.every(m=>m.rounds>=0&&m.rounds<=m.size),'a magazine holds between zero and full');
  assert.equal(u.reserveRounds,u.magazines.reduce((t,m)=>t+m.rounds,0)+
   (u.spareMagazines||[]).reduce((t,m)=>t+m.rounds,0));
  assert(['GREEN','AMBER','RED','BLACK'].includes(u.ammoState));
 }
 const fired=s.stats.shots;
 assert(fired>0);
});

console.log(n+' ammunition checks passed');
