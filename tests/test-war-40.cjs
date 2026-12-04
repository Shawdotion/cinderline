/* The War 4.0 — the checks.

   FALL OF SHOT    two men lying down hit a man in the open at fifty metres within seconds; at three
                   hundred they walk their rounds in, reading the strikes; a man with his hands in a
                   wound does not freeze bringing his rifle round; rounds kicking up dirt in front of him
                   bring him up a posture.
   THE WAR         the same seed makes the same war; the economy turns over (things dug, made, hauled,
                   built); upkeep keeps a bunker standing and its absence lets it fall; a raid blows an
                   unguarded bridge and the roads change; a fight hits named men and spends rounds; ground
                   held by one side and not the other changes hands.
   THE BRIDGE      a war engagement becomes a battle on its own ground with every man in it by name, and
                   the battle's dead are the war's dead.
   HANDS           a man taken by the player is not moved by his drill, fires where he is pointed, and is
                   given back.
   BRAINS          with nothing assigned the written AI decides; an assigned policy decides instead; NEAT
                   solves XOR.

   Shapes and directions, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,{dist}=CinderSim,W=CinderWar,B=CinderBrains,N=CinderNEAT;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

/* ---- fall of shot ------------------------------------------------------------------------------------ */

function range(seed,D,opts){
 opts=opts||{};
 S.settings={aiProfile:'tactical',timeOfDay:opts.tod||'day',weather:'CLEAR',lighting:'natural',environment:'barren',
  squads:3,scenario:'none',compactLayout:'',mapSize:Math.max(180,D+140),armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none'};
 const s=new S(seed);s.setAutoplay&&s.setAutoplay(false);s.sectionInitiative=false;
 s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s.rebuildSpatial&&s.rebuildSpatial();
 const blues=s.units.filter(u=>u.team===0&&u.weapon==='RIFLE').slice(0,2),b=s.units.find(u=>u.team===1&&u.weapon==='RIFLE');
 for(const u of s.units)if(!blues.includes(u)&&u!==b){u.alive=false;u.editorRemoved=true;}
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 s.step(1/30);
 blues.forEach((a,i)=>{Object.assign(a,{x:60,y:90+i*2,posture:'prone',path:[],slot:null,memory:null,seen:[],spotted:{},suppression:0,cooldown:0,stanceOrder:'prone'});s.faceNow(a,0);});
 Object.assign(b,{x:60+D,y:91,posture:opts.tp||'stand',path:[],slot:null,memory:null,seen:[],spotted:{},suppression:0,cooldown:0,roe:'hold',stanceOrder:opts.tp||'stand'});
 s.faceNow(b,Math.PI);
 return{s,blues,b};
}
function shootOut(seed,D,T,opts){
 const {s,blues,b}=range(seed,D,opts);
 let hit=null,seen=null;
 for(let i=0;i<T*30;i++){
  b.path=[];b.x=60+D;b.y=91;b.posture=(opts&&opts.tp)||'stand';b.roe='hold';b.cooldown=5;
  s.step(1/30);
  if(seen==null&&blues.some(a=>(a.seen||[]).includes(b.id)))seen=s.time;
  if((b.wounds&&b.wounds.length)||!b.alive||b.incapacitated){hit=s.time;break;}
 }
 return{hit,seen,blues,s};
}
test('Two men lying down hit a man standing in the open at fifty metres, within seconds of seeing him',()=>{
 let ok=0;for(let k=0;k<8;k++){const r=shootOut(2000+k,50,20);if(r.hit!=null&&r.seen!=null&&r.hit-r.seen<6)ok++;}
 assert(ok>=7,'only '+ok+' of 8 pairs hit him within six seconds of seeing him');
});
test('...and a man lying in the open at fifty metres, if more slowly',()=>{
 let ok=0;for(let k=0;k<8;k++){const r=shootOut(2100+k,50,30,{tp:'prone'});if(r.hit!=null)ok++;}
 assert(ok>=6,'only '+ok+' of 8 hit a man lying in the open at fifty metres in thirty seconds');
});
test('At three hundred metres they read where their rounds strike, correct, and hit',()=>{
 let ok=0,read=0;
 for(let k=0;k<8;k++){const r=shootOut(2200+k,300,40);if(r.hit!=null)ok++;read+=r.blues.reduce((a,u)=>a+(u._hold?u._hold.seen:0),0);}
 assert(read>0,'nobody ever saw where a round went');
 assert(ok>=4,'only '+ok+' of 8 hit a standing man at three hundred metres in forty seconds');
});
test('Fear is counted once: an aimed shot does not carry the arousal term the calm model already has',()=>{
 const {s,blues,b}=range(2300,60);const a=blues[0];
 s.step(1/30);a.seen=[b.id];a.memory={x:b.x,y:b.y,time:s.time,id:b.id};a.shotAtAt=s.time;
 a._shotTarget=b;const p=s.ensurePerson(a);
 const aimed=s.arousal(a,p);
 a._shotTarget=undefined;const area=s.arousal(a,p);
 assert(aimed<area,'an aimed shot still has the arousal fear on it ('+aimed.toFixed(2)+' against '+area.toFixed(2)+')');
});
test('A man with his hands in a wound does not keep bringing his rifle round to a man sixty metres off',()=>{
 const {s,blues,b}=range(2400,60);const a=blues[0];
 a.treating=blues[1].id;
 for(let i=0;i<90;i++){s.step(1/30);b.x=120;b.y=91;b.roe='hold';}
 assert.notEqual(a.intent,'Bringing his weapon round','he froze turning onto the target with his hands full');
 assert.notEqual(a.intent,'Turning to face his target');
});
test('Dirt kicked up in front of his own muzzle twice brings him up a posture to fire over it',()=>{
 const {s,blues}=range(2500,60);const a=blues[0];
 s.lineMasked(a);s.lineMasked(a);
 assert.equal(a.maskedPosture,'crouch');assert(a.maskedUntil>s.time);
});

/* ---- the war ------------------------------------------------------------------------------------------- */

test('The same seed makes the same war',()=>{
 const a=W.newWar({seed:4040,size:'small',scale:'light'}),b=W.newWar({seed:4040,size:'small',scale:'light'});
 W.step(a,600);W.step(b,600);
 assert.equal(W.digest(a),W.digest(b));
 const m=W.mapOf(a);
 assert(m.towns.length>=12&&m.rivers.length>=2&&m.bridges.length>=3&&m.sites.length>=14,'thin ground: '+[m.towns.length,m.rivers.length,m.bridges.length,m.sites.length]);
});
const war=W.newWar({seed:4041,size:'small',scale:'light'});
W.step(war,4*1440);
test('In four days things are dug, made, hauled and built on both sides',()=>{
 for(const t of [0,1]){
  const made=k=>war.stats.produced[k]?war.stats.produced[k][t]:0;
  assert(made('scrap')+made('coal')+made('timber')>20,W.TEAMS[t].name+' dug nothing');
  const rounds=W.ITEM_KEYS.filter(k=>W.ITEMS[k].group==='ammo').reduce((s,k)=>s+made(k),0);
  assert(made('steel')+made('fuel')+made('explosive')+rounds>0,W.TEAMS[t].name+' made nothing');
  assert(war.stats.delivered[t]>50,W.TEAMS[t].name+' hauled almost nothing: '+war.stats.delivered[t]);
  assert(war.stats.built[t]>0||war.structures.some(s=>s.team===t&&s.built<1&&s.labour>0),W.TEAMS[t].name+' built nothing');
 }
});
test('A bunker kept in garrison supplies stands; one without falls apart',()=>{
 const w=W.newWar({seed:4042,size:'small',scale:'light'});
 const map=W.mapOf(w),city=map.towns.find(t=>t.capital===0);
 w.units=[];
 const kept=W.placeStructure(w,0,'bunker',{x:city.x+300,y:city.y},{built:1,stock:{garrison:40}});
 const left=W.placeStructure(w,0,'pillbox',{x:city.x+2600,y:city.y+2600},{built:1});
 for(let d=0;d<8;d++)W.upkeep(w);
 assert(kept.condition>.95,'the supplied bunker decayed: '+kept.condition);
 assert(left.condition<.75,'the unsupplied pillbox did not decay: '+left.condition);
});
test('Raiders at an unguarded bridge with explosive blow it, and the road network changes',()=>{
 const w=W.newWar({seed:4043,size:'small',scale:'light'});
 const map=W.mapOf(w);
 const b=map.bridges[0];
 w.units=w.units.filter(u=>u.kind==='raiders'&&u.team===0).slice(0,1);
 const u=w.units[0];u.x=b.x;u.y=b.y;W.add(u,'explosive',2);
 const stamp=w.routeStamp;
 u.task={type:'raid',target:{kind:'bridge',id:b.id,x:b.x,y:b.y},lie:{x:b.x,y:b.y},phase:'strike',why:'test'};
 W.doRaid(w,u,u.task,5);
 assert.equal(w.bridges[b.id].hp,0,'the bridge still stands');
 assert(w.routeStamp>stamp,'routes were not recomputed');
});
test('A fight hits named men, spends rounds, and ends with somebody beaten or nothing decided',()=>{
 const w=W.newWar({seed:4044,size:'small',scale:'light'});
 const r=W.rng(7);
 const a=w.units.find(u=>u.team===0&&u.kind==='rifles'),b=w.units.find(u=>u.team===1&&u.kind==='rifles');
 b.x=a.x+300;b.y=a.y;a.task={type:'garrison',at:{x:a.x,y:a.y},region:W.regionAt(w,a)};b.task={type:'attack',phase:'assault',target:{x:a.x,y:a.y},region:W.regionAt(w,a),name:'x'};
 /* Rounds are counted by nature now (Air & Home Front 4.1): every round either section holds. */
 const held=u=>Object.values(u.ammo||{}).reduce((s,v)=>s+v,0);
 const ammo=held(a)+held(b);
 const e=W.newEngagement(w,b,a);
 for(let i=0;i<300&&!e.done;i++)W.fightMinute(w,e,W.spatial(w));
 const hit=e.sides[0].lost+e.sides[1].lost;
 assert(hit>0,'nobody was hit in five hours of fighting');
 assert(held(a)+held(b)<ammo,'no rounds were fired');
 assert(e.sides[0].rounds+e.sides[1].rounds>0&&Object.keys(e.sides[0].fired).length+Object.keys(e.sides[1].fired).length>0,'the fight did not say what it fired');
 const named=Object.values(w.people).filter(p=>p.state!=='FIT'&&p.wounds.length+(p.died?1:0)>0);
 assert(named.length>0,'casualties were not people');
});
test('Ground held by one side and not the other changes hands',()=>{
 const w=W.newWar({seed:4045,size:'small',scale:'light'});
 const map=W.mapOf(w);
 const R=w.regions.find(r=>r.owner===-1)||w.regions.find(r=>r.owner===1);
 const g=map.regions[R.id];
 const u=w.units.find(x=>x.team===0&&x.kind==='rifles');
 for(const v of w.units)if(v.team===1&&Math.hypot(v.x-g.x,v.y-g.y)<6000)v.gone=true;
 for(const s of w.structures)if(s.team===1&&map.regionAt(s.x,s.y)===R.id)s.remove=true;W.sweep(w);
 u.x=g.x;u.y=g.y;u.task={type:'garrison',at:{x:g.x,y:g.y},region:R.id};
 for(let h=0;h<10;h++){W.updateTerritory(w);}
 assert.equal(w.regions[R.id].owner,0,'ten hours of holding it did not take it');
});

/* ---- the bridge to a battle ---------------------------------------------------------------------------- */

test('A fight in the war becomes a battle on its own ground, every man by name, and its dead are the war\'s dead',()=>{
 const w=W.newWar({seed:4046,size:'small',scale:'light'});
 const a=w.units.find(u=>u.team===0&&u.kind==='rifles'),b=w.units.find(u=>u.team===1&&u.kind==='rifles');
 b.x=a.x+250;b.y=a.y+20;b.task={type:'attack',phase:'assault',target:{x:a.x,y:a.y},region:0,name:'x'};a.task={type:'garrison',at:{x:a.x,y:a.y},region:0};
 const e=W.newEngagement(w,b,a);
 S.settings=W.battleSettings(w,e);
 const s=new S(91);s.setAutoplay(true);
 const men=W.fit(w,a)+W.fit(w,b);
 assert.equal(s.warLink.length,men,'not every man was fielded: '+s.warLink.length+' of '+men);
 const l=s.warLink[0];assert.equal(s.ensurePerson(s.units[l.unit]).name,w.people[l.pid].name);
 for(let i=0;i<30*240&&!s.result;i++)s.step(1/30);
 const out=W.readBattle(w,e,s);
 const dead=s.warLink.filter(l=>{const u=s.units[l.unit];return u.dead||!u.alive&&!u.incapacitated;}).length;
 assert.equal(out.dead[0]+out.dead[1],dead);
 assert.equal(Object.values(w.people).filter(p=>p.state==='DEAD').length>=dead,true);
 assert(e.done,'the engagement did not end');
});

/* ---- the player's hands -------------------------------------------------------------------------------- */

test('A man taken by the player is not moved by his drill, fires where he is pointed, and is given back',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',squads:3,mapSize:180,fireSupport:'none',scenario:'none',compactLayout:'',transport:'none',armour:'none'};
 const s=new S(77);s.setAutoplay(true);
 const u=s.units.find(x=>x.team===0&&x.alive&&x.weapon==='RIFLE');
 assert(s.possess(u));
 const at={x:u.x,y:u.y};
 for(let i=0;i<120;i++)s.step(1/30);
 assert(dist(u,at)<.5,'his drill moved him '+dist(u,at).toFixed(1)+' m');
 s.playerMove(u,1,0,'walk');for(let i=0;i<60;i++){s.playerMove(u,1,0,'walk');s.step(1/30);}
 assert(u.x>at.x+.8,'he did not walk where he was steered');
 const before=u.rounds,proj=s.projectiles.length;
 const r=s.playerFire(u,{x:u.x+50,y:u.y,z:1.2},{ads:true});
 assert(r.fired,'he did not fire: '+r.why);
 assert.equal(u.rounds,before-1);
 s.release(u);assert(!u.possessed);assert.notEqual(u.roe,'hold');
});

/* ---- brains ------------------------------------------------------------------------------------------- */

test('With nothing assigned the written AI decides; a policy put in its place decides instead',()=>{
 B.clear();
 const run=()=>{S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',squads:3,mapSize:160,fireSupport:'none',scenario:'none',compactLayout:'',transport:'none',armour:'none'};
  const s=new S(321);s.setAutoplay(true);for(let i=0;i<30*60;i++)s.step(1/30);return s.stats.shots+':'+s.stats.hits+':'+s.units.filter(u=>!u.alive).length;};
 const plain=run();
 B.record(['soldier.target']);const recorded=run();
 assert.equal(recorded,plain,'recording changed the battle');
 assert(B.samples('soldier.target').length>0,'nothing was recorded');
 let asked=0;B.clear();
 B.register({id:'last',point:'soldier.target',kind:'fn',fn:list=>{asked++;return list.length-1;}});
 B.assign('team:0','soldier.target','last');
 run();
 assert(asked>0,'the assigned policy was never asked');
 B.clear();
});
test('NEAT solves XOR',()=>{
 const data=[[0,0,0],[0,1,1],[1,0,1],[1,1,0]];
 const pop=new N.Population({seed:1,inputs:2,outputs:1,population:150});
 let solved=false;
 for(let g=0;g<100&&!solved;g++){
  pop.evaluateAll((genome,net)=>{let e=0;for(const [a,b,y] of data){const o=net.activate([a,b])[0];e+=(o-y)**2;}return 4-e;});
  const best=pop.genomes.reduce((a,b)=>a.fitness>b.fitness?a:b),net=pop.network(best);
  solved=data.every(([a,b,y])=>Math.abs(net.activate([a,b])[0]-y)<.5);
  if(!solved)pop.next();
 }
 assert(solved,'XOR not solved in 100 generations');
});
console.log(n+' checks passed');
